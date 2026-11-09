# Film authoring: data and implementation

Use **YAML for human-edited creative data**, **JSON for generated runtime data**,
and **code for reusable algorithms**. Keep screenplay prose in Fountain. A new
room, lens, colour, caption or action time should normally be a data edit.

| Decision | Editable source | What code does |
|---|---|---|
| Story, narration, dialogue, observable action | `room.fountain` | Parse and bind source excerpts |
| Identity, ownership, hidden items, transfers | `room.objects.yaml` | Validate ordered physical state changes |
| Appearance, baseline, variant, support, placement | `objects.yaml` | Resolve designs, dimensions and parent transforms |
| Source beats and their frame ranges | `room.film.yaml` | Compile timeline; take action descriptions from the story record |
| Shot intent, lens, framing, camera movement | `camera.yaml` | Sample the selected camera at a given frame |
| Sky, sunlight, bounce, reveal, material bindings | `look.yaml` | Build lights and apply presets |
| Reusable plaster, timber, cloth, brass, ceramic, glass | `../../../asset-library/materials/interior.yaml` | Run shader formulas with validated parameters |
| Root travel, gait speed, reach/contact times, door angle, expressions, captions, sound cues/gains, snow staging | `performance.yaml` | Evaluate tracks and generate poses |
| Asset conversion, geometry generation, validation | Python tools | Implement reproducible geometry/build algorithms |
| Rig solving, foot trajectory, SVG generation | JavaScript adapters | Implement reusable pose/gait math |
| Playback, interpolation, loading, review UI | GDScript | Interpret compiled data in Godot |
| Noise, microrelief, lighting response, frost/Fresnel | `.gdshader` code | Implement GPU effects; expose parameters to presets |

`scene.yaml` references these sources. The supported performer is the existing
right-facing SVG Anton adapter; this remains a 360-frame/30fps proof. New
directions, performers, interaction solvers or shader families need code before
they can be selected declaratively. YAML does not execute expressions or scripts.

## Change a finish without changing code

In `look.yaml`:

```yaml
surfaces:
  library: ../../../asset-library/materials/interior.yaml
  glass: winter_glass
  bindings:
    # Excerpt: the actual file must bind all seventeen set entities.
    north_wall: winter_plaster
    sofa: cloth
    doorway: painted_timber
  overrides:
    - source_metallic_min: 0.4
      preset: aged_brass
```

A metal override picks out source hardware within a compound object while
retaining its colour, texture and metallicity. This does not classify arbitrary
source meshes by name. An unknown preset or missing entity binding fails.

In the material library:

```yaml
presets:
  cloth:
    shader: surface
    roughness: 0.93
    weave_strength: 0.022
    weave_scale: 550.0
    micro_strength: 0.07
    sheen: 0.14
```

Shared presets affect every scene that references them. Use a new preset name
for a variant. Surface formulas retain original textures; weave fades below
pixel resolution to reduce shimmer. Glass has a separate preset/formula. Panes
transmit sunlight while the frame retains shadows. Scene finishes are separate
from immutable baseline geometry/provenance; a look edit does not overwrite NAS
models. Quote numeric-only colour values, e.g. `outline_color: '233735'`.

## Build and review

`Prepare.command` compiles YAML, resolves objects, validates source/metric/camera/
reach contracts, regenerates SVG poses/scratch audio and imports assets. `Run.command`,
`Review.command` and `Render.command` invoke preparation. Review uses one shared
scene/clock with four simultaneous views; export uses one camera. Run preparation
after source edits when opening Godot directly rather than using these launchers.

Generated `camera.json`, `look.json`, `performance.json` and `room.film.json` are
runtime outputs: **do not edit them**. Preparation replaces them.
`authoring.manifest.json` records source/output and compiler hashes. Object
resolution separately generates `objects.resolved.json` and immutable variants.
Frozen baseline/catalog JSON is library metadata with its own versioning rules,
not a second editable scene source.

From the workspace root:

```sh
.venv/bin/python worlds/do-vesny/godot-poc/compile_scene.py --check
.venv/bin/python -m unittest discover -s worlds/do-vesny/godot-poc -p 'test_compile_scene.py'
worlds/do-vesny/godot-poc/Review.command
```

Validation rejects duplicate keys, unknown fields/presets, unsupported shaders/
motion, bad ranges, rate mismatches and incomplete camera coverage. `--check`
rejects stale outputs without writing. Source continuity and actual support/
contact checks are additional gates. Mechanical checks do not establish that a
finish looks good: inspect the moving release and simultaneous review views.

## Impossible-space and quality controls

`performance.yaml.portal` declares destination/exterior places, the receiving
door, appearance interval, aperture and flush plaster patch. The destination
meshes use `placement.space: impossible_room`; supported props keep parents in
the same space. `look.yaml.quality` controls MSAA, internal resolution, shadow
atlases, SSAO, SSIL and glow; `look.yaml.pocket` controls destination lighting.
The runtime adapter is native Metal/Forward+. Editor/project renderer selection
is technical setup in `project.godot`; unsupported quality modes fail validation.

Source `sightlines` describe remote visibility through the window or open door.
They grant no physical reach. Separate render worlds implement the cinematic
portal; recursive traversal and cross-world interaction need new implementation.
