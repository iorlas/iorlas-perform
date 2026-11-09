import copy
import json
import sys
from pathlib import Path
import pytest
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
import videoprops
import videoscene
import videodesign
from test_scene_geometry import scene_inputs

STAGE={'H':500,'floor':620,'m_px':200}


def objects():
    return [
     {'id':'table','registry':'table','place_m':{'x':2},'from':'invented'},
     {'id':'cup','registry':'mug','place_m':{'on':'table','centered_on':'table'},'from':'invented'},
     {'id':'door','registry':'door','place_m':{'x':4},'from':'invented'},
     {'id':'clock','registry':'clock','place_m':{'x':3},'clock':'02:40','from':'invented'}]


def test_all_24_registry_types_have_real_state_sprites_and_metric_anchors():
    registry=videoprops.registry();assert len(registry)==24
    for name,entry in registry.items():
        d,w,h=videoprops.metric_object({'id':name,'registry':name},STAGE,videoscene._world_context(None))
        assert d['state'] in entry['states'] and set(d['sprites'])==set(entry['states'])
        assert w>0 and h>0 and all(svg for svg in d['sprites'].values())
        assert 'support' in d['anchors_rel']


def test_metric_geometry_and_layer_parallax_scale_once():
    solved=videoscene.solve_objects(objects(),STAGE)
    assert solved['table']['w']==240 and solved['table']['h']==150
    assert solved['cup']['h']==20 and solved['cup']['bottom']==solved['table']['top']
    near=videoscene.solve_objects([{'id':'cup','registry':'mug','depth_layer':'fg','place_m':{'x':2}}],STAGE)['cup']
    assert near['h']==pytest.approx(23)
    assert solved['clock']['bottom']==pytest.approx(620-1.4*200)
    with pytest.raises(ValueError,match='stage.m_px'):
        videoscene.solve_objects(objects(),{'H':500,'floor':620})


def test_metric_proto_defaults_share_the_head_to_metre_chain():
    a={'id':'paper','rig':'proto@0.1.0','char':{'look':'paper','height':1.2}}
    placed=videoscene.place_character(a,a['rig'],{'x_m':2},{},{},STAGE)
    dim=videoscene.character_geometry(a,placed)['dim']
    assert placed['scale']==pytest.approx(200*.25/64)
    assert dim['hand_unit']==pytest.approx(200*.25*1.2)
    assert placed['offset'][0]==400
    assert placed['offset'][1]+dim['floor']==pytest.approx(620,abs=.5)


def test_ownership_and_state_persist_but_conflicting_hands_and_undeclared_release_fail():
    solved=videoscene.solve_objects(objects(),STAGE);defs=videoprops.definitions({'set':solved});actors={'a','b'}
    first=videoprops.advance({}, {'cup':{'owner':'a:R'}},defs,actors,{})
    second=videoprops.advance(first,{},defs,actors,{})
    assert second==first and second is not first
    with pytest.raises(ValueError,match='requires location'):
        videoprops.advance(second,{'cup':{'owner':None}},defs,actors,{})
    with pytest.raises(ValueError,match='handoff'):
        videoprops.advance(second,{'cup':{'owner':'b:L'}},defs,actors,{})
    handoff=videoprops.advance(second,{'cup':{'owner':'b:L','handoff':True}},defs,actors,{})
    assert handoff['cup']['owner']['actor']=='b'
    with pytest.raises(ValueError,match='no hand grip'):
        videoprops.advance(second,{'door':{'owner':'a:L'}},defs,actors,{})
    clone={**defs,'cup2':{**defs['cup'],'id':'cup2'}}
    with pytest.raises(ValueError,match='both occupy'):
        videoprops.advance(first,{'cup2':{'owner':'a:R'}},clone,actors,{})
    released=videoprops.advance(first,{'cup':{'owner':None,'location':{'on':'table','dx_m':.2}}},defs,actors,{})
    placed=videoprops.placed_snapshot(released,solved,defs,STAGE)
    assert placed['cup']['at']==pytest.approx([428,450])


