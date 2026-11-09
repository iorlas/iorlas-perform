"""Generate Russian test clips with Qwen3-TTS, one per emotion."""
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-bf16"
SPEAKER = sys.argv[1] if len(sys.argv) > 1 else "Ryan"
TEXT = "Я не верю, что ты сделал это опять. Мы же договорились, ещё вчера вечером!"

EMOTIONS = {
    "neutral": "Calm, neutral tone.",
    "angry": "Very angry, shouting, furious.",
    "sad": "Deeply sad, quiet, almost crying.",
    "happy": "Laughing, joyful, can't believe it in a good way.",
    "whisper": "Whispering, secretive and scared.",
}

out = Path(__file__).parent / "clips"
out.mkdir(exist_ok=True)

model = load_model(MODEL)
print("speakers:", model.get_supported_speakers() if hasattr(model, "get_supported_speakers") else "?")
print("languages:", model.get_supported_languages())

for name, instruct in EMOTIONS.items():
    t = time.time()
    results = list(model.generate_custom_voice(
        text=TEXT, speaker=SPEAKER, language="Russian", instruct=instruct,
    ))
    audio = np.concatenate([np.array(r.audio) for r in results])
    path = out / f"{SPEAKER.lower()}_{name}.wav"
    sf.write(path, audio, model.sample_rate)
    print(f"{path.name}: {len(audio) / model.sample_rate:.1f}s audio in {time.time() - t:.1f}s")
