"""Scene model solver: objects with relations -> positions; characters with postures and interactions -> offsets and pose overrides.

Authors write *what is where and what the characters do with it* (scene-design/2, in the design file); this module
derives pixels. Units: H = a person's height in px (stage.H), the floor is stage.floor; sizes and offsets are in H.

Object place (all optional, combine):
    "on": "floor" | <object id>     rests on top of it (default floor);  "up": raise by this much (wall-mounted things)
    "x": centre, or "centered_on": id (+ "dx"), "left_of": id / "right_of": id (+ "gap")
    "layer": "back" (default, behind the cast) | "front" (a desk a person sits behind)
Character posture in a set:
    {"seated_on": <object id>, "pose": "stand_still", "head": {...}}   or   {"x": 0, "pose": ...}   (stands on the floor)
Interactions (scene level, windowed by beats):
    hands_on <object> [typing]   both hands to the object's top surface, IK targets from the object's real position
    holds <object>               hold_receiver pose; the object disappears from its place while held
    looks_at <object>            head turned toward it
Checks that fail loudly instead of drawing nonsense: a hand target out of arm's reach; a legacy seated rig without native legs shown below its masking desk. Proto supports full native seating.
"""

import json
import math
import subprocess
import videoprops
from functools import lru_cache
from pathlib import Path
from typing import Any

RIGS = Path(__file__).resolve().parent.parent / "video" / "rigs"


def rig_dim(rig: str) -> dict[str, Any]:
    rid, ver = rig.split("@")
    return json.loads((RIGS / rid / ver / "rig.json").read_text())


def _world_context(selection: Any) -> dict[str, Any]:
    world=json.loads((RIGS.parent / "world.json").read_text())
    if isinstance(selection, str):
        world["world_id"]=selection
    elif isinstance(selection, dict):
        def merge(a, b):
            for key,value in b.items():
                if isinstance(value,dict):
                    a[key]=merge(a.get(key,{}),value)
                else:
                    a[key]=value
            return a
        world=merge(world,selection)
    return world


@lru_cache(maxsize=256)
def _measure_actor(rig: str, _lock: str, char: str, pose: str, override: str, seated: bool, world: str) -> dict[str, Any]:
    """The lock is part of the cache key so a revised development rig is remeasured."""
    overrides = json.loads(override)
    actor = {"rig": rig, "char": json.loads(char), "pose_override": overrides["actor"]}
    spec: dict[str, Any] = {"pose_override": overrides["spec"], "world": json.loads(world)}
    if pose:
        spec["pose"] = pose
    if seated:
        spec["seated_on"] = True
    result = subprocess.run(["node", str(RIGS.parent / "engine/src/measure.mjs")],
                            input=json.dumps({"actor": actor, "spec": spec}), capture_output=True, text=True, check=False)
    if result.returncode:
        raise ValueError(f"{rig}: cannot measure actor: {result.stderr.strip()}")
    return json.loads(result.stdout)


def character_geometry(actor: dict[str, Any], spec: dict[str, Any]) -> dict[str, Any]:
    """Rendered dimensions, with per-character height and the set/actor scale applied once."""
    rig = actor["rig"]
    man = rig_dim(rig)
    if man["module"]["registers"].get("measure"):
        rid, ver = rig.split("@")
        override = {"actor": actor.get("pose_override", {}), "spec": spec.get("pose_override", {})}
        data = _measure_actor(rig, (RIGS / rid / ver / "rig.lock").read_text(),
                              json.dumps(spec.get("char", actor.get("char", {})), sort_keys=True), spec.get("pose") or ("" if "seated_on" in spec else actor.get("pose", "")),
                              json.dumps(override, sort_keys=True), "seated_on" in spec, json.dumps(_world_context(spec.get("world", actor.get("world"))), sort_keys=True))
    else:
        data = {"dim": man["dim"]}
    scale = spec.get("scale", actor.get("scale", 1))
    dim = dict(data["dim"])
    dim.setdefault("hand_unit", 1)
    # These are lengths; metadata and other rig-specific dimension flags remain untouched.
    for key in ("ankle_height", "seat_offset", "head_px", "floor", "hipY", "ankleY", "sw", "shY", "UA", "FA", "hand_unit"):
        if key in dim:
            dim[key] *= scale
    dim["shoulder_inset"] = dim.get("shoulder_inset", 12) * scale
    if "shoulders" in dim:
        dim["shoulders"] = [[v * scale for v in point] for point in dim["shoulders"]]
    contacts={}
    for name,contact in data.get("hand_contacts",{}).items():
        contacts[name]={**contact,"point":[v*scale for v in contact["point"]],"wrist":[v*scale for v in contact["wrist"]],"unit":contact["unit"]*scale}
    return {**data, "dim": dim, **({"hand_contacts":contacts} if contacts else {}), **({"head_box": [v * scale for v in data["head_box"]]} if "head_box" in data else {}),
            **({"anchors": {n: [v * scale for v in a] for n, a in data["anchors"].items()}} if "anchors" in data else {})}


