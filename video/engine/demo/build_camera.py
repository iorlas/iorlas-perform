"""Build a 20 second measured-framing proof through the production compiler."""
import argparse
import json
import sys
import wave
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT/'scripts'))
import videodesign
import videoplan


def build(out, portrait=False, look="kristina"):
    out.mkdir(parents=True,exist_ok=True)
    layout=json.loads((ROOT/'video/layout.json').read_text())
    layout['cast']['friend']={'id':'friend','rig':'friend@1.0.2'}
    if portrait: layout['size']=[720,1280]
    design=json.loads(Path(__file__).with_name('proto.design.json').read_text())
    friend=design['cast']['friend']
    places=design['sets']['proto_stage']['characters']
    design['cast']={'kristina':{**design['cast']['kristina'],'id':look,'char':{'look':look,'body':'adult_f' if look in {'kristina','friend','mama'} else 'adult_m'}}}
    design['sets']['proto_stage']['characters']={look:design['sets']['proto_stage']['characters']['kristina']}
    frames=['extreme_wide','wide','medium','medium','medium_close','close','close','extreme_close','medium','medium']
    moves=['hold','hold','push','hold','drift','snap','hold','hold','pull','hold']
    if look=='kristina':
        design['cast']['friend']={**friend,'id':'friend'}
        design['sets']['proto_stage']['characters']['friend']=places['friend']
    entries=[];shots=[]
    for i,(frame,move) in enumerate(zip(frames,moves)):
        entries.append({'turn':i+1,'voice':'kristina','text':'','scene':'Camera proof','start':i*2,'end':(i+1)*2})
        shots.append({'id':f'camera.{i+1}','beats':[i+1],'frame':frame,'move':move,'cast':[look]+(['friend'] if look=='kristina' and i<2 else []),'lead':0,**({'subjects':[look,'friend']} if look=='kristina' and i<2 else {})})
    design['scenes']={'Camera proof':{'set':'proto_stage','shots':shots,'cues':[]}}
    timeline=videoplan.timeline_v2(entries,audio='silence.wav',duration=20,sr=16000)
    sheet=videodesign.emit_sheet(timeline,layout,design)
    sheet['sets']['proto_stage']['svg']='<rect x="-10000" y="-10000" width="20000" height="20000" fill="#e8e2d8"/><path d="M-10000,620 H10000 V10000 H-10000Z" fill="#c7c5b7"/>'
    audio=out/'silence.wav'
    with wave.open(str(audio),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(16000);w.writeframes(b'\0\0'*320000)
    (out/'design.json').write_text(json.dumps(design,indent=2))
    (out/'sheet.json').write_text(json.dumps(sheet,indent=2))
    groups=videoplan.plan(timeline,sheet,audio,out/'scenes',None)
    return str(groups[0]['dir'])

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--out',type=Path,required=True);p.add_argument('--portrait',action='store_true');p.add_argument('--look',default='kristina');a=p.parse_args();print(build(a.out,a.portrait,a.look))
