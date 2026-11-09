# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["mlx-whisper", "numpy", "soundfile", "scipy"]
# ///
"""Independently check all new owner takes and keep aligned words for picture/captions."""
import json,re,sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
import mlx_whisper
import mlx.core as mx
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import heard,videosubs
entries=json.loads((ROOT/'renders/v2/owner.timeline.json').read_text())
rows=[]
for e in [e for e in entries if e.get('voice')]:
    cache=ROOT/f'renders/v2/asr-{e["turn"]:02d}.json'
    if cache.exists():r=json.loads(cache.read_text())
    else:
        a,sr=sf.read(ROOT/f'renders/v2/clips/{e["turn"]:02d}_host.wav',dtype='float32');a=resample_poly(a,16000,sr)
        r=mlx_whisper.transcribe(a,path_or_hf_repo=heard.ASR_MODEL,language='ru',condition_on_previous_text=False,word_timestamps=True)
        cache.write_text(json.dumps(r,ensure_ascii=False))
    text=re.sub(r'\[[^]]*\]','',e['text']).strip();problem,match=heard.problem(text,r['text'])
    words=[{'word':w['word'].strip(),'start':w['start']+e['start'],'end':w['end']+e['start']} for seg in r['segments'] for w in seg.get('words',[])]
    rows.append({**e,'text':text,'heard':r['text'].strip(),'problem':problem,'match':match,'aligned_words':words})
    print(e['turn'],problem,match,flush=True);mx.clear_cache()
(ROOT/'renders/v2/aligned.json').write_text(json.dumps({'turns':rows,'duration':max(e['end'] for e in entries)+.8},ensure_ascii=False,indent=2)+'\n')