def merge_set(sets: dict[str, Any], name: str) -> dict[str, Any]:
    """A set with its `extends` chain applied: objects by id (child replaces), `remove` drops ids, characters merged."""
    s = sets[name]
    if "extends" not in s:
        return {"objects": list(s.get("objects", [])), "characters": dict(s.get("characters", {})), **{k: v for k, v in s.items() if k not in {"objects", "characters", "extends", "remove"}}}
    base = merge_set(sets, s["extends"])
    objs = {o["id"]: o for o in base["objects"] if o["id"] not in s.get("remove", [])}
    for o in s.get("objects", []):
        objs[o["id"]] = o
    return {**base, **{k: v for k, v in s.items() if k not in {"objects", "characters", "extends", "remove"}}, "objects": list(objs.values()), "characters": {**base["characters"], **s.get("characters", {})}}


def solve_objects(objects: list[dict[str, Any]], stage: dict[str, Any], known: dict[str, dict[str, Any]] | None = None) -> dict[str, dict[str, Any]]:
    """Object specs -> {id: instance} with at/w/h in px plus cx, top, bottom (px) for relations and checks."""
    big_h, floor = stage["H"], stage["floor"]
    by_id = {o["id"]: o for o in objects}
    world = _world_context(stage.get("world"))
    done: dict[str, dict[str, Any]] = dict(known or {})

    def solve(oid: str, trail: tuple[str, ...] = ()) -> dict[str, Any]:
        if oid in done:
            return done[oid]
        if oid in trail:
            msg = f"objects depend on each other in a loop: {' -> '.join([*trail, oid])}"
            raise ValueError(msg)
        o, pl = by_id[oid], by_id[oid].get("place", {})
        metric = videoprops.metric_object(o,stage,world)
        if metric:
            meta,w,h=metric
        else:
            if "place_m" in o:raise ValueError(f"object {oid}: place_m requires registry or size_m")
            meta={};w,h=o["size"][0]*big_h,o["size"][1]*big_h
        unit = meta.get("m_px",big_h) if "place_m" in o else big_h
        pl = {**pl,**o.get("place_m",{})}
        t = (*trail, oid)
        base = floor if pl.get("on", "floor") == "floor" else solve(pl["on"], t)["top"]
        bottom = base - pl.get("up", meta.get("mount_m",0) if "place_m" in o else 0) * unit
        if "x" in pl:
            cx = pl["x"] * unit
        elif "centered_on" in pl:
            cx = solve(pl["centered_on"], t)["cx"] + pl.get("dx", 0) * unit
        elif "left_of" in pl:
            other = solve(pl["left_of"], t)
            cx = other["cx"] - other["w"] / 2 - pl.get("gap", 0) * unit - w / 2
        elif "right_of" in pl:
            other = solve(pl["right_of"], t)
            cx = other["cx"] + other["w"] / 2 + pl.get("gap", 0) * unit + w / 2
        else:
            msg = f'object "{oid}" has no horizontal place (x, centered_on, left_of or right_of)'
            raise ValueError(msg)
        inst = {k: v for k, v in o.items() if k not in {"size", "size_m", "place", "place_m", "layer", "role", "seat_h", "from", "side", "mentions"}}
        inst |= meta
        inst |= {"w": round(w,2) if metric else round(w), "h": round(h,2) if metric else round(h), "at": [round(cx-w/2,2),round(bottom-h,2)] if metric else [round(cx-w/2),round(bottom-h)], "cx": cx, "top": bottom - h, "bottom": bottom}
        if metric:
            inst["anchors"]={name:[cx-w/2+point[0]*w,bottom-h+point[1]*h] for name,point in meta["anchors_rel"].items()}
        if o.get("layer") == "front":
            inst["front"] = True
        done[oid] = inst
        return inst

    for oid in by_id:
        solve(oid)
    return done


