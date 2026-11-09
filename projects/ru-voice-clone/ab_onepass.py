"""Drama 3 one-pass render of a scene.txt (voice: text lines) for the A/B.

Usage: python ab_onepass.py scene.txt out.wav [--speed 1.1]
"""
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model
from mlx_audio.utils import load_audio

VOICES = Path.home() / "Workspaces/iorlas-perform/voices"
src, dest = Path(sys.argv[1]), Path(sys.argv[2])
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.1

order, lines = [], []
for line in src.read_text().splitlines():
    line = line.strip()
    if m := re.match(r"^\{pause\s+([\d.]+)\}$", line):
        lines.append("[pause]")
    elif m := re.match(r"^([\w-]+)\s*:\s*(.+)$", line):
        if m[1] not in order:
            order.append(m[1])
        lines.append(f"<|speaker:{order.index(m[1])}|> {m[2]}")
text = "\n".join(lines)
print(text)

model = load_model("mlx-community/fish-audio-drama-3-3bit")
sr = model.sample_rate
t = time.time()
results = list(model.generate(
    text=text,
    ref_audio=[load_audio(str(VOICES / f"{v}.wav"), sample_rate=sr) for v in order],
    ref_text=[f"<|speaker:{i}|> " + (VOICES / f"{v}.txt").read_text().strip() for i, v in enumerate(order)],
    max_tokens=2048,
))
audio = np.concatenate([np.array(r.audio) for r in results])
sf.write(dest, audio, sr)
if speed != 1.0:
    tmp = dest.with_suffix(".tmp.wav")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(dest),
                    "-filter:a", f"atempo={speed}", str(tmp)], check=True)
    tmp.replace(dest)
print(f"{dest}: {sf.info(dest).duration:.1f}s audio in {time.time() - t:.1f}s")
