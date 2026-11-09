"""Build native Mama/Mihalych seats and walk cycles through the production compiler."""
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
    out.mkdir(parents=True,exist_ok=True)
    layout=json.loads((ROOT/'video/layout.json').read_text())
    design={'schema':'scene-design/2','world':{'default_style':'real'},'stage':{'H':500,'floor':620},
        'cast':{name:{'id':name,'rig':'proto@0.1.0','char':{'look':name,'body':'adult_f' if name=='mama' else 'adult_m'},'pose':'stand','expr':'neutral'} for name in ['mama','mihalych']},
        'sets':{'native_stage':{'objects':[],'characters':{'mama':{'x':.65,'scale':1.25},'mihalych':{'x':1.8,'scale':1.25}}}},'scenes':{}}
    phases=[('stand','stand',1,1),('sit_front','sit_front',2,1),('sit_3q','sit_front',2,1),('sit_side','sit_side',2,1),('sit_side_crossed','sit_side',2,1)]
    phases += [('walk_f'+str(i%8),'walk_f'+str(i%8),.125,1) for i in range(32)]
    phases += [('walk_f'+str(i%8),'walk_f'+str(i%8),.125,-1) for i in range(16)]
    entries=[];shots=[];duration=0
    for i,(mama,mihalych,hold,face) in enumerate(phases,1):
        entries.append({'turn':i,'voice':'mama' if i%2 else 'mihalych','text':'','scene':'Native seats and walks','start':duration,'end':duration+hold})
        shots.append({'id':'native.'+str(i),'beats':[i],'frame':'wide','lead':0,'view':[0,0,1280,720],
                      'cast':[{'id':name,'pose':pose,'pose_override':{'face':face}} for name,pose in [('mama',mama),('mihalych',mihalych)]]})
        duration+=hold
    design['scenes']={'Native seats and walks':{'set':'native_stage','shots':shots,'cues':[]}}
    timeline=videoplan.timeline_v2(entries,audio='silence.wav',duration=duration,sr=16000)
    sheet=videodesign.emit_sheet(timeline,layout,design)
    sheet['sets']['native_stage']['svg']='<rect width="1280" height="720" fill="#e8e2d8"/><path d="M0,620 H1280 V720 H0Z" fill="#c7c5b7"/><path d="M0,620 H1280" stroke="#8e9286"/>'
    audio=out/'silence.wav'
    with wave.open(str(audio),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(b'\0\0'*round(duration*16000))
    (out/'design.json').write_text(json.dumps(design,indent=2));(out/'sheet.json').write_text(json.dumps(sheet,indent=2))
    return str(videoplan.plan(timeline,sheet,audio,out/'scenes',None)[0]['dir'])

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',type=Path,required=True);a=p.parse_args();print(build(a.out))
