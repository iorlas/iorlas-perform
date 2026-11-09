"""Independent transcription after releasing the generation model."""
import sys,json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
import mlx.core as mx
import mlx_whisper
P=Path(__file__).resolve().parents[1]
sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import heard
r=json.loads((P/'renders/v2/audio-report.json').read_text());out=[]
for e in r['speech']:
 a,sr=sf.read(e['clip'],dtype='float32');a=resample_poly(a,16000,sr)
 # Brief words need context padding, not invented dialogue.
 a=np.pad(a,(4000,8000))
 result=mlx_whisper.transcribe(a,path_or_hf_repo=heard.ASR_MODEL,language='ru',condition_on_previous_text=False)
 text=result['text'].strip();problem,match=heard.problem(e['text'],text)
 out.append({'event':e['event'],'expected':e['text'],'heard':text,'problem':problem,'match':match})
 print(json.dumps(out[-1],ensure_ascii=False),flush=True);mx.clear_cache()
(P/'renders/v2/speech-check.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
