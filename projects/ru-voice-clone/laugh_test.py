"""Laugh test: which way of writing a laugh gives a real laugh, not "ха-ха" read aloud.

Usage: python laugh_test.py drama3|s2 [voice]
"""
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model
from mlx_audio.utils import load_audio

ENGINES = {
    "drama3": "mlx-community/fish-audio-drama-3-3bit",
    "s2": "mlx-community/fish-audio-s2-pro",
}
engine = sys.argv[1]
voice = sys.argv[2] if len(sys.argv) > 2 else "girl"
HERE = Path(__file__).parent
OUT = HERE / "laughs"

LINE = "Он реально упал прямо в лужу!"
VARIANTS = {
    "a_written": f"[laughing] Ха-ха-ха! {LINE}",
    "b_tag_only": f"[laughing] {LINE} [laughing]",
    "c_laughing_tone": f"[laughing tone] {LINE} [giggles]",
    "d_burst": f"[bursts out laughing] [pause] {LINE} [laughs uncontrollably]",
}

OUT.mkdir(exist_ok=True)
model = load_model(ENGINES[engine])
ref = HERE / "refs" / f"{voice}.wav"
ref_text = ref.with_suffix(".txt").read_text().strip()
if engine == "drama3":
    ref_text = "<|speaker:0|> " + ref_text
ref_audio = load_audio(str(ref), sample_rate=model.sample_rate)

for name, text in VARIANTS.items():
    t = time.time()
    results = list(model.generate(text=text, ref_audio=ref_audio, ref_text=ref_text, max_tokens=2048))
    audio = np.concatenate([np.array(r.audio) for r in results])
    path = OUT / f"{engine}_{voice}_{name}.wav"
    sf.write(path, audio, model.sample_rate)
    print(f"{path.name}: {len(audio) / model.sample_rate:.1f}s audio in {time.time() - t:.1f}s", flush=True)
