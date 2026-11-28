# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["mlx-audio>=0.6.2", "mlx-whisper", "soundfile", "pyloudnorm", "scipy", "voicebox @ git+https://github.com/yoselabs/voicebox@v0.2.0"]
# ///
"""Render a multi-voice scene: one line per speaker turn, each in its own voice.

Scenario format (scenario.py), Markdown: a cast table, a heading per scene,
turns as list items:

    ## Cast
    | voice | who |
    |---|---|
    | girl | Маша, внучка |
    | starik | Дед Егор |

    ## Чердак, вечер
    > ambience night
    - narrator: [calm] Вечер. Чердак. Маша нашла коробку.
    - girl: [excited] Дедушка, смотри, что я нашла!
    - starik: [sigh] Опять ты по чердаку лазила?

`voice: text` renders the text in that voice (see voices.py), `{pause N}` adds
N seconds of silence, a scene heading adds --scene-pause before every scene but
the first. `.txt` files use the older one-turn-per-line format. A scenario inside a profile
gets the profile's voices, levels.json and, unless --no-intro, its
episodes/00-intro.md played first. The lint runs first: errors
stop the render before the model loads (--no-lint skips it).

One voice, one person: every turn of a voice is sampled from that voice's own fixed
seed, so its lines stay closer to one another and a re-render repeats them exactly;
a retry moves the seed. --free-seed samples each turn freely, as before.

Spacing: `voice@0.1: text` sets the gap before that turn, in seconds, instead of
--gap. A negative gap overlaps the previous turn: `girl@-0.8: Что?!` starts
0.8 s before the previous turn ends, and the two are mixed. Each clip's silent
edges are trimmed first, so gaps are exact.

Ambience (ambience.py): `> ambience night` under a scene heading (`.txt`:
`@scene ... | ambience night`) puts a background bed under that scene, crossfading from the previous one so it is fully up as the
scene's first turn starts; `ambience rain 0.5` sets its volume (1 = default,
low under speech). A scene without ambience fades the bed out. `- {ambience NAME}`
or `- {ambience off}` changes the bed mid-scene. The bed ducks while anyone
speaks. Beds: office, kitchen, evening, night, rain, wind.

Phone line: `- vadik+phone: Алло?` renders that turn through a telephone band.

Sound effects (sfx.py): `- {sfx phone_ring}` plays an effect after the previous
turn, spaced like a turn (--gap); `- {sfx modem 0.6 @-1.5}` sets volume and gap,
a negative gap overlapping the previous turn. The next turn follows the effect;
give that turn a negative gap to speak over it.

Writes the wav and <out>.timeline.json: start and end of every turn in seconds,
so screen changes can follow the audio, then one entry per sound effect and per
ambience bed.

Silences inside a turn longer than --max-silence (0.6 s) are shortened to it.

The finished mix is brought to --loudness (-16 LUFS, true peak -1 dBTP: master.py);
--loudness 0 keeps the level as mixed.

--video also renders <out>.video/<out>.mp4 after the audio is written (video.py; needs Node and `npm ci` in
video/engine). Without it nothing here changes: same wav, same timeline.json.

Usage: uv run scene.py scene.md [out.wav] [--gap 0.35] [--speed 1.1]
                       [--max-silence 0.6] [--loudness -16] [--engine drama3|s2] [--clips DIR] [--video]

Engines (engines.py): drama3 (default, Fish Drama 3 3-bit) or s2 (Fish S2 Pro).
Each model downloads on its first use, with a log line saying so.
"""

import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
import zlib
from pathlib import Path
from typing import Any

import mlx.core as mx
import numpy as np
import soundfile as sf

import ambience
import engines
import heard
import master
import profiles
import remote
import scenario
import sfx
import voices
from scenario import Ambience, Pause, Scenario, Scene, Sfx, Turn

