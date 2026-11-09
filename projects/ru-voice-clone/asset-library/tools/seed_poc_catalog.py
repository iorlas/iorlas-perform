"""Author the initial POC baselines; does not promote candidates to accepted art."""
import json
from pathlib import Path

LIB=Path(__file__).resolve().parents[1]
rows=[]
def part(at,size,color,shape='box',name='',parent=''):
    return {'shape':shape,'position_m':at,'size_m':size,'color':color,'name':name,'parent':parent}
def base(id,kind,name,analogy,dims,parts,features=(),**extra):
    row={'id':'paper.'+id+'.v1','kind':kind,'name':name,'aliases':[kind,id,name.lower()],'features':list(features),'appearance':{'analogy':analogy,'silhouette':name,'materials':'Matte paper-like muted surfaces; visible thickness and joints','condition':'Lightly worn, domestic interior'},'dimensions_m':dims,'pivot':'bottom_center','front':'+Z','review_status':'candidate','provenance':{'author':'Project-authored procedural geometry','license':'project-owned','source':'asset-library/tools/seed_poc_catalog.py'},'recipe':parts,'color_slots':sorted({p['color'] for p in parts if 'color' in p}),**extra}
    rows.append(row)
    return row

base('floor','floor','Painted timber plank floor','Worn painted floorboards in an older Russian apartment',[8,.16,6],
 [part([0,-.08,0],[8,.16,6],'657572')]+[part([-4+i*.5,.002,0],[.009,.003,6],'52635f') for i in range(17)],['planks'])
