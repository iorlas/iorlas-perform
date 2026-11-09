"""proto rig: proportions, anchors, parameters-only characters. Runs the art module under node (no npm packages)."""
import json, shutil, subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
RIG = ROOT / "video/rigs/proto/0.1.0"
WORLD = json.loads((ROOT / "video/world.json").read_text())
ANCHORS = json.loads((RIG / "rig.json").read_text())["anchors"]
PARAMS = {"name", "body", "build", "hair", "hairStyle", "skin", "top", "pants", "shoe", "outfit", "eyes", "hands", "height", "eye", "lip", "style", "look", "pal", "v", "prop", "flare", "beardC", "ears", "glassT", "spike", "lapel", "pocket", "cig", "accent", "face", "brows", "nose", "glasses", "glassC", "beard", "neckline", "acc", "cheeks", "hood", "hoodC", "asym", "tatter", "glove", "mon", "horn", "claw", "hat", "handTint"}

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
            if k in {"open", "flat"}:
                assert length <= .54 * head + 1.5, (k, side, "painted hand exceeds reference scale")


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


def test_female_looks_are_deterministic_and_have_actor_local_svg_ids():
    out = subprocess.run(["node", "-e", """
import('%s/golden/harness/load.mjs').then(({loadProto})=>{
  const HF=loadProto('%s'), ids=[];
  for(const name of ['kristina','friend']){
    const ch=HF.PROTO.define(name,{look:name,body:'adult_f'});
    for(const pose of [...Object.keys(HF.POSES),...Object.keys(HF.LOOKS[name].poses||{})]) for(const expr of Object.keys(HF.LOOKS[name].expr)) for(const mouth of [0,.6,1]){
      const st={uid:name,pose,expr,mouth}, a=HF.RIGS.proto(st,ch);
      if(a!==HF.RIGS.proto(st,ch))throw Error('nondeterministic '+name);
      if(/NaN|undefined|Infinity/.test(a))throw Error('invalid '+name+' '+pose+' '+expr);
      const local=[...a.matchAll(/\\bid="([^"]+)"/g)].map(m=>m[1]);
      if(new Set(local).size!==local.length)throw Error('duplicate ID '+name);
      for(const m of a.matchAll(/url\\(#([^)]+)\\)/g))if(!local.includes(m[1]))throw Error('missing '+m[1]);
      if(pose==='stand'&&expr==='neutral'&&mouth===0)ids.push(...local);
    }
  }
  if(new Set(ids).size!==ids.length)throw Error('IDs collide across actors');
  console.log('ok');
});
""" % (RIG, RIG)], capture_output=True, text=True, check=True)
    assert out.stdout.strip() == "ok"


@pytest.mark.skipif(shutil.which("rsvg-convert") is None, reason="rsvg-convert not installed")
def test_female_faces_match_original_drawings_across_expressions(tmp_path):
    """Friend stays pixel-exact; Kristina stays exact outside her intentionally revised mouth."""
    subprocess.run(["node", "-e", """
const fs=require('node:fs'), vm=require('node:vm');
import('%s/golden/harness/load.mjs').then(async ({loadProto})=>{
  const {withoutMouth,sourceWithoutKristinaMouth}=await import('%s/golden/harness/mouth_region.mjs');
  const HF=loadProto('%s'), window={};
  vm.runInNewContext(sourceWithoutKristinaMouth(fs.readFileSync('%s/video/rigs/kristina/1.0.2/art/female_cut.js','utf8')),{window});
  const C=window.CAST, K=64/(95*1.109), out=%s;
  for(const name of ['kristina','friend']) for(const expr of ['neutral','smile','panic','laughing']) for(const mouth of [0,.6,1]){
    const CH=C[name==='kristina'?'CHW':'CHF'], st={uid:name,pose:{head:{}},expr:CH.expr[expr],mouth};
    const ch=HF.PROTO.define(name,{look:name,body:'adult_f'}), G=HF.PROTO.geometry(ch,HF.POSES.stand);G.pose=HF.POSES.stand;G.uid=name;
    const actual=withoutMouth(HF.LOOKS[name].parts.head(G,ch,{ex:CH.expr[expr],mouth}));
    const S=C.fstate(st,CH), expected=C.F22defs(S.uid)+'<g transform="translate(0,'+Math.round(CH.dim.neckY*K*10)/10+') rotate(0) scale('+(1.109*K)+')">'+C.PF.skull(S)+C.PF.ear(S)+C.PF.hair_front(S)+'</g>';
    for(const [suffix,m] of [['actual',actual],['expected',expected]])fs.writeFileSync(out+'/'+name+'_'+expr+'_'+mouth+'_'+suffix+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="-90 -110 180 180">'+m+'</svg>');
  }
});
""" % (RIG, RIG, RIG, ROOT, json.dumps(str(tmp_path)))], check=True)
    for actual in tmp_path.glob("*_actual.svg"):
        expected = actual.with_name(actual.name.replace("_actual", "_expected"))
        pngs = []
        for svg in (actual, expected):
            png = svg.with_suffix(".png")
            subprocess.run(["rsvg-convert", str(svg), "-o", str(png)], check=True)
            pngs.append(png)
        assert pngs[0].read_bytes() == pngs[1].read_bytes(), actual.name


