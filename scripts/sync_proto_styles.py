"""Regenerate the standalone proto style fallback from video/world.json; --check is read-only."""
import argparse
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent

def source():
    world=json.loads((ROOT/'video/world.json').read_text())
    fallback={k:world[k] for k in ('default_style','styles','worlds')}
    return '/* Standalone rig fallback, synchronized with video/world.json. Engine snapshots override it. */\n(function(){var H=window.HF;H.PROTO.configureWorld('+json.dumps(fallback)+');if(window.__WORLD)H.PROTO.configureWorld(window.__WORLD,window.__WORLD.world_id);})();\n'

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');args=parser.parse_args()
    path=ROOT/'video/rigs/proto/0.1.0/art/styles.js'
    if args.check:
        if path.read_text()!=source():raise SystemExit('proto style fallback drift: run scripts/sync_proto_styles.py, then refresh the development rig lock')
    else:path.write_text(source())
