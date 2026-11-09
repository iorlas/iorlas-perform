"""Original procedural scratch effects; no downloaded audio or speech."""
from array import array
from pathlib import Path
import math
import random
import wave
import json

out = Path(__file__).resolve().parent / 'assets' / 'room.wav'
plan=json.loads((out.parent.parent/'performance.json').read_text())
audio=plan['audio']; levels=audio['levels']; fps=plan['fps']
length=plan['frames']/fps
hinge_start=(plan['door']['f0']+audio['hinge_inset_frames'])/fps
hinge_end=(plan['door']['f1']-audio['hinge_inset_frames'])/fps
rate = 48000
rng = random.Random(audio['seed'])
samples = array('h')
low = 0.0
steps = [frame/fps for frame in audio['footsteps_frames']]
for i in range(round(length * rate)):
    t = i / rate
    noise = rng.uniform(-1, 1)
    low = low * 0.992 + noise * 0.008
    fade = min(1, t / 0.3, (length - t) / 0.3)
    wind = levels['wind'] * low + levels['hum'] * math.sin(t * 2 * math.pi * 49)
    value = wind
    for step in steps:
        dt = t - step
        if 0 <= dt < 0.16:
            value += levels['footsteps'] * math.exp(-dt * 37) * (noise * 0.5 + math.sin(dt * 2 * math.pi * 105))
    dt = t - (plan['door']['f0']+audio['latch_offset_frames'])/fps
    if 0 <= dt < 0.11:
        value += levels['latch'] * math.exp(-dt * 58) * (noise + 0.4 * math.sin(dt * 2 * math.pi * 1200))
    if hinge_start < t < hinge_end:
        env = math.sin((t - hinge_start) / (hinge_end-hinge_start) * math.pi)
        value += levels['hinge'] * env * math.sin(2 * math.pi * (185 * t + 12 * math.sin(t * 4)))
    if t > audio['warm_tone_frame']/fps:
        value += levels['warmth'] * min(1, t-audio['warm_tone_frame']/fps) * (math.sin(2 * math.pi * 110 * t) + 0.5 * math.sin(2 * math.pi * 165 * t))
    samples.append(round(max(-1, min(1, value * fade)) * 32767))
with wave.open(str(out), 'wb') as f:
    f.setparams((1, 2, rate, 0, 'NONE', 'not compressed'))
    f.writeframes(samples.tobytes())
print(out)
