# Object authoring for new scene work

For new or revised physical scene objects, use the shared object library at
`../asset-library/`. Read its README before selecting or building assets.

- Every set/prop entity needs a separate brief in the world's object YAML: what
  it is, concrete appearance, closest recognisable visual analogy/reference,
  required details, baseline/version, declared variant and placement relative to
  its parent. Small parts such as handles, hinges, dials and cords may belong to
  the same compound baseline.
- Give dimensions in metres, pivot/front conventions, support surfaces/contact
  anchors and clearance where interactions require them. Describe materials,
  condition and silhouette; a category word or numbered asset filename is not a
  visual design brief.
- Specify parent, relationship, local corner/anchor, margin/offset and orientation.
  “On the table's rear-right corner” uses the table's coordinates, not whichever
  side is currently on the right of the picture. Preserve these relationships in
  the runtime graph and verify important supports/contacts in the actual shot.
- Search reusable accepted designs first. Inspect candidate previews against the
  brief before selecting them. A keyword score is not visual confirmation. If a
  required feature is missing, author a new version or explicitly resolve the
  design choice; do not silently drop it.
- Keep baseline and variant separate. Store declared mutations without changing
  the source. Record source, author, licence and hashes. A successful render does
  not mean the owner accepted the design; acceptance must be explicit before
  recording it as approved for reuse.
- The LifeSim NAS raw collection is much larger than its local used subset; its
  filename inventory is `../asset-library/catalog/nas-inventory.json`. Numbered
  files remain unclassified until visually inspected. Purchased source meshes
  stay in the private source/cache locations, outside this browser-served tree.
- For SVG cutouts in 3D, check thumb side, elbow branch, toe direction, overlapping
  feet, depth occlusion and duplicate 2D shadow copies. Use actual renderer-produced
  frames for visual QA, alongside numerical placement checks. Blender is now
  the primary film renderer; use its actual rendered frames for current work.

Do not retroactively rewrite completed films solely to add this metadata. Apply
the convention when authoring or revising their object staging.

## Scenario continuity and cinematic review

- Separate creative data from implementation. Prefer human-edited YAML for
  objects, source-bound states, camera plans, look/material bindings and
  performance keys; keep prose in Fountain. Compile JSON for runtime use.
  Do not maintain editable YAML and JSON copies of the same decision.
- A lens, colour, preset, position, caption or supported action time belongs in
  data. A new solver, shader formula or unsupported action needs implementation
  code first. Validate keys/ranges/references; do not embed executable expressions
  in YAML. Active authoring is `do-vesny/scene/scene.yaml`; the native Blender
  workflow is `do-vesny/blender-poc/README.md`. Godot is archived comparison
  evidence, not a required film runtime.
- For agent-driven Blender work, read `../tools/blender-agent/README.md`.
  Use the pinned Lab MCP integration for live inspection and reversible edits;
  keep deterministic builds and full renders in native CLI workers. Start on a
  copy, verify the active file, restore experiments, inspect actual captures,
  and reconcile accepted creative edits into source YAML or a named native
  variant. Four-view capture must show one simultaneous shared-clock workspace.

- Object-bearing scenarios/films also carry a source-bound `story-objects/1`
  sidecar. A hidden item exists before its first visible appearance. Separate
  design, owner, physical location/holder and audience visibility. Keep one
  physical entity ID across scenes; source mentions do not spawn or reveal it.
- Read the shared perform plugin's `docs/OBJECT-STORY.md` when authoring these
  records. The scenario lint validates attachments; film action events bind
  sidecar beats through `object_beat`. Inspect the source/state semantic-review
  packet in addition to running deterministic checks. Cuts/travel need explicit
  transitions that carry held/contained items.
- User-authorized visual curation may save a versioned reusable baseline with
  session review evidence. Record the actual reviewer; do not label it as an
  owner-approved design. Frozen geometry/provenance is immutable; changes get a
  new version, while later artistic acceptance can be recorded separately.
- Release cameras are cinematic authored shots with a purpose, focal length,
  framing and motivated movement/cuts. Use one shared-clock, simultaneous
  multi-viewport workspace for analysis (release + left/right/top or contextual
  views). Export the selected release camera alone. Sequential diagnostic stills
  are optional, not a substitute for that live review workspace.
