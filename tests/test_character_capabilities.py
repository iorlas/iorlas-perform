import json
import subprocess
import sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
import videocapability
from test_scene_geometry import scene_inputs


def test_capabilities_are_synchronized_with_loaded_renderer():
    subprocess.run([sys.executable,str(ROOT/'scripts/sync_proto_capabilities.py'),'--check'],check=True)


def test_authoring_uses_per_look_poses_and_expressions():
    female=videocapability.rig_facts('proto@0.1.0','kristina')
    paper=videocapability.rig_facts('proto@0.1.0','paper')
    mama=videocapability.rig_facts('proto@0.1.0','mama')
    assert 'walk_f7' in female['poses'] and 'walk_f7' not in paper['poses']
    assert 'stand_side' in mama['poses'] and 'stand_side' in paper['poses']
    assert 'worried_mom' in mama['expressions']
    assert videocapability.rig_facts('proto@0.1.0','typo')['missing_look']=='typo'


def test_capability_checker_reports_a_requested_unsupported_pose_early():
    facts={'paper':videocapability.rig_facts('proto@0.1.0','paper')}
    rows=[]
    videocapability._pose('paper','walk_f2','shot',facts,{'paper':{'rig':'proto@0.1.0'}},lambda *a:rows.append(a),False)
    assert rows[0][3]=='gap'


def test_registered_subject_is_available_on_a_drawn_svg_set(tmp_path):
    import scenario
    src=tmp_path/'room.svg';src.write_text('<svg xmlns="http://www.w3.org/2000/svg"/>')
    design={'cast':{},'sets':{'room':{'svg_file':str(src.with_suffix('')),'objects':[{'id':'phone','registry':'phone'}]}},'scenes':{'Room':{'set':'room','shots':[{'id':'a','subjects':['phone']} ]}}}
    rows=videocapability.check(scenario.parse('narrator: test'),design,{'cast':{}})
    assert not [r for r in rows if r['kind']=='subject' and r['status']=='gap']
    design['sets']['room']['objects']=[{'id':'phone','size':[.1,.2]}]  # legacy boxes are not staged on drawn backgrounds
    rows=videocapability.check(scenario.parse('narrator: test'),design,{'cast':{}})
    assert any(r['kind']=='subject' and r['status']=='gap' for r in rows)
