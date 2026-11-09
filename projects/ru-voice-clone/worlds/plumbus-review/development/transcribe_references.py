# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["mlx-whisper", "numpy", "soundfile"]
# ///
"""Private research transcription of the user's two selected references, with resumable chunks."""
import json, subprocess, re, html
from pathlib import Path
import numpy as np
import soundfile as sf
import mlx_whisper
import mlx.core as mx

ROOT=Path(__file__).resolve().parents[1]/'references/izzy-laif'
MODEL='mlx-community/whisper-large-v3-turbo'

def stamp(t):
    return f'{int(t)//60:02d}:{int(t)%60:02d}'

for vid in ['AS3oSMQ_Vjg','p2QPt8Shl6Y']:
    meta=json.loads((ROOT/f'{vid}.info.json').read_text())
    wav=ROOT/f'{vid}.16k.wav'
    if not wav.exists():
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(ROOT/f'{vid}.m4a'),'-ar','16000','-ac','1',str(wav)],check=True)
    samples,sr=sf.read(wav,dtype='float32')
    segments=[]
    for offset in range(0,len(samples),sr*300):
        n=offset//(sr*300);cache=ROOT/f'{vid}.asr-chunk-{n:02d}.json'
        if cache.exists():
            result=json.loads(cache.read_text())
        else:
            result=mlx_whisper.transcribe(np.pad(samples[offset:offset+sr*300],(0,4000)),path_or_hf_repo=MODEL,language='ru',condition_on_previous_text=False,word_timestamps=False)
            cache.write_text(json.dumps(result,ensure_ascii=False))
        for seg in result['segments']:
            segments.append({'start':seg['start']+offset/sr,'end':min(seg['end']+offset/sr,len(samples)/sr),'text':seg['text'].strip()})
        print(f'{vid} chunk {n+1} complete ({stamp(min(offset/sr+300,len(samples)/sr))})',flush=True)
        mx.clear_cache()
    result={'id':vid,'title':meta['title'],'source':'https://www.youtube.com/watch?v='+vid,'duration':len(samples)/sr,'method':MODEL,'segments':segments}
    (ROOT/f'{vid}.asr.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    # Research working material; final response provides analysis, not a reproduction of the videos.
    (ROOT/f'{vid}.asr.txt').write_text('\n'.join(f'[{stamp(s["start"])}] {s["text"]}' for s in segments)+'\n')
    print(f'{vid}: {len(segments)} timestamped segments saved',flush=True)
