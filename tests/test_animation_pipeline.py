"""Authored gaze survives placement, cue compilation and scene timing."""
import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
import videoplan
import videogates


def test_gaze_cues_keep_their_start_time_and_placement_defaults():
    spec = importlib.util.spec_from_file_location('office_demo', ROOT / 'video/engine/demo/build_office.py')
    demo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(demo)
    timeline, layout, design = demo.inputs()
    design['sets']['office_review']['characters']['palych']['gaze'] = {'x': -.2, 'y': .1}
    design['scenes']['Office looks']['cues'].append({'beat': 2, 'actor': 'palych', 'gaze': {'x': .8}, 'blend': .4})
    sheet = demo.videodesign.emit_sheet(timeline, layout, design)
    cast = sheet['scenes']['Office looks']['shots'][0]['cast']
    assert next(c for c in cast if c['id'] == 'palych')['gaze'] == {'x': -.2, 'y': .1}
    group = videoplan.segment(timeline, sheet)[0]
    shots = videoplan.resolve_scene(group, sheet, (16000, [0] * 96000))['shots']
    gaze = next(t for t in shots['tracks'] if t['channel'] == 'gaze')
    assert gaze['actor'] == 'palych' and gaze['blend'] == .4
    assert gaze['keys'] == [{'t': 1.5, 'value': {'x': .8}}]
    assert (1.5, "gaze") in videogates.events(shots)
