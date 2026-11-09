# Do vesny — cinematic staging and review proof

**Archived prototype.** The current film workflow is Blender/Cycles in
`../blender-poc/`, with active authoring in `../scene/`. World-level Render/Review
commands use Blender. This directory is preserved for comparison/reproduction;
its YAML is historical, not a second active scene source.

A 12-second, 1280×720/30fps cinematic proof using Godot 4.7.2 Mono with native Metal/Forward+, an animated SVG actor and seventeen selected mesh-backed set designs. The full NAS visual catalog and story/asset contracts are shared resources. Existing films and frozen rig versions are preserved.

## Current impossible-room revision

The earlier adjoining-room staging gave the reveal a normal physical footprint.
The current exterior establishing shot shows street against the blank wall.
A door emerges through the plaster before contact. When it opens, a warm room
appears through the aperture although snow/street occupies that area in the
ordinary exterior world. The apartment floor and window wall are trimmed to
the exterior corner. Earlier baselines remain frozen; four new versions bring
the reusable library to twenty designs, seventeen used here.

`impossible_space.gd` renders the pocket shell and furniture in an independent
World3D. Every inspection camera has a matching destination camera and a
camera-layer-specific screen projection through the door. The overhead view
shows the real exterior footprint, not an adjoining room. These are cinematic
portal views; traversal, recursion and cross-world physical interaction are not
implemented. All views share the authored performance clock.

`performance.yaml` declares portal/appearance/aperture data. `look.yaml` declares
pocket lighting and quality settings: 4× MSAA, 1.5× release 3D resolution
(1920×1080 internally, downsampled to 1280×720), four-split directional shadows,
4096 shadow atlases, SSAO, restrained SSIL and glow. Review panes use 4× MSAA at
their own size. TAA stays disabled to avoid trails on changing SVG textures.
Native Metal/Forward+ was actually exercised; Compatibility cannot supply the
same effects. Runtime and capture logs record the renderer used.

The story ledger uses independent `room`, `outside` and `impossible_room` places.
Explicit window/portal sightlines permit seeing remote props when their gate is
open, while physical take/use/presence checks stay local. No ordinary adjoining
room location is used to justify the impossible view. The prior source/cut is
saved under `revisions/yaml-look-v5/` and `renders/godot-poc-yaml-v5.mp4`.

Older architectural notes below describe successive experiments; current YAML
and this section take precedence for current staging.

## Open and review

Start with `scene.yaml`; [AUTHORING.md](AUTHORING.md) explains what belongs in
YAML versus code. Camera/look/performance/timeline YAML is editable; sibling
JSON is generated. Launch/render commands run `Prepare.command` to compile,
resolve, validate, regenerate poses and import assets. `compile_scene.py --check`
rejects stale generated data. Reusable material presets are in
`asset-library/materials/interior.yaml`.

- `Run.command`: the authored single-camera cut, looping in real time. Space pauses; R restarts.
- `Review.command`: one live four-viewport workspace, with release/left/right/top views sharing the same 3D world and animation clock. Play/pause, scrub and choose room/actor/doorway/table focus. Inspection focus does not change the release camera.
- `workspace.html`: a browser recording of the simultaneous workspace. It is not a sequence of independent screenshots. Current release and workspace recordings have 360 frames / 12 seconds.
- `index.html`: the single-camera player; `library.html`: object briefs and selected baselines.

`camera.yaml` authors five motivated shots: establishing space, following the approach, connected hand/face contact, the door opening and a closer final hold. Lenses are 35–50mm, with a 20.25mm sensor-height convention. It replaces the exploratory orbit. The release has no technical HUD; its short caption remains. Review cameras are separate from the final camera plan.

## The scene

All fifteen set entities come from `objects.yaml` and the shared library: tiled timber floor, north/west plaster walls with a real window aperture, translucent four-pane window, sectional radiator, wooden table, smartphone, mug, hardback, ladder-back chair, architectural doorway/partition, lidded jar, dairy carton, sofa and round side table. They use private GLB geometry. Most come from visually inspected NAS models; the radiator and doorway are original purpose-built designs, recorded as such.

The earlier freestanding pantry read as a cabinet, not a room. It is replaced by `film.room-doorway.v1`: a 2.23m-high sage panelled door, ivory architraves, brass lever, threshold and skirting in a full-thickness L partition connected to the north wall. Its real aperture leads into a furnished adjoining room; the existing floor continues through it. The sofa and side table occupy that room; the jar/carton sit on the table. Its world-space hand marker retains the exact reach anchor. The door rotates around its actual right hinge. `objects.gd` preserves parent transforms, so moving furniture carries supported props. The earlier `film.pantry.v1` remains frozen and reusable; prior staging sources are in `revisions/cabinet-v3/`.

