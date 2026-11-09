# Blender film workflow

Blender is now the primary renderer/editor for the twelve-second impossible-room
proof. Godot is a preserved comparison prototype; none of the commands here
invoke it. Existing full-length films are unchanged.

## Open

- `index.html`: current Cycles cut and timestamp-preserving Godot comparison.
- `Review.command`: private native blend, four simultaneous views and one timeline.
- `Render.command`: prepare source data, rebuild the native scene, render and encode.
- `../Render.command` and `../Review.command`: world-level defaults for this proof.

The native project is
`~/Library/Caches/ru-film-assets/blender/do-vesny/scene.blend`. Purchased meshes
and packed source textures remain there, outside source/browser directories.
The actor PNG sequence is in its neighbouring `anton/` directory. Keep that
directory with the blend. Completed renders are safe review artifacts here.

## Editable source and native animation

`../scene/scene.yaml` references the active object, state, camera, performance,
look and beat-timing YAML/Fountain sources. Its compiler/resolver/preflight stay
separate from the Blender adapter. The old `godot-poc` sources are a frozen
historical revision, not an alternate active authoring copy.

`prepare.py` validates/compiles those sources, regenerates SVG poses/scratch sound
and rasterizes the existing artwork. `build_scene.py` imports protected GLBs and
builds native objects, parent relations, shader nodes, lights, animated image
sequence, snow, hinge quaternion keys and five marker-bound film cameras.
Blender frame 1 corresponds to source frame 0. Playback needs no Python frame
handler and no running external renderer.

The scene uses native **Cycles Ray Portal BSDF** ray transport. Destination
geometry is in a named offstage collection with a declared numerical offset;
ordinary space behind the exterior wall is still street. Rays cross into the
destination through the aperture, correctly for different viewpoints. There
are no cached portal-camera images. Traversal/character physics is not provided.

`render.yaml` owns renderer-specific settings: Cycles/Metal, samples, denoising,
resolution and light-unit adaptation. Surface presets map to native roughness,
world-space variation, bump, tint and cloth sheen/weave nodes; source texture
colours are preserved. Glass uses source transmission with a transparent mix;
the old Godot edge-frost shader is not reproduced pixel-for-pixel. The result is
a new native lighting/render interpretation, not a pixel-identical conversion.

The initial Metal kernel compilation took about two minutes. Warm-up probes
took roughly two to three seconds per 1280×720 frame; the completed 360-frame
production run took about fourteen minutes on this Mac. This is observed
performance for this scene/configuration, not a general renderer benchmark.

## Render and native edits

Run `Render.command` to rebuild from YAML. It replaces the generated private
`scene.blend`; save native artistic edits under a new filename before rebuilding.
There is no automatic Blender-to-YAML round trip. To render an already edited
generated blend without rebuilding, run Blender with `build_scene.py --existing
--frames all`, then `encode.py`. Native camera markers define the final cut.

Quad View is configured in the graphical app after its window is ready; do not
invoke the layout operator in background Blender. It was actually observed and
saved with four views at frame 274. Rendered previews are progressive and noisy
at low samples; the movie uses 32 samples and denoising. Use solid shading for
fast geometry inspection. Only one active camera is exported to the movie.

## Checks

`verify_native.py` inspects the saved blend: 360 frames/30fps, five cameras,
handle contact, hinge motion, native portal node, offstage topology, saved quad
regions and no required frame handlers. `verify_output.py` checks all native
frame dimensions, the actual 12-second H264/AAC encoding, audio, sampled black
frames and sampled pixel agreement with native Blender renders. Source/metric
continuity and the existing object-placement checks remain separate gates.

## Agent workflow

The pinned Blender Lab MCP trial and reusable operating guidance are in
`../../../tools/blender-agent/README.md`. It opens a separate private
`scene-mcp-trial.blend`, supplies live structured inspection, simultaneous Quad
View captures and reversible Python edits over real MCP stdio. Global Blender
preferences and host MCP configuration are not changed. Evidence and observed
limits are in `renders/mcp-trial/README.md`.

The actor remains planar SVG artwork; this migration does not create a skinned
3D character. Purchased assets remain private. Lab MCP lives in a private tools
cache and is enabled only for the launched trial session. Native project/render
artifacts are generated locally.
