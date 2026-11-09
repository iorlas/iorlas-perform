"""Build metric prop and state-gallery scene contracts for the production SVG exporter."""
import argparse
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT/'scripts'))
import videoprops
import videoscene


def build(out):
    out.mkdir(parents=True,exist_ok=True);registry=videoprops.registry();mpx=120;items=[];labels=[]
    positions={'bus':(950,500),'car':(1900,500)}
    for i,k in enumerate(['door','window','table','chair','bench','bed','sofa','stairs']):positions[k]=(140+i*300,1020)
    small=['phone','mug','plate','paper','folder','bag','parcel','lamp','candle','clock','tv','bin','printer','key']
    for i,k in enumerate(small):positions[k]=(170+(i%7)*340,1360+(i//7)*300)
    for name,d in registry.items():
        x,floor=positions[name];items.append({'id':name,'registry':name,'place_m':{'x':x/mpx,'up':(1740-floor)/mpx}})
        labels.append(f'<text x="{x}" y="{floor+28}" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#344452">{name} · {d["size_m"][0]} × {d["size_m"][1]} m</text>')
    objects=videoscene.solve_objects(items,{'H':500,'floor':1740,'m_px':mpx})
    actor={'id':'reference','rig':'proto@0.1.0','char':{'look':'paper','style':'real'},'pose':'stand','scale':mpx*.25/64}
    dim=videoscene.character_geometry(actor,{})['dim'];actor['offset']=[220,500-dim['floor']]
    base='<rect width="2400" height="1800" fill="#e8e2d8"/>'+''.join(f'<path d="M0,{y} H2400" stroke="#b6b9ad"/>' for y in [500,1020,1360,1660])
    base+='<text x="55" y="50" font-family="sans-serif" font-size="32" fill="#344452">Metric props · one scale: 120 px/metre</text><text x="220" y="540" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#344452">7-head reference</text>'+''.join(labels)
    scene={'schema':'shots/2','scene':'metric-props','title':'Metric props','world':{'default_style':'real'},'fps':1,'size':[2400,1800],'duration':1,'background':'#e8e2d8','actors':[actor],'tracks':[],
           'sets':{'sheet':{'svg':base,'props':list(objects.values())}},'props':{},'shots':[{'id':'sheet','t0':0,'set':'sheet','camera':{'viewBox':[0,0,2400,1800]},'cast':['reference']}]}
    target=out/'metric';target.mkdir(exist_ok=True);(target/'shots.json').write_text(json.dumps(scene))
    gallery=[];labels=[]
    for i,(name,state) in enumerate((n,s) for n,d in registry.items() for s in d['states']):
        d,w,h=videoprops.metric_object({'id':name,'registry':name,'state':state},{'m_px':200},videoscene._world_context(None));scale=min(260/w,150/h);w*=scale;h*=scale;x=(i%6)*320+160;y=(i//6)*220+180
        gallery.append({**d,'id':name+'_'+state,'at':[x-w/2,y-h],'w':w,'h':h})
        labels.append(f'<text x="{x}" y="{y+25}" text-anchor="middle" font-family="sans-serif" font-size="17" fill="#344452">{name} · {state}</text>')
    base='<rect width="1920" height="1980" fill="#e8e2d8"/>'+''.join(labels)
    scene={**scene,'scene':'prop-states','title':'Prop state gallery (resized for inspection)','size':[1920,1980],'actors':[],
           'sets':{'sheet':{'svg':base,'props':gallery}},'shots':[{'id':'gallery','t0':0,'set':'sheet','camera':{'viewBox':[0,0,1920,1980]},'cast':[]}]}
    target=out/'states';target.mkdir(exist_ok=True);(target/'shots.json').write_text(json.dumps(scene))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',type=Path,required=True);build(p.parse_args().out)
