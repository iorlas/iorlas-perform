# Proto substrate handover (2026-11-09)

The reusable substrate plan is implemented and verified in `/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale`, branch `world-scale`. Changes remain uncommitted and unpublished. The main checkout and frozen released rigs were left intact.

## Integration reference

`/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/docs/SUBSTRATE.md` documents authoring, physical units, framing, prop continuity, lighting, formats, reproduction, development lock handling, release preparation and rollback. This replaces the previous handover's stale capability and outstanding-work statements. Beads epic `iorlas-perform-3sl` records completed implementation milestones; native seated/walk work is tracked by `iorlas-perform-dob`.

## Delivered behavior

- Four bodies, ten looks, 17 measured anchors, source-native head framing and hand contacts; capability matrix reports each look's supported poses/views and limits. Mama/Mihalych native seating and walk ports are included. Approved shared character artwork is protected by 120 SVG hashes.
- Six measured head frame classes; object inserts; hold/push/pull/drift/snap presets, duration/easing and zoom carry. Semantic gaze targets reach the rig.
- 24 metric prop types with 49 state sprites; state, hand ownership, clock and screen continuity across cuts/scenes, measured held props, explicit release/handoff and AV sync validation.
- One metric set shell with slots, configurable objects/palette and day/night/point-source data. Night cast linear luminance is 70% of day, independently raster-tested.
- World-independent generic cast IDs; native landscape/portrait camera composition, UI-safe captions with proportional Cyrillic text spacing, six-second shot and eight-second picture-event gates, landscape action/title-safe data.

## Final proof

Two independent characters in a 30-second scene exercise seating, camera moves, gaze/expressions, inserts, ownership/release, screens/clocks, all three light states and synchronized effects. Speech is local macOS scratch speech, not cloned performances.

- Landscape: `/Users/iorlas/Workspaces/ru-voice-clone/substrate-proof/render-landscape/proof.mp4`
- Portrait: `/Users/iorlas/Workspaces/ru-voice-clone/substrate-proof/render-portrait/proof.mp4`
- Contact sheets: `substrate-proof/landscape-review.png` and `substrate-proof/portrait-review.png` beside this file.
- Reproduction source: `video/engine/demo/build_substrate.py` in the worktree. The proof directory contains scenario/design/timeline/audio, format data, resolved scenes, render manifests, gate reports and `verification.json`.

Both formats have zero blocking gate findings and zero warnings. Final checks: 266 Python tests passed, 2 skipped; 48 Node tests passed; 62 complete-scene SVG goldens and 120 approved shared-pose hashes match; all rig locks verify; generated style/capability manifests are current; `git diff --check` is clean. Actual films contain H.264 video and AAC audio, both exactly 30 seconds, at 1280×720 and 1080×1920.

Development rig: `proto@0.1.0`; verified SHA-256 `a1fc3427c7f49c6def1bbe915a95bd93ac1ff2f5c82c21f47f48962ee9af72bf`. Do not casually regenerate goldens or edit frozen rig versions. Snapshot/release steps are documented; committing, merging, publishing and plugin-cache updates require separate authorization.

## Character direction retained

Native looks preserve the established Vadik-world appearance. Keep relaxed hands straight, slim necks and natural shoulders. Preserve the reviewed skull silhouettes, side hair, mouth shapes and arm spacing. Generic views do not imply that every native look supports every profile or rear pose; consult the generated capability matrix.

## Film development follow-up (2026-11-09)

The first Do vesny film exposed a separate authoring gap: the audio-story workflow produced illustrated narration rather than a fully staged film. The worktree now has `skills/film/SKILL.md` and primary-source research at `docs/research/film-storytelling.md`; scenario, perform, video, shorts, world-bootstrap and video-art route cinematic work to this development stage. Custom film casts reuse the shared character substrate with individual faces, silhouettes, clothes and performance; they do not require a new rig engine or copying stock named characters.

Proposed Do vesny revision: `worlds/do-vesny/development/v2-treatment.md`, `v2-screenplay.fountain`, `v2-cast-briefs.md` in this workspace. V1 remains intact. These are development drafts, not accepted designs or a rendered v2. The immediate survival story closes visibly; the identity and reach of the observer stay unknown.