ONSET_RETRIES = 3
SPEECH_RETRIES = 2  # takes that say the wrong words (a repeat, skipped words): render again
SUSPECT = 1.15  # a take this much longer than the voice's usual pace per character gets transcribed
PACE_SAMPLES = 2  # takes per voice transcribed anyway, to learn its pace
MLX_CACHE = 1 << 30  # bytes MLX may keep in its buffer cache: the rest goes back, so the system does not swap
TAKES_VERSION = "2"  # bump when a change to rendering makes old cached takes wrong; 2: fixed seed per voice
EDGE_IN, EDGE_OUT = 0.01, 0.06  # seconds of fade on each clip's edges: no hiss switching on and off
TURN_PEAK = 10 ** (-1 / 20)  # -1 dBFS: the gain may raise a voice, never past clipping
# Whispered and hushed turns come out 5-15 dB under a normal line: bring their speech level up to a
# target (dBFS RMS over the spoken frames), never down, never past TURN_PEAK. Normal speech sits near -16.
WHISPER_TAG = re.compile(r"\[[^\]]*\b(whisper\w*|hiss\w*)[^\]]*\]", re.IGNORECASE)
HUSH_TAG = re.compile(r"\[[^\]]*\b(quiet|tiny voice|barely audible|soft|low voice)[^\]]*\]", re.IGNORECASE)
WHISPER_RMS_DB, HUSH_RMS_DB = -19.0, -21.0
STAGES = dict.fromkeys(("load", "warm-up", "lines", "asr", "mix", "master"), 0.0)  # seconds, for the closing log line
PACE: dict[str, list[float]] = {}  # voice -> seconds per spoken character of its accepted takes
COUNTS = dict.fromkeys(("cached", "rendered", "heard"), 0)  # turns from the take cache, rendered, transcribed
RETRIES = [0, 0]  # onset and speech retries this run


class RemoteModel:
    """Stands in for the model when the takes come from a server: only the sample rate is asked of it."""

    sample_rate = 44100


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser()
    p.add_argument("src")
    p.add_argument("out", nargs="?")
    p.add_argument("--gap", type=float, default=0.35, help="silence between turns, seconds")
    p.add_argument("--speed", type=float, default=1.1, help="tempo, pitch kept (default: 1.1)")
    p.add_argument("--engine", choices=engines.ENGINES, default=engines.DEFAULT)
    p.add_argument("--max-silence", type=float, default=0.6, help="shorten silences inside a turn to this, seconds (0: keep)")
    p.add_argument("--scene-pause", type=float, default=1.5, help="silence before each scene, seconds")
    p.add_argument("--no-lint", action="store_true", help="render even when the lint finds errors")
    p.add_argument("--clips", type=Path, help="also save each turn as <dir>/NN_voice.wav")
    p.add_argument("--fresh", action="store_true", help="render every turn again instead of reusing cached takes")
    p.add_argument("--free-seed", action="store_true", help="sample each turn freely instead of from its voice's fixed seed")
    p.add_argument(
        "--no-check-speech", dest="check_speech", action="store_false", help="skip transcribing each take (repeats, skipped words)"
    )
    p.add_argument("--loudness", type=float, default=master.DEFAULT_LUFS, help="episode loudness, LUFS (0: keep as mixed)")
    p.add_argument("--no-intro", action="store_true", help="skip the profile's episodes/00-intro.md")
    p.add_argument("--video", action="store_true", help="also render a video next to the wav (video.py: Node + Remotion); audio output is unchanged")
    p.add_argument(
        "--remote",
        nargs="?",
        const="",
        metavar="URL",
        help="render the raw takes on a voicebox server (URL, or $VOICEBOX; token in $VOICEBOX_TOKEN) instead of loading the model here",
    )
    p.add_argument("--fresh-intro", action="store_true", help="render the intro again instead of reusing its cached takes")
    return p.parse_args()


def check_names(sc: Scenario) -> None:
    """Exit on a bed or an effect that does not exist, before the model loads."""
    beds = [(i.ambience, i.line) for i in sc.items if isinstance(i, (Scene, Ambience)) and i.ambience]
    for name, line in beds:
        if name != "off" and name not in ambience.BEDS:
            sys.exit(f"line {line}: no ambience '{name}', have: off, {', '.join(ambience.BEDS)}")
    for i in sc.items:
        if isinstance(i, Sfx) and i.name not in sfx.EFFECTS:
            sys.exit(f"line {i.line}: no sfx '{i.name}', have: {', '.join(sfx.EFFECTS)}")


def read_levels(profile: Path, needed: set[str]) -> dict[str, dict[str, Any]]:
    """The profile's per-voice levels.json (from calibrate.py), logged for the voices in use."""
    log(f"profile: {profile.name} ({profile})")
    if not (profile / "levels.json").exists():
        return {}
    levels = json.loads((profile / "levels.json").read_text()).get("voices", {})
    log(
        "levels: "
        + ", ".join(
            f"{v} {gain_db(levels, v):+.1f} dB" + (f" {levels[v]['semitones']:+g} st" if levels[v].get("semitones") else "")
            for v in sorted(needed)
            if v in levels
        )
    )
    return levels


def find_voices(needed: set[str], first: list[Path]) -> dict[str, Path]:
    """Reference wav per voice; exits naming every voice that has none."""
    found = {v: voices.find(v, first) for v in needed}
    missing = sorted(v for v, wav in found.items() if wav is None)
    if missing:
        sys.exit(f"no voice: {', '.join(missing)}\navailable: {', '.join(voices.available(first))}")
    return {v: wav for v, wav in found.items() if wav is not None}


