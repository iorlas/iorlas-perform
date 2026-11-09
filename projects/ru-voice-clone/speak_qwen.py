"""Speak tagged text in your cloned voice, ElevenLabs-style.

Each [tag] switches emotion until the next tag. A tag picks the reference
recording refs/<tag>.wav (+ .txt), as made by record_refs.py.

    [calm] Привет. Я хочу тебе кое-что рассказать.
    [whisper] Только никому не говори.
    [excited] Мы выиграли!

Text before the first tag uses calm.

Usage:
    python speak.py script.txt            # -> script.wav
    python speak.py script.txt out.wav
    echo "[angry] Хватит!" | python speak.py - out.wav
"""
import re
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf

MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
REFS = Path(__file__).parent / "refs"
DEFAULT_TAG = "calm"
PAUSE = 0.3  # seconds of silence between segments


def segments(text: str) -> list[tuple[str, str]]:
    """Split '[tag] words [tag2] words' into [(tag, words), ...]."""
    parts = re.split(r"\[([\w-]+)\]", text)
    out = [(DEFAULT_TAG, parts[0])]
    out += [(parts[i].lower(), parts[i + 1]) for i in range(1, len(parts), 2)]
    return [(tag, " ".join(words.split())) for tag, words in out if words.strip()]


def main():
    src = sys.argv[1]
    text = sys.stdin.read() if src == "-" else Path(src).read_text()
    dest = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(src).with_suffix(".wav")
    if src == "-" and len(sys.argv) < 3:
        sys.exit("give an output path when reading stdin")

    segs = segments(text)
    available = sorted(p.stem for p in REFS.glob("*.wav"))
    missing = sorted({t for t, _ in segs} - set(available))
    if missing:
        sys.exit(f"no recording for: {', '.join(missing)}\navailable: {', '.join(available)}")

    from mlx_audio.tts.utils import load_model
    model = load_model(MODEL)
    sr = model.sample_rate
    silence = np.zeros(int(PAUSE * sr), dtype=np.float32)

    pieces = []
    start = time.time()
    for n, (tag, words) in enumerate(segs, 1):
        ref = REFS / f"{tag}.wav"
        results = model.generate(
            text=words, ref_audio=str(ref),
            ref_text=ref.with_suffix(".txt").read_text().strip(), lang_code="russian",
        )
        audio = np.concatenate([np.array(r.audio) for r in results])
        pieces += [audio, silence]
        print(f"[{n}/{len(segs)}] {tag}: {len(audio) / sr:.1f}s  {words[:60]}")

    audio = np.concatenate(pieces[:-1])
    sf.write(dest, audio, sr)
    print(f"{dest}: {len(audio) / sr:.1f}s audio in {time.time() - start:.1f}s")


if __name__ == "__main__":
    main()