base('wall','wall','Plain plaster wall','A painted interior plaster wall with a dark timber skirting board',[8,3.2,.16],[part([0,1.6,0],[8,3.2,.16],'99aaa5'),part([0,.09,.12],[8,.18,.07],'536963')],['skirting'])
base('window','window','Cross-mullioned blue window','An old timber double window, four blue panes, broad sill',[1.8,1.5,.35],[part([0,.75,0],[1.65,1.36,.16],'3c535a'),part([0,.75,.10],[1.43,1.13,.025],'688fa4'),part([0,.75,.14],[.055,1.16,.06],'c5c8b4'),part([0,.75,.14],[1.48,.055,.06],'c5c8b4'),part([0,.04,.16],[1.8,.1,.35],'c5c8b4')],['four-panes','sill'])
base('radiator','radiator','Nine-section radiator','An old cast-iron domestic radiator under the window',[1.4,.68,.16],[part([-.62+i*.15,.34,0],[.095,.68,.16],'bac1b3') for i in range(9)],['nine-sections'])
base('table','table','Small rectangular writing table','A plain four-legged wooden apartment desk with a thick rectangular top',[1,.805,.68],[part([0,.76,0],[1,.09,.68],'b29970')]+[part([x,.36,z],[.055,.72,.055],'6f7563') for x in [-.4,.4] for z in [-.25,.25]],['four-legs','rectangular-top'],surfaces={'top':{'origin_m':[0,.805,0],'size_m':[1,.68]}},clearance_under_m=.70)
base('chair','chair','Straight-backed timber chair','A modest Soviet-style kitchen chair, flat seat and solid backrest',[.46,1.115,.48],[part([0,.46,0],[.46,.065,.48],'a38b64'),part([0,.79,.22],[.46,.65,.055],'a38b64')]+[part([x,.22,z],[.045,.44,.045],'646c5c') for x in [-.18,.18] for z in [-.17,.18]],['four-legs','backrest'])
base('mug','mug','Plain ceramic tumbler','A small unmarked cream ceramic drinking tumbler',[.15,.17,.15],[part([0,.085,0],[.075,.17,.075],'d0c6aa','cylinder')],['cream','cylindrical'])
base('book','book','Closed dark notebook','A pocket-sized clothbound dark green notebook',[.24,.025,.30],[part([0,.0125,0],[.24,.025,.30],'53625e')],['closed','rectangular'])
parts=[part([0,1.05,-.36],[1.06,2.1,.08],'33433f')]
parts += [part([x,1.05,0],[.08,2.1,.78],'7f7961') for x in [-.53,.53]]
parts += [part([0,y,0],[1.12,.1,.78],'8e8568') for y in [.05,2.05]]
parts += [part([0,y,-.03],[1,.055,.67],'8e8568') for y in [.61,1.55]]
parts += [dict(part([0,1.07,-.302],[.96,1.9,.01],'a78a4a'),emission='7b5424')]
parts += [{'shape':'pivot','name':'door','position_m':[.5,0,.37]}]
parts += [part([-.5,1.05,0],[1,2.02,.055],'9d9273',parent='door')]
parts += [part([-.5,y,.035],[.82,.045,.025],'7d785f',parent='door') for y in [.2,1.9]]
parts += [part([x,1.05,.035],[.04,1.75,.025],'7d785f',parent='door') for x in [-.9,-.1]]
parts += [part([-.93,1.15,.05],[.035,.18,.045],'3e514d',name='handle',parent='door')]
parts += [{'shape':'svg','name':'label','parent':'door','position_m':[-.5,1.63,.045],'file':'res://assets/door-label.svg','pixel_size':.0011}]
base('cupboard','cupboard','Panelled timber cupboard','A narrow freestanding wooden pantry cupboard; right-hand hinge, left vertical handle, two shelves, paper warning label',[1.12,2.1,.78],parts,['right-hinge','left-handle','two-shelves'],anchors={'handle_closed_m':[-.43,1.15,.42]},interior_m=[.94,1.86,.65],surfaces={'lower_shelf':{'origin_m':[0,.6375,-.03],'size_m':[.94,.65]},'upper_shelf':{'origin_m':[0,1.5775,-.03],'size_m':[.94,.65]}})
base('jar','jar','Preserving jar','A short opaque preserving jar with a screw lid',[.24,.25,.24],[part([0,.125,0],[.12,.25,.12],'b7b49b','cylinder'),part([0,.252,0],[.125,.025,.125],'76806a','cylinder')],['cylindrical','lid'])
base('carton','carton','Small paper carton','An unbranded folded kraft-paper food carton',[.24,.23,.29],[part([0,.115,0],[.24,.23,.29],'c1ac7c')],['paper','rectangular'])
# Recognisable handset, rotary dial, finger holes and coiled cord; one compound entity.
phone=[part([0,.045,0],[.26,.09,.22],'303c3e'),part([0,.10,-.055],[.29,.045,.055],'303c3e')]
phone += [part([x,.115,-.055],[.065,.07,.075],'303c3e') for x in [-.115,.115]]
phone += [part([0,.092,.028],[.065,.009,.065],'b0ac93','cylinder'),part([0,.098,.028],[.019,.004,.019],'e1d8bd','cylinder')]
from math import sin,cos,pi
phone += [part([sin(i*pi/5)*.044,.098,.028+cos(i*pi/5)*.044],[.006,.004,.006],'303c3e','cylinder') for i in range(10)]
phone += [part([-.16+sin(i*.7)*.008,.012,-.06+i*.006],[.006,.012,.006],'303c3e','cylinder') for i in range(24)]
base('rotary-phone','telephone','Compact rotary desk telephone','Soviet VEF TA-68-type rotary desk telephone: squat trapezoid-like base, separate horizontal handset, circular finger dial and a short coiled cord; a visual analogy, not an exact branded replica',[.35,.15,.25],phone,['rotary-dial','handset','coiled-cord','desk-phone'])
inventory=json.loads((LIB/'catalog/lifesim-inventory.json').read_text())
known={
 'coffee_table_017':('side-table','Round grey-top side table','A small round-to-oval grey tabletop on splayed wooden legs, original ITHappy coffee_table_017'),
 'sofa_003':('sofa','Upholstered three-seat sofa','A low contemporary upholstered sofa with separate cushions, original ITHappy sofa_003'),
 'door_016':('door','Interior timber door','An interior wooden door with its frame and metal handle, original ITHappy door_016'),
 'carpet_019':('rug','Square domestic rug','A low square woven floor rug, original ITHappy carpet_019'),
}
for item in inventory['assets']:
 key=item['id'].split('.')[1]
 if key not in known:
  continue
 kind,name,analogy=known[key]
 rows.append({**item,'kind':kind,'name':name,'aliases':[kind,name.lower(),key],'features':[kind,'licensed-mesh'],'appearance':{'analogy':analogy,'materials':'Original pack materials, base-colour textures recovered from Unity material GUIDs','condition':'As supplied; inspect before approval'},'pivot':'bottom_center','front':'+Z','color_slots':[],'provenance':{'author':'ITHappy Studios','license':item['license'],'source':item['source'],'license_url':item['license_url']},'review_status':'candidate'})
nas=json.loads((LIB/'catalog/nas-candidates.json').read_text())
table=next(a for a in nas['assets'] if a['id']=='ithappy.kitchen_table_003')
w,h,d=table['dimensions_m']
rows.append({**table,'kind':'table','name':'Rectangular timber table from NAS','aliases':['wooden table','writing table','kitchen table','four legs'],'features':['four-legs','rectangular-top','licensed-mesh'],'appearance':{'analogy':'ITHappy kitchen_table_003: solid rectangular wood top and four straight wooden legs, repurposed as an apartment writing table','materials':'Original wood and atlas textures','condition':'As supplied'},'pivot':'bottom_center','front':'+Z','color_slots':[],'surfaces':{'top':{'origin_m':[0,h,0],'size_m':[w-.05,d-.05]}},'clearance_under_m':h-.16,'provenance':{'author':'ITHappy Studios','source':table['source'],'license_url':table['license_url']},'review_status':'candidate','visual_review':'Confirmed rectangular timber top and four legs in reviews/nas-furniture-candidates.png; selected for scene review, not user-approved.'})
(LIB/'catalog/baselines.json').write_text(json.dumps({'schema':'object-baselines/1','assets':rows},indent=2)+'\n')
print('Seeded',len(rows),'review candidates; no artwork marked accepted.')
