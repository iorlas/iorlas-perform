"""Verify completed voice takes with Whisper after unloading the TTS model.
Writes independent transcript evidence and exact matching per-word timestamps.
"""
import json,sys
from pathlib import Path
import numpy as np
import soundfile as sf
import mlx.core as mx
import mlx_whisper
P=Path(__file__).resolve().parent
KIT=Path('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale')
sys.path.insert(0,str(KIT/'scripts'))
import heard
from scipy.signal import resample_poly
mx.set_cache_limit(512*1024**2)
source=P/'renders/01-do-vesny.timeline.json'
entries=json.loads(source.read_text());report=[]
for e in entries:
    if 'turn' not in e:continue
    wav=P/f"renders/01-do-vesny_clips/{e['turn']:02d}_{e['voice']}.wav"
    x,sr=sf.read(wav,dtype='float32');x=resample_poly(x,16000,sr) if sr!=16000 else x
    result=mlx_whisper.transcribe(x,path_or_hf_repo=heard.ASR_MODEL,language='ru',word_timestamps=True,condition_on_previous_text=False)
    text=result['text'].strip();problem,match=heard.problem(e['text'],text)
    words=[w for s in result.get('segments',[]) for w in s.get('words',[])]
    expected=heard.words(e['text']);actual=heard.words(text)
    if expected==actual and len(words)==len(expected):
        e['words']=[{'word':w['word'].strip(),'start':round(e['start']+w['start'],3),'end':round(min(e['end'],e['start']+w['end']),3)} for w in words]
    report.append({'turn':e['turn'],'voice':e['voice'],'heard':text,'problem':problem,'match':round(match,3),'word_timestamps':bool(e.get('words'))})
    print(json.dumps(report[-1],ensure_ascii=False),flush=True);mx.clear_cache()
(P/'renders/speech-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
(P/'renders/01-do-vesny.checked.timeline.json').write_text(json.dumps(entries,ensure_ascii=False,indent=2))
print('ISSUES',sum(bool(r['problem']) for r in report),'WORD_ALIGNED',sum(r['word_timestamps'] for r in report),flush=True)
