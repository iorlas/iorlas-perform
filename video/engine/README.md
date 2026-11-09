# video/engine: the Node half of the video path (Remotion)

Two languages, split at `shots.json`.

```
scene.py (--video)                 scripts/videoplan.py + scripts/video.py (Python, uv)          video/engine/ (Node)
wav + timeline.json  ------>  timeline v2 -> scene sheet -> resolver + mouth -> shots.json  --->  render.mjs per scene
                                                                                                   rig.lock verify, cache key,
                                                                                                   adapter -> Remotion -> scene.mp4
                                  <---- ffmpeg: concat (same engine + params only) + mux the mastered wav ----
```

- **Python** owns everything upstream of `shots.json`: timeline v2, the sheet emitter (`video/layout.json`), segmenting into scenes, cue resolution, the mouth envelope from audio RMS, joining and muxing. Tests: `tests/`.
- **Node** owns only what needs the rigs' JS or the engine: `render.mjs` verifies every rig against `rig.lock` (a tampered rig aborts before staging), copies the rigs byte-for-byte, computes the cache key, renders on a miss. Rigs stay plain JS and frozen (`../rigs/`).
- **Adapter isolation:** `src/adapter.mjs` + `remotion/` are the only code that knows Remotion. `src/stage.mjs`, `src/core.js`, `src/rig_lock.mjs`, `render.mjs` are engine-neutral. A plain Chrome + ffmpeg engine means replacing those two with the same `render()`, `ENGINE`, `ADAPTER_VERSION`, `CODEC`, `COMPOSITION` exports. Engine choice and evidence: `../spike/BENCHMARK.md`.
- **Cache key** (`<out>/cache/<key>.mp4`): rig id + version + sha256 + engine_api, shots hash, per-actor mouth hashes, core.js and composition hashes, fps, size, codec, engine, adapter version. A hit starts no Chrome. Scene videos are video-only; the mastered wav is muxed once at the end.
- **Join** refuses scene videos whose engine, adapter, codec or stream parameters differ.

```
node render.mjs --scene DIR --cache DIR [--work DIR] [--chrome PATH] [--concurrency N]   # DIR: shots.json + mouth_*.json; prints one JSON line
npm ci && npm test                                                                         # 3 rig/cache-key tests
uv run ../../scripts/video.py out/x.wav out/x.timeline.json                                # a finished scene -> out/x.video/x.mp4
uv run ../../scripts/scene.py examples/night_shift.md out/ns.wav --video                   # speech + video in one go
```
Needs Node >= 20 and a Chrome (`PERFORM_CHROME`, or Remotion downloads its own on first use).

## Design file (per scenario) -> sheet/2 -> shots/2
`examples/night_shift.design.json` (schema `scene-design/1`, documented in `scripts/videodesign.py`) sits next to the scenario and replaces `layout.json`'s default props: sets, shots per beat (a beat = a turn or sfx of the scene, counted from 1), shot types `wide/medium/close/insert/inset` (`layout.json` `frames`), `push_in`, per-shot cast, scene transitions (`time_card` dissolves through a caption: out of the scene, into the next), and named screen contents driven by cues. With a design file the sheet is derived on every run; hand-edit the design, not the sheet.
shots/2 adds `set, shots[{id,t0,frame,set,camera{viewBox,push_to?},cast,props,inset?}], sets, props, screens, transitions` to shots/1; `core.js` draws set -> props -> cast -> inset -> captions -> transition overlay.
Placeholders: `video/placeholders.json` gives flat sets/props the real ids (setA_office_dusk, setB_office_night, setC_palych_home, clock, dashboard, phone, cricket, monitor, desk); art dropped in as `video/assets/sets/<id>.svg` or `video/assets/props/<id>.svg` replaces them with no other change (it enters shots.json, so the cache key follows).

## Scene sheet (`scene-sheet/1`)
`{fps, size, camera:{viewBox}, background, lead, cast:{<voice>:{actor}}, scenes:{<scene title>|"*": {actors:[{id, rig:"id@semver", kind?, layer, pose, offset, pose_override}], cues:[{at|turn, offset?, actor, channel:"state"|"expr"|"pose", value, blend?, screen_text?, led?, shake?}], camera?, captions?}}}`.
`scene.py --video` writes `<out>.sheet.json` from `../layout.json` when it is missing (the cast on stage per scene, default expression/state) and never overwrites it: the cues are the author's acting layer, edit them and re-run; only scenes whose frames change re-render.