def place_character(actor: dict[str, Any], rig: str, spec: dict[str, Any], objs: dict[str, dict[str, Any]], raw: dict[str, dict[str, Any]], stage: dict[str, Any]) -> dict[str, Any]:
    """Offset (the rig's origin is its neck base) and flags for a character standing or seated in a set."""
    spec=dict(spec)
    if "m_px" in stage and (not isinstance(stage["m_px"],(int,float)) or not math.isfinite(stage["m_px"]) or stage["m_px"]<=0):raise ValueError("stage.m_px must be positive and finite")
    if stage.get("m_px") and rig.startswith("proto@") and "scale" not in spec:
        world=_world_context(spec.get("world",actor.get("world")))
        depth=world["layers"].get(spec.get("depth_layer","cast"))
        if depth is None or depth<=0:raise ValueError("character has an invalid physical depth_layer")
        spec["scale"]=stage["m_px"]*world["head_m"]/64*depth
    geometry = character_geometry({**actor, "rig": rig}, spec)
    dim, big_h, floor = geometry["dim"], stage["H"], stage["floor"]
    flags = {k: geometry[k] for k in ("pose", "seated_pose") if k in geometry}
    if "scale" in spec:flags["scale"]=spec["scale"]
    if "seated_on" in spec:
        seat = objs[spec["seated_on"]]
        seat_y = seat["anchors"]["seat"][1] if seat.get("metric") and "seat" in seat.get("anchors",{}) else floor - raw[spec["seated_on"]].get("seat_h", 0.26) * big_h
        if seat.get("metric"):
            offset=dim.get("seat_offset",0);target=seat_y-offset
            override={**spec.get("pose_override",{}),"chair":False}
            if geometry.get("seated_pose") and dim.get("ankle_height") is not None:
                leg={**override.get("legs",{}),"floor_h":(floor-target+dim["hipY"])/dim["hand_unit"]}
                override["legs"]=leg
                adjusted=character_geometry({**actor,"rig":rig},{**spec,"pose_override":override})
                want=floor-target+dim["hipY"];leg["floor_h"]+=(want-adjusted["dim"]["floor"])/dim["hand_unit"]
            seat_y=target;flags["pose_override"]=override
        # Legacy rigs without native seating draw from the hips up and require a masking desk.
        return {"offset": [round(seat["cx"]), round(seat_y - dim["hipY"])], "seated": True, "hip_y": seat_y, **flags}
    if "x_m" in spec and not stage.get("m_px"):raise ValueError("x_m requires stage.m_px")
    x = spec["x_m"]*stage["m_px"]*_world_context(spec.get("world",actor.get("world")))["layers"].get(spec.get("depth_layer","cast"),1) if "x_m" in spec else spec.get("x", 0) * big_h
    return {"offset": [round(x), round(floor - (dim.get("floor", dim.get("ankleY", 592) + 20)))], **flags}


def reach_check(actor: str, offset: list[int], dim: dict[str, Any], target: tuple[float, float], what: str) -> None:
    shoulders = dim.get("shoulders", [[side * (dim["sw"] - dim.get("shoulder_inset", 12)), dim["shY"]] for side in (-1, 1)])
    for x, y in shoulders:
        sx, sy = offset[0] + x, offset[1] + y
        d = math.hypot(target[0] - sx, target[1] - sy)
        if d > dim["UA"] + dim["FA"]:
            msg = f"{actor}: {what} is {d:.0f}px from the shoulder, arm reach is {dim['UA'] + dim['FA']}px: move the object or the character"
            raise ValueError(msg)


def hand_targets(offset: list[int], dim: dict[str, Any], obj: dict[str, Any], actor: str) -> dict[str, Any]:
    """IK targets in the rig's local space for both hands on an object's top surface."""
    y = obj["top"] - 4
    spread = obj["w"] * 0.6
    out = {}
    for side, key in ((-1, "L"), (1, "R")):
        world = (obj["cx"] + side * spread / 2, y)
        reach_check(actor, offset, dim, world, f'hands on {obj["id"]}')
        unit = dim.get("hand_unit", 1)
        out[key] = {"h": [round((world[0] - offset[0]) / unit, 4), round((world[1] - offset[1]) / unit, 4)]} if unit != 1 else {"h": [round(world[0] - offset[0]), round(world[1] - offset[1])]}
    return out
