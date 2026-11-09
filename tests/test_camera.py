import json
import sys
from pathlib import Path
import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import videocamera
import videodesign
from test_scene_geometry import scene_inputs

WORLD = json.loads((ROOT / "video/world.json").read_text())

@pytest.mark.parametrize("frame", ["extreme_wide", "wide", "medium", "medium_close", "close", "extreme_close"])
@pytest.mark.parametrize("head,aspect", [(64,16/9),(91,9/16),(40,16/9)])
def test_reference_head_fraction(frame, head, aspect):
    box = videocamera.head_camera(frame,[100,200,head,head],aspect,WORLD)["viewBox"]
    target = WORLD["shots"][frame].get("head_frac",1)
    assert head / box[3] == pytest.approx(target)
    assert box[2]/box[3] == pytest.approx(aspect)


def test_design_measures_shot_override_and_carries_the_final_zoom():
    tl, layout, design = scene_inputs()
    design["scenes"]["Proto looks"]["shots"] = [
        {"id":"a", "beats":[1], "frame":"medium", "cast":["kristina"], "move":"push"},
        {"id":"b", "beats":[2], "frame":"medium", "cast":[{"id":"kristina","scale":.8}], "move":"hold"}]
    shots = videodesign.emit_sheet(tl,layout,design)["scenes"]["Proto looks"]["shots"]
    a,b = shots
    assert a["head_height"]/a["camera"]["viewBox"][3] == pytest.approx(.2)
    assert b["head_height"]/b["camera"]["viewBox"][3] == pytest.approx(a["head_height"]/a["camera"]["push_to"][3])
    assert b["head_height"]/a["head_height"] == pytest.approx(.8/1.25)


def test_explicit_view_is_authoritative_and_move_conflicts_are_rejected():
    tl,layout,design=scene_inputs()
    shot=design["scenes"]["Proto looks"]["shots"][0]
    assert videodesign.emit_sheet(tl,layout,design)["scenes"]["Proto looks"]["shots"][0]["camera"]["viewBox"] == shot["view"]
    with pytest.raises(ValueError,match="one camera move"):
        videocamera.move_camera({"viewBox":[0,0,100,100],"push_to":[0,0,90,90]},"push")
    with pytest.raises(ValueError,match="unknown camera preset"):
        videocamera.move_camera({"viewBox":[0,0,100,100]},"wiggle")


def test_semantic_gaze_targets_resolve_from_measured_head_positions():
    tl,layout,design=scene_inputs()
    design["sets"]["proto_stage"]["characters"]["kristina"]["gaze"]={"target":"friend"}
    design["scenes"]["Proto looks"]["cues"]=[{"beat":2,"actor":"kristina","gaze":"camera"}]
    scene=videodesign.emit_sheet(tl,layout,design)["scenes"]["Proto looks"]
    assert scene["shots"][0]["cast"][0]["gaze"]["x"]>0
    assert next(c for c in scene["cues"] if c["channel"]=="gaze")["value"]=={"cam":1}
    design["sets"]["proto_stage"]["characters"]["kristina"]["gaze"]="missing_door"
    with pytest.raises(ValueError,match="missing_door"):
        videodesign.emit_sheet(tl,layout,design)


def test_short_snap_cannot_hide_a_long_static_hold():
    import videogates
    from test_preproduction import shots_with
    scene=shots_with([{"t0":0.0}],12,push=True)
    scene["shots"][0]["camera"]["move_duration"]=.22
    result=videogates.rhythm(scene,{"static_warn_s":4,"static_block_s":7,"shot_min_s":.8})
    assert any(f["severity"]=="block" for f in result)


def test_continuity_gate_detects_a_reset_after_carried_push():
    shots=[{"id":"a","head_height":64,"camera":{"viewBox":[0,0,1000,600],"push_to":[0,0,900,540]}},
           {"id":"b","head_height":64,"zoom_continuity":True,"camera":{"viewBox":[0,0,1000,600]}}]
    assert videocamera.continuity_errors(shots)
    shots[1]["camera"]["viewBox"]=[0,0,900,540]
    assert not videocamera.continuity_errors(shots)


def test_group_framing_uses_output_aspect_and_preserves_both_heads():
    tl,layout,design=scene_inputs()
    layout['size']=[720,1280]
    sh=design['scenes']['Proto looks']['shots'][0]
    sh.pop('view');sh['subjects']=['kristina','friend']
    report={};sheet=videodesign.emit_sheet(tl,layout,design,report)
    cam=sheet['scenes']['Proto looks']['shots'][0]['camera']['viewBox']
    assert cam[2]/cam[3]==pytest.approx(9/16,abs=.001)
    assert not report.get('problems')


def test_unknown_camera_frame_is_not_silently_substituted():
    with pytest.raises(ValueError,match='unknown camera frame'):
        videodesign._camera('typo',(0,0),{'frames':{'close':{'w':500}}},None)


@pytest.mark.parametrize('aspect',[16/9,9/16])
def test_insert_targets_object_width_and_preserves_aspect(aspect):
    view=videocamera.object_camera([50,100,80,30],aspect,WORLD)['viewBox']
    assert 80/view[2]==pytest.approx(.6)
    assert view[2]/view[3]==pytest.approx(aspect)


def test_portrait_group_uses_native_window_zoom_baseline():
    boxes = [[380,240,80,380], [580,240,80,380]]
    camera = videodesign.subjects_camera(boxes, 'wide', (1280,720), aspect=9/16)
    assert camera['viewBox'][2] == pytest.approx(405)
    assert camera['viewBox'][3] == pytest.approx(720)
    for x,y,w,h in boxes:
        cx,cy,cw,ch = camera['viewBox']
        assert cx <= x and x+w <= cx+cw and cy <= y and y+h <= cy+ch


def test_framing_validation_measures_the_same_overridden_pose_as_the_camera():
    tl,layout,design=scene_inputs();layout['size']=[1080,1920]
    design['scenes']['Proto looks']['shots']=[{'id':'posed','beats':[1,2],'frame':'close','focus':'kristina','subjects':['kristina'],'cast':[{'id':'kristina','pose':'reach_side','pose_override':{'head':{'tilt':.1}}}]}]
    report={};sheet=videodesign.emit_sheet(tl,layout,design,report)
    assert not report.get('problems')
    assert report['shots']['Proto looks']['posed']['kristina']==report['cast']['Proto looks']['posed']['kristina']
