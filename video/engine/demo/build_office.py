"""Build a six-second Palych/Stas/Zinaida engine review (silent, no TTS).
python3 video/engine/demo/build_office.py --out /tmp/proto-office-scene
"""
import argparse
import json
import sys
import wave
from pathlib import Path

ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT/'scripts'))
import videodesign
import videoplan


def inputs():
    layout=json.loads((ROOT/'video/layout.json').read_text())
    for n,rig in [('stas','stas@1.0.2'),('zinaida','zinaida@1.0.0')]:
        layout['cast'][n]={'id':n,'rig':rig}
    design=json.loads(Path(__file__).with_name('office.design.json').read_text())
    entries=[{'turn':i+1,'voice':['palych','stas','zinaida','palych'][i],'scene':'Office looks','text':'','start':i*1.5,'end':(i+1)*1.5} for i in range(4)]
    timeline=videoplan.timeline_v2(entries,audio='silence.wav',duration=6,sr=16000)
    return timeline,layout,design


def build(out):
    out.mkdir(parents=True,exist_ok=True)
    timeline,layout,design=inputs()
    sheet=videodesign.emit_sheet(timeline,layout,design)
    sheet['sets']['office_review']['svg']='<rect width="1280" height="720" fill="#e8e2d8"/><path d="M0,620 H1280 V720 H0Z" fill="#c7c5b7"/><path d="M0,620 H1280" stroke="#8e9286" stroke-width="2"/>'
    audio=out/'silence.wav'
    with wave.open(str(audio),'wb') as wav:
        wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(16000);wav.writeframes(b'\0\0'*16000*6)
    (out/'sheet.json').write_text(json.dumps(sheet,ensure_ascii=False,indent=2))
    return [{'scene':g['id'],'dir':str(g['dir'])} for g in videoplan.plan(timeline,sheet,audio,out/'scenes',None)]


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--out',type=Path,required=True)
    print(json.dumps(build(parser.parse_args().out)))
