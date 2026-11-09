"""Question intonation test: the same questions plain, and with delivery tags.

Usage: python questions_test.py drama3|s2 [voice]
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
voice = sys.argv[2] if len(sys.argv) > 2 else "praporshchik"
HERE = Path(__file__).parent
OUT = HERE / "questions"

PLAIN = ("Ты это серьёзно? А кто, по-твоему, будет за это отвечать? "
         "Ты думаешь, я не замечу? Ну и что ты мне теперь скажешь?")
TAGGED = ("[provocative, rising intonation] Ты это серьёзно? "
          "[challenging] А кто, по-твоему, будет за это отвечать? "
          "[sarcastic question] Ты думаешь, я не замечу? "
          "[pause] [demanding, raised voice] Ну и что ты мне теперь скажешь?")

OUT.mkdir(exist_ok=True)
model = load_model(ENGINES[engine])
ref = HERE / "refs" / f"{voice}.wav"
ref_text = ref.with_suffix(".txt").read_text().strip()
if engine == "drama3":
    ref_text = "<|speaker:0|> " + ref_text

for name, text in (("plain", PLAIN), ("tagged", TAGGED)):
    t = time.time()
    results = list(model.generate(
        text=text, ref_audio=load_audio(str(ref), sample_rate=model.sample_rate),
        ref_text=ref_text, max_tokens=2048,
    ))
    audio = np.concatenate([np.array(r.audio) for r in results])
    path = OUT / f"{engine}_{voice}_{name}.wav"
    sf.write(path, audio, model.sample_rate)
    print(f"{path.name}: {len(audio) / model.sample_rate:.1f}s audio in {time.time() - t:.1f}s", flush=True)
