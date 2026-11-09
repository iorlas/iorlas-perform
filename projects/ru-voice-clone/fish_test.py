"""Test Fish S2 Pro: Russian text with inline [tags], cloned from one reference.

Usage: python fish_test.py [ref.wav ref.txt]   (default: built-in Ryan neutral clip)
"""
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model
from mlx_audio.utils import load_audio

MODEL = "mlx-community/fish-audio-s2-pro"
HERE = Path(__file__).parent
OUT = HERE / "fish"

ref_wav = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "clips/ryan_neutral.wav"
ref_text = (
    Path(sys.argv[2]).read_text().strip() if len(sys.argv) > 2
    else "Я не верю, что ты сделал это опять. Мы же договорились, ещё вчера вечером!"
)

TESTS = {
    "laugh": "[laughing] Ха-ха, ну ты даёшь! Я такого вообще не ожидал. [chuckle] Серьёзно.",
    "sigh_sad": "[sigh] Ладно... [sad] Мне правда жаль, что так вышло. Я думал, у нас всё получится.",
    "whisper_shout": "[whisper] Тише, они ещё здесь, за дверью. [shouting] Беги! Быстрее!",
    "mixed": "Слушай, это было [laughing] самое смешное, что я видел за год! [excited] Давай ещё раз, а?",
    "no_tags": "Слушай, это было самое смешное, что я видел за год! Давай ещё раз, а?",
}

OUT.mkdir(exist_ok=True)
model = load_model(MODEL)
ref = load_audio(str(ref_wav), sample_rate=model.sample_rate)

for name, text in TESTS.items():
    t = time.time()
    results = list(model.generate(text=text, ref_audio=ref, ref_text=ref_text))
    audio = np.concatenate([np.array(r.audio) for r in results])
    sf.write(OUT / f"{name}.wav", audio, model.sample_rate)
    print(f"{name}.wav: {len(audio) / model.sample_rate:.1f}s audio in {time.time() - t:.1f}s")
