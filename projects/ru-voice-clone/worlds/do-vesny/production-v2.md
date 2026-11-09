# До весны — revised test cut (rejected)

Viewer review rejected this version: overwhelming silence, missing narration, disembodied opening hand and confusing late body-part scenes. Its technical passes did not establish storytelling or staging quality. V3 addresses that feedback.

2026-11-09. Action-led, limited-animation production test. V1 remains intact. This is a complete three-minute test cut; detailed locomotion, cloth and footwear performance are still schematic.

## Delivery

- `renders/v2/final/v2.mp4`: 1080×1920, 30 fps, 180 seconds, H.264/AAC, Russian speech/captions.
- `renders/v2/verification.json`: verification of the actual encoded file, frame count, sampled picture/edge coverage, audio alignment and true peak.
- `renders/v2/family-design.png`: front/profile and silhouette review of the film-specific family.
- `renders/v2/pre/storyboard/`: shot stills, contact sheets and storyboard data.
- `development/v2-screenplay.fountain`: readable screenplay. `development/v2.film.json` is the explicit edit clock; `development/v2.film.design.json` is the shooting/design source.

## What changed

The story is staged through 48 shots in seven scenes, with eight brief speech cues. The television forecast is diegetic sound; there is no storytelling narrator. Action, effects and silence own their timing. The final twenty-second scene has no speech.

The mirror first anticipates an ordinary gesture, then gives a specific place to test. Both parents verify warmth before using the route. The closing hand response answers the immediate survival question. The cold's cause and the rescuer's identity remain unknown. The exit does not vanish, and no new homecoming question or omniscient last line displaces the ending.

The cast uses individual world-owned face/hair paths, facial landmarks, garment details and body/performance choices on `proto@0.2.0`. The shared skeleton, IK, hands, gaze and speech controls remain the foundation. Existing rig versions, including approved `proto@0.1.0`, are unchanged.

## Review and corrections

Actual frame review caught missing appearance modules in the storyboard preview, portrait artwork clipping to a landscape canvas, disconnected hand inserts, a blanket behind the bodies and a reflected arm crossing a face. These were fixed before delivery. Browser failures now fail storyboard generation instead of producing silent blank cells.

The full-body handhold experiment demonstrates why contact coordinates alone are insufficient: even matched points read as raised fists. The delivered crossing instead uses supported-wrist detail, a visible step over the sill, the child's face, then the family on the warm side. The experimental paired-contact evidence is retained but is not a claim that this rejected pose is in the film.

The mirror clue retains a six-second hold so both bodies can be compared. Some set-space animation rectangles extend into platform UI areas, but meaningful hand/foot contact remains in the picture; these warnings concern illustration bounds rather than interface text. No blocking preflight finding remains. Technical checks do not establish the film's emotional effectiveness.

Voice takes use local synthetic character references. Seven short cues transcribe with matching words; the isolated word `Сожми` is transcribed phonetically as `Сажми`. That recognizer spelling does not independently establish a pronunciation error, so it is recorded rather than counted as an exact lexical match. The unclear mirror call was replaced with the verified `Пап?` take, and the car line with the verified `В машине есть печка.` pickup. Original procedural sound is mixed from the same authored event clock.

## Reproduction

Use the plugin's world-scale checkout and its local dependencies. World scripts resolve that checkout explicitly. The prepared speech clips are retained, so rebuilding picture does not require rerunning the voice model.

From the ru-voice-clone workspace:

```sh
python3 worlds/do-vesny/development/build_cast_v2.py
node worlds/do-vesny/development/v2-assets.mjs
python3 worlds/do-vesny/development/v2-repairs.py
```

With the plugin's uv environment, run `development/build_film_v2.py`, then `development/mix_v2.py`. Render through `scripts/video.py` with `renders/v2/v2.wav`, `development/v2.film.json`, `--design development/v2.film.design.json`, `--format video/v2/final-format.json`, `--out renders/v2/final --captions` (paths relative to this world). Run `development/verify_v2.py` after rendering. `development/family_review_v2.mjs` reproduces the cast sheet source.

Implementation validation: 294 Python tests passed, 2 skipped; 52 engine tests passed. New adapter tests, lint/format checks, all rig locks and generated style/capability manifest checks pass. Changes are local and unpublished; the installed plugin cache was not updated.
