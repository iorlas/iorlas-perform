"""Build one reusable corridor in three data-driven lighting states."""
import argparse
import json
import sys
import wave
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT/'scripts'))
import videodesign
import videoplan


def build(out):
    out.mkdir(parents=True,exist_ok=True);layout=json.loads((ROOT/'video/layout.json').read_text())
    design={'schema':'scene-design/2','world':{'default_style':'real'},'stage':{'H':500,'floor':620},
     'cast':{'vadik':{'id':'paper','rig':'proto@0.1.0','char':{'look':'paper'},'pose':'stand','expr':'neutral'},
             'mama':{'id':'hooded','rig':'proto@0.1.0','char':{'look':'hooded','top':'#30383c','hoodC':'#202730'},'pose':'stand','expr':'neutral'}},
     'sets':{'corridor':{'shell':'corridor','light':'day','objects':[{'id':'candle','state':'lit'}],
                        'characters':{'paper':{'slot':'left'},'hooded':{'slot':'right'}}}},'scenes':{}}
    lights=['day','night',{'state':'point_source','source':{'prop':'candle','anchor':'flame','radius_m':1.5}}]
    entries=[{'turn':i+1,'voice':'vadik','text':'','scene':'Three lights','start':i*2,'end':i*2+2} for i in range(3)]
    design['scenes']={'Three lights':{'set':'corridor','shots':[{'id':'light.'+str(i),'beats':[i+1],'lead':0,'frame':'wide','view':[0,0,1280,720],'cast':['paper','hooded'],'light':light} for i,light in enumerate(lights)],'cues':[]}}
    tl=videoplan.timeline_v2(entries,audio='silence.wav',duration=6,sr=16000);sheet=videodesign.emit_sheet(tl,layout,design)
    audio=out/'silence.wav'
    with wave.open(str(audio),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(b'\0\0'*96000)
    (out/'design.json').write_text(json.dumps(design,indent=2))
    return str(videoplan.plan(tl,sheet,audio,out/'scenes',None)[0]['dir'])
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',type=Path,required=True);a=p.parse_args();print(build(a.out))
