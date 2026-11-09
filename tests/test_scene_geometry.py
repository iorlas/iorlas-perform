"""Scene placement uses the drawing rig's character dimensions, not a fixed fallback."""
import json
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
import videoscene
import videodesign

STAGE = {'H': 500, 'floor': 620}


def actor(look='kristina', **char):
    return {'id': look, 'rig': 'proto@0.1.0', 'char': {'look': look, 'body': 'adult_f', **char}}


@pytest.mark.parametrize('look,body,height,scale', [
    ('paper', 'adult_m', 1, 1), ('kristina', 'adult_f', 1, 1.25),
    ('friend', 'adult_f', .95, .8), ('paper', 'child', 1.2, 1.5),
])
def test_each_character_stands_on_the_stage_floor(look, body, height, scale):
    a = actor(look, body=body, height=height)
    spec = {'x': .8, 'scale': scale}
    placed = videoscene.place_character(a, a['rig'], spec, {}, {}, STAGE)
    dim = videoscene.character_geometry(a, spec)['dim']
    assert placed['pose'] == 'stand'
    assert placed['offset'][0] == 400
    assert placed['offset'][1] + dim['floor'] == pytest.approx(STAGE['floor'], abs=.5)
    assert dim['floor'] < 612 * scale * height  # the former missing-dimension fallback


def test_height_and_actor_scale_are_applied_once_and_spec_scale_wins():
    base = videoscene.character_geometry(actor(), {})['dim']
    taller = actor(height=1.4)
    taller['scale'] = 2
    dim = videoscene.character_geometry(taller, {'scale': .75})['dim']
    for key in ('floor', 'hipY', 'ankleY', 'UA', 'FA'):
        assert dim[key] == pytest.approx(base[key] * 1.4 * .75)


def test_seated_hips_use_the_character_height_and_the_real_sit_pose():
    a = actor('friend', height=.95)
    a['scale'] = 1.25
    a['pose'] = 'stand'  # a seated set chooses sit over an actor's standing default
    spec = {'seated_on': 'bench'}
    placed = videoscene.place_character(a, a['rig'], spec, {'bench': {'cx': 800}}, {'bench': {'seat_h': .32}}, STAGE)
    dim = videoscene.character_geometry(a, spec)['dim']
    assert placed['pose'] == 'sit' and placed['seated_pose'] and placed['seated']
    assert placed['offset'][0] == 800
    assert placed['offset'][1] + dim['hipY'] == pytest.approx(460, abs=.5)
    assert dim['floor'] < videoscene.character_geometry(a, {})['dim']['floor']


def test_nested_pose_overrides_are_merged_before_measuring():
    a = actor()
    a['pose_override'] = {'legs': {'mode': 'sit'}}
    geom = videoscene.character_geometry(a, {'pose_override': {'legs': {'spread': .4}}})
    assert geom['seated_pose']


def test_hand_targets_use_head_units_for_proto_and_pixels_for_fixed_rigs():
    a = actor(height=1.2)
    dim = videoscene.character_geometry(a, {'scale': .8})['dim']
    offset = [400, 200]
    obj = {'id': 'table', 'cx': 400, 'top': 280, 'w': 40}
    hands = videoscene.hand_targets(offset, dim, obj, 'kristina')
    for side, key in ((-1, 'L'), (1, 'R')):
        assert hands[key]['h'][0] * dim['hand_unit'] + offset[0] == pytest.approx(400 + side * 12, abs=.01)
        assert hands[key]['h'][1] * dim['hand_unit'] + offset[1] == pytest.approx(276, abs=.01)
    old = videoscene.rig_dim('vadik@1.2.0')['dim']
    assert videoscene.hand_targets([0, 0], old, {'id': 'table', 'cx': 0, 'top': 150, 'w': 80}, 'vadik')['L']['h'] == [-24, 146]
    fixed = videoscene.character_geometry({'rig': 'vadik@1.2.0'}, {'scale': .5})['dim']
    assert videoscene.hand_targets([0, 0], fixed, {'id': 'table', 'cx': 0, 'top': 77, 'w': 40}, 'vadik')['L']['h'] == [-24, 146]


def test_frozen_rig_standing_and_seated_offsets_are_preserved():
    a = {'id': 'vadik', 'rig': 'vadik@1.2.0'}
    dim = videoscene.rig_dim(a['rig'])['dim']
    assert videoscene.place_character(a, a['rig'], {}, {}, {}, STAGE)['offset'][1] == round(620 - dim.get('floor', dim.get('ankleY', 592) + 20))
    assert videoscene.place_character(a, a['rig'], {'seated_on': 'chair'}, {'chair': {'cx': 50}}, {'chair': {'seat_h': .3}}, STAGE)['offset'] == [50, round(470-dim['hipY'])]


def scene_inputs():
    layout = json.loads((ROOT / 'video/layout.json').read_text())
    layout['cast']['friend'] = {'id': 'friend', 'rig': 'friend@1.0.2'}
    design = json.loads((ROOT / 'video/engine/demo/proto.design.json').read_text())
    timeline = {'entries': [{'turn': 1, 'voice': 'kristina', 'text': 'Привет.', 'start': 0, 'end': 2},
                            {'turn': 2, 'voice': 'friend', 'text': 'Привет.', 'start': 2, 'end': 4}],
                'scenes': [{'title': 'Proto looks', 'turns': [1, 2]}]}
    return timeline, layout, design


def test_design_emits_both_real_looks_and_repositions_a_shot_scale_override():
    timeline, layout, design = scene_inputs()
    design['scenes']['Proto looks']['shots'][0]['cast'][1] = {'id': 'friend', 'scale': .8}
    sheet = videodesign.emit_sheet(timeline, layout, design)
    scene = sheet['scenes']['Proto looks']
    assert {a['id']: a['char']['look'] for a in scene['actors']} == {'kristina': 'kristina', 'friend': 'friend'}
    for entry in scene['shots'][0]['cast']:
        a = next(a for a in scene['actors'] if a['id'] == entry['id'])
        dim = videoscene.character_geometry(a, entry)['dim']
        assert entry['offset'][1] + dim['floor'] == pytest.approx(620, abs=.5)


def test_using_a_different_characters_look_is_still_rejected():
    timeline, layout, design = scene_inputs()
    design['cast']['kristina']['char']['look'] = 'vadik'
    with pytest.raises(ValueError, match='no stand-ins'):
        videodesign.emit_sheet(timeline, layout, design)
