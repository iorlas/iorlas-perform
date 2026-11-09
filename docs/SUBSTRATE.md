# Reusable video substrate

This development snapshot extends the existing scene-design/2 → scene-sheet/2 → shots/2 → SVG/Remotion path. It does not require Vadik-world character IDs. `proto@0.1.0` is the development rig; released character rigs remain immutable. The engine API and existing scene contracts remain compatible.

## Authoring and units

A design declares `world`, `stage`, `cast`, `sets` and `scenes`. An independent cast voice can declare its own `id`, `rig`, `char`, `pose` and `expr`; generic paper characters accept independent IDs. Native character looks keep their identity checks. The executable example is [build_substrate.py](../video/engine/demo/build_substrate.py), including a seated woman and a standing man with no Vadik-world IDs.

The unit chain is rig head units → metres → output-frame fractions. `video/world.json` declares a 0.25 m head, four body types, depth layers and world styles. A metric set declares `m_px`; registered prop dimensions are `size_m × m_px × depth factor`. Proto placement scales the rig once by `m_px × head_m / head_px`. Character height and native style fits remain explicit. Art-native head boxes measure crown to chin, excluding long hair tails and accessories; hand geometry retains the skeleton head unit.

Use `place_m` for new props and `x_m`/named shell slots for cast. Existing H-relative layouts and explicit pixel views remain supported. An external metric chair uses its seat anchor, hides the rig's embedded chair and adjusts the supported seated legs to keep both seat contact and feet on the floor. Legacy rigs without native seated legs still need a desk mask.

Proto exposes 17 anchors, four bodies, ten looks, shared poses, hand appearance controls and measured head/hand/foot contacts. [CAPABILITIES.md](../video/rigs/proto/0.1.0/CAPABILITIES.md) is generated from runtime capabilities, including native seating/walk ports and profile limitations. Unsupported views/poses fail during authoring rather than silently becoming frontal poses. Mama and Mihalych retain their native seated and walk shapes; existing approved shared poses have 120 byte-level SVG baselines.

## Cameras, gaze and formats

Named head frames are extreme_wide, wide, medium, medium_close, close and extreme_close. Inserts fit the measured object; multi-subject shots fit the group in the selected aspect ratio. Explicit `view` or pixel camera controls take precedence. `framing:"legacy"` selects historical layout widths.

`move` accepts hold, push, pull, drift and snap, or a preset object with duration/easing. A same-subject, same-frame cut carries the previous final zoom; `carry_zoom:false` declares an intentional reset. Semantic gaze accepts camera/left/right/down or a placed actor/object/region ID. It resolves at compilation; it does not continuously track moving props.

Select `--format` before composition: native 16:9 and 9:16 cameras are calculated at their final aspect ratio. `--captions` uses the profile's subtitle band, horizontal UI-safe region and line length. Captions keep short particles with their next word and render one shaped SVG text run with per-word highlighting. Timing uses verified absolute per-word `words:[{word,start,end}]` values when supplied by the timeline, otherwise proportional character timing. Aligned caption pages retain a readable hold while word highlighting follows the performance.

## Props and continuity

[registry.json](../video/props/registry.json) contains 24 prop types and 49 state sprites. Metric props provide dimensions, anchors and optional screen boxes. Each prop ID has one identity throughout the design. Initial set placement is followed by shot `prop_state` changes; full state snapshots carry across shots and scenes, including props absent from the next set's initial drawing.

Examples of changes:

```json
{
  "cup": {"owner":"boris:R"},
  "phone": {"state":"lit", "screen":"message"},
  "door": "open",
  "clock": {"clock":"18:41"}
}
```

Release explicitly with `owner:null` and a location such as `{"on":"console","dx_m":-0.5}`. Ownership follows the measured hand and uses the source hand skin. Duplicate hand ownership, invisible handoffs, undeclared resets and implausible clock changes fail validation. Explicit offscreen handoffs and story time jumps are supported. Screen animation uses an absolute start time so cuts do not restart progress.

