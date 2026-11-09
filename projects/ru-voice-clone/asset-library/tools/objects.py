"""Compile explicit object briefs into stable variants and a Godot scene manifest.

Usage: .venv/bin/python asset-library/tools/objects.py resolve SCENE.yaml
       .venv/bin/python asset-library/tools/objects.py search 'rotary telephone'
Only descriptive metadata enters this repository; private meshes stay external.
"""
import argparse
import copy
import hashlib
import json
import math
from pathlib import Path
import re
import yaml

LIB = Path(__file__).resolve().parents[1]
ROOT = LIB.parent

# Scene prose uses 'on' as a relationship. PyYAML's default YAML 1.1 resolver
# turns it into True; restrict booleans to YAML 1.2 true/false spellings.
class SceneLoader(yaml.SafeLoader):
    yaml_implicit_resolvers=copy.deepcopy(yaml.SafeLoader.yaml_implicit_resolvers)
for key,values in SceneLoader.yaml_implicit_resolvers.items():
    SceneLoader.yaml_implicit_resolvers[key]=[(tag,rx) for tag,rx in values if tag!='tag:yaml.org,2002:bool']
SceneLoader.add_implicit_resolver('tag:yaml.org,2002:bool',re.compile(r'^(?:true|false|True|False|TRUE|FALSE)$'),list('tTfF'))

def digest(value):
    return hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':')).encode()).hexdigest()

def catalog():
    rows=json.loads((LIB/'catalog/baselines.json').read_text())['assets']
    selected=LIB/'catalog/reusable.json'
    if selected.exists():
        reusable=json.loads(selected.read_text())['assets']
        for row in reusable:
            frozen=LIB/'baselines'/(row['id']+'.json')
            if frozen.exists() and json.loads(frozen.read_text())!=row:
                raise ValueError('frozen baseline changed: '+row['id']+'; author a new version')
        rows+=reusable
    if len({a['id'] for a in rows})!=len(rows):
        raise ValueError('duplicate baseline ID across candidate/reusable catalog')
    return {a['id']:a for a in rows}

def finite(values, count):
    return isinstance(values,list) and len(values)==count and all(isinstance(v,(float,int)) and not isinstance(v,bool) and math.isfinite(v) for v in values)

def rotate(v,yaw):
    a=math.radians(yaw)
    return [math.cos(a)*v[0]+math.sin(a)*v[2],v[1],-math.sin(a)*v[0]+math.cos(a)*v[2]]

def candidates(query,kind=None):
    tokens=set(re.findall(r'[\w-]+',query.lower()))
    ranked=[]
    for base in catalog().values():
        if kind and base['kind']!=kind:
            continue
        words=set(re.findall(r'[\w-]+',' '.join([base['name'],*base['aliases'],*base['features']]).lower()))
        overlap=sorted(tokens&words)
        ranked.append({'baseline':base['id'],'score':len(overlap),'matched_terms':overlap,'review_status':base['review_status'],'analogy':base['appearance']['analogy']})
    return sorted(ranked,key=lambda x:(-x['score'],x['baseline']))