def test_clock_reversal_and_unknown_screen_are_reported_before_render():
    defs=videoprops.definitions({'set':videoscene.solve_objects(objects(),STAGE)})
    first=videoprops.advance({}, {},defs,set(),{})
    with pytest.raises(ValueError,match='clock continuity'):
        videoprops.advance(first,{'clock':{'clock':'02:39'}},defs,set(),{})
    later=videoprops.advance(first,{'clock':{'clock':'02:41'}},defs,set(),{})
    assert later['clock']['clock']=='02:41'
    earlier=videoprops.advance(later,{'clock':{'clock':'01:00','time_jump':True}},defs,set(),{})
    assert earlier['clock']['clock']=='01:00'
    with pytest.raises(ValueError,match='unknown screen'):
        videoprops.advance(first,{'cup':{'screen':'missing'}},defs,set(),{})


def test_compiler_carries_owned_props_and_auditor_detects_an_unintended_reset():
    tl,layout,design=scene_inputs();design['stage']=STAGE
    design['sets']['proto_stage']['objects']=objects()
    design['scenes']['Proto looks']['shots']=[
      {'id':'a','beats':[1],'frame':'medium','cast':['kristina'],'prop_state':{'cup':{'owner':'kristina:R'},'door':'open'}},
      {'id':'b','beats':[2],'frame':'medium','cast':['kristina']}]
    sheet=videodesign.emit_sheet(tl,layout,design);shots=sheet['scenes']['Proto looks']['shots']
    assert shots[1]['prop_state']['cup']['owner']=={'actor':'kristina','hand':'R'}
    assert shots[1]['cast'][0]['pose_override']['R']['hand']=='grip'
    scene={'actors':[],'known_actors':['kristina'],'props':sheet['props'],'screens':{},'shots':[dict(s,t0=i*2) for i,s in enumerate(shots)]}
    assert not videoprops.audit_scene(scene)[0]
    scene['shots'][1]['prop_state']['door']['state']='shut'
    assert any('resets' in r['message'] for r in videoprops.audit_scene(scene)[0])


def test_av_sync_requires_sound_and_visible_matching_picture():
    scene={'fps':30,'sound_events':[{'sfx':'slam','t':2}], 'sets':{'s':{'props':[{'id':'door'}]}},'shots':[
      {'id':'a','t0':0,'set':'s','camera':{},'prop_state':{'door':{'state':'open'}}},
      {'id':'b','t0':2,'set':'s','camera':{},'prop_state':{'door':{'state':'shut'}}}],
      'sync':[{'t':2,'sfx':'slam','picture':{'type':'prop_state','prop':'door','state':'shut'}}]}
    assert not videoprops.sync_errors(scene)
    scene['sound_events'][0]['t']=2.2
    assert videoprops.sync_errors(scene)
    scene['sound_events'][0]['t']=2;scene['shots'][1]['prop_state']['door']['visible']=False
    assert videoprops.sync_errors(scene)


def test_metric_seating_aligns_body_contact_and_feet_together():
    a={'id':'person','rig':'proto@0.1.0','char':{'look':'paper'}}
    raw=[{'id':'chair','registry':'chair','place_m':{'x':2}}]
    objs=videoscene.solve_objects(raw,STAGE)
    placed=videoscene.place_character(a,a['rig'],{'seated_on':'chair'},objs,{'chair':raw[0]},STAGE)
    geom=videoscene.character_geometry(a,placed)
    assert placed['offset'][1]+geom['dim']['floor']==pytest.approx(620,abs=.5)
    assert placed['offset'][1]+geom['dim']['hipY']+geom['dim']['seat_offset']==pytest.approx(objs['chair']['anchors']['seat'][1],abs=.5)


def test_custom_metric_vectors_are_retained_on_svg_background_sets(tmp_path):
    from test_scene_geometry import scene_inputs
    import videodesign
    tl,layout,design=scene_inputs();src=tmp_path/'set.svg';src.write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
    design['sets']={'room':{'svg_file':str(src.with_suffix('')),'m_px':200,'characters':{'kristina':{'x_m':2},'friend':{'x_m':3}},'objects':[{'id':'glowing_panel','size_m':[.5,1.5],'place_m':{'x':4},'from':'invented','emissive':True,'svg':'<rect width="100" height="300" fill="#ffd597"/>'}]}}
    design['scenes']['Proto looks']['set']='room'
    sheet=videodesign.emit_sheet(tl,layout,design)
    panel=sheet['sets']['room']['props'][0]
    assert panel['id']=='glowing_panel' and panel['w']==100 and panel['h']==300
    assert panel['emissive'] is True and panel['metric'] is True
