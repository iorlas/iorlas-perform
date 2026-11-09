"""Validate the source/continuity/metric asset link before capturing this POC."""
import json
import os
import math
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parent
plugin=Path(os.environ.get('PERFORM_CHECKOUT','/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale'))
sys.path.insert(0,str(plugin/'scripts'))
import storyobjects
import videofilm
from compile_scene import compile_scene

compile_scene(check=True)

doc=storyobjects.read(ROOT/'room.objects.yaml')
objects=json.loads((ROOT/'objects.resolved.json').read_text())['objects']
spaces={item['id']:item['placement'].get('space','room') for item in objects}
for item in objects:
    if doc['entities'].get(item['id'],{}).get('use')!=item['baseline']:
        raise ValueError('Story and metric scene disagree about baseline '+item['id'])
    placement=item['placement']
    if placement.get('parent') and spaces[item['id']]!=spaces[placement['parent']]:
        raise ValueError('Parent cannot cross render spaces: '+item['id'])
    expected_location=({'relation':'on','target':placement['parent'],'surface':placement.get('surface','top')}
                       if placement['relation']=='on' else {'relation':'at','target':placement.get('space','room')})
    if doc['initial'][item['id']]['location']!=expected_location:
        raise ValueError('Story and metric scene disagree about support/location '+item['id'])
expected={item['id'] for item in objects}|{'room','impossible_room','outside','anton'}
if set(doc['entities'])!=expected:
    raise ValueError('Story and metric scene entity coverage differs')
film=json.loads((ROOT/'room.film.json').read_text())
timeline=videofilm.timeline(film,source_dir=ROOT)
if film['frames']!=360 or film['fps']!=30:
    raise ValueError('This authored Godot performance is 360 frames at 30fps')
camera=json.loads((ROOT/'camera.json').read_text())
edge=0
ids=set()
for shot in camera['shots']:
    if shot['f0']!=edge or shot['f1']<=shot['f0'] or shot['id'] in ids or not shot.get('intent'):
        raise ValueError('Cinematic shots need unique IDs, motivation and contiguous frame coverage')
    if not 8<=shot['lens_mm']<=200:
        raise ValueError('Unsupported lens range')
    for field in ['eye','target']:
        if len(shot[field])!=3 or not all(math.isfinite(v) for v in shot[field]):
            raise ValueError('Invalid cinematic camera transform')
    ids.add(shot['id']);edge=shot['f1']
if edge!=film['frames'] or camera['fps']!=film['fps']:
    raise ValueError('Camera plan must cover the film at its authored frame rate')
performance=json.loads((ROOT/'performance.json').read_text())
target=next(item for item in objects if item['id']==performance['actor']['reach']['object'])
if performance['actor']['reach']['anchor'] not in target.get('anchors',{}):
    raise ValueError('Reach anchor missing on the selected baseline')
grip=target['anchors'][performance['actor']['reach']['anchor']]
if abs(target['world_position_m'][2]+grip[2]-performance['actor']['path']['to'][1])>1e-5:
    raise ValueError('Side-walk actor plane does not meet the declared grip target')
door=next(item for item in objects if item['id']==performance['door']['object'])
if not door.get('hinge_node'):
    raise ValueError('Selected door baseline has no articulated hinge')
if performance['actor']['reach']['contact_f1']>performance['door']['f0']:
    raise ValueError('Door starts rotating during the declared stationary contact hold')
(ROOT/'renders/object-story-report.json').write_text(json.dumps(timeline['object_continuity'],ensure_ascii=False,indent=2)+'\n')
print('PASS: source, entity coverage, baseline/support identity, remote sightlines, door state, frame-bound beats and cinematic camera plan')