The additive `film-timeline/1` adapter is now implemented: explicit frame ranges, action/sound beats and optional speech feed the existing compiler and renderer. See `docs/FILM-TIMELINE.md` in the world-scale worktree. `proto@0.2.0` adds generic world-owned appearance paths on the shared skeleton; the 0.1.0 baseline stays intact. The revised 180-second cut is `worlds/do-vesny/renders/v2/final/v2.mp4`, with actual-file verification and a cast review sheet in `renders/v2/`. `worlds/do-vesny/production-v2.md` records reproduction, corrected defects and the limits of the limited-animation test. Technical implementation and test-cut rendering are tracked by iorlas-perform-c9r and iorlas-perform-z3z. No commit, push, publication or plugin-cache update was performed.

## V3 correction after viewer review

The viewer rejected Do vesny V2: nearly absent speech/narration, a disconnected-looking opening hand, and confusing late limb/foot inserts. The earlier missing-narrator comment had been misread as a request to remove narration. V3 restores narration and meaningful family dialogue (39 cues, approximately 93 seconds of performed speech) and stages the family in recognizable rooms, without those inserts. Current delivery: `worlds/do-vesny/renders/v3/final/v3.mp4`; script and evidence are linked from `worlds/do-vesny/production-v3.md`. Technical passes on V2 did not establish creative quality. Film/QA guidance now records this distinction and the need to review body ownership, actual sound and the running sequence. Tracked by iorlas-perform-zpu.


## V4 writing / visual development experiments (2026-11-09)

V3 remains the current full-length movie. New material is exploratory: two complete screenplay alternatives (`worlds/do-vesny/development/v4-a-cupboard.fountain` and `v4-b-landing.fountain`) and a 16-second design/movement proof at `worlds/do-vesny/renders/v4-style-proof/style-motion.mp4`. Recommendation: A, the familiar cupboard opening onto impossible depth. Script A has 36 voiced cues / 184 spoken words; B has 38 / 185; both keep three narrator passages. They still need a performed animatic to establish the three-minute timing.

The three requested writing repositories are downloaded under `research/writing-skills/`, pinned in `snapshots.json`, without personal installation. Scope, useful rules, fiction exceptions, independent reader findings and AI research sources are documented in `worlds/do-vesny/development/v4-development-review.md`.

The proof demonstrates opt-in frame-centered quiet captions, five metric object primitives with meaningful contacts and variants, fixed-grain set texture, explicit root travel with authored side-walk keys, moving-handle contact, and expression close-ups. `proto@0.3.0` adds opt-in expressive custom faces without changing the old versions. The kit remains world-local and experimental; automatic room layout, stair traversal, carrying and paired contacts are not delivered by this prototype. No image/video generation model was installed or run.

Encoded proof verification records 16 seconds / 480 frames, 1080x1920 H264/AAC, actual glyph-center equality and zero sampled geometric handle-contact error. Checks: 295 Python tests passed / 2 skipped, 57 Node tests passed, object-kit test passed, all rig locks verify, whitespace checks clean. These are scoped implementation checks, not user acceptance of art or story. Task: iorlas-perform-bua. No commit, push, publishing or plugin-cache update.

## Current rendered comparisons and Plumbus (2026-11-09)

The corrected 16-second walking proof is `worlds/do-vesny/renders/v5-motion-proof/motion.mp4`: a faster two-step approach with authored stance contacts, corrected footfall timing and a single visible arm in strict side silhouette. Experimental `proto@0.4.0` adds optional far-arm occlusion/layering; frozen earlier versions remain unchanged. This remains authored locomotion, not automatic walking, stairs or carrying.

Three complete 180-second editorial comparison movies are under `worlds/do-vesny/comparisons/2026-11-09/{writing-clearly,redaktura,humanizer-ru}/video.mp4`. Their `index.html` player switches at the current timestamp and jumps to the six narrator passages. Picture, family performances and timing are controlled across versions. A and B change six narrator passages each; C retains the source after the humanizer fiction scan and independent review found no justified edits. These are editorial passes on V3, not rendered versions of the V4 cupboard screenplay. See the comparison README for scope and provenance.

The full revised Plumbus owner-review episode is `worlds/plumbus-review/renders/v2/plumbus-owner.mp4`: 6:34.77, 17 tabletop sequences, original synthetic narration and explicitly fictional uses. It supersedes the short structural experiment; see `worlds/plumbus-review/production-v2.md` for reproduction and limits. No reference footage or creator voice clone is used.