## Open items
- Not drawn yet (art later): colleagues walking out, window, cricket pose, typing hands, glasses reflection, match cuts; insert shots on empty cast show only props.
- **Rig-side blocker, pairing:** Mihalych `sit_side` is edge-on to Zinaida's `side`, so her screen is invisible; the pair is Zinaida `q` + a fixed offset from `layout.json` (same in every scene, no per-scene edit). A true pair needs a new Mihalych version with a `sit_q` pose (frozen versions are not edited).
- `core.js` runs rigs that register expressions/poses on the rig or in `HF.EXPR`/`HF.POSES` (Mihalych, Zinaida, Vadik, Palych). Not yet tried: Friend, Kristina, Stas, Neyroset (add a `layout.json` cast entry per voice; a voice with no entry is an error, never a stand-in).
- Scenes come from scenario headings and `{pause}`; the default sheet acts from `[tags]` (expressions per rig, `layout.json` `expr_map`), keywords, sfx and `<!-- screen: STATE "text" -->` directives. Body poses, gaze and camera moves follow authored scene cues; they remain static when no cues are supplied.
- Untested: camera moves, ducking, 9:16, Remotion's own Chrome on a clean machine, scenes much longer than a minute.

### Parametric character placement

Proto actors carry `char: {look, body, height?, prop?, ...}`. A named actor can use its own registered look (for example actor `kristina` with `look: "kristina"`); another character's look remains a stand-in error in scene design. Select a pose from the proto manifest rather than a legacy rig's pose names.

`module.registers.measure` is an optional rig export `(char, pose, override) -> {dim, seated_pose}`. The scene solver invokes the verified rig through `src/measure.mjs`, caches by rig lock and character/pose, and applies scene scale once. Standing offsets put the measured floor on `stage.floor`; seated offsets put the measured pelvis at the seat. Rigs without this export keep their manifest dimensions. Proto hand targets are converted from stage pixels to head units.

Reproduce the Kristina/friend preview without TTS or npm dependencies:

```sh
python3 video/engine/demo/build_proto.py --out /tmp/proto-scene
node video/engine/demo/render_frames.mjs /tmp/proto-scene/scenes/s01 /tmp/proto-scene/frames 12
# Rasterize the SVG frames with rsvg-convert; encode numbered PNGs with ffmpeg if needed.
```

The preview uses the same verified rig files, core frame function, character definitions and per-look expressions as the video adapter.

The female looks also expose `stand_3q`, `stand_side`, `back_view`, `sit_front`, `sit_3q`, `sit_side`, `sit_side_crossed`, and `walk_f0`–`walk_f7`. Engine pose tracks resolve these per actor. Set a pose track's `blend` to `0` for held walk frames; the default remains 0.3 seconds for eased pose changes. `--showcase` on `demo/build_proto.py` builds a 12.5-second view/walk/seated review scene; render it at 24 fps to hold each 8 fps walk pose for three frames.


Palych and Stas can select their matching proto looks with `char: {look: "palych"}` or `char: {look: "stas"}`. Their look-specific poses preserve the source action names; static actor `prop` is forwarded to the drawing parts (optional thermos/notebook), and receiver poses retain the handset.

Zinaida uses her original object rig. Object actors support static `screen_text`, `led`, numeric `shake` and `cable` controls; state keys override these, and pose tracks/overrides select the original front/three-quarter/side projections. Object SVG IDs are scoped per actor, including the original fixed shadow filter. In scene design, use `{beat, actor: "zinaida", state, screen_text?, led?, shake?, cable?}` cues: the object remains on the `state` channel.

Build the six-second office review with `python3 video/engine/demo/build_office.py --out /tmp/proto-office-scene`, then run `demo/render_frames.mjs` on its scene directory. The scene includes Palych and Stas with their optional props and Zinaida cycling through idle, working, error and love.


World style snapshots are resolved from `video/world.json` during measurement and staging. A design's `world` may name `worlds.<id>` or supply a snapshot; explicit character styles take precedence over the world default. Actors and per-shot cast entries can override the world context. The renderer configures that actor's world before drawing, matching placement, and the complete snapshot is included in the cache input.

Optional `hand_tint` on designs, sets, actors, character placements or shot cast entries affects hand paint only; a more specific value wins and null clears it. Use a hex colour or `{color, mix}`. Character `hat` is independent of hair, and monster `mon.tail`/`mon.wings` are independent body slots. Build their preview with `node video/engine/demo/build_accessories.mjs /tmp/proto-accessories`, then use `demo/render_frames.mjs` on that directory.