def resolve(source, write=True):
    source=Path(source).resolve()
    doc=yaml.load(source.read_text(),Loader=SceneLoader)
    if doc.get('schema')!='scene-objects/1':
        raise ValueError('expected scene-objects/1')
    bases=catalog()
    specs=doc['objects']
    ids=[o['id'] for o in specs]
    if len(set(ids))!=len(ids):
        raise ValueError('duplicate object id')
    if any(not re.fullmatch(r'[a-z][a-z0-9_-]*',i) for i in ids):
        raise ValueError('invalid object id')
    pending={o['id']:o for o in specs}
    resolved={}
    variants={}
    decisions=[]
    while pending:
        progress=False
        for oid,spec in list(pending.items()):
            p=spec['placement']
            parent_id=p.get('parent')
            if parent_id and parent_id not in resolved:
                continue
            if len(spec.get('description','').strip())<15 or len(spec.get('analogy','').strip())<8:
                raise ValueError(oid+': concrete description and visual analogy required')
            if 'baseline' not in spec:
                ranked=candidates(spec['description']+' '+spec['analogy'],spec.get('kind'))
                raise ValueError(oid+': select a baseline explicitly; candidates='+json.dumps(ranked[:3]))
            if spec['baseline'] not in bases:
                raise ValueError(oid+': unknown baseline')
            base=bases[spec['baseline']]
            missing=set(spec.get('must_have',[]))-set(base['features'])
            if missing:
                raise ValueError(oid+': baseline cannot satisfy '+str(sorted(missing)))
            mutations=spec.get('variant',{})
            if set(mutations)-{'scale','colors'}:
                raise ValueError(oid+': unsupported mutation; author a new baseline recipe')
            scale=mutations.get('scale',1.0)
            if isinstance(scale,bool) or not isinstance(scale,(float,int)) or not math.isfinite(scale) or not 0.5<=scale<=1.5:
                raise ValueError(oid+': uniform scale must be between 0.5 and 1.5')
            colors=mutations.get('colors',{})
            if set(colors)-set(base.get('color_slots',[])):
                raise ValueError(oid+': unknown material/color slot')
            if any(not re.fullmatch(r'[0-9a-fA-F]{6}',str(c)) for c in colors.values()):
                raise ValueError(oid+': color must be six hex digits')
            effective=copy.deepcopy(base)
            dims=[v*scale for v in base['dimensions_m']]
            if not finite(dims,3) or any(v<0 or (v==0 and 'xyz'[i] not in base.get('planar_axes',[])) for i,v in enumerate(dims)):
                raise ValueError(oid+': invalid dimensions')
            variant_data={'baseline':base['id'],'baseline_hash':digest(base),'mutations':mutations}
            vid=digest(variant_data)[:16]
            variants[vid]=variant_data
            offset=p.get('offset_m',[0,0,0])
            if not finite(offset,3):
                raise ValueError(oid+': invalid local offset')
            yaw=p.get('yaw_deg',0)
            if not isinstance(yaw,(float,int)) or not math.isfinite(yaw):
                raise ValueError(oid+': invalid yaw')
            relation=p['relation']
            local=list(offset)
            if parent_id:
                parent=resolved[parent_id]
                pd=parent['dimensions_m']
                pb=bases[parent['baseline']]
                if relation=='on':
                    surface=pb.get('surfaces',{}).get(p.get('surface','top'))
                    if not surface:
                        raise ValueError(oid+': parent has no requested support surface')
                    ps=parent['scale']
                    sw,sd=surface['size_m'][0]*ps,surface['size_m'][1]*ps
                    a=math.radians(yaw)
                    fw=abs(math.cos(a))*dims[0]+abs(math.sin(a))*dims[2]
                    fd=abs(math.sin(a))*dims[0]+abs(math.cos(a))*dims[2]
                    margin=p.get('edge_margin_m',0.04)
                    if not isinstance(margin,(float,int)) or not math.isfinite(margin) or margin<0:
                        raise ValueError(oid+': invalid edge margin')
                    if fw+2*margin>sw or fd+2*margin>sd:
                        raise ValueError(oid+': footprint exceeds parent support surface')
                    slots={'center':(0,0),'rear_right':(1,-1),'rear_left':(-1,-1),'front_right':(1,1),'front_left':(-1,1)}
                    if p.get('slot','center') not in slots:
                        raise ValueError(oid+': unknown support slot')
                    sx,sz=slots[p.get('slot','center')]
                    center=[v*ps for v in surface.get('origin_m',[0,pd[1]/ps,0])]
                    local=[center[0]+sx*(sw/2-fw/2-margin)+offset[0],center[1]+offset[1],center[2]+sz*(sd/2-fd/2-margin)+offset[2]]
                    if offset[1]<-0.00001 or abs(local[0]-center[0])+fw/2>sw/2 or abs(local[2]-center[2])+fd/2>sd/2:
                        raise ValueError(oid+': offset puts object outside/through support surface')
                elif relation=='under':
                    clearance=pb.get('clearance_under_m',0)*parent['scale']
                    if dims[1]+offset[1]>clearance or offset[1]<0 or abs(offset[0])+dims[0]/2>pd[0]/2 or abs(offset[2])+dims[2]/2>pd[2]/2:
                        raise ValueError(oid+': object does not fit under parent')
                elif relation not in {'relative','against','inside'}:
                    raise ValueError(oid+': unsupported parent relationship')
                if relation=='inside':
                    interior=pb.get('interior_m')
                    if not interior or any(dims[i]+abs(offset[i])*2>interior[i]*parent['scale'] for i in range(3)):
                        raise ValueError(oid+': missing or insufficient interior bounds')
                rotated=rotate(local,parent['world_yaw_deg'])
                world=[a+b for a,b in zip(parent['world_position_m'],rotated)]
                world_yaw=parent['world_yaw_deg']+yaw
            else:
                if relation!='world':
                    raise ValueError(oid+': root must use world placement')
                world=local
                world_yaw=yaw
            if base.get('private_glb'):
                locator=LIB/'catalog/artifact-locations.json'
                locations=json.loads(locator.read_text()) if locator.exists() else {}
                effective['private_glb']=locations.get(base['glb_sha256'],base['private_glb'])
                file=Path(effective['private_glb'])
                if not file.is_file() or hashlib.sha256(file.read_bytes()).hexdigest()!=base['glb_sha256']:
                    raise ValueError(oid+': private source missing/changed; regenerate inventory, do not substitute silently')
            row={**effective,'id':oid,'baseline':base['id'],'variant_id':vid,'scale':scale,'dimensions_m':dims,'colors':colors,'description':spec['description'],'analogy':spec['analogy'],'placement':p,'local_position_m':local,'world_position_m':world,'world_yaw_deg':world_yaw}
            resolved[oid]=row
            decisions.append({'object':oid,'baseline':base['id'],'variant':vid,'status':'selected-for-review','reason':spec.get('selection_reason','Explicit author selection; appearance review remains pending'),'must_have':spec.get('must_have',[])})
            del pending[oid]
            progress=True
        if not progress:
            raise ValueError('missing parent or dependency cycle: '+', '.join(pending))
    output={'schema':'resolved-objects/1','scene':doc['scene'],'axes':'+X right/east, +Y up, -Z back/north; metres; bottom-centre pivots','source_hash':digest(doc),'objects':list(resolved.values()),'decisions':decisions}
    if write:
        target=source.with_suffix('.resolved.json')
        for vid,data in variants.items():
            destination=LIB/'variants'/(vid+'.json')
            destination.parent.mkdir(exist_ok=True)
            payload=json.dumps(data,indent=2)+'\n'
            if destination.exists() and destination.read_text()!=payload:
                raise ValueError('immutable variant collision '+vid)
            destination.write_text(payload)
        target.write_text(json.dumps(output,indent=2)+'\n')
        print(target)
    return output

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    commands=parser.add_subparsers(dest='command',required=True)
    r=commands.add_parser('resolve');r.add_argument('scene')
    s=commands.add_parser('search');s.add_argument('query');s.add_argument('--kind')
    args=parser.parse_args()
    if args.command=='resolve':
        resolve(args.scene)
    else:
        print(json.dumps(candidates(args.query,args.kind)[:8],indent=2))

if __name__=='__main__':
    main()
