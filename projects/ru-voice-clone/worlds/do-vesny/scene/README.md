# Active film authoring source

This is the current renderer-neutral source for the impossible-room proof.
Start with `scene.yaml`. Objects/state, camera, performance, look and frame-bound
story beats use YAML; prose uses Fountain. JSON siblings are generated runtime
manifests. Do not edit both representations.

Run `../blender-poc/prepare.py` using the workspace virtualenv to compile,
resolve, validate and regenerate poses/sound. No Godot process is involved.
Renderer-specific quality and light-unit calibration are in
`../blender-poc/render.yaml`; portable artistic choices remain here.

The SVG rig adapter stays JavaScript, validation/compilation is Python, and
native scene/material/animation construction is Blender Python. Artistic keys,
presets, object relations and shot intentions remain declarative. The older
`../godot-poc` files are archived development evidence.
