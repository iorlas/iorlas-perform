"""Design voices from a text description with Qwen3-TTS VoiceDesign.

Each voice is saved as a reference, refs/<name>.wav + .txt, ready for
speak.py --voice <name>. Add or edit voices in VOICES.

Usage:
    python design_voice.py              # all voices
    python design_voice.py praporshchik # only these
"""
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16"
REFS = Path(__file__).parent / "refs"

# Reference line: varied intonation, ~10s, so the clone has something to copy.
LINE = ("Так, слушай сюда внимательно. Я два раза повторять не буду. "
        "Ну что, понял? Вот и молодец, давай, иди работай.")

VOICES = {
    "praporshchik": (
        "A gruff, hoarse male voice of a 50-year-old Russian army warrant officer. "
        "Low, slightly raspy, loud and confident, sly and humorous, speaks fast "
        "with a strong southern Russian accent."
    ),
    "girl": (
        "A young Russian woman, about 22 years old. Bright, clear, warm voice, "
        "lively and playful, natural native Moscow pronunciation, medium-fast pace."
    ),
    "starik": (
        "An old Russian man, about 80 years old. Deep, creaky, slightly trembling "
        "voice, slow and wise, kind grandfatherly tone, native Russian pronunciation."
    ),
}

only = set(sys.argv[1:])
REFS.mkdir(exist_ok=True)
model = load_model(MODEL)

for name, description in VOICES.items():
    if only and name not in only:
        continue
    t = time.time()
    results = list(model.generate_voice_design(
        text=LINE, language="Russian", instruct=description,
    ))
    audio = np.concatenate([np.array(r.audio) for r in results])
    sf.write(REFS / f"{name}.wav", audio, model.sample_rate)
    (REFS / f"{name}.txt").write_text(LINE + "\n")
    print(f"refs/{name}.wav: {len(audio) / model.sample_rate:.1f}s audio in {time.time() - t:.1f}s")
