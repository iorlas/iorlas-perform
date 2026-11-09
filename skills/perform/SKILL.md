---
name: perform
description: >-
  Render a ready Markdown scenario file (cast table, ## scenes, tagged turns as list items) into a multi-voice Russian audio scene, local on Apple Silicon. Casts each character to a bundled or newly designed voice, lints, then renders with scene.py (Fish Drama 3) to a wav plus a timeline.json. Use for "/perform", "render this scenario", "voice this scene". Writing or fixing the script itself is the scenario skill; given an audio-story idea, run scenario first; film ideas start with film. For a single voice reading a text, use the voice skill.
---

# perform

For a movie idea or film screenplay, develop it with `../film/SKILL.md` first. Render its extracted dialogue here; keep the screen-action master and silent beats intact. Speech lint is not a screenplay-quality gate.

Ready scenario -> cast -> approval -> lint + render -> wav + timeline. Writing the script is the `scenario` skill; turning the result into a video is the `video` skill (`${CLAUDE_SKILL_DIR}/../video/SKILL.md`), a vertical Short the `shorts` skill.
Scripts: `${CLAUDE_SKILL_DIR}/../../scripts`, called `$S` below. Requirements, voices, engines
and the tag guide are in the `voice` skill (`${CLAUDE_SKILL_DIR}/../voice/SKILL.md`); read it first.

## 1. Scenario

Input is a ready scenario file in the `scenario` format. Run `uv run $S/scenario.py <file>`
first. Given an idea, a draft or pasted text instead, or on lint errors, write or fix it with
the `scenario` skill (`${CLAUDE_SKILL_DIR}/../scenario/SKILL.md`) and come back. Older `.txt` files
(plain turns, `{pause N}`, optional `@cast`/`@scene`) still render; without a cast the lint skips the intro checks.

## 2. Cast

List characters and pick a voice for each: an existing one (the scenario's profile `voices/`,
then `$PERFORM_VOICES` (else `./voices`), then bundled: `narrator`, `vadik`, `rajesh`, `praporshchik`, `girl`, `starik`) or a new design.
Every character gets a voice of its own, a one-line extra too: a voice already used by another
character of the series, or one that sounds too close to it, gets a lint warning (scenario C6).

New voice: `uv run $S/design_voice.py NAME "description" --line "Русская фраза в характере" --profile <name>`
(without `--profile` it lands in `./voices`, which a profile episode still finds, but the profile
is then incomplete).
The description carries personality and mannerisms, not only age and pitch; the line is 8-12 s,
in character, with no brackets. With `--profile` the take must also score apart from the cast,
or nothing is saved and the script says why.
Or start from a consented reference voice and seed it in Russian: the `voice` skill lists the
sources and the method.

## 3. Approve

Show the user the script as readable text (character names, no tags) and the cast table
(character, voice, new or reused). Stop and wait: render only after their yes.

## 4. Render

Run in the background, then send the wav and timeline:

```
uv run $S/scene.py <name>.md [out.wav] [--engine drama3|s2] [--speed 1.1] [--gap 0.35]
                  [--scene-pause 1.5] [--max-silence 0.6] [--no-lint]
```

- The lint runs first; errors stop the render before the model loads.
- Inside a profile, the episode gets the profile's voices and `levels.json`, and the profile's
  `episodes/00-intro.md` plays first (`--no-intro` to skip; the intro file itself renders alone).
- Without an output path, a profile's episode renders into the profile's `renders/` folder,
  never into the plugin's repo or the user's project. Profiles live in the plugin's data
  folder (`uv run $S/profiles.py` prints where).
- Progress: one `[perform]` line per turn with percent, elapsed time and ETA.

- A first-use model download logs `[perform] first use: downloading ...`; relay it with the size.
- Drama 3 renders about real time; S2 ~3x slower.
- `<name>.timeline.json`: per turn `voice`, `text`, `scene`, `ambience`, `start`, `end` in seconds
  (`phone: true` on phone turns), then per effect `sfx`, `volume`, `start`, `end`, then per bed `ambience`, `volume`, `start`, `end` (`start` is
  where its 1.5 s fade-in begins, before the scene's first turn).
- Beds come from `> ambience NAME` under a scene heading (README, Ambience). Preview one alone:
  `uv run $S/ambience.py night 10 night.wav`.
- `--clips DIR` saves each turn as its own wav, for fixing one line or A/B tests.
- Each take is transcribed (Whisper, local; ~1.6 GB on first use) and rendered again when it
  repeats the line or its tail, overruns it, or skips words; `--no-check-speech` turns it off.
  A turn still wrong after the retries is logged "kept the closest take": rephrase it.

## Sound design

Defaults in the mix, and why (sources and gaps in `${CLAUDE_SKILL_DIR}/sound-design.md`):
- Voices: one calibrated gain per voice to -20 LUFS (step 5), so no character jumps out.
- Beds: 24 dB under speech, ducking 9 dB more while anyone talks, 1.5 s crossfade at scene
  changes. Practice puts beds 12-18 dB under; the level is open (`bd show iorlas-perform-42d`).
- Effects: 8 dB under speech, placed like a turn. Put the effect right before the line that
  answers it («звонит телефон» → `{sfx phone_ring}` → «Алло!»), never on top of a word.
- Phone voices: `voice+phone:` band-limits the line like a phone call.
- Episode: scene.py ends at -16 LUFS integrated, true peak -1 dBTP, the podcast norm
  (`--loudness`, 0 keeps the mix level). Its `[perform] loudness:` line gives before and after.
- **Which target (reconciled 2026-11-05):** a per-**format** value, not a global. Audio episodes keep
  **-16 LUFS** (Apple's podcast spec, sourced; platforms such as Spotify then normalise at playback).
  Video and Shorts master at **-14 LUFS, true peak -1 dBTP** (the feed's playback reference; the outside
  workflow we reviewed uses it; brand-kit stings were mastered near -16 LUFS, so balance them against the voice after normalising). Render a vertical video with `--loudness -14`; in the spec the target is a field
  of the format profile (shorts `spec.md`). The two differ by 2 dB: it matters only for the first listen,
  never for the mix balance (voices stay calibrated to -20 LUFS, step 5).
- **Whispers and hushed turns:** a turn tagged `[whisper...]` or `[hiss...]` is lifted to -19 dB RMS over its
  spoken frames, a hushed one (`[quiet]`, `[tiny voice]`, `[barely audible]`, `[soft]`, `[low voice]`)
  to -21 dB RMS; never lowered, never past -1 dBFS peak (`level_hushed` in scene.py, tested in `tests/`).
  It runs **after** the take cache is read: the cached take stays as rendered and the target can change
  with no re-render. Why: the voice gain is one value per voice (so whispers stay quieter than shouts),
  and a whisper came out 5-15 dB under a normal line, too quiet to follow (Denis, 2026-11-05).
- **Take cache key:** sha256 of `TAKES_VERSION`, engine, voice, reference hash, text, phone flag, speed,
  max silence, semitones, voice gain, speech check and free seed. Change any and that turn renders again;
  nothing else does. Bump `TAKES_VERSION` in scene.py only when a change to rendering makes old takes
  wrong (2: a fixed seed per voice). Leveling steps applied after the read (whisper, episode loudness) are
  not in the key on purpose.

## 5. Levels

Voices cloned from different references come out at different loudness. After the first
render of a profile (or when a voice is added or sounds too loud or quiet), render with
`--clips DIR` and run:

```
uv run $S/calibrate.py DIR --profile <name>
```

Use clips from the current scene.py: it writes `clips.json` next to them with the gain, pitch
shift and phone filter each clip got, and calibrate.py undoes them, so recalibrating with a
`levels.json` in place is safe; phone-filtered turns are skipped. Clips without `clips.json`
are taken as raw.

It writes `levels.json` into the profile: one gain per voice to a -20 LUFS target, plus each
voice's median pitch, and reports voices too close in pitch to tell apart. `scene.py` applies
the gains on every later render, once per voice, so whispers stay quieter than shouts. Hand
edits that survive recalibration: `offset_db` (a narrator a little under the cast) and
`semitones` (pitch shift at render; the timbre shifts with it).

Report: audio length, render time, speech retries, any turn logged "kept the closest take",
any turn that looks wrong (much shorter than its text suggests). Fix a bad turn by rephrasing or re-tagging it and rendering again.