def speak_turn(
    model: engines.TTSModel, item: Turn, ref: tuple[Any, str], args: argparse.Namespace, levels: dict[str, dict[str, Any]]
) -> np.ndarray:
    """One turn as audio: generated, tempo and pitch set, edges trimmed, silences squashed, phone band, voice gain."""
    sr = model.sample_rate
    path = args.takes / f"{take_key(item, args, levels)}.wav"
    if path.exists() and not args.fresh:  # the same line, voice and settings as a past run
        COUNTS["cached"] += 1
        cached = sf.read(path, dtype="float32")[0]
        index_take(args.takes, path.stem, item, len(cached) / sr)
        return level_hushed(cached, sr, item)
    COUNTS["rendered"] += 1
    audio = raw_take(item, args) if args.remote is not None else said_right(model, item, ref, args)
    if args.speed != 1.0 or semitones_of(levels, item.voice):
        audio = atempo(audio, sr, args.speed, semitones_of(levels, item.voice))
    audio = trim(audio, sr)
    if args.max_silence:
        audio = squash(audio, sr, args.max_silence)
    if item.phone:
        audio = phone_line(audio, sr)
    if item.voice in levels:  # one fixed gain per voice, from calibrate.py
        audio = audio * 10 ** (gain_db(levels, item.voice) / 20)
        # A quiet voice's gain on a shouted line clips: cap the turn's peak instead.
        if (peak := np.abs(audio).max()) > TURN_PEAK:
            audio *= TURN_PEAK / peak
    sf.write(path, audio, sr)
    index_take(args.takes, path.stem, item, len(audio) / sr)
    return level_hushed(audio, sr, item)


def raw_key_of(item: Turn, args: argparse.Namespace) -> str:
    return remote.raw_key(item.voice, args.ref_hashes[item.voice], item.text, check_speech=args.check_speech, free_seed=args.free_seed)


def raw_take(item: Turn, args: argparse.Namespace) -> np.ndarray:
    """The take the voicebox server rendered for this line (fetched before the render starts)."""
    return sf.read(args.takes / "raw" / f"{raw_key_of(item, args)}.wav", dtype="float32")[0]


def fetch_remote(scenarios: list[Scenario], voice_wavs: dict[str, Path], args: argparse.Namespace, levels: dict[str, dict[str, Any]]) -> None:
    """One job to the server for every turn that has neither a finished take nor a raw one."""
    wanted: dict[str, tuple[str, str]] = {}
    for sc in scenarios:
        for item in sc.turns:
            if args.fresh or not (args.takes / f"{take_key(item, args, levels)}.wav").exists():
                wanted[raw_key_of(item, args)] = (item.voice, item.text)
    server = remote.client(args.remote or None)
    log(f"remote: {len(wanted)} lines to check, the server renders those not cached")

    def show(event: dict[str, Any]) -> None:
        if event["kind"] in {"turn", "onset_retry", "heard", "speech_retry", "attempt_failed"}:
            log(f"remote {event['kind']}: " + " ".join(f"{k}={v}" for k, v in event.items() if k not in {"t", "kind"})[:140])

    remote.fetch(wanted, voice_wavs, args.takes / "raw", server, check_speech=args.check_speech, free_seed=args.free_seed, on_event=show)


_INDEXED: dict[Path, set[str]] = {}


def index_take(takes: Path, key: str, item: Turn, seconds: float) -> None:
    """takes/index.jsonl: which voice and text a cached take is, so `video.py animatic --scratch-audio` can find scratch voice without rendering."""
    f = takes / "index.jsonl"
    seen = _INDEXED.setdefault(takes, {json.loads(x)["key"] for x in f.read_text().splitlines()} if f.exists() else set())
    if key not in seen:
        seen.add(key)
        with f.open("a") as out:
            out.write(json.dumps({"key": key, "voice": item.voice, "text": item.text, "phone": item.phone, "seconds": round(seconds, 3)}, ensure_ascii=False) + "\n")