All five final encoded files pass duration/frame/codec, source-audio correlation and sampled black-frame checks; evidence is in the comparison directory's `delivery-verification.json`. Runtime checks: 296 Python tests passed, 2 skipped; 59 Node tests passed; all rig locks verify. Tasks: `iorlas-perform-6e5` (comparisons/walk), `iorlas-perform-5id` (Plumbus). Full V4 family locomotion/paired interactions remain tracked by `iorlas-perform-4m1`. No commit, push, publication, global skill installation or plugin-cache update was performed.

## Godot / SVG hybrid proof

User requested a 3D POC. The isolated Godot project is `worlds/do-vesny/godot-poc/project.godot`; its twelve-second review cut is `renders/godot-poc.mp4` in the same directory. It uses a true mesh room and props, perspective camera travel, an actual hinged door, shadows, warm light and a procedural paper shader. Anton remains an animated SVG cutout reusing the approved shared rig, not a full 3D human. The project includes interactive pause/restart/camera controls, scratch effects, source assets and reproduction scripts. See its README for scope and verification. Existing shared engine and films are unchanged by this POC.

The follow-up corrects the upward-bending reach, downward thumb, outward-facing profile shoe and duplicate silhouette baked into the old SVG shadow. These corrections are a world-local adapter, preserving frozen rigs. The original POC is saved as `godot-poc-v1.mp4`.

The scene's fifteen set objects now come from `godot-poc/objects.yaml`: explicit appearance, analogy, required features, baseline, mutation and parent/support placement. `asset-library/` contains 17 initial candidates, immutable parameter variants, deterministic resolution and ten focused tests. The Godot loader keeps parent transforms, including phone/mug/book on the table. No design is marked owner-approved solely because it renders. See `asset-library/README.md` and `research/sources.md` for the acceptance workflow and boundaries.

LifeSim's 32 local ITHappy meshes are only its used subset. The NAS raw packs have 3,199 FBX files (including aggregate/demo files): Interior Realistic 959, Office 2 1,874, Casual Food 366. Filename/category inventory is recorded; only a small shortlist has been visually classified. The scene uses three private mesh instances, including a wooden table selected from a labelled NAS contact sheet. Originals remain read-only and derived GLBs are in an external private temporary cache, not this repository. Rebuilding that cache is documented; the project now needs it. The phone remains an original procedural candidate. No publishing, commits, personal skill installation or shared-engine changes were performed.

## Full NAS catalog, physical story continuity and cinematic review (2026-11-09)

This section supersedes the earlier three-mesh/shortlist implementation status above. All 3,199 NAS source files now have rendered previews in 160 sheets, browsable at `worlds/asset-catalog/index.html`. Coverage audit found no missing previews, rendering failures or blank model cells. These are source-file counts, including aggregate files; only inspected selections have semantic descriptions, not the entire collection.

The Godot room now uses fifteen selected mesh-backed designs, replacing its remaining set blockouts. Fifteen versioned reusable baselines are frozen in `asset-library/baselines/`, distinct from the seventeen earlier candidates. Session curation does not imply owner artistic approval. Purchased originals stay read-only; converted models and protected content-addressed baseline copies stay outside both repositories under `~/Library/Caches/ru-film-assets`. The workspace contains metadata and rendered previews only. See `asset-library/README.md` and `reviews/scene-selection-review.md`.

The current twelve-second `worlds/do-vesny/godot-poc/renders/godot-poc.mp4` uses five authored cinematic shots from `camera.json`. Anton remains an animated planar SVG actor in a 3D set. The pantry has an actual opening, interior shelves and concealed contents; hand contact is checked against its handle anchor. `Review.command` opens one live window with release/left/right/top viewports sharing the same world and clock, initially paused at contact. Inspection controls do not change the release camera. `workspace.html` shows a recording of that single window; sequential diagnostic stills are supplementary. Release exports only one camera.

The shared perform checkout now implements `story-objects/1` in `scripts/storyobjects.py`, integrated with scenario lint and film compilation. Source-bound beats track one physical entity through hidden/visible states, supports, container/hand slots, ownership, transfers and explicit scene travel. Existing designs may be referenced by ID; inline objects need concrete descriptions and analogies. Deterministic validation produces a source/state packet for semantic review, rather than claiming to understand arbitrary prose. `room.fountain`, `room.objects.yaml` and `room.film.json` connect this to the actual set and camera preflight. The pocket-watch example in `worlds/do-vesny/development/object-story/` demonstrates hidden pocket → hand → another holder → another room → table, preserving identity and ownership; it is a format example, not another rendered movie.

