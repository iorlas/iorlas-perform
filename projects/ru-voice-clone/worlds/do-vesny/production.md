# До весны — first cut (preserved v1)

The current revised test cut is documented in `production-v2.md`. The first cut is retained for reference. The user requested film-specific storytelling and custom characters built from the existing shared substrate. Proposed v2 development is in `development/v2-treatment.md`, `development/v2-screenplay.fountain` and `development/v2-cast-briefs.md`. These are drafts; no v2 concept art, animatic or final render exists. The description below records v1, not the revised direction.

An original Russian-language domestic/cosmic horror pilot in Saint Petersburg. July snow first seems like bad forecasting. Heat, power and communications fail; a family's attempt to reach their car ends at an ice-covered stairwell. A reflection moves ahead of its owner. After a knock in an exterior wall, an impossible warm room offers the one remaining way to keep their daughter alive. Other inhabited refuges are being gathered nearby. The family is preserved; release is not promised.

The presence is never drawn or named. The author-only interpretation is an intelligence outside ordinary three-dimensional space that can perceive moments and rearrange inhabited volumes. The family cannot explain it. This is alternate-world fiction, not a climate forecast.

## Delivery and source

- Film: `renders/final/01-do-vesny.mp4`, native 1080×1920 with Russian dialogue and burned-in captions.
- Cover: `renders/cover.png`, composed from the same verified cast and episode set.
- Script: `episodes/01-do-vesny.md`; machine-readable direction: `episodes/01-do-vesny.design.json`.
- Master audio: `renders/01-do-vesny.wav`; the dialogue-only master, original atmospheric layer and loudness report are retained beside it.
- `build_video.py` creates the sets and scene design and runs preflight; it uses the existing plugin compiler and renderer. The generic engine contains no family/world-specific logic.
- `video/cast.json`, `video/vector_assets.mjs`, `video/sets/` and `build_cover.py` are the world-owned visual sources.

## Dramatic and visual direction

| Sequence | Change | Visual evidence |
|---|---|---|
| Apartment, July | denial | child touches inward frost; July caption; forecast still expects warmth |
| One hour later | ordinary systems fail | worldwide cold alert on the phone, then loss of signal; iced radiator and dimmed room |
| Stairwell | escape fails | ice slopes conceal the stairs; physical mirror turns before Anton |
| Kitchen, night | protection fails | coats/makeshift layers, rigid blankets described, a knock inside the exterior wall |
| Exterior wall | impossible choice | thin warm seam becomes an illuminated room; all three cross together |
| Refuge | relief becomes uncertainty | skin/room warmth returns, exit vanishes, another inhabited cell moves closer |

Parents have different strategies: Anton needs a useful action, Lena keeps them together. Nika asks concrete questions and never explains the supernatural. The final question is about going home, not a child announcing cosmological knowledge.

The limited animation is intentional cut-paper performance: measured poses, speech envelopes, eye targets, actor expressions, head-based cameras, stateful metric props, preset lighting and one bounded vector-motion effect. Approved native rig artwork was not redrawn for this world.

## Review and validation

Three independent role reads revised unnatural or unmotivated lines and unclear geography. A fresh horror doctor returned RENDER after the other inhabited refuge, anticipatory reflection and parental choice were made concrete.

Self-review corrected five visual problems: a limp hand at the frosted window; excess empty floor in the opening; an initially static mirror that only dialogue described; a portal dimmed by room lighting; and the oversized ceiling/weak occupation cues in the final cell view. A worldwide alert was added so the catastrophe does not read as only a local cold snap.

The scenario lint has no errors or warnings. Final picture preflight has no blocks; one accepted warning remains: the opening narrator turn is about eight seconds, above the generic Shorts hook-line heuristic. The image and July/frost caption establish the hook immediately, and the frost shot cuts to Nika’s reaction during the line. The film is not an eight-second static exposition card.

Forty synthesized performances were independently transcribed after unloading TTS. Twenty-eight exactly matching lines carry verified per-word timing; the rest retain proportional captions. A spurious 'Продолжение следует' transcription on one clip occupied a zero-duration word and an 80 ms tail: detailed timestamps identify an ASR artefact, not a spoken extra phrase. The very short 'Доживём' reply has an uncertain onset transcription; retain it as a listening-review point in this first cut rather than claiming a perfect human hearing pass.

The master is about 179.33 seconds, -14.09 LUFS and -1.17 dBTP. Atmosphere is original deterministic filtered noise/low oscillators with a hand-authored tension envelope. No borrowed music or sound recordings were added. Voice-reference provenance is stored in `voices/provenance.json`; the local Fish model and library references are unchanged.

The test also found reusable-toolkit defects: registered prop subjects were missed on drawn SVG sets, custom metric SVG props were dropped from those sets, and crop validation used a different pose from the camera. These were fixed with regressions. Generic vector effects, emissive props and optional verified-word captions remain reusable engine features.

## Reproduction

The source kit is `/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale` (uncommitted development branch). Set `PERFORM_CHROME` to `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`.

From that kit checkout, with this world at its current absolute path:

```sh
uv run scripts/scenario.py /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/episodes/01-do-vesny.md
uv run scripts/scene.py /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/episodes/01-do-vesny.md /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/renders/01-do-vesny.wav --speed 1.0 --gap 0.4 --scene-pause 1.1 --loudness -14 --no-intro --no-check-speech --clips /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/renders/01-do-vesny_clips
```

Run speech QA only after the TTS process exits, using Python 3.12 with mlx-whisper, scipy, soundfile and numpy:

```sh
uv run --no-project --python 3.12 --with mlx-whisper --with scipy --with soundfile --with numpy python /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/check_speech.py
uv run --with numpy --with scipy --with soundfile --with pyloudnorm python /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/finish_audio.py
node /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/video/vector_assets.mjs
uv run --with numpy --with soundfile python /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/build_video.py
uv run --with numpy --with soundfile python scripts/video.py /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/renders/01-do-vesny.wav /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/renders/01-do-vesny.checked.timeline.json --scenario /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/episodes/01-do-vesny.md --format /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/video/format.json --captions --chrome "$PERFORM_CHROME" --out /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/renders/final
python3 /Users/iorlas/Workspaces/ru-voice-clone/worlds/do-vesny/build_cover.py
```

`finish_audio.py` keeps a dialogue-only input to avoid adding the bed twice. If intentionally replacing the dialogue master, also refresh that backup before mastering. Reusable scene caches retain untouched renders. Do not run transcription while the large speech model is resident on this 36 GB Mac: the initial combined run reached heavy swap; sequential stages completed successfully.

## Packaging draft

Primary title: **В июле пришла вечная зима | До весны**

Alternatives: **Говорили, будет теплее. Мы поверили.** / **За этой стеной должна быть улица**.

Description: Художественная история о семье из Петербурга, которая оказалась не готова к внезапному глобальному холоду. Когда обычные способы спастись закончились, за наружной стеной открылась тёплая комната. Анимационный космический хоррор «До весны».

The requested three-minute vertical format is supported by the [YouTube format reference](https://support.google.com/youtube/answer/15424877). This is a local first cut; no upload, publication or repository commit was performed.

Final delivery verification: 270 Python tests passed (2 skipped), 50 Node tests passed; full movie decode succeeded, 118 caption pages and 29 nonempty character speech envelopes verified. Video/audio durations differ by about 1 ms. Prop continuity and declared picture/sound sync report no errors. Final media hash and exact technical data are in `renders/delivery.json`; regenerate them with `verify_delivery.py`.