def level_hushed(audio: np.ndarray, sr: int, item: Turn) -> np.ndarray:
    """A whispered or hushed turn raised to a speech level a listener can follow; other turns unchanged.

    Applied after the take cache is read, so the cached file stays as rendered and the target can change
    without rendering again.
    """
    if WHISPER_TAG.search(item.text):
        target = WHISPER_RMS_DB
    elif HUSH_TAG.search(item.text):
        target = HUSH_RMS_DB
    else:
        return audio
    frame = max(int(sr * 0.02), 1)
    n = len(audio) // frame
    if n == 0:
        return audio
    rms = np.sqrt((audio[: n * frame].reshape(n, frame) ** 2).mean(axis=1))
    spoken = rms[rms > rms.max() * 0.1]  # frames of speech, not the gaps between words
    if len(spoken) == 0:
        return audio
    current = 20 * np.log10(np.sqrt((spoken**2).mean()) + 1e-9)
    gain = 10 ** (max(target - current, 0.0) / 20)
    audio = audio * gain
    if (peak := np.abs(audio).max()) > TURN_PEAK:
        audio = audio * (TURN_PEAK / peak)
    return audio


def take_key(item: Turn, args: argparse.Namespace, levels: dict[str, dict[str, Any]]) -> str:
    """Everything a finished turn's sound depends on, hashed: change any of it and the turn renders again."""
    parts = [
        TAKES_VERSION,
        args.engine,
        item.voice,
        args.ref_hashes.get(item.voice, ""),
        item.text,
        item.phone,
        args.speed,
        args.max_silence,
        semitones_of(levels, item.voice),
        gain_db(levels, item.voice) if item.voice in levels else 0,
        args.check_speech,
        args.free_seed,
    ]
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False).encode()).hexdigest()[:24]


def seed_of(voice: str, retry: int) -> int:
    """The voice's own random seed, moved for each retry.

    Fish samples every frame, so each call rolls a slightly different person from the same
    reference. Every turn of a voice starting from the same seed keeps its lines closer (five
    lines of one voice, ECAPA 0.71 free, 0.74 seeded; heard as one person, 2026-10-29). A retry
    with the same seed would repeat the same bad take, so it moves the seed.
    """
    return (zlib.crc32(voice.encode()) + 7919 * retry) % 2**31


def take(model: engines.TTSModel, item: Turn, ref: tuple[Any, str], retry: int = 0, *, free: bool = False) -> np.ndarray:
    """One generation of a turn with a clean start; `retry` counts the caller's earlier attempts."""
    sr = model.sample_rate
    ref_audio, ref_text = ref
    # The model sometimes drops a line's first sound: the clip starts mid-word. Sampling
    # differs per call, so generate again, and keep the softest start if none is clean.
    takes = []
    for attempt in range(1 + ONSET_RETRIES):
        if not free:
            mx.random.seed(seed_of(item.voice, retry * (1 + ONSET_RETRIES) + attempt))
        results = model.generate(text=item.text, ref_audio=ref_audio, ref_text=ref_text, max_tokens=2048)
        takes.append(np.concatenate([np.array(r.audio) for r in results]))
        if not cut_onset(takes[-1], sr):
            break
        RETRIES[0] += 1
        more = "trying again" if attempt < ONSET_RETRIES else "kept the softest start: rephrase the line"
        log(f"{item.voice} line {item.line}: starts mid-sound, the first syllable is cut; {more}")
    return min(takes, key=lambda t: onset_level(t, sr))


def said_right(model: engines.TTSModel, item: Turn, ref: tuple[Any, str], args: argparse.Namespace) -> np.ndarray:
    """A take that says the line's words: the model sometimes reads a line, or its tail, twice."""
    sr = model.sample_rate
    tried: list[tuple[float, np.ndarray]] = []
    chars = max(1, len(scenario.spoken(item.text)))
    for attempt in range(1 + (SPEECH_RETRIES if args.check_speech else 0)):
        audio = take(model, item, ref, attempt, free=args.free_seed)
        pace = len(audio) / sr / chars
        if not args.check_speech or not suspect(item.voice, pace):
            PACE.setdefault(item.voice, []).append(pace)
            return audio
        t0 = time.time()
        wrong, match = heard.problem(item.text, text := heard.transcribe(audio, sr))
        STAGES["asr"] += time.time() - t0
        COUNTS["heard"] += 1
        if not wrong:
            PACE.setdefault(item.voice, []).append(pace)
            return audio
        RETRIES[1] += 1
        tried.append((match, audio))
        more = "trying again" if attempt < SPEECH_RETRIES else "kept the closest take: listen to it, rephrase the line"
        log(f"{item.voice} line {item.line}: {wrong} (heard «{text[:80]}»); {more}")
    return max(tried, key=lambda x: x[0])[1]


def suspect(voice: str, pace: float) -> bool:
    """Worth transcribing: one of the voice's first takes, or slower per character than its usual pace.

    A repeat (the model reading a line or its tail twice) makes the take long for its text, so a
    take at the voice's usual pace is not transcribed; the first few are, to learn that pace.
    """
    seen = PACE.get(voice, [])
    return len(seen) < PACE_SAMPLES or pace > SUSPECT * float(np.median(seen))


