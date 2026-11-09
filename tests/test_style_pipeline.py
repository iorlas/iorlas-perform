import importlib.util
import json
import subprocess
import sys
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'scripts'))
import videoscene


def test_standalone_style_fallback_is_synchronized():
    subprocess.run([sys.executable,str(ROOT/'scripts/sync_proto_styles.py'),'--check'],check=True)


def test_world_default_reaches_scene_measurement_and_an_explicit_style_wins():
    world={'world_id':'storybook','worlds':{'storybook':{'default_style':'cute'}}}
    a={'rig':'proto@0.1.0','world':world,'char':{'look':'paper'}}
    cute=videoscene.character_geometry(a,{})['dim']['floor']
    real=videoscene.character_geometry({**a,'char':{'look':'paper','style':'real'}},{})['dim']['floor']
    assert cute<real
    st=videoscene.place_character(a,a['rig'],{}, {}, {}, {'H':500,'floor':620})
    assert abs(st['offset'][1]+cute-620)<=.5


def test_scene_hand_tint_inheritance_and_explicit_clear():
    spec=importlib.util.spec_from_file_location('office_demo', ROOT/'video/engine/demo/build_office.py')
    demo=importlib.util.module_from_spec(spec);spec.loader.exec_module(demo)
    timeline,layout,design=demo.inputs()
    design['hand_tint']='#7599bb'
    design['sets']['office_review']['characters']['stas']['hand_tint']=None
    design['scenes']['Office looks']['shots'][0]['cast'][0]={'id':'palych','hand_tint':'#bc9988'}
    sheet=demo.videodesign.emit_sheet(timeline,layout,design)
    cast=sheet['scenes']['Office looks']['shots'][0]['cast']
    assert cast[0]['hand_tint']=='#bc9988' and cast[1]['hand_tint'] is None