`look.yaml` defines the winter sky, low sun, cool window bounce and restrained warm adjoining-room reveal. `look.gd` installs a procedural sky and sunlight. `surface.gdshader` preserves source textures and colours while adding world-space plaster mottling, roughness variation, subtle microrelief and cloth weave. `window.gdshader` adds restrained edge frost/Fresnel transparency. Glass surfaces are separated at runtime so panes transmit daylight while the opaque frame keeps its shadow. Walls/door/actor keep real shadows; the inspection cutaway has no ceiling. This is a stylized real-time look, not a claim of path-traced photorealism. Material choices and per-source hardware/plaster overrides now come from named YAML presets rather than hardcoded object lists. Fabric adds restrained sheen and filtered weave; plaster has stronger world-space mottling. The earlier paper shader remains on the simple snow geometry.

Anton is a planar SVG cutout with real lighting, depth and silhouette shadows. `proto@0.4.0` supplies the artwork/skeleton; `profile_art_adapter.mjs` locally corrects thumb side, forward toes and overlapping rest feet, and removes the baked duplicate shadow. The elbow bends below the wrist. Shared frozen rig files are unchanged. This is not a skinned 3D human, general navigation, physics simulation or general 3D IK.

## Scenario/source integration

`room.fountain`, `room.objects.yaml` and `room.film.yaml` are the actual room's source-bound continuity record. They cover every set entity and the adjoining room, including its initially concealed furniture/props. Baseline IDs and support relationships are checked against metric staging. Ordered events open the doorway and reveal existing furniture/contents, rather than spawning new props at first appearance. Film action events bind source beats in frame order; their prose is compiled from the current story record.

`preflight_story.py` checks entity coverage, baseline/support identity, source excerpts, continuity and camera-frame coverage before capture. The perform plugin's `scripts/storyobjects.py` defines the general `story-objects/1` contract; `scenario.py` checks attachments and `videofilm.py` checks frame bindings.

The separate `development/object-story/` pocket-watch example demonstrates hidden storage, mention, take/use, handoff, travel and placement on an existing table design. Its watch model is explicitly design-only; no filmed watch performance is claimed. Reports retain complete source segments and before/after states for semantic review. Mechanical checks do not prove prose or final pixels correct.

## Reproduce and private storage

`Render.command` prepares validated authoring data, poses and sound, imports assets, captures 360 frames and encodes H.264/AAC with FFmpeg. It needs a graphical macOS session, workspace `.venv` Python/PyYAML and the shared perform checkout (override with `PERFORM_CHECKOUT`). Runtime uses the prepared assets and installed Godot app.

Purchased meshes stay outside the repository/browser tree. The private cache is `~/Library/Caches/ru-film-assets`; protected baseline geometry has content-addressed copies in its `baselines/` directory. `asset-library/catalog/artifact-locations.json` maps hashes to storage without changing frozen design records. Rebuilding working adaptations cannot overwrite saved baseline meshes. Missing/changed artifacts fail explicitly; reproduction from read-only NAS originals is documented in `asset-library/README.md`.

Previous outputs remain as `godot-poc-v1.mp4`, `godot-poc-library-v2.mp4`, `godot-poc-wide.mp4` and `godot-poc-cabinet-v3.mp4` in `renders/`. Current release is `godot-poc.mp4`. Diagnostic stills in `renders/multiview/` are optional; the simultaneous `Review.command` workspace is the preferred inspection path.

Sound is original procedural wind, steps, latch and hinge; this visual proof has no spoken performance. Rebuild sound with `python3 build_sound.py`; regenerate SVG poses with `node build_assets.mjs`, which reads the shared rig and resolved handle anchor.

## Verification and tool choice

`renders/verification.json` records actual encoded metadata, audio activity, sampled image/black-frame checks and the hash. `smoke.gd` checks assets, inherited placement, handle coordinates, door/light state, cinematic lens, pause/restart and looping. `workspace_smoke.gd` checks one shared world/clock, four cameras, release transform/lens and synchronized scrub/focus. Godot reports a small ObjectDB/resource warning during capture/review shutdown; output files are separately verified and logs retained.

For film-first production, Blender is the recommended primary authoring/rendering tool: its native Quad View and camera markers suit this workflow. The implementation delivered here is still Godot. A Blender-native animated scene or Eevee/Cycles comparison render is not implied. See `asset-library/research/rendering-choice.md` for reasoning and primary references.

No commit, publication, personal skill installation or plugin-cache update was performed.
