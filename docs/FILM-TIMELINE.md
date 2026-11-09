# Action-authored film timeline

`film-timeline/1` is an additive input to the existing video compiler. Audio-led scenario timelines retain their original segmentation. Film development and the readable screenplay remain separate from this shooting/edit contract.

## Frame clock

```json
{
  "schema": "film-timeline/1", "fps": 30, "frames": 180,
  "scenes": [
    {"title": "Silent opening", "f0": 0, "f1": 60, "events": [
      {"id": "hand", "kind": "action", "frame": 0, "action": "A hand touches ice"},
      {"id": "tap", "kind": "sound", "frame": 30, "frames": 3, "sfx": "tap"}
    ]},
    {"title": "Reply", "f0": 60, "f1": 120, "events": [
      {"id": "reply", "kind": "speech", "frame": 15, "frames": 30, "voice": "speaker", "text": "Here."}
    ]},
    {"title": "Silent consequence", "f0": 120, "f1": 180, "events": [
      {"id": "turn", "kind": "action", "frame": 0, "action": "They turn toward the doorway"}
    ]}
  ]
}
```

Scene `f0/f1` are global, half-open frame ranges. They must cover the film exactly, in order, with no gaps, overlaps or empty scenes. Event `frame` is local to its scene. `frames` defaults to one for an instantaneous action beat; speech and sound normally specify their actual duration. Every event must stay within its scene. Unique event IDs and scene titles are required. Overlapping sound and speech are allowed. This adapter validates timing; it does not synthesize effects or judge the story.

`scripts/videofilm.py:timeline()` produces `timeline/2` with `timing: explicit`, scene ranges, entry indexes, and real speech turn IDs only. `videoplan.segment()` resamples shared boundaries to the chosen output frame rate once, rejecting a scene that collapses. `videodesign.beats()` includes all authored events, including actions and sound-only scenes. The existing design file still uses one-based scene beat indexes; map stable event IDs to those indexes when building a design. Sound metadata remains available for the mix and AV-sync checks. No fabricated speaker, spoken pause or narrator is required.

The existing shot, expression, gaze, overlay, prop and camera machinery is reused. Beat anchors resolve to entry times; explicit scene boundaries are independent of the first spoken line. Speech alone drives caption and mouth windows. A loud effect or bed cannot open a silent character's mouth.

## Commands

Given `edit.film.json` and `edit.film.design.json` (`scene-design/2`):

```sh
uv run scripts/video.py storyboard edit.film.json --format WORLD_FORMAT.json --size 360x640 --clean
uv run scripts/video.py animatic edit.film.json --format WORLD_FORMAT.json
uv run scripts/video.py gates edit.film.json --format WORLD_FORMAT.json
uv run scripts/video.py mix.wav edit.film.json --design edit.film.design.json --format WORLD_FORMAT.json --captions
```

Preproduction uses the authored clock, with no TTS duration estimate. Audio-driven `--timeline`, hybrid retiming and scratch matching are not film retiming tools: edit the film's frame events instead. The final mix must match the film duration within one PCM sample; integrate speech/effect clips at their authored offsets. No automatic effect synthesis is implied by the `sfx` field. The ordinary final render accepts this same source and checks the mix duration before staging scenes.

Portrait draft renders and animatics preserve the native aspect ratio. Storyboard contact sheets use portrait thumbnails for portrait frames. Stills load all verified rig modules in manifest order, and browser script failures/incomplete frame grids fail the render instead of silently producing black cells. Full production rendering still uses the same existing rig staging and scene cache.

## Character appearances

`proto@0.2.0` adds optional world-owned `char.appearance` data to the shared paper look. The skeleton, IK, hand construction, poses and controls are reused; front/profile face and hair paths, facial landmarks and garment accents can be designed per cast. Identity-specific artwork stays in the world's files. A missing appearance preserves existing paper output exactly. The earlier `proto@0.1.0` and its approved art remain unchanged. See the new rig's `RIG.md` for the data contract. This is an additive development snapshot, not a published release.

## Evidence and limits

`tests/test_film_timeline.py` covers silent scenes before/after speech, empty silent scenes with a direct sheet, independent effects, frame coverage at several output rates, captions/mouth isolation, invalid authoring, duration mismatch, legacy segmentation, preview module loading, browser failure detection and portrait drafts. The engine appearance tests compare old/default art and verify that speech alters only the new mouth slot.

The Do vesny v2 world is the longer end-to-end exercise. Its scenario/action data, mixed audio, shot plans, images and render are retained beside the earlier film. An animatic or limited-animation cut still requires visual/story judgment; passing these tests does not establish cinematic quality.