def mix_down(
    placed: list[tuple[int, np.ndarray]],
    effects: list[tuple[int, Sfx, np.ndarray]],
    changes: list[tuple[int, str, float]],
    end: int,
    sr: int,
    *,
    timeline: list[dict[str, Any]],
) -> np.ndarray:
    """Speech, effects at SFX_DB under it, then the beds; effects and beds are added to the timeline."""
    mix = np.zeros(end, dtype=np.float32)
    for at, audio in placed:
        mix[at : at + len(audio)] += audio
    if effects:
        gain = (ambience.loudness(mix, sr) or 0.1) * 10 ** (-sfx.SFX_DB / 20)
        for at, item, audio in effects:
            mix[at : at + len(audio)] += audio * gain * (item.volume or 1.0)
            timeline.append(
                {
                    "sfx": item.name,
                    "volume": item.volume or 1.0,
                    "start": round(at / sr, 3),
                    "end": round((at + len(audio)) / sr, 3),
                }
            )
    if any(name != "off" for _, name, _ in changes):
        bed, segments = ambience.render(changes, mix, sr)
        mix = np.pad(mix, (0, len(bed) - len(mix))) + bed
        timeline += segments
        for seg in segments:
            log(f"ambience: {seg['ambience']} {clock(seg['start'])}-{clock(seg['end'])}")
    peak = np.abs(mix).max()
    if peak > 0.99:  # overlaps can clip
        mix *= 0.99 / peak
    return mix


def render(
    sc: Scenario,
    model: engines.TTSModel,
    refs: dict[str, tuple[Any, str]],
    args: argparse.Namespace,
    levels: dict[str, dict[str, Any]],
    *,
    clip_log: dict[str, dict[str, Any]],
    clip_prefix: str = "",
) -> tuple[np.ndarray, list[dict[str, Any]]]:
    """Every turn, effect and bed of a scenario, mixed and not yet mastered, with its timeline."""
    sr = model.sample_rate
    # Clips are placed on a timeline, not concatenated, so a negative gap can overlap.
    placed: list[tuple[int, np.ndarray]] = []
    timeline: list[dict[str, Any]] = []
    effects: list[tuple[int, Sfx, np.ndarray]] = []
    changes: list[tuple[int, str, float]] = []  # ambience changes: placed (sample, name, volume)
    pending: list[tuple[str, float]] = []  # ambience changes waiting for a turn
    # A scenario that opens on a bed lets it fade in before the first word.
    opener = sc.items[0] if sc.items else None
    lead = int(ambience.XFADE * sr) if isinstance(opener, (Scene, Ambience)) and opener.ambience else 0
    end = lead  # sample where the previous turn (or pause) ends
    turns = sc.turns
    total_chars, done_chars, done_turns = sum(len(t.text) for t in turns), 0, 0
    log(f"{len(turns)} turns, {len(sc.scenes)} scenes, {total_chars} chars")
    start, scene, warm = time.time(), None, (0.0, 0)  # warm: the first call's seconds and characters
    for n, item in enumerate(sc.items, 1):
        if isinstance(item, Pause):
            end += int(item.secs * sr)
            continue
        if isinstance(item, Scene):
            if placed or effects:
                end += int(args.scene_pause * sr)
            scene = item
            log(f"scene: {item.title}" + (f" | ambience {item.ambience}" if item.ambience else ""))
            if item.ambience or changes or pending:  # a scene without a bed silences the last one
                pending.append((item.ambience or "off", item.volume or 1.0))
            continue
        if isinstance(item, Ambience):
            pending.append((item.ambience, item.volume or 1.0))
            continue
        if isinstance(item, Sfx):  # placed like a turn; its level is set once the speech is known
            audio = sfx.make(item.name, sr, seed=n)
            at = max(0, end + int((args.gap if item.gap is None else item.gap) * sr)) if placed or effects else lead
            effects.append((at, item, audio))
            end = max(end, at + len(audio))
            log(f"sfx: {item.name} at {clock(at / sr)}, {len(audio) / sr:.1f}s")
            continue
        voice, text, gap = item.voice, item.text, item.gap
        t0 = time.time()
        audio = speak_turn(model, item, refs[voice], args, levels)
        mx.clear_cache()  # freed buffers go back to the system between turns, not kept for the next one
        took = time.time() - t0
        STAGES["lines"] += took
        if args.clips:
            name = f"{clip_prefix}{n:02d}_{voice}.wav"
            sf.write(args.clips / name, audio, sr)
            clip_log[name] = {
                "voice": voice,
                "gain_db": gain_db(levels, voice) if voice in levels else 0,
                "semitones": semitones_of(levels, voice),
                "phone": item.phone,
            }
        at = max(0, end + int((args.gap if gap is None else gap) * sr)) if placed or effects else lead
        changes += [(at, name, vol) for name, vol in pending]
        pending = []
        placed.append((at, audio))
        end = max(end, at + len(audio))
        timeline.append(
            {
                "turn": n,
                "voice": voice,
                "text": text,
                "scene": scene.title if scene else None,
                "ambience": scene.ambience if scene else None,
                "start": round(at / sr, 3),
                "end": round((at + len(audio)) / sr, 3),
            }
            | ({"phone": True} if item.phone else {})
        )
        done_turns, done_chars = done_turns + 1, done_chars + len(text)
        elapsed = time.time() - start
        log(
            f"{done_turns}/{len(turns)} {done_chars * 100 // total_chars}% {voice}: "
            f"{len(audio) / sr:.1f}s audio in {took:.1f}s | elapsed {clock(elapsed)}, "
            f"ETA {eta(elapsed, done_chars, total_chars, warm)} | {text[:40]}"
        )
        if not warm[1] and not STAGES["warm-up"]:  # the process's first call also loads the weights
            warm = (elapsed, done_chars)
            STAGES["warm-up"] = took

    changes += [(end, name, vol) for name, vol in pending]
    t0 = time.time()
    mix = mix_down(placed, effects, changes, end, sr, timeline=timeline)
    STAGES["mix"] += time.time() - t0
    return mix, timeline