Blender is recommended as the primary film authoring/rendering tool; Godot is optional interactive previs. Blender's Quad View and camera-bound timeline markers support the requested review/cut workflow. The delivered animated POC is still Godot; no Blender-native animated scene or engine comparison render has been built. See `asset-library/research/rendering-choice.md`.

Verification: shared Python suite 320 passed / 2 skipped; ten object-placement tests passed; new continuity code lint passed; runtime checks passed for contacts, supports, playback and shared-world/scrub/focus behavior. Browser checks passed for the 15-object inspector, twelve-second release playback, all-file catalog/filter/details, hidden-watch ownership transitions and four-view recording. The previous films, frozen rigs and shared JavaScript renderer remain unchanged. Tracking: `iorlas-perform-tsh`; broader locomotion remains `iorlas-perform-4m1`. No commits, pushes, publication, global skill installation or plugin-cache update.

## Architectural doorway and winter look revision (2026-11-09)

User review found the pantry looked like a small cabinet in the middle of the room. Current staging replaces it with original `film.room-doorway.v1`: a 2.23m panelled door in a full-thickness L partition joined to the north wall, ivory architraves, aged brass lever, threshold and skirting. A furnished adjoining room now exists behind the aperture; continuous floor, sofa and side table establish depth. Jar/carton sit on that table, positioned in the door's sightline. Source entity `doorway`, adjoining-room place and prop support/reveal relations are updated together. Exact hand-contact anchor is retained. The old pantry baseline is untouched, and its cut/source snapshot are preserved under `renders/godot-poc-cabinet-v3.mp4` and `revisions/cabinet-v3/`.

`look.json`/`look.gd` add procedural winter sky, low directional sun, cool window bounce and restrained warm interior reveal. `surface.gdshader` preserves source textures while adding plaster mottling, roughness, microrelief and cloth weave; `window.gdshader` adds subtle frost/Fresnel transparency. Pane surfaces are separated from the opaque frame at runtime: only glass has casting disabled, while walls/frame/door retain physical shadows. Roof is omitted for cutaway inspection; the cinematic camera crops the set. This is a stylized real-time improvement, not a fully realistic 3D character or path-traced film.

Sixteen frozen baselines now exist (fifteen active set instances), with private protected geometry. Both current release and four-view recording are twelve seconds/360 frames. Live `Review.command` starts paused at the open-door view, 9.1s. Source/camera preflight, ten placement tests, runtime sky/window-shadow/contact/playback and synchronized-workspace checks pass; browser playback/inspector checks pass. Existing Godot shutdown texture/resource warnings remain in logs; encoded output is separately checked. Tracking: `iorlas-perform-3vq`. No shared renderer/rig changes, commits or publication.

## Declarative film authoring and reusable looks (2026-11-09)

User requested a clear division between scripts and declarative descriptions. `worlds/do-vesny/godot-poc/scene.yaml` now references editable object/state, camera, look, performance and film-timing YAML, with Fountain for screenplay prose. `compile_scene.py` validates supported fields, ranges and references and generates `camera.json`, `look.json`, `performance.json` and `room.film.json`. Those JSON files are runtime outputs, not alternate editable sources. `authoring.manifest.json` records input/output and compiler hashes; `--check` rejects stale generated files without writing. Film action descriptions now come from the current source-bound story record, removing old duplicated cabinet prose. `AUTHORING.md` maps decisions to source files and implementation responsibilities.

Python handles compilation, validation, asset conversion and scratch-sound synthesis; JavaScript handles rig/gait/SVG algorithms; GDScript handles loading, interpolation, playback and review UI; shader code implements GPU formulas. Per-scene root travel, speed/phase, reach/contact keys, door angle, expressions, caption text/style, snow staging and sound cues/gains are declared in `performance.yaml`. Latch/hinge audio follows the door track. The current adapter remains a right-facing Anton SVG performer and a 360-frame/30fps proof, not general arbitrary choreography.