@pytest.mark.skipif(shutil.which("rsvg-convert") is None, reason="rsvg-convert not installed")
def test_female_profile_rear_and_three_quarter_face_pixels_match_originals(tmp_path):
    subprocess.run(["node", str(RIG / "golden/harness/view_qa.mjs"), str(tmp_path)], check=True)
    pairs = list(tmp_path.glob("*_actual.svg"))
    assert len(pairs) == 36
    for actual in pairs:
        expected = actual.with_name(actual.name.replace("_actual", "_expected"))
        pngs = []
        for svg in (actual, expected):
            png = svg.with_suffix(".png")
            subprocess.run(["rsvg-convert", str(svg), "-o", str(png)], check=True)
            pngs.append(png)
        assert pngs[0].read_bytes() == pngs[1].read_bytes(), actual.name


def test_female_view_geometry_seated_projection_and_walk_contacts():
    out = subprocess.run(["node", "-e", """
import('%s/golden/harness/load.mjs').then(({loadProto})=>{
  const H=loadProto('%s'), len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(const look of ['kristina','friend']){
    const ch={look,body:'adult_f'}, geom=n=>H.PROTO.geometry(ch,H.PROTO.resolvePose(ch,n));
    const front=geom('sit_front'), q=geom('sit_3q'), side=geom('stand_side');
    if(Math.abs(q.A.kn_L[0]-q.A.hip_L[0])<25)throw Error('3q seated thigh not projected');
    if(Math.abs(front.A.kn_L[0]-front.A.hip_L[0])>15)throw Error('front seated thigh not end-on');
    if(side.A.sh_L[0]!==side.A.sh_R[0])throw Error('side shoulders not projected');
    const poses=Object.keys(H.LOOKS[look].poses);
    for(const name of poses){
      const G=geom(name), M=H.PROTO.measure(ch,name);
      if(!Number.isFinite(M.dim.floor)||M.dim.floor<=M.dim.hipY)throw Error('bad dimensions '+name);
      for(const n of ['L','R']){
        if(Math.abs(len(G.A['sh_'+n],G.A['el_'+n])-G.arm.upper)>.01)throw Error('upper arm changed '+name);
        if(Math.abs(len(G.A['el_'+n],G.A['wr_'+n])-G.arm.fore)>.01)throw Error('forearm changed '+name);
      }
      if(name.startsWith('sit_')&&!M.seated_pose)throw Error('seat not measured '+name);
    }
    const a=geom('walk_f0'), b=geom('walk_f4');
    for(const [n,m] of [['L','R'],['R','L']])for(const i of [0,1])if(Math.abs(a.A['an_'+n][i]-b.A['an_'+m][i])>.01)throw Error('half-cycle contact mismatch');
    const hashes=new Set(Array.from({length:8},(_,i)=>H.RIGS.proto({uid:look,pose:'walk_f'+i,expr:'neutral'},ch)));
    if(hashes.size!==8)throw Error('walk frames repeated');
    const normal=H.PROTO.resolvePose(ch,'stand_side'), mirrored=H.PROTO.resolvePose(ch,'stand_side',{face:-1});
    const r=H.PROTO.geometry(ch,normal), l=H.PROTO.geometry(ch,mirrored);
    if(Math.abs(r.A.wr_R[0]+l.A.wr_R[0])>.01)throw Error('mirror anchors differ');
  }
  console.log('ok');
});
""" % (RIG, RIG)], capture_output=True, text=True, check=True)
    assert out.stdout.strip() == "ok"


@pytest.mark.skipif(shutil.which("rsvg-convert") is None, reason="rsvg-convert not installed")
def test_walk_floor_measurement_matches_the_rendered_sole(tmp_path):
    out = subprocess.run(["node", "-e", """
import('%s/golden/harness/load.mjs').then(async({loadProto})=>{
  const fs=await import('node:fs'),H=loadProto('%s'),out=%s,res=[];
  for(const look of ['kristina','friend'])for(let i=0;i<8;i++){
    const ch={look,body:'adult_f'},pose='walk_f'+i,p=H.PROTO.resolvePose(ch,pose),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid=look;
    const file=out+'/'+look+'_'+i+'.svg';
    fs.writeFileSync(file,'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="450" viewBox="-160 0 320 450">'+H.LOOKS[look].parts.legs(G,ch)+'</svg>');
    res.push({file,floor:H.PROTO.measure(ch,pose).dim.floor});
  }console.log(JSON.stringify(res));
});
""" % (RIG, RIG, json.dumps(str(tmp_path)))], capture_output=True, text=True, check=True)
    for item in json.loads(out.stdout):
        svg = Path(item['file']);png = svg.with_suffix('.png')
        subprocess.run(['rsvg-convert', str(svg), '-o', str(png)], check=True)
        assert _alpha_bbox(png)[3] == pytest.approx(item['floor'], abs=2), svg.name