Scene `sync` points bind a sound beat to a cut, snap, screen or visible prop-state event. Validation compares resolved picture/sound times within one frame (minimum tolerance 40 ms), and verifies the relevant prop is in view. This is a picture-event contract, independent of the chosen sound generator.

Bounded `svg` overlays accept authored vector content, a source `viewBox`, timed SVG states and deterministic `motion:{from:[x,y,scale,rotation],to:[...],duration,delay}`. They support physical inserts and moving paper panels without CSS animation or per-world renderer code.

Custom `size_m` vector props are retained on drawn SVG backgrounds as well as registered sprites. A prop marked `emissive:true` keeps its source colour under scene lighting, for screens and luminous openings.

## Reusable shell and light

`{"shell":"corridor"}` expands [set_g.json](../video/art/set_g.json): a metric shell, named slots and default furniture. Override the palette, objects, light or remove default object IDs. The final proof reuses it as a simple after-work room.

[lighting.json](../video/lighting.json) defines day, night and point_source. Dusk and fluorescent are palette offsets. Set, cast and props receive separate linear-RGB gains; night cast luminance is 70% of day, tested by independently rasterizing output pixels. A point source can bind to a prop anchor, follow a held emitter and activate only in lit/on states. Filters are bounded to the visible viewport. The point-source model is stylized distance-based illumination, not a physical shadow solver.

## Reproduce and verify

Prerequisites: Python/uv, Node, ffmpeg and Chrome. Run `npm ci` in `video/engine` for the pinned renderer. `rsvg-convert` enables independent raster geometry/luminance checks. From the repository root:

```sh
python3 video/engine/demo/build_substrate.py --out /tmp/substrate --speech
uv run --with numpy --with soundfile python scripts/video.py gates /tmp/substrate/scenario.md --timeline /tmp/substrate/timeline.json --format landscape-720 --out /tmp/substrate/gates-landscape
uv run --with numpy --with soundfile python scripts/video.py gates /tmp/substrate/scenario.md --timeline /tmp/substrate/timeline.json --format /tmp/substrate/portrait-30s.json --out /tmp/substrate/gates-portrait
uv run --with numpy --with soundfile python scripts/video.py /tmp/substrate/proof.wav /tmp/substrate/timeline.json --scenario /tmp/substrate/scenario.md --format landscape-720 --captions --chrome "$PERFORM_CHROME" --out /tmp/substrate/landscape
uv run --with numpy --with soundfile python scripts/video.py /tmp/substrate/proof.wav /tmp/substrate/timeline.json --scenario /tmp/substrate/scenario.md --format /tmp/substrate/portrait-30s.json --captions --chrome "$PERFORM_CHROME" --out /tmp/substrate/portrait
```

Set `PERFORM_CHROME` to the installed executable. `--speech` uses macOS Milena as local scratch speech, not cloned character voices. Without it, the builder writes synthetic diagnostic tones. The demonstration is intentionally 30 seconds; its portrait profile inherits the Shorts checks and changes only the duration target to 30–35 seconds. Default Shorts retains its 45–60 second target.

The proof exercises independent cast IDs, external seating, metric objects, camera motion and inserts, gaze, expressions, ownership/release, running screens/clocks, three lights, captions and synchronized sound/picture events. Separate builders cover all six head frames/five moves, generic turns, native seated/walk motion, the full prop sheet and three lighting states.

```sh
uv run --with pytest --with numpy --with soundfile --with pyyaml python -m pytest tests -q
node --test video/engine/test/*.test.mjs
python3 scripts/sync_proto_capabilities.py --check
python3 scripts/sync_proto_styles.py --check
uv run video/rigs/verify.py
git diff --check
```

Format rhythm gates limit a shot to six seconds and require a new picture event within eight seconds. Camera motion removes static time but does not excuse an overlong shot or replace a picture event. Landscape profiles expose 90% action-safe margins and 80% title-safe margins for text overlays.

The SVG golden suite protects approved character poses and representative complete scene frames. Chrome-rendered films provide the final visual check; raster tests independently check footwear and light output. Scene cache keys include enriched scene/world data, rig locks, mouth tracks, engine and adapter code, output size/fps and codec. A format or renderer change therefore invalidates the relevant cached scene.

