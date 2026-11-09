"""Fifteen-second metric prop, hand attachment, clock/screen carry and AV-sync proof."""
import argparse
import json
import math
import random
import struct
import sys
import wave
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT/'scripts'))
import videodesign
import videoplan
import videoprops


def build(out):
    out.mkdir(parents=True,exist_ok=True);layout=json.loads((ROOT/'video/layout.json').read_text())
    objects=[{'id':name,'registry':kind,'place_m':place,'from':'invented',**extra} for name,kind,place,extra in [
      ('table','table',{'x':2.3},{'layer':'front'}),('cup','mug',{'x':2,'on':'table'},{}),('phone','phone',{'x':2.6,'on':'table'},{}),
      ('door','door',{'x':5.6},{'state':'open'}),('clock','clock',{'x':4.5},{'clock':'02:40'}),('tv','tv',{'x':3.8},{}),('chair','chair',{'x':1.4},{})]]
    design={'schema':'scene-design/2','world':{'default_style':'serious'},'stage':{'H':500,'floor':620,'m_px':200},
      'cast':{'vadik':{'id':'paper','rig':'proto@0.1.0','char':{'look':'paper','glasses':'round'},'pose':'stand','expr':'neutral'}},
      'sets':{'metric_room':{'objects':objects,'characters':{'paper':{'x_m':1.6}}}},
      'screens':{'loading':{'kind':'bar','from':0,'to':1,'dur':10,'label':'Loading'}},'scenes':{}}
    def cast(y=1.6):return [{'id':'paper','pose':'stand','pose_override':{'R':{'h':[1.55,y],'abs':0}}}]
    shots=[{'id':'props.1','beats':[1],'frame':'wide','view':[0,0,1280,720],'cast':cast(1.75)},
      {'id':'props.2','beats':[2],'frame':'medium','focus':'paper','cast':cast(),'prop_state':{'cup':{'owner':'paper:R'},'phone':'lit','tv':{'state':'on','screen':'loading'}}},
      {'id':'props.3','beats':[3,4],'frame':'wide','view':[0,0,1280,720],'cast':cast(),'move':'snap','prop_state':{'door':'shut'}},
      {'id':'props.4','beats':[5],'frame':'insert','focus':'cup','subjects':['cup'],'cast':cast()},
      {'id':'props.5','beats':[6],'frame':'medium','focus':'paper','cast':cast(1.75),'prop_state':{'cup':{'owner':None,'location':{'on':'table','dx_m':-.3},'state':'empty'},'clock':{'clock':'02:41'}}}]
    for shot in shots:shot['lead']=0
    design['scenes']={'Metric continuity':{'set':'metric_room','shots':shots,'cues':[],
       'sync':[{'beat':3,'sfx':'door_slam','picture':{'type':'prop_state','prop':'door','state':'shut'}}]}}
    entries=[{'turn':1,'voice':'vadik','text':'','scene':'Metric continuity','start':0,'end':3},
      {'turn':2,'voice':'vadik','text':'','scene':'Metric continuity','start':3,'end':6},
      {'sfx':'door_slam','start':6,'end':6.25},
      {'turn':3,'voice':'vadik','text':'','scene':'Metric continuity','start':6,'end':9},
      {'turn':4,'voice':'vadik','text':'','scene':'Metric continuity','start':9,'end':12},
      {'turn':5,'voice':'vadik','text':'','scene':'Metric continuity','start':12,'end':15}]
    tl=videoplan.timeline_v2(entries,audio='proof.wav',duration=15,sr=16000);sheet=videodesign.emit_sheet(tl,layout,design)
    sheet['sets']['metric_room']['svg']='<rect width="1280" height="720" fill="#e8e2d8"/><path d="M0,620 H1280 V720 H0Z" fill="#c7c5b7"/>'
    rng=random.Random(7);samples=[]
    for i in range(15*16000):
        dt=i/16000-6;value=0
        if 0<=dt<.25:value=(.48*math.sin(2*math.pi*85*dt)*math.exp(-dt/.055)+.13*(rng.random()*2-1)*math.exp(-dt/.02))*min(1,dt/.003)
        samples.append(round(value*32767))
    audio=out/'proof.wav'
    with wave.open(str(audio),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(struct.pack('<'+'h'*len(samples),*samples))
    (out/'design.json').write_text(json.dumps(design,indent=2));(out/'sheet.json').write_text(json.dumps(sheet,indent=2))
    scene=videoplan.plan(tl,sheet,audio,out/'scenes',None)[0]['dir'];resolved=json.loads((scene/'shots.json').read_text())
    errors,_=videoprops.audit_scene(resolved);errors+=videoprops.sync_errors(resolved)
    (out/'continuity-report.json').write_text(json.dumps({'errors':errors,'sync':resolved.get('sync'),'sound_events':resolved.get('sound_events')},indent=2))
    if errors:raise ValueError(errors)
    return str(scene)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',type=Path,required=True);a=p.parse_args();print(build(a.out))
