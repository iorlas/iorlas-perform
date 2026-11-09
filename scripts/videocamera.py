"""Measured framing and one deterministic camera move per shot.

Explicit scene viewBoxes remain authoritative. Fractions describe the reference
head box, not a raster silhouette (hair/accessories may extend beyond it).
"""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "video"


def head_camera(frame, box, aspect, world, *, previous=None, previous_head=None):
    spec = world["shots"][frame]
    x, y, w, head = box
    fraction = spec.get("head_frac")
    if fraction is None:
        # The eye band occupies one quarter of a head reference box.
        fraction = spec["eyes_band_frac"] / .25
    height = head / fraction
    if previous is not None and previous_head:
        height = previous[3] * head / previous_head
    width = height * aspect
    # Crown headroom; wider shots expose the body below the head.
    top = y - .08 * height
    if frame == "extreme_close":
        top = y + .45 * head - height / 2
    return {"viewBox": [x + w / 2 - width / 2, top, width, height]}


def object_camera(box, aspect, world):
    x,y,w,h = box
    width = w / world["shots"]["insert"]["object_width_frac"]
    height = width / aspect
    # Fit tall objects as well, while keeping the requested horizontal fraction when possible.
    if h > height * .84:
        height = h / .84
        width = height * aspect
    return {"viewBox": [x+w/2-width/2, y+h/2-height/2, width, height]}


def move_camera(camera, move):
    if not move:
        return camera
    if "push_to" in camera:
        raise ValueError("one camera move per shot: move cannot accompany push_in/push_to/pull_from")
    presets = json.loads((ROOT / "camera_presets.json").read_text())
    if isinstance(move, str):
        move = {"preset": move}
    name = move.get("preset", "hold")
    if name not in presets:
        raise ValueError(f"unknown camera preset {name!r}; choose {', '.join(presets)}")
    spec = {**presets[name], **move}
    scale, dx, dy = (spec.get(k, default) for k, default in (("scale", 1), ("dx", 0), ("dy", 0)))
    if not all(isinstance(v, (int, float)) and math.isfinite(v) for v in (scale, dx, dy)) or scale <= 0:
        raise ValueError("camera scale must be positive and camera offsets finite")
    duration = spec.get("duration")
    if duration is not None and (not isinstance(duration, (int, float)) or not math.isfinite(duration) or duration <= 0):
        raise ValueError("camera move duration must be positive")
    easing = spec.get("easing", "smoothstep")
    if easing not in ("smoothstep", "linear", "out_cubic"):
        raise ValueError(f"unknown camera easing {easing!r}")
    a = camera["viewBox"]
    x, y, w, h = a
    end = [x + w * (1 - scale) / 2 + w * dx, y + h * (1 - scale) / 2 + h * dy, w * scale, h * scale]
    if end == a:
        return camera
    return {**camera, "push_to": end, "easing": easing, "motion": name,
            **({"move_duration": duration} if duration is not None else {})}


def continuity_errors(shots, tolerance=.02):
    """Compare apparent head sizes at carried cuts, independent of set scale."""
    errors = []
    for before, after in zip(shots, shots[1:]):
        if not after.get("zoom_continuity"):
            continue
        a = before["camera"].get("push_to") or before["camera"]["viewBox"]
        b = after["camera"]["viewBox"]
        ratio = (after["head_height"]/b[3]) / (before["head_height"]/a[3])
        if abs(ratio-1) > tolerance:
            errors.append(f"{after['id']}: apparent head size jumps {(ratio-1)*100:.1f}% at a carried cut")
    return errors
