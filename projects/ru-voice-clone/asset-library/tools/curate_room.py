"""Save the inspected choices as reusable design records, separately from sources.

Default stages the selection catalog. --freeze writes immutable baseline snapshots
after the in-scene review. It never labels a session's choice as owner-approved.
"""
import argparse
import hashlib
import json
from pathlib import Path

LIB=Path(__file__).resolve().parents[1]
ROOT=LIB.parent
source={r['id']:r for r in json.loads((LIB/'catalog/nas-visual.json').read_text())['assets']}
previews={r['id']:r['preview'] for r in json.loads((ROOT/'worlds/asset-catalog/catalog.json').read_text())['assets']}
adapt=json.loads((LIB/'catalog/room-adaptations.json').read_text())
pantry=json.loads((LIB/'catalog/pantry-adaptation.json').read_text())
choices=[];annotations={}
def choose(asset,slug,kind,name,analogy,features=(),geometry=None,**extra):
    item=source.get(asset,{})
    geometry=geometry or item
    row={'id':'film.'+slug+'.v1','kind':kind,'name':name,'aliases':[kind,name.lower(),slug],'features':list(features),'appearance':{'description':name,'analogy':analogy,'materials':'Original textured source materials; declared architectural adaptations only','condition':'Lived-in domestic room, no branding added'},'dimensions_m':geometry['dimensions_m'],'private_glb':geometry['private_glb'],'glb_sha256':geometry['glb_sha256'],'pivot':'bottom_center','front':'+Z','color_slots':[],'review_status':'reusable','review':{'by':'session','authority':'User requested selection and reusable baselines, 2026-11-09','owner_approved':False,'evidence':previews.get(asset,{}),'notes':geometry.get('adaptation','Inspected rendered source preview against the scene brief')},'provenance':{'author':'ITHappy Studios' if item else 'Project-authored geometry','source':item.get('source','asset-library/tools/adapt_room.py'),'source_asset':asset,'source_sha256':item.get('source_sha256'),'license':'ITHappy One-Time Purchase' if item else 'project-owned','license_url':item.get('license_url')},'planar_axes':geometry.get('planar_axes',[]),**extra}
    choices.append(row)
    row['review']['final_scene_evidence']='worlds/do-vesny/godot-poc/renders/cinematic-review.png'
    row['review']['simultaneous_geometry_evidence']='worlds/do-vesny/godot-poc/renders/workspace-review.png'
    if item:annotations[asset]={'name':name,'description':analogy,'baseline':row['id']}
    return row

