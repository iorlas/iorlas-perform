"""Prepare real voice timing and quiet phrase captions for a product-centred video."""
import json, os, re, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
PLUGIN=Path(os.environ.get('PERFORM_CHECKOUT','/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale'))
sys.path.insert(0,str(PLUGIN/'scripts'))
import videosubs

timeline=ROOT/'renders/v1/review.timeline.json'
entries=json.loads(timeline.read_text())
turns=[e for e in entries if e.get('voice')]
for e in turns:
    e['text']=re.sub(r'\[[^]]*\]','',e['text']).strip()
duration=max(e['end'] for e in entries)+.8
captions=videosubs.captions(entries,turns,0,25)
result={'turns':turns,'duration':duration,'captions':captions}
(ROOT/'renders/v1/prepared.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'turns':len(turns),'seconds':duration,'captions':len(captions)}))
