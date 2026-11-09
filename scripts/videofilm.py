"""Action-authored film timeline -> the existing engine-neutral timeline/2 contract.

All authored times are integer frames. Scenes partition the whole film; actions
and sounds are real beats, never dummy speech turns. No renderer dependency.
"""

import copy
import math
from pathlib import Path
from typing import Any

SCHEMA = "film-timeline/1"


def is_film(value: Any) -> bool:
    return isinstance(value, dict) and value.get("schema") == SCHEMA


def _integer(value: Any, label: str, minimum: int = 0) -> int:
    if type(value) is not int or value < minimum:
        msg = f"{label} must be an integer >= {minimum}"
        raise ValueError(msg)
    return value


def _event(event: dict[str, Any], title: str, f0: int, f1: int, fps: int, *, ids: set[str]) -> dict[str, Any]:
    ident, kind = event.get("id"), event.get("kind")
    if not isinstance(ident, str) or not ident.strip() or ident in ids:
        msg = "event ids must be nonempty and unique across the film"
        raise ValueError(msg)
    ids.add(ident)
    if kind not in {"action", "sound", "speech"}:
        msg = f"{ident}: unknown event kind {kind!r}"
        raise ValueError(msg)
    frame = _integer(event.get("frame"), f"{ident}: frame")
    length = _integer(event.get("frames", 1), f"{ident}: frames", 1)
    if frame + length > f1 - f0:
        msg = f"{ident}: event falls outside its scene"
        raise ValueError(msg)
    payload = ("voice", "text") if kind == "speech" else ("sfx",) if kind == "sound" else ("action",)
    for key in payload:
        if not isinstance(event.get(key), str) or not event[key].strip():
            msg = f"{ident}: {key} must be nonempty text"
            raise ValueError(msg)
    reserved = {"turn", "start", "end", "scene", "entry", "voice", "text", "sfx", "action"} - set(payload)
    if reserved.intersection(event):
        msg = f"{ident}: fields reserved for other event kinds: {sorted(reserved.intersection(event))}"
        raise ValueError(msg)
    out = {k: copy.deepcopy(v) for k, v in event.items() if k not in {"frame", "frames"}}
    return out | {"scene": title, "start": (f0 + frame) / fps, "end": (f0 + frame + length) / fps}


def timeline(source: dict[str, Any], *, audio: str = "(temporary)", sr: int = 24000, audio_duration: float | None = None, source_dir: Path | None = None) -> dict[str, Any]:
    """Resolve scene-local event frames to global seconds after validating coverage.

    Events: {id, kind: action|sound|speech, frame, frames, action|sfx|voice+text}.
    Speech alone receives turn numbers. Sounds may overlap speech; events must
    stay inside their explicit scene. The authored input is never mutated.
    """
    if not is_film(source):
        msg = f"film timeline schema must be {SCHEMA}"
        raise ValueError(msg)
    fps = _integer(source.get("fps"), "fps", 1)
    total = _integer(source.get("frames"), "frames", 1)
    duration = total / fps
    if audio_duration is not None and (not math.isfinite(audio_duration) or abs(audio_duration - duration) > 1 / sr + 1e-9):
        msg = f"film/audio duration mismatch: {duration:.9f}s film, {audio_duration}s audio"
        raise ValueError(msg)
    if not isinstance(source.get("scenes"), list) or not source["scenes"]:
        msg = "film needs at least one scene"
        raise ValueError(msg)
    entries, scenes, names, event_ids = [], [], set(), set()
    edge, turn = 0, 0
    for scene in source["scenes"]:
        title = scene.get("title")
        if not isinstance(title, str) or not title.strip() or title in names:
            msg = "scene titles must be nonempty and unique"
            raise ValueError(msg)
        names.add(title)
        f0 = _integer(scene.get("f0"), f"{title}: f0")
        f1 = _integer(scene.get("f1"), f"{title}: f1", 1)
        if f0 != edge or f1 <= f0 or f1 > total:
            msg = f"{title}: scene ranges must be contiguous, nonempty and within film frames"
            raise ValueError(msg)
        edge = f1
        events = scene.get("events", [])
        if not isinstance(events, list):
            msg = f"{title}: events must be a list"
            raise TypeError(msg)
        resolved = sorted((_event(e, title, f0, f1, fps, ids=event_ids) for e in events), key=lambda e: e["start"])
        turns, indexes = [], []
        for e in resolved:
            if e["kind"] == "speech":
                turn += 1
                e["turn"] = turn
                turns.append(turn)
            indexes.append(len(entries))
            entries.append(e)
        scenes.append(
            {"title": title, "t0": f0 / fps, "t1": f1 / fps, "turns": turns, "entries": indexes, "ambience": scene.get("ambience")}
        )
    if edge != total:
        msg = "scene ranges must cover every film frame"
        raise ValueError(msg)
    object_report = None
    if "object_story" in source:
        import storyobjects

        attached = source["object_story"]
        if isinstance(attached, str):
            if source_dir is None:
                raise ValueError("object_story path needs source_dir; do not resolve relative to an arbitrary working directory")
            object_report = storyobjects.validate(source_dir / attached)
        elif isinstance(attached, dict):
            object_report = storyobjects.Continuity(attached, source_dir or Path(".")).run()
        else:
            raise ValueError("object_story must be a sidecar path or story-objects/1 object")
        if not object_report["ok"]:
            raise ValueError("object continuity: " + "; ".join(e["path"] + ": " + e["message"] for e in object_report["errors"]))
        expected = [b["beat"] for b in object_report["semantic_review"]["beats"]]
        bound = [e["object_beat"] for e in entries if "object_beat" in e]
        if bound != expected:
            raise ValueError("object_beat bindings must cover sidecar beats exactly once, in film time order")
        object_report["bindings"] = [{"beat": e["object_beat"], "start": e["start"], "end": e["end"], "event": e["id"]} for e in entries if "object_beat" in e]
    return {
        **({"object_continuity": object_report} if object_report is not None else {}),
        "schema": "timeline/2",
        "timing": "explicit",
        "fps": fps,
        "audio": audio,
        "sr": sr,
        "duration": duration,
        "scenes": scenes,
        "entries": entries,
        "cues": [],
    }


def speech_scenario(tl: dict[str, Any]) -> Any:
    """Dialogue-only view for existing capability checks, never the story master."""
    import scenario

    return scenario.parse("\n".join(f"{e['voice']}: {e['text']}" for e in tl["entries"] if "turn" in e))