choose('ithappy.Interior_Realistic.floor_002','timber-floor','floor','Aged dark timber plank floor','Real timber plank texture at its source scale, tiled and trimmed to an 8×6m room',['timber','planks'],adapt['timber-floor-v1'])
choose('ithappy.Interior_Realistic.wall_003','north-wall','wall','Plaster wall with real window opening','A full-thickness apartment wall with a correctly sized aperture, not a window pasted over a solid wall',['plaster','window-aperture'],adapt['north-wall-v1'])
choose('ithappy.Interior_Realistic.wall_003','west-wall','wall','Plain side plaster wall','A full-thickness west wall matched to the room height',['plaster'],adapt['west-wall-v1'])
choose('ithappy.Interior_Realistic.window_002','cross-window','window','White cross-mullioned apartment window','A white domestic four-pane window with real translucent glass and a projecting sill',['four-panes','sill'],adapt['cross-window-v1'])
choose('project-authored','sectional-radiator','radiator','Nine-section enamelled cast-iron radiator','An old cast-iron apartment radiator, paired rounded tubes, manifolds and a visible shut-off valve',['nine-sections','valve'],adapt['sectional-radiator-v1'])
table=choose('ithappy.Interior_Realistic.kitchen_table_003','wood-table','table','Solid four-legged timber writing table','The selected plain rectangular wooden kitchen table, repurposed as a writing table',['four-legs','rectangular-top'])
w,h,d=table['dimensions_m'];table['surfaces']={'top':{'origin_m':[0,h,0],'size_m':[w-.05,d-.05]}};table['clearance_under_m']=h-.16
choose('ithappy.Interior_Realistic.prop_010','smartphone','phone','Dark slab smartphone with camera cluster','A contemporary black smartphone with a thick protective case, lying flat on the tabletop',['smartphone','camera-cluster'])
choose('ithappy.Interior_Realistic.prop_021','ceramic-mug','mug','Plain grey handled ceramic mug','An unmarked large ceramic mug with a round opening and a proper handle',['handle','open-rim'])
choose('ithappy.Interior_Realistic.prop_040','clothbound-book','book','Closed brown clothbound hardback','A single closed hardback with visible page block and dark brown cover',['closed','page-block'])
choose('ithappy.Interior_Realistic.chair_028','timber-chair','chair','Timber ladder-back kitchen chair','A straight four-legged wooden chair with slatted back and seat, not a stool or swivel chair',['four-legs','backrest'])
cupboard=choose('ithappy.Interior_Realistic.cupboard_006','pantry','cupboard','Articulated single-door wooden pantry','A narrow dark timber pantry with an original left handle and right hinge, two original lower drawers and two added upper shelves',['right-hinge','left-handle','two-shelves'],pantry,surfaces=pantry['surfaces'],anchors={'handle_closed_m':pantry['grip_anchor_m']},hinge_node='DoorHinge',grip_node='GripTarget',interior_m=[.49,1.50,.48])
cupboard['recipe']=[{'shape':'svg','name':'label','parent':'door','position_m':[-.35,2.15,.045],'file':'res://assets/door-label.svg','pixel_size':.0008}]
choose('ithappy.Interior_Realistic.prop_034','lidded-jar','jar','Small preserving jar with timber lid','A small pale cylindrical storage jar with a separate flat wooden lid',['cylindrical','lid'])
choose('ithappy.Casual_Food.kefir_002','dairy-carton','carton','Blue-and-white capped dairy carton','An unbranded gable-top dairy carton with a screw cap; a concrete household food package',['paper','carton','cap'])
choose('ithappy.Interior_Realistic.sofa_003','upholstered-sofa','sofa','Brown upholstered sofa','A low brown sofa with shaped arms and individual upholstered cushions',['upholstered'])
side=choose('ithappy.Interior_Realistic.coffee_table_017','round-side-table','side-table','Round pale-grey table on splayed painted legs','A small round-to-oval pale-grey tabletop on light painted splayed legs',['round-top'])
w,h,d=side['dimensions_m'];side['surfaces']={'top':{'origin_m':[0,h,0],'size_m':[w*.65,d*.65]}}
parser=argparse.ArgumentParser();parser.add_argument('--freeze',action='store_true');args=parser.parse_args()
for row in choices:
 file=Path(row['private_glb']);assert file.is_file() and hashlib.sha256(file.read_bytes()).hexdigest()==row['glb_sha256']
 if args.freeze:
  target=LIB/'baselines'/(row['id']+'.json');target.parent.mkdir(exist_ok=True)
  text=json.dumps(row,indent=2)+'\n'
  if target.exists() and target.read_text()!=text:raise ValueError('Frozen baseline changed: '+row['id']+'; create a new version')
  target.write_text(text)
index=LIB/'catalog/reusable.json'
other=json.loads(index.read_text())['assets'] if index.exists() else []
selected_ids={row['id'] for row in choices}
other=[row for row in other if row['id'] not in selected_ids]
index.write_text(json.dumps({'schema':'object-baselines/1','assets':choices+other},indent=2)+'\n')
(ROOT/'worlds/asset-catalog/annotations.json').write_text(json.dumps(annotations,indent=2)+'\n')
print('Reusable selections',len(choices),'frozen',args.freeze)