def eta(elapsed: float, done: int, total: int, warm: tuple[float, int]) -> str:
    """Time left at the rate so far, leaving out the first call's warm-up, which never repeats."""
    secs, chars = (elapsed - warm[0], done - warm[1]) if warm[1] else (elapsed, done)
    if done == total:
        return "0m00s"
    return clock(secs / chars * (total - done)) if chars > 0 and (warm[1] or STAGES["warm-up"]) else "after the next line"


def intro_key(intro: Path, voice_wavs: dict[str, Path], levels: dict[str, dict[str, Any]], args: argparse.Namespace) -> str:
    """What the intro's sound depends on; a cached intro with the same key is reused as is."""
    sc = scenario.load(intro)
    used = sorted({t.voice for t in sc.turns})
    parts = [
        intro.read_text(),
        json.dumps({v: levels.get(v) for v in used}, sort_keys=True),
        *(f"{v}:{voice_wavs[v].stat().st_size}:{voice_wavs[v].stat().st_mtime_ns}" for v in used),
        *(f"{k}={getattr(args, k)}" for k in ("engine", "speed", "gap", "max_silence", "scene_pause")),
    ]
    return hashlib.sha256("\n".join(parts).encode()).hexdigest()


def cached_intro(cache: Path, key: str, sr: int) -> tuple[np.ndarray, list[dict[str, Any]]] | None:
    if not (cache / "key").exists() or (cache / "key").read_text().strip() != key:
        return None
    audio, cached_sr = sf.read(cache / "intro.wav", dtype="float32")
    return (audio, json.loads((cache / "timeline.json").read_text())) if cached_sr == sr else None