### Gaze and mouth control preview

A static actor or per-shot cast entry can set `gaze: {x, y, cam}`. A gaze track uses keys such as `{t: 1.5, value: {x: -0.8, y: 0}}`; omitted fields inherit static actor gaze and `value: null` centres the eyes. The default blend is 0.2 seconds; set `blend: 0` for an immediate change. Camera-facing gaze (`cam: 1`) resolves against the current head pose before easing. In a scene design, use `{beat: 2, actor: "vadik", gaze: {cam: 1}, blend: 0.3}`.

```sh
node video/engine/demo/build_animation.mjs /tmp/proto-animation
node video/engine/demo/render_frames.mjs /tmp/proto-animation /tmp/proto-animation/frames 12
```

This eight-second preview uses synthetic envelopes and has no speech audio. Production uses the same controls with audio-derived mouth samples. Proto applies gaze to all ten looks and paper-family mouths now consume those speech samples.

For a full-body raised-arm review with Vadik’s guarded rest, run `node video/engine/demo/build_vadik_gesture.mjs /tmp/vadik-gesture` and render its frames at 24 fps. The lift and return resolve look-fitted wrist targets and follow an outward shoulder arc, preserving the idle arm.


### Measured framing and camera moves

Proto shots without an explicit `view`, pixel `camera` override or group of subjects
use the rig's measured `head_box`. `world.json` defines `extreme_wide`, `wide`,
`medium`, `medium_close`, `close`, and `extreme_close`. The last frames an eyes
band (one quarter of the reference head), so clipping the crown is intentional.
Head frames include the source crown/cap and chin; long hair tails, hats and
accessories do not define head height. `hand_unit` remains the skeleton's 64px
unit. Measurement scales character height and placement exactly once. Existing
frozen rigs retain their authored pixel framing. `framing:"legacy"` retains
layout widths for a proto shot; explicit `view` always wins.

```json
{"id":"reaction", "beats":[3], "frame":"medium_close", "focus":"kristina",
 "cast":[{"id":"kristina", "gaze":{"target":"door"}}], "move":"push"}
```

`video/camera_presets.json` provides `hold`, `push`, `pull`, `drift`, and `snap`.
A move can override a preset, e.g. `{"preset":"snap","scale":0.9,"duration":0.3}`.
`dx`/`dy` are fractions of the starting viewBox; `scale` multiplies its dimensions.
A snap uses cubic ease-out then holds; other moves use smoothstep over the shot.
`easing:"linear"` is also supported. Only one move is allowed: combining `move`
with legacy `push_in`, `push_to`, or `pull_from` raises a compiler error.
Existing legacy pushes keep their timing. Object match cuts retain their authored
object alignment and can have a single subsequent move.

Consecutive measured shots on the same actor and frame class inherit the previous
final apparent head size, including a change of set/actor scale. `carry_zoom:false`
explicitly resets it. Changing frame class establishes its configured fraction.
The camera gate flags a carried cut with more than 2% head-size discontinuity.
Semantic gaze accepts camera/left/right/down or a placed actor, object, or region
id, as a string or `{"target":"id"}`. It resolves against shot placement when
compiled; animated object tracking is not yet part of this contract.

Reproduce the silent 20-second proof (all six sizes, five moves and carried cuts):

```sh
uv run --with numpy --with soundfile python video/engine/demo/build_camera.py --out /tmp/camera-proof
node video/engine/demo/render_frames.mjs /tmp/camera-proof/scenes/s01 /tmp/camera-proof/svg 12
node video/engine/render.mjs --scene /tmp/camera-proof/scenes/s01 --cache /tmp/camera-proof/cache --chrome "$PERFORM_CHROME"
```

Add `--portrait` to the builder for 720×1280. The frame exporter writes
`camera_log.json` next to its SVGs for deterministic position/zoom inspection.


### Complete substrate integration

See [docs/SUBSTRATE.md](../../docs/SUBSTRATE.md) for independent cast/world authoring, metric seating and props, continuity and sound-picture sync, reusable shell/lighting, native landscape/portrait composition, safe captions, the 30-second real-Chrome proof, validation and snapshot/release reproduction. The development rig capability matrix is [CAPABILITIES.md](../rigs/proto/0.1.0/CAPABILITIES.md).
