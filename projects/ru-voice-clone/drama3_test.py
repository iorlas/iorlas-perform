"""Benchmark Fish Drama 3 (MLX): multi-speaker Russian dialogue in one pass,
plus the Shmatko story for an A/B against Fish S2 Pro.

Speaker N in the text is reference N+1: refs listed in VOICES order.

Usage: python drama3_test.py [model]   (default: 3-bit)
"""
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model
from mlx_audio.utils import load_audio

MODEL = sys.argv[1] if len(sys.argv) > 1 else "mlx-community/fish-audio-drama-3-3bit"
HERE = Path(__file__).parent
REFS = HERE / "refs"
OUT = HERE / "drama3"

VOICES = ["praporshchik", "girl", "starik"]  # speaker 0, 1, 2

DIALOGUE = """\
<|speaker:0|> [shouting] Так, стоять! Кто тут без моего ведома тушёнку открывал?
<|speaker:1|> [nervous] Товарищ прапорщик, это не я! [short pause] Честное слово, она сама открылась.
<|speaker:0|> [sarcastic] Сама, значит. [chuckle] Банка сама открылась, ложка сама прилетела.
<|speaker:2|> [laughing] Ох, молодёжь... [sigh] В мои годы тушёнка тоже сама открывалась. Особенно ночью.
<|speaker:0|> [surprised] Дед, а ты тут вообще откуда? [pause] [whisper] Ладно. Никому ни слова. Делим на троих.
<|speaker:1|> [excited] Ура!
"""


def render(model, text, refs, name):
    t = time.time()
    results = list(model.generate(
        text=text,
        ref_audio=[load_audio(str(REFS / f"{v}.wav"), sample_rate=model.sample_rate) for v in refs],
        ref_text=[
            f"<|speaker:{i}|> " + (REFS / f"{v}.txt").read_text().strip()
            for i, v in enumerate(refs)
        ],
        max_tokens=2048,
    ))
    audio = np.concatenate([np.array(r.audio) for r in results])
    sf.write(OUT / f"{name}.wav", audio, model.sample_rate)
    secs = len(audio) / model.sample_rate
    took = time.time() - t
    print(f"{name}.wav: {secs:.1f}s audio in {took:.1f}s ({took / secs:.1f}x real time)", flush=True)


OUT.mkdir(exist_ok=True)
t = time.time()
model = load_model(MODEL)
print(f"loaded {MODEL} in {time.time() - t:.1f}s", flush=True)

render(model, DIALOGUE, VOICES, "dialogue")
story = (HERE / "stories/shmatko.txt").read_text()
render(model, story, ["praporshchik"], "shmatko_praporshchik")