Reusable surface/glass presets live in `asset-library/materials/interior.yaml`; `look.yaml` explicitly binds every object and can override a source material such as the doorway's lime plaster or metallic hardware. Hardcoded object-name material lists have been removed. Presets control plaster mottling/microrelief, timber roughness, filtered fabric weave/sheen, brass and edge-frost glass. Formula changes need code; artistic parameter changes use YAML. Source textures and frozen geometry are preserved. The previous daylight cut is retained as `renders/godot-poc-daylight-v4.mp4`, with implementation/JSON snapshot under `revisions/daylight-v4/`.

`Prepare.command` compiles, resolves, preflights, regenerates poses/audio and imports; Run/Review/Render all invoke it. Verification: thirteen authoring-contract tests plus ten placement tests pass; source/metric/reach/camera, runtime material/architecture/contact and synchronized-workspace checks pass. Current encoded film and local browser player are checked separately. No shared renderer changes, baseline overwrites, commits or publication. Tracking: `iorlas-perform-lp7`.

## Impossible exterior-wall room and richer rendering (2026-11-09)

The user clarified that a normal adjoining room weakens the premise: outside the wall is street, so the room must not fit there. The current cut establishes the outside corner/street first, then shows a door emerging coherently through the blank plaster before Anton reaches it. On opening, the warm room is projected through the aperture from an independent World3D. Each release/review camera has a matching destination camera; the overhead view shows snow/street, not an ordinary room occupying that footprint. This is a cinematic portal implementation, without traversal, recursion or cross-world physical interaction.

Four new protected frozen designs (`film.exterior-floor.v1`, `film.exterior-window-wall.v1`, `film.pocket-shell.v1`, `film.winter-street.v1`) bring the library to twenty baseline versions, seventeen active instances. Apartment floor/window wall end at the exterior corner; the authored streetscape contains pavement, snow, kerb, road and opposite facades. The destination shell and furniture belong to `impossible_room`, never the exterior world. Previous source/cut are retained in `revisions/yaml-look-v5/` and `renders/godot-poc-yaml-v5.mp4`. Source originals and older baselines remain unchanged.

Native Metal 4 / Forward+ was verified on the installed Godot/M3 Max. `look.yaml.quality` enables 4× MSAA, 1.5× release internal resolution, 4096 shadow atlases, four-split directional soft shadows, contact SSAO, restrained SSIL and glow. TAA is disabled to avoid trails on the changing SVG textures. Review uses four synchronized views with 4× MSAA and matching per-view portal projections. `performance.yaml.portal` declares appearance/aperture/space data; `look.yaml.pocket` declares destination lighting. Actor remains planar SVG.

The shared `story-objects/1` validator now supports scene sightlines with an aperture, target place, window/portal kind and required conditions. Remote visibility is allowed only through an established open aperture; take/use/presence checks remain physically local. Semantic-review packets include sightlines. Source establishes three independent places (`room`, `outside`, `impossible_room`), rather than inventing a normal room location. Regression tests cover open/closed visibility and rejected remote access.

Verification: shared suite 324 passed / 2 skipped; shared lint/format passed; sixteen local authoring tests and ten placement tests passed. Source/topology/parent-space/reach/camera preflight, native runtime quality/appearance/contact and synchronized portal-camera checks passed. Current 12-second/360-frame H264/AAC cut and seventeen-object browser player verified. Evidence: `renders/verification.json`, `renders/impossible-space-review.json`, release samples and one simultaneous `workspace-review.png`/movie. Existing Godot capture shutdown resource warnings remain logged and are distinct from encoded-output verification. Tracking: `iorlas-perform-ike`. No commits, pushes or publication.

## Blender is now primary — native migration (2026-11-09)

User challenged continuing Godot after recommending Blender. The twelve-second
proof is migrated and actually rendered in native Blender 5.2.2 Cycles with Metal
GPU. World-level `worlds/do-vesny/{Render,Review}.command` now select Blender;
`blender-poc/` contains the adapter, configuration, encoded cut/player and checks.
Active portable sources are `worlds/do-vesny/scene/scene.yaml` and its referenced
YAML/Fountain files. JSON is generated. Old Godot source/cuts remain preserved
as historical comparison; the new pipeline never invokes Godot. Previous full
films are unchanged.

