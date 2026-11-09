"""Clone a voice with Qwen3-TTS Base, one clip per reference recording.

The Base model takes no emotion instruction: the emotion comes from the
reference. Put one recording per emotion in refs/:

    refs/angry.wav + refs/angry.txt   (exact transcript of angry.wav)
    refs/calm.wav  + refs/calm.txt

Usage:
    python clone.py "Текст, который надо озвучить."   # every ref in refs/
    python clone.py "Текст." angry                    # only refs/angry.*
"""
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
HERE = Path(__file__).parent
REFS = HERE / "refs"
OUT = HERE / "clones"

text = sys.argv[1]
only = set(sys.argv[2:])

refs = [w for w in sorted(REFS.glob("*.wav")) if not only or w.stem in only]
if not refs:
    sys.exit(f"no refs/*.wav found{' for ' + ', '.join(only) if only else ''}")

OUT.mkdir(exist_ok=True)
model = load_model(MODEL)

for wav in refs:
    transcript = wav.with_suffix(".txt").read_text().strip()
    t = time.time()
    results = list(model.generate(
        text=text, ref_audio=str(wav), ref_text=transcript, lang_code="russian",
    ))
    audio = np.concatenate([np.array(r.audio) for r in results])
    path = OUT / f"{wav.stem}.wav"
    sf.write(path, audio, model.sample_rate)
    print(f"{path.name}: {len(audio) / model.sample_rate:.1f}s audio in {time.time() - t:.1f}s")
