"""Reuse one V3 performance for the design test; no new synthesized voice."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf

WORLD = Path(__file__).resolve().parents[1]
OUT = WORLD / 'renders/v4-style-proof'
OUT.mkdir(exist_ok=True)
sr, duration, start = 48000, 16, 6.9
voice, vsr = sf.read(WORLD / 'renders/v3/clips/27_anton.wav')
if voice.ndim > 1:
    voice = voice.mean(axis=1)
voice = np.interp(np.arange(round(len(voice)*sr/vsr))/sr, np.arange(len(voice))/vsr, voice)
mix = np.zeros(sr*duration)
rng = np.random.default_rng(11)
noise = rng.normal(0, 1, len(mix))
mix += np.convolve(noise, np.ones(80)/80, mode='same')*.008
offset = round(start*sr)
voice *= .10 / max(np.sqrt(np.mean(voice**2)), 1e-8)
mix[offset:offset+len(voice)] += voice
for t in [1.8, 2.45, 3.1, 3.75, 4.4, 6.45]:
    n = round(sr*.10)
    step = rng.normal(0, .035, n)*np.exp(-np.arange(n)/(sr*.025))
    mix[round(t*sr):round(t*sr)+n] += step
sf.write(OUT/'audio.wav', mix, sr, subtype='PCM_24')
mouth = []
for f in range(duration*30):
    i = round((f/30-start)*sr)
    a = voice[max(0,i):min(len(voice),i+sr//30)] if 0 <= i < len(voice) else []
    mouth.append(min(.8, float(np.sqrt(np.mean(np.asarray(a)**2)))*4) if len(a) else 0)
(OUT/'scene/mouth_anton.json').write_text(json.dumps({'fps':30,'samples':mouth}))
print(json.dumps({'voice_seconds':len(voice)/sr,'voice_start':start,'duration':duration}))