The private native file is
`~/Library/Caches/ru-film-assets/blender/do-vesny/scene.blend`, with the SVG-to-PNG
actor sequence in the neighbouring `anton/` directory. Licensed meshes/textures
are embedded privately, never browser-served or added as raw repository assets.
The file contains seventeen reused set entities, parent relations, shader nodes,
five marker-bound film cameras, baked actor/door/snow animation and native Cycles
Ray Portal BSDF. Destination geometry is in an offstage collection with a
declared 100m adapter offset; it does not occupy the street footprint. The portal
works per viewpoint without pre-rendered portal images. No Python frame handler
or external engine is required for native animation playback. Actor is still
planar artwork, not a skinned 3D person; physical traversal is not implemented.

Actual native verification checks 360 frames/30fps, five cameras, contact error
below 3e-8m, hinge travel, ray-portal node and saved four-region Quad View. The
graphical editor was inspected and the native rendered Quad View saved at frame
274. The initial background Quad View operator crashed; layout setup is now
deferred until a graphical window exists. The graphical launcher selects Metal
for that session without saving global preferences. Rebuilding from YAML
replaces the generated blend: native artistic edits must be saved as a new
variant. There is no automatic native-edit/YAML round trip.

Cold Metal kernel compilation took about two minutes; warm probes took about
two to three seconds per 720p frame. The completed 360-frame, 32-sample denoised
production render took about fourteen minutes. The final video is
`worlds/do-vesny/blender-poc/renders/blender-proof.mp4`: 12 seconds, 360 frames,
1280×720 H264/AAC. This FFmpeg build lacks libass; source captions are centred
SVG overlays rendered with librsvg. The player switches timestamp-preserving
between current Blender and archived Godot.

Validation: fifteen active authoring-contract tests and ten placement tests
passed, source/metric/topology/reach preflight passed, and native-file checks
passed. Encoding checks verify all native frame sizes, audio, no sampled black
frames and sampled pixel agreement with Blender output. The new player and
archive switch were tested in isolated Chrome. Evidence lives in
`blender-poc/renders/{native-verification,verification,browser-check}.json`.
The shared renderer/scenario plugin is unchanged this turn. Tracking:
`iorlas-perform-wd6`. No commits, pushes, publishing or global installation.

## Blender Lab MCP and agent workflow (2026-11-09)

The official experimental Lab add-on/server pair is pinned at
`dbbf836ad4b1025f14a2b3b504c43903f39e0b04` in a private tools cache. The repo's
`tools/blender-agent/` provides setup, a copied-scene launcher, a real MCP stdio
client and scoped acceptance scripts. It is usable without computer use or
restarting/configuring the host app. Global Blender preferences are not saved.

The private `scene-mcp-trial.blend` preserves the original asset relationships.
Structured scene inspection, simultaneous rendered Quad View, reversible light
edits, shared-frame changes, controlled-error recovery, client reconnection and
file reopening passed. A separate CLI worker rendered a release-camera preview.
Original `scene.blend` SHA-256 is unchanged. The actor remains planar SVG.

The client explicitly redraws before screenshots: bare upstream captures after
file reopen cycled through stale buffers, including blank pixels. Rendered
comparisons also wait for nonempty, stable views. The corrected launcher cancels
the add-on's pending auto-start callback to avoid double-start races. Failed
attempt evidence is preserved alongside the passing reports.

Read `tools/blender-agent/README.md` for reusable agentic best practices and
`worlds/do-vesny/blender-poc/renders/mcp-trial/README.md` for measured results.
`worlds/AGENTS.md` routes future Blender work there. YAML remains creative
source; native variants must be saved separately and accepted edits reconciled.
Long/full renders remain CLI jobs. No commits, publication or host MCP config
changes were made.

## Consolidated repository handover (2026-11-09)

The canonical project is now `projects/ru-voice-clone/` in the existing
`iorlas-perform` world-scale worktree. The original workspace path is a real
compatibility directory with linked contents. All private/local media and the
virtual environment moved intact; raw licensed assets stay in external caches.
The old project Git database was preserved privately. Read the repository's
`docs/FILM-HANDOVER.md` and `docs/FILM-HANDOVER-PROMPT.md` for the authoritative
current paths, branch, validation and next-agent instructions. Earlier absolute
project paths in this historical log remain compatibility paths on this Mac.

Handover gate results: 324 Python tests passed / 2 skipped; 59 Node tests passed;
10 object tests, 15 scene tests, native rig integrity, relocated source/preflight
and MCP capture checks passed. Broad existing Ruff lint/format debt remains;
see `docs/FILM-HANDOVER-VALIDATION.md` and Beads `iorlas-perform-d50`.