def save_intro(cache: Path, key: str, mix: np.ndarray, timeline: list[dict[str, Any]], sr: int) -> None:
    """The intro as mixed, before mastering, so every episode joins it at the same level."""
    cache.mkdir(parents=True, exist_ok=True)
    sf.write(cache / "intro.wav", mix, sr, subtype="FLOAT")
    (cache / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n")
    (cache / "key").write_text(key + "\n")


def join(
    intro: np.ndarray, intro_tl: list[dict[str, Any]], ep: np.ndarray, ep_tl: list[dict[str, Any]], sr: int
) -> tuple[np.ndarray, list[dict[str, Any]]]:
    """The intro, then the episode, its opening bed fading in over the intro's bed tail."""
    overlap = min(int(ambience.XFADE * sr), len(intro) // 4, len(ep))
    out = np.zeros(len(intro) + len(ep) - overlap, dtype=np.float32)
    out[: len(intro)] += intro
    out[len(intro) - overlap :] += ep
    shift = (len(intro) - overlap) / sr
    moved = [e | {k: round(e[k] + shift, 3) for k in ("start", "end") if k in e} for e in ep_tl]
    return out, intro_tl + moved


def main() -> None:
    args = parse_args()
    t_start = time.time()

    profile = profiles.of(args.src)
    # A profile's episodes render into its renders/ folder; anything else renders next to itself.
    default = profile / "renders" / Path(args.src).with_suffix(".wav").name if profile else Path(args.src).with_suffix(".wav")
    dest = Path(args.out) if args.out else default
    dest.parent.mkdir(parents=True, exist_ok=True)
    sc = scenario.load(args.src)
    if not scenario.report(scenario.lint(sc), args.src) and not args.no_lint:
        sys.exit("[perform] lint errors: fix them or pass --no-lint")
    check_names(sc)
    intro = profile / "episodes" / profiles.INTRO if profile else None
    is_intro = bool(intro and Path(args.src).resolve() == intro.resolve())
    intro_sc = scenario.load(intro) if intro and intro.exists() and not args.no_intro and not is_intro else None
    cache = profile / "renders" / ".intro-cache" if profile else None
    needed = {t.voice for t in sc.turns} | ({t.voice for t in intro_sc.turns} if intro_sc else set())
    first = [profile / "voices"] if profile else []
    levels = read_levels(profile, needed) if profile else {}
    voice_wavs = find_voices(needed, first)

    from mlx_audio.utils import load_audio

    t0 = time.time()
    if args.remote is not None and args.engine != "drama3":
        sys.exit("[perform] --remote renders with Drama 3 only")
    model = RemoteModel() if args.remote is not None else engines.load_engine(args.engine)
    # Drama 3 keeps each voice's encoded reference in an LRU of 4: a cast of 5+ voices
    # alternating would re-encode and re-prefill on every miss. Hold the whole cast.
    voices: Any = getattr(model, "_voices", None)
    if hasattr(voices, "_size"):
        voices._size = max(voices._size, len(needed) + 2)  # noqa: SLF001  # no public setter
    mx.set_cache_limit(MLX_CACHE)
    sr = model.sample_rate
    args.ref_hashes = {v: hashlib.sha256(w.read_bytes() + w.with_suffix(".txt").read_bytes()).hexdigest() for v, w in voice_wavs.items()}
    args.takes = dest.parent / ".takes"  # finished turns by content hash, shared by every episode rendered here
    args.takes.mkdir(parents=True, exist_ok=True)
    refs: dict[str, tuple[Any, str]] = {}
    for v, wav in voice_wavs.items():
        if args.remote is not None:  # the server holds the references
            refs[v] = (None, "")
            continue
        transcript = wav.with_suffix(".txt").read_text().strip()
        refs[v] = (load_audio(str(wav), sample_rate=sr), engines.ref_text(args.engine, transcript))
    if args.remote is not None:
        fetch_remote([sc, *([intro_sc] if intro_sc else [])], voice_wavs, args, levels)
    STAGES["load"] = time.time() - t0
    clip_log: dict[str, dict[str, Any]] = {}  # what was applied to each clip, so calibrate.py can measure the raw voice
    if args.clips:
        args.clips.mkdir(parents=True, exist_ok=True)
        if (old := args.clips / "clips.json").exists():  # last run's clips: a shorter script leaves stale ones behind
            for name in json.loads(old.read_text()):
                (args.clips / name).unlink(missing_ok=True)

    intro_mix: tuple[np.ndarray, list[dict[str, Any]]] | None = None
    if intro_sc and intro and cache:
        key = intro_key(intro, voice_wavs, levels, args)
        intro_mix = None if args.fresh_intro else cached_intro(cache, key, sr)
        if intro_mix is not None:
            log(f"intro: {intro.name}, cached: the same takes as {profile and profile.name}/renders/{profiles.INTRO[:-3]}.wav")
        else:
            log(f"intro: {intro.name}, rendering it once; later episodes reuse it until it changes")
            intro_mix = render(intro_sc, model, refs, args, levels, clip_log=clip_log, clip_prefix="intro_")
            save_intro(cache, key, *intro_mix, sr)
    mix, timeline = render(sc, model, refs, args, levels, clip_log=clip_log)
    if is_intro and intro and cache:  # the intro rendered on its own is the one episodes reuse
        save_intro(cache, intro_key(intro, voice_wavs, levels, args), mix, timeline, sr)
    if intro_mix is not None:
        mix, timeline = join(*intro_mix, mix, timeline, sr)
    if args.loudness:
        t0 = time.time()
        mix, before, after, peak = master.normalize(mix, sr, args.loudness)
        STAGES["master"] = time.time() - t0
        log(f"loudness: {before:.1f} -> {after:.1f} LUFS, true peak {peak:.1f} dBTP")
    sf.write(dest, mix, sr)
    if args.clips:
        (args.clips / "clips.json").write_text(json.dumps(clip_log, indent=2) + "\n")
    dest.with_suffix(".timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + "\n")
    took, length = time.time() - t_start, len(mix) / sr
    STAGES["lines"] -= STAGES["warm-up"]
    log(
        "stages: "
        + " | ".join(f"{k} {clock(v)}" for k, v in STAGES.items() if v)
        + f" | onset retries {RETRIES[0]} | speech retries {RETRIES[1]}"
        + f" | turns cached {COUNTS['cached']}, rendered {COUNTS['rendered']}, transcribed {COUNTS['heard']}"
    )
    log(f"done: {length:.1f}s audio in {clock(took)} ({length / took:.2f}x real time)")
    print(f"{dest}: {length:.1f}s audio in {took:.1f}s")
    if args.video:  # after everything above: the audio path above is the same with or without the flag
        import video

        video.make(dest, timeline, sr=sr, duration=length, out=dest.with_suffix(".video"), scenario_src=Path(args.src))


def log(msg: str) -> None:
    print(f"[perform] {msg}", flush=True)


def clock(secs: float) -> str:
    return f"{int(secs) // 60}m{int(secs) % 60:02d}s"


def onset_level(audio: np.ndarray, sr: int) -> float:
    """The loudest sample of the first 10 ms, relative to the peak."""
    peak = np.abs(audio).max()
    return float(np.abs(audio[: sr // 100]).max() / peak) if peak > 0 else 0.0


def cut_onset(audio: np.ndarray, sr: int) -> bool:
    """True when the first 10 ms are already loud (over 5% of the peak): no lead-in, a clipped first sound."""
    return onset_level(audio, sr) > 0.05


def trim(audio: np.ndarray, sr: int, keep: float = 0.03) -> np.ndarray:
    """Cut silent edges (below 2% of peak), keeping `keep` seconds of margin, then fade both ends.

    Each clip carries the model's faint hiss; a hard edge switches it on and off between
    turns. The fades (EDGE_IN, EDGE_OUT) blend it into the bed or the silence.
    """
    loud = np.where(np.abs(audio) > 0.02 * np.abs(audio).max())[0]
    if not len(loud):
        return audio
    margin = int(keep * sr)
    out = audio[max(0, loud[0] - margin) : loud[-1] + margin].copy()
    fin, fout = min(int(EDGE_IN * sr), len(out) // 4), min(int(EDGE_OUT * sr), len(out) // 4)
    out[:fin] *= np.linspace(0, 1, fin)
    out[len(out) - fout :] *= np.linspace(1, 0, fout)
    return out


def squash(audio: np.ndarray, sr: int, longest: float, step: float = 0.01) -> np.ndarray:
    """Shorten silent runs inside a clip (below 2% of peak) to `longest` seconds.

    The model sometimes stops for 2-4 s at a dash or a [short pause] tag; on a
    timeline that reads as dead air, not as acting.
    """
    hop = int(step * sr)
    frames = len(audio) // hop
    quiet = np.abs(audio[: frames * hop]).reshape(frames, hop).max(axis=1) < 0.02 * np.abs(audio).max()
    keep, run = int(longest / step), 0
    out: list[np.ndarray] = []
    for i, q in enumerate(quiet):
        run = run + 1 if q else 0
        if run <= keep:
            out.append(audio[i * hop : (i + 1) * hop])
    out.append(audio[frames * hop :])
    return np.concatenate(out)


def gain_db(levels: dict[str, dict[str, Any]], voice: str) -> float:
    return levels[voice].get("gain_db", 0) + levels[voice].get("offset_db", 0)


def semitones_of(levels: dict[str, dict[str, Any]], voice: str) -> float:
    return levels.get(voice, {}).get("semitones", 0)


def atempo(audio: np.ndarray, sr: int, speed: float, semitones: float = 0) -> np.ndarray:
    """Tempo change with pitch kept; per turn so the timeline stays exact.

    semitones shifts the pitch (and timbre) by resampling, then corrects the tempo.
    """
    ratio = 2 ** (semitones / 12)
    chain = f"asetrate={sr * ratio:.0f},aresample={sr},atempo={speed / ratio:.5f}" if semitones else f"atempo={speed}"
    return ffmpeg(audio, sr, chain)


def phone_line(audio: np.ndarray, sr: int) -> np.ndarray:
    """A voice heard through a phone: 300-3400 Hz band, slightly overdriven."""
    audio = ffmpeg(audio, sr, "highpass=f=300,highpass=f=300,lowpass=f=3400,lowpass=f=3400")
    peak = np.abs(audio).max() or 1.0
    return np.tanh(2.5 * audio / peak) * peak / np.tanh(2.5)


def ffmpeg(audio: np.ndarray, sr: int, filters: str) -> np.ndarray:
    out = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-filter:a", filters, "-f", "f32le", "-"],
        input=audio.astype(np.float32).tobytes(),
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(out, dtype=np.float32)


if __name__ == "__main__":
    main()
