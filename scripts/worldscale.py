#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# ///
"""World scale: one unit chain (head -> metre -> frame fraction) and an audit of a set against it.

  uv run scripts/worldscale.py audit video/art/set_a.json     # every object whose id names a known kind is compared with the metre table
  uv run scripts/worldscale.py px 1.8 --m-px 254               # metres -> px at a layer

Library use: load(), m_px_from(), audit(), prop_px(), head_px(), zoom_cap()."""
import argparse, json, statistics, sys
from pathlib import Path

WORLD = Path(__file__).resolve().parent.parent / "video" / "world.json"
RIGS = WORLD.parent / "rigs"
KINDS = ("fridge", "island", "table", "counter", "door", "printer", "candle", "phone", "cup", "lamp_post", "bus", "car")


def load(path: Path = WORLD) -> dict:
    return json.loads(Path(path).read_text())


ALIASES = {"backcounter": "counter"}   # id suffix -> kind
PARTS = {"table_top": "table", "table_front": "table"}   # one object drawn as several: their boxes are united


def kind_of(obj_id: str) -> str | None:
    low = obj_id.lower()
    if any(w in low for w in ("shadow", "glow", "cloth", "decor", "handles")):
        return None
    for suffix, kind in {**ALIASES, **PARTS}.items():
        if low.endswith("_" + suffix):
            return kind
    hits = [k for k in KINDS if low.endswith("_" + k)]  # the object is a table, not "table_label_head"
    return max(hits, key=len) if hits else None


def height_px(obj: dict, world: dict) -> float:
    """Drawn height in px of the object itself, undone by its layer's parallax. Not measured from floor_y: an object nearer the camera stands lower in the picture."""
    return obj["bbox"][3] / world["layers"].get(obj.get("layer"), 1.0)


def rig_json(rig: str, rigs: Path = RIGS) -> dict:
    """rig is 'id@semver'; an absent version falls back to the newest one of that rig."""
    rid, _, ver = rig.partition("@")
    d = rigs / rid / ver
    if not d.is_dir():
        d = sorted((p for p in (rigs / rid).iterdir() if p.is_dir()), key=lambda p: tuple(int(x) for x in p.name.split(".")))[-1]
    return json.loads((d / "rig.json").read_text())


def cast_estimates(set_json: dict, world: dict, rigs: Path = RIGS) -> list[dict]:
    """px per metre implied by every cast slot: the rig's neck-base-to-floor px times the slot scale, over the neck-base height of its body (in metres)."""
    out = []
    for name, sl in set_json.get("slots", {}).items():
        if not sl.get("rig") or not sl.get("scale"):
            continue
        rj = rig_json(sl["rig"], rigs)
        floor = (rj.get("space") or {}).get("floor_y")
        if not floor:
            continue
        body = "adult_f" if rj.get("body_type") == "f" else "adult_m"
        neck_m = (world["bodies"][body]["heads"] - 0.9) * world["head_m"]
        out.append({"slot": name, "rig": sl["rig"], "body": body, "m_px": round(floor * sl["scale"] / neck_m, 1)})
    return out


def m_px_from(set_json: dict, world: dict, ref: str = "fridge") -> float:
    """px per metre on the cast layer, from the set's reference object (default: the fridge, 1.8 m)."""
    if "m_px" in set_json:  # a set may declare its own scale
        return float(set_json["m_px"])
    est = cast_estimates(set_json, world)
    if est:
        return round(statistics.median(e["m_px"] for e in est), 1)
    for r in (ref, "door", "counter"):
        for o in set_json["objects"]:
            if kind_of(o["id"]) == r and "bbox" in o:
                return height_px(o, world) / world["objects_m"][r]["h"]
    raise ValueError(f"set has no object whose id names a {ref}, door or counter, and declares no m_px")


def prop_px(size_m: float, m_px: float, layer: str, world: dict) -> float:
    """px height of a prop of size_m metres drawn on a layer (parallax scales it)."""
    return size_m * m_px * world["layers"][layer]


def head_px(m_px: float, world: dict) -> float:
    return world["head_m"] * m_px


def zoom_cap(shot: str, head_px_: float, frame_h: float, world: dict) -> float:
    """Largest zoom for a single subject at a shot size: fraction * frame_h / head_px."""
    frac = world["shots"][shot]["head_frac"]
    return frac * frame_h / head_px_


