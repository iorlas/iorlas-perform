"""Build the reproducible four-second Kristina/friend scene (silent, no TTS needed).

python3 video/engine/demo/build_proto.py --out /tmp/proto-scene
"""
import argparse
import json
import struct
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'scripts'))
import videodesign
import videoplan


def build(out: Path, showcase: bool = False) -> list[dict]:
    out.mkdir(parents=True, exist_ok=True)
    layout = json.loads((ROOT / 'video/layout.json').read_text())
    layout['cast']['friend'] = {'id': 'friend', 'rig': 'friend@1.0.2'}
    design = json.loads(Path(__file__).with_name('proto.design.json').read_text())
    entries = [{'turn': 1, 'voice': 'kristina', 'text': 'Привет.', 'scene': 'Proto looks', 'start': 0, 'end': 2},
               {'turn': 2, 'voice': 'friend', 'text': 'Привет.', 'scene': 'Proto looks', 'start': 2, 'end': 4}]
    duration=4
    if showcase:
        poses=[('stand_3q',1.5),('back_view',1.5),('stand_side',1.5)]
        poses += [('walk_f'+str(i%8),.125) for i in range(16)]
        poses += [(p,1.5) for p in ['sit_front','sit_3q','sit_side','sit_side_crossed']]
        entries=[];shots=[];duration=0
        for i,(pose,hold) in enumerate(poses,1):
            entries.append({'turn':i,'voice':'kristina' if i%2 else 'friend','text':'','scene':'Proto looks','start':duration,'end':duration+hold})
            shots.append({'id':'view.'+str(i),'beats':[i],'frame':'wide','view':[0,0,1280,720],
                          'cast':[{'id':name,'pose':pose} for name in ['kristina','friend']]})
            duration+=hold
        design['scenes']['Proto looks']['shots']=shots
        design['scenes']['Proto looks']['cues']=[]
    timeline = videoplan.timeline_v2(entries, audio='silence.wav', duration=duration, sr=16000)
    sheet = videodesign.emit_sheet(timeline, layout, design)
    # A simple stage makes ground contact easy to inspect.
    sheet['sets']['proto_stage']['svg'] = '<rect width="1280" height="720" fill="#e8e2d8"/><path d="M0,620 H1280 V720 H0Z" fill="#c7c5b7"/><path d="M0,620 H1280" stroke="#8e9286" stroke-width="2"/>'
    audio = out / 'silence.wav'
    with wave.open(str(audio), 'wb') as wav:
        wav.setnchannels(1);wav.setsampwidth(2);wav.setframerate(16000)
        wav.writeframes(struct.pack('<h', 0) * round(16000 * duration))
    (out / 'sheet.json').write_text(json.dumps(sheet, ensure_ascii=False, indent=2))
    groups = videoplan.plan(timeline, sheet, audio, out / 'scenes', None)
    return [{'scene': g['id'], 'dir': str(g['dir'])} for g in groups]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--showcase', action='store_true', help='preview views, eight walk frames and seated variants')
    args=parser.parse_args()
    print(json.dumps(build(args.out, args.showcase)))
