"""Synchronize authoring metadata with the loaded proto renderer (development rig only)."""
import argparse
import json
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
RIG=ROOT/'video/rigs/proto/0.1.0'


def capabilities():
    source="""import {loadProto} from './video/rigs/proto/0.1.0/golden/harness/load.mjs';
const H=loadProto('./video/rigs/proto/0.1.0');
console.log(JSON.stringify(Object.fromEntries(Object.keys(H.LOOKS).map(look=>[look,H.PROTO.capabilities({look})]))));"""
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',source],cwd=ROOT,text=True))


def sync(check=False):
    path=RIG/'rig.json';manifest=json.loads(path.read_text());facts=capabilities()
    if check:
        if manifest['looks'].get('capabilities')!=facts:
            raise SystemExit('proto capability metadata is stale: run python scripts/sync_proto_capabilities.py')
    else:
        manifest['looks']['capabilities']=facts
        manifest['looks']['poses']={name:c['authored_poses'] for name,c in facts.items() if c['authored_poses']}
        manifest['looks']['expressions']={name:c['expressions'] for name,c in facts.items()}
        path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
        lines=['# Proto capability reference','',
               'Generated from `HF.PROTO.capabilities()` by `scripts/sync_proto_capabilities.py`.',
               'All looks support the twelve shared poses. Native source poses are listed separately in rig.json.',
               'A shared seated pose uses the skeleton; native seating includes source furniture/body composition.', '',
               '| Look | Three-quarter | Profile | Rear | Native seating | Native walk frames |',
               '|---|---|---|---|---|---|']
        for name,c in facts.items():
            values=[c['views']['three_quarter'],c['views']['profile'],c['views']['rear'],c['seated']['native']]
            lines.append('| '+name+' | '+' | '.join('yes' if v else 'no' for v in values)+' | '+str(c['walk']['frames'])+' |')
        lines+=['','## Hand appearance','',
                'These are actual arm-renderer mappings. Distinct API names may share a source drawing.',
                'Use a paper-family look for six distinct shared hand shapes.', '',
                '| Look | open | flat | fist | point | grip | phone |','|---|---|---|---|---|---|---|']
        for name,c in facts.items():
            lines.append('| '+name+' | '+' | '.join(c['hand_shapes'][k] for k in ['open','flat','fist','point','grip','phone'])+' |')
        lines+=['','The approved Vadik profile silhouette is fixed; frontal v.hw/v.jw/v.fh/v.ch do not reshape it.',
                'Head-frame boxes define camera reference height, excluding long hair tails and accessories.','']
        (RIG/'CAPABILITIES.md').write_text('\n'.join(lines))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--check',action='store_true');sync(p.parse_args().check)
