# Film project and voice experiments

This project is now part of `iorlas-perform`, under `projects/ru-voice-clone/`.
Start with [the current handover](../../docs/FILM-HANDOVER.md) and
[the next-agent prompt](../../docs/FILM-HANDOVER-PROMPT.md).

- Active film source: `worlds/do-vesny/scene/scene.yaml` and its YAML/Fountain inputs.
- Native renderer: `worlds/do-vesny/blender-poc/README.md` (Blender/Cycles).
- Live agent control: `tools/blender-agent/README.md` (pinned Blender Lab MCP).
- Reusable object library: `asset-library/README.md`.
- Historical development/cuts: `proto-handover.md`, `worlds/do-vesny/development/`.

On the original Mac, `/Users/iorlas/Workspaces/ru-voice-clone/` is a compatibility
directory whose entries link here. There is one editable project source tree.
Private recordings, downloaded references, caches and most renders were moved
with the project but are ignored by Git. Licensed native assets remain in the
external private cache/NAS. Do not assume a fresh clone contains those inputs.

The original voice-experiment documentation follows for historical use.

# ru-voice-clone

Local Russian TTS with your cloned voice and ElevenLabs-style tags, laughs included. Fish S2 Pro via mlx-audio, Apple Silicon.

Fish S2 Pro licence is research / non-commercial.

## Setup

```bash
uv venv -p 3.12 .venv && uv pip install -p .venv/bin/python mlx-audio soundfile
```

Models download to `~/.cache/huggingface` on first run (Fish 10 GB, Qwen 4.5 GB each).

## Use

1. Record references, one per emotion (space = start/stop):
   `python3 record_refs.py` -> `refs/<emotion>.wav` + `.txt`
2. Write text with free-form tags, passed to the model as is:
   ```
   Привет! [laughing] Ну ты даёшь. [sigh] Ладно... [whisper] Только никому.
   ```
3. Speak it: `.venv/bin/python speak.py script.txt out.wav --voice calm --speed 1.1`

`--voice` picks the reference `refs/<voice>.wav` to clone. `--speed` changes tempo, pitch kept.

## Tag guide

Tested by ear on Fish S2 Pro (`laugh_test.py`, `questions_test.py`):

- Laugh: `[bursts out laughing] [pause] Текст! [laughs uncontrollably]`. Sounds real.
- Never spell `Ха-ха`: it is read aloud as a word, not laughed.
- `[laughing]`, `[laughing tone]`, `[giggles]` alone: weak or no laugh.
- Questions (not yet judged by ear): tag the delivery, e.g. `[provocative, rising intonation]`, `[challenging]`.

## Files

| file | job |
|---|---|
| `record_refs.py` | guided recording of references |
| `speak.py` | tagged text -> one wav, cloned voice, Fish S2 Pro |
| `speak_qwen.py` | older Qwen version: each [tag] picks a different reference |
| `fish_test.py` | Fish tag tests |
| `stories/` | example scripts |
| `clone.py` | one text -> one clip per reference |
| `ru_emotions.py` | built-in voices with emotion instructions (CustomVoice model) |
| `refs/test_*` | test references made from built-in voice Ryan |