## Snapshot, release and rollback

Keep this work in the world-scale checkout until reviewed. The development rig's `rig.lock` captures the exact runtime snapshot and is verified during staging. After an intentional rig change, remove only that development lock, regenerate it with `uv run video/rigs/verify.py --lock video/rigs/proto/0.1.0`, run verification and inspect goldens. Do not regenerate goldens merely to silence a failure. Released rig directories stay unchanged; a later released rig change gets a new version directory.

This implementation does not commit, publish, merge, push or update the installed plugin cache. Follow [RELEASING.md](RELEASING.md) when a release is authorized. The new engine feature warrants a minor plugin release. Existing scenarios can keep frozen rig pins, legacy views and old layouts. To roll back an experiment, retain the earlier scene/design and its rig pins, and select its prior renderer snapshot; do not overwrite frozen art or remove unrelated checkout changes. Cached outputs remain inspectable through their per-render manifest.

## Film development and cast design

The technical substrate above is not a storytelling system. [Film development](../skills/film/SKILL.md) adds treatment, screen-action writing, causal setups/payoffs, ending review and cast briefs using the existing character substrate. [Research](research/film-storytelling.md) records primary sources and local judgments. Audio stories keep the scenario → perform route; films use action-led development and a rough animatic before final audio integration. Each film can have its own faces, silhouettes, clothes and performance built on shared controls, parts and rig mechanics. A brief is not accepted art.

### Film execution

The [action timeline adapter](FILM-TIMELINE.md) now accepts `film-timeline/1` frame-authored scenes, actions, sounds and optional speech. It feeds the existing design compiler, engine-neutral shot contract, mouth/caption system and renderer. Silent scenes have explicit ranges independent of spoken turns; the audio-led route remains unchanged. The final mix is checked against the authored film duration.

`proto@0.2.0` adds optional world-owned appearance data using shared skeleton, IK, hands and controls. The Do vesny v2 cast uses individual face/hair paths and garment details on that substrate. Version 0.1.0 is preserved. New appearances and paired gestures still require visual evidence; support is not inferred from a brief alone.

The development additions remain uncommitted and unpublished. Production art and storytelling quality are separate judgments from technical frame/rig validation.


## Opt-in film design experiments (2026-11-09)

The Do vesny viewer review exposed visual authoring issues beyond physical-unit checks. Its world-local experiment is `worlds/do-vesny/development/v4-development-review.md` in the ru-voice-clone workspace, with two new scripts and a 16-second rendered movement/design proof. V3 remains the full-length cut.

Caption formats may opt into `caption_style: {"align":"frame","theme":"paper"}`. Frame centering uses x=.5 and symmetrical clearance inside the UI-safe horizontal bounds; existing format defaults are retained. Production rendering and preproduction use the same `videopreprod.caption_style()` resolver.

Actor/shot-cast `motion` is explicit root travel: `{from:[x,y],to:[x,y],t0:seconds,t1:seconds,easing:"linear"}` in scene pixels and scene-relative time. Times clamp outside the range; `easing:"smooth"` is also supported. This is not automatic locomotion: author a matching pose/gait track, starts/stops and physical interaction separately. Held metric props and light sampling follow the same root. Validation rejects malformed coordinate/time data. A changing camera does not alter scene-space root coordinates.

`proto@0.3.0` is a new experimental snapshot. `char.appearance.expressive:true` enables stronger custom-face eyelid, mirrored-brow, pupil and mouth-curve controls, using the existing expression presets. It changes no skeleton or measured anchors; absent/false keeps 0.2.0 output. Previous versions and approved stock artwork remain frozen. Do not silently retarget existing films to the experiment.

The five-type world-local object kit demonstrates metered dimensions, palette/wear variants and semantic moving-handle contacts. It is not yet a generic room planner or a replacement for the shared prop registry. Grain is an optional fixed-seed SVG set-surface treatment, not a substitute for furniture design. Inspect the actual sequence; numerical contact and caption checks do not establish the look or pacing.