def united(objs: list[dict]) -> list[dict]:
    """Objects drawn in pieces (id suffixes in PARTS) become one box per prefix."""
    out, parts = [], {}
    for o in objs:
        suffix = next((x for x in PARTS if o["id"].lower().endswith("_" + x)), None)
        if suffix and "bbox" in o:
            parts.setdefault((o["id"][: -len(suffix) - 1], o.get("layer")), []).append(o)
        else:
            out.append(o)
    for (prefix, layer), ps in parts.items():
        x0 = min(p["bbox"][0] for p in ps); y0 = min(p["bbox"][1] for p in ps)
        x1 = max(p["bbox"][0] + p["bbox"][2] for p in ps); y1 = max(p["bbox"][1] + p["bbox"][3] for p in ps)
        out.append({"id": prefix + "_" + PARTS[next(x for x in PARTS if ps[0]["id"].lower().endswith("_" + x))], "layer": layer, "bbox": [x0, y0, x1 - x0, y1 - y0]})
    return out


def audit(set_json: dict, world: dict, ref: str = "fridge") -> list[dict]:
    m_px = m_px_from(set_json, world, ref)
    tol = world["audit_tolerance"]
    rows = []
    for o in united(set_json["objects"]):
        k = kind_of(o["id"])
        if "bbox" not in o or not k or k not in world["objects_m"]:
            continue
        want = world["objects_m"][k]["h"]
        got = height_px(o, world) / m_px
        err = got / want - 1
        rows.append({"id": o["id"], "kind": k, "layer": o["layer"], "metres": round(got, 2), "want": want, "error": round(err, 3), "ok": abs(err) <= tol})
    return rows


def write_m_px(path: Path, m_px: float, source: str) -> None:
    """Declare the scale inside the set file with a text edit, so the rest of the file stays byte-identical."""
    import re
    text = path.read_text()
    if '"m_px"' in text:
        text = re.sub(r'("m_px":\s*)[\d.]+', lambda m: f"{m.group(1)}{m_px}", text, count=1)
    else:
        head, _, rest = text.partition("{\n")
        indent = re.match(r"[ \t]+", rest).group()
        text = f'{head}{{\n{indent}"m_px": {m_px},\n{indent}"m_px_source": "{source}",\n{rest}'
    path.write_text(text)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("audit"); a.add_argument("set"); a.add_argument("--ref", default="fridge")
    sc = sub.add_parser("scale", help="show every scale estimate of a set (cast slots, reference objects); --write declares the median as m_px")
    sc.add_argument("set"); sc.add_argument("--write", action="store_true")
    p = sub.add_parser("px"); p.add_argument("metres", type=float); p.add_argument("--m-px", type=float, required=True); p.add_argument("--layer", default="cast")
    args = ap.parse_args(argv)
    world = load()
    if args.cmd == "px":
        print(round(prop_px(args.metres, args.m_px, args.layer, world), 1))
        return 0
    s = json.loads(Path(args.set).read_text())
    if args.cmd == "scale":
        est = cast_estimates(s, world)
        for r in ("fridge", "door", "counter", "table"):
            for o in s["objects"]:
                if kind_of(o["id"]) == r and "bbox" in o and o["layer"] in ("mid", "mid_front", "cast"):
                    print(f"prop  {o['id']:<36} {round(height_px(o, world) / world['objects_m'][r]['h'], 1):>6} px/m")
        for e in est:
            print(f"cast  {e['slot']:<36} {e['rig']:<16} {e['body']:<8} {e['m_px']:>6} px/m")
        if not est:
            print("no cast slot with a rig and a scale: declare m_px by hand from a reference object")
            return 2
        med = round(statistics.median(e["m_px"] for e in est), 1)
        spread = max(e["m_px"] for e in est) / min(e["m_px"] for e in est) - 1
        print(f"median of cast = {med} px/m, spread {spread:.0%}")
        if args.write:
            write_m_px(Path(args.set), med, "median of cast slots (worldscale.py scale)")
            print("written")
        return 0
    try:
        m_px = m_px_from(s, world, args.ref)
    except ValueError as e:
        print(f"FAIL {s.get('set', args.set)}: {e}")
        return 2
    print(f"{s.get('set')}: {m_px:.1f} px/m ({s.get('m_px_source') or 'from ' + args.ref}); 1 head = {head_px(m_px, world):.1f} px; adult = {7 * head_px(m_px, world):.0f} px")
    rows = audit(s, world, args.ref)
    for r in rows:
        print(f"{'ok  ' if r['ok'] else 'FAIL'} {r['id']:<34} {r['kind']:<8} {r['metres']:>5} m (want {r['want']}) {r['error']:+.0%}")
    bad = [r for r in rows if not r["ok"]]
    if not rows:
        print("NOTHING AUDITED: no object id names a known kind; scale is declared but untested")
        return 3
    print(f"{len(rows) - len(bad)}/{len(rows)} within {world['audit_tolerance']:.0%}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
