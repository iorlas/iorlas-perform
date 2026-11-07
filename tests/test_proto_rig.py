"""proto rig: proportions, anchors, parameters-only characters. Runs the art module under node (no npm packages)."""
import json, shutil, subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
RIG = ROOT / "video/rigs/proto/0.1.0"
WORLD = json.loads((ROOT / "video/world.json").read_text())
ANCHORS = json.loads((RIG / "rig.json").read_text())["anchors"]
PARAMS = {"name", "body", "build", "hair", "hairStyle", "skin", "top", "pants", "shoe", "outfit", "eyes", "hands", "height", "eye", "lip", "style", "look", "pal", "v", "prop", "flare", "beardC", "ears", "glassT", "spike", "lapel", "pocket", "cig", "accent", "face", "brows", "nose", "glasses", "glassC", "beard", "neckline", "acc", "cheeks", "hood", "hoodC", "asym", "tatter", "glove", "mon", "horn", "claw"}

pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")


def metrics(pose="stand"):
    out = subprocess.run(["node", str(RIG / "golden/harness/sheet.mjs"), "--json", "--pose", pose], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def test_hand_is_three_quarters_of_a_head_for_every_variant():
    for m in metrics():
        assert m["hand_len"] / m["head_px"] == pytest.approx(WORLD["hand"]["length_heads"])
        assert m["palm"] / m["head_px"] == pytest.approx(WORLD["hand"]["palm_width_heads"])


def test_stature_matches_world_heads():
    for m in metrics():
        want = WORLD["bodies"][m["body"]]["heads"]
        assert m["stature_px"] / m["head_px"] == pytest.approx(want, abs=0.12), m["name"]


def test_all_17_anchors_exist_and_stand_pose_is_symmetric():
    for m in metrics():
        A = m["anchors"]
        assert all(a in A for a in ANCHORS), m["name"]
        assert len(ANCHORS) == 17
        for k in ("sh", "hip", "kn", "an", "ft"):
            assert A[f"{k}_L"][0] == pytest.approx(-A[f"{k}_R"][0], abs=1.5), (m["name"], k)
            assert A[f"{k}_L"][1] == pytest.approx(A[f"{k}_R"][1], abs=1.5), (m["name"], k)


def test_hands_hang_inside_the_figure_height_for_every_pose():
    for pose in ("stand", "sit", "arm_raised"):
        for m in metrics(pose):
            A = m["anchors"]
            assert A["floor_y"] > A["pelvis"][1] > A["neck"][1] > A["head_top"][1], (pose, m["name"])


def test_arm_segment_lengths_fixed_by_body_not_pose():
    stand = {m["name"]: m for m in metrics("stand")}
    for pose in ("sit", "arm_raised"):
        for m in metrics(pose):
            assert m["arm_upper"] == pytest.approx(stand[m["name"]]["arm_upper"], abs=0.6)
            assert m["arm_fore"] == pytest.approx(stand[m["name"]]["arm_fore"], abs=0.6)


def test_characters_are_parameters_only_and_distinct():
    chars = json.loads((RIG / "variants/variants.json").read_text())["characters"]
    assert len(chars) >= 8
    assert all(set(c) <= PARAMS for c in chars)
    sigs = {json.dumps({k: v for k, v in c.items() if k != "name"}, sort_keys=True) for c in chars}
    assert len(sigs) == len(chars)
    assert {c["hairStyle"] for c in chars} >= {"short", "long", "ponytail", "scarf", "buzz", "bald"}
    assert {c["body"] for c in chars} == set(WORLD["bodies"]) - {"adult_m"} | {"adult_m"}


def test_rig_passes_the_frozen_rig_verifier():
    r = subprocess.run(["uv", "run", str(ROOT / "video/rigs/verify.py")], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout + r.stderr
    assert "proto@0.1.0" in r.stdout


def _alpha_bbox(png: Path):
    """Bounding box of non-transparent pixels in an 8-bit RGBA PNG (no imaging library in this repo)."""
    import struct, zlib
    data = png.read_bytes()
    pos, idat, w = 8, b"", 0
    while pos < len(data):
        n, typ = struct.unpack(">I4s", data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + n]
        if typ == b"IHDR":
            w, h, depth, ctype = struct.unpack(">IIBB", body[:10]); assert depth == 8 and ctype == 6
        elif typ == b"IDAT":
            idat += body
        pos += 12 + n
    raw, stride, prev, xs, ys = zlib.decompress(idat), w * 4, bytearray(w * 4), [], []
    for y in range(h):
        f = raw[y * (stride + 1)]; line = bytearray(raw[y * (stride + 1) + 1:(y + 1) * (stride + 1)])
        for i in range(stride):
            a = line[i - 4] if i >= 4 else 0; b = prev[i]; c = prev[i - 4] if i >= 4 else 0
            if f == 1: line[i] = (line[i] + a) & 255
            elif f == 2: line[i] = (line[i] + b) & 255
            elif f == 3: line[i] = (line[i] + (a + b) // 2) & 255
            elif f == 4:
                p = a + b - c; pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        for x in range(w):
            if line[x * 4 + 3] > 20: xs.append(x); ys.append(y)
        prev = line
    return min(xs), min(ys), max(xs), max(ys)


@pytest.mark.skipif(shutil.which("rsvg-convert") is None, reason="rsvg-convert not installed")
def test_every_hand_kind_fits_the_hand_budget(tmp_path):
    kinds = subprocess.run(["node", str(RIG / "golden/harness/sheet.mjs"), "--hand-svgs", str(tmp_path)], capture_output=True, text=True, check=True).stdout.strip().split(",")
    assert len(kinds) == 6 and set(kinds) == set(json.loads((RIG / "rig.json").read_text())["hand_kinds"])
    head = 64
    for k in kinds:
        for side in "LR":
            svg = tmp_path / f"hand_{k}_{side}.svg"; png = tmp_path / f"hand_{k}_{side}.png"
            subprocess.run(["rsvg-convert", str(svg), "-o", str(png)], check=True)
            x0, y0, x1, y1 = _alpha_bbox(png)
            length, width = (y1 - 20 + 1), (x1 - x0 + 1)  # wrist at y=20
            assert length <= WORLD["hand"]["length_heads"] * head + 1.5, (k, side, length)
            assert width <= WORLD["hand"]["length_heads"] * head, (k, side, width)  # a spread hand is never wider than it is long


def test_pose_hand_and_expression_counts_match_the_module():
    r = json.loads((RIG / "rig.json").read_text())
    assert len(r["poses"]) == 12 and len(r["expressions"]) == 8 and len(r["hand_kinds"]) == 6
    src = (RIG / "art/proto_cut.js").read_text()
    for kind in r["hand_kinds"]:
        assert f'"{kind}"' in src


def test_every_registered_look_supplies_all_parts_and_draws():
    out = subprocess.run(["node", "-e", """
import('%s/golden/harness/load.mjs').then(({loadProto})=>{
  const HF=loadProto('%s'), parts=['hair_back','legs','torso','neck','head','arms'], res={};
  for(const [n,l] of Object.entries(HF.LOOKS)){
    const miss=parts.filter(p=>typeof l.parts[p]!=='function'); if(miss.length){res[n]='missing '+miss;continue}
    const ch=HF.PROTO.define('t_'+n,{look:n}); res[n]=HF.RIGS.proto({uid:1,pose:'stand',expr:'neutral'},ch).length>500?'ok':'empty';
  } console.log(JSON.stringify(res));});
""" % (RIG, RIG)], capture_output=True, text=True, check=True)
    res = json.loads(out.stdout)
    assert set(res) == set(json.loads((RIG / "rig.json").read_text())["looks"]["registered"])
    assert all(v == "ok" for v in res.values()), res
