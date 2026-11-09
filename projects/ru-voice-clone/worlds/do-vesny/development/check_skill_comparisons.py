# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["mlx-whisper", "numpy", "soundfile", "scipy"]
# ///
import json,sys
from pathlib import Path
import soundfile as sf
from scipy.signal import resample_poly
import mlx_whisper
import mlx.core as mx
sys.path.insert(0,'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/scripts')
import heard
ROOT=Path(__file__).resolve().parents[1]/'comparisons/2026-11-09';reports=[]
for name in ['writing-clearly','redaktura']:
    folder=ROOT/name;rows=json.loads((folder/'audio-report.json').read_text())['speech']
    changed=[r for r in rows if Path(r['clip']).parent==folder/'clips']
    assert len(changed)==6
    for row in changed:
        a,sr=sf.read(row['clip'],dtype='float32');a=resample_poly(a,16000,sr)
        r=mlx_whisper.transcribe(a,path_or_hf_repo=heard.ASR_MODEL,language='ru',condition_on_previous_text=False)
        problem,match=heard.problem(row['text'],r['text'])
        reports.append({'skill':name,'id':row['id'],'expected':row['text'],'heard':r['text'].strip(),'problem':problem,'match':match})
        print(name,row['id'],problem,match,flush=True);mx.clear_cache()
assert len(reports)==12
(ROOT/'speech-check.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2)+'\n')
