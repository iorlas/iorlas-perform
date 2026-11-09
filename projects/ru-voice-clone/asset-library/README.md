# Reusable scene objects

Current film workflow: **Blender/Cycles**, active source
`worlds/do-vesny/scene/scene.yaml`, native adapter in `worlds/do-vesny/blender-poc/`.
The Godot proof remains archived. Protected baseline meshes and the NAS catalog
are reused unchanged; the generated blend with purchased meshes stays private.

A reusable library and executable authoring path: **20 frozen selected designs (17 used in the current set)**, 17 earlier candidate designs, and a visual catalog of **3,199 NAS source files in 160 rendered sheets**. Selections are session-reviewed under the user's authorization; owner artistic approval is not implied. Research and inventory are in `research/sources.md`, `catalog/nas-inventory.json` and `catalog/nas-visual.json`.

Open the loopback player at `/asset-catalog/index.html` for the full catalog. `catalog/reusable.json` indexes the selected versions; `baselines/*.json` stores their immutable records. `reviews/catalog-verification.json` verifies complete preview coverage, and `reviews/scene-selection-review.md` records the choices/adaptations. The Godot set now uses seventeen selected mesh-backed designs, including purpose-built architectural variants and an original radiator.

## Three separate records

**Baseline:** a reusable, versioned design with a concrete visual analogy, silhouette, dimensions in metres, materials, condition, front/pivot convention, meaningful parts, support surfaces and contact anchors. A phone's handset/dial/cord or a door's handle/hinge can remain parts of that one object. Record the source, author, licence and hashes. A numbered raw mesh without an inspected preview is not a semantically identified baseline.

**Variant:** declared changes to a baseline, saved in `variants/<hash>.json`. The baseline is not overwritten. This implementation supports uniform scaling and named colour-slot replacements; an arbitrary carving, geometry edit, hinge reversal or nonuniform deformation requires authoring and reviewing a new version. Variant records include the baseline hash and reproduce the chosen parameters.

**Scene instance:** a separate brief with the object's identity, appearance, analogy and required features, plus its parent, relationship, support surface, corner, margin, local offset and orientation. `worlds/do-vesny/godot-poc/objects.yaml` contains all fifteen physical set objects in the proof, including the furniture and small props. Godot builds those objects from its resolved manifest; their parent transforms are retained at runtime, so moving a table moves its phone, mug and book.

```yaml
- id: table_phone
  baseline: film.smartphone.v1
  description: A contemporary slab smartphone lying flat on the table, with a protective case and rear camera cluster.
  analogy: A modern smartphone in a thick blue-grey protective case.
  must_have: [smartphone, camera-cluster]
  variant:
    scale: 0.5
  placement:
    parent: writing_table
    relation: on
    surface: top
    slot: rear_right
    edge_margin_m: 0.06
```

This says which corner in the **table's own coordinates**, not the camera's current right side. Axes are +X right/east, +Y up, -Z back/north. Pivots are bottom-centre. Rotating the table rotates the corner and all its child placements. The desk in this proof is a uniformly scaled wooden table selected from the NAS; the phone's supported position is computed from its measured tabletop, not independently hardcoded in Godot.

## Run

From the workspace root:

```sh
.venv/bin/python asset-library/tools/objects.py search 'rotary telephone handset coiled cord'
.venv/bin/python asset-library/tools/objects.py resolve worlds/do-vesny/godot-poc/objects.yaml
.venv/bin/python -m unittest discover -s asset-library/tests -v
worlds/do-vesny/godot-poc/Render.command
```

The resolver checks explicit baseline selection, required features, duplicate IDs, missing parents/cycles, finite transforms, supported mutations, material slots, tabletop footprint/margins, parent rotation/scale, under-table fit and declared interior bounds. It writes a deterministic manifest and immutable parameter variants. Ten focused tests cover significant placement and rejection cases, including YAML `on` remaining a word rather than a boolean. It does not perform general mesh collision detection or infer a valid wall opening from prose. `against`/`relative` offsets remain author-directed; `inside` uses declared bounding dimensions rather than mesh-level packing.

Search ranks words in reviewed catalog metadata; it is a candidate aid, not semantic proof or autonomous selection. Without an explicit selection, resolution fails and returns candidates. A missing feature such as `dragon-carving` fails even if the nearest asset is a plain white door. This prevents a vague “closest” match from silently dropping the story's defining details.

## Settle and reuse

1. Draft the brief and search accepted baselines first; use candidates when no accepted design fits.
2. Inspect a labelled preview/contact sheet against the analogy and required features.
3. Select it for the scene, save the mutations, check support/contact and render it in context.
4. When the user authorizes curation, save the visually checked selection with the actual reviewer and evidence. Freeze it under its versioned ID. Artistic owner acceptance is separate and must not be fabricated. Subsequent scenes reuse the selected version or create a new variant.
5. A changed accepted baseline gets a new ID/version and fresh review; never silently edit its geometry or provenance.

Twenty selected designs are now frozen for reuse; the older candidate catalog remains available separately. `curate_room.py --freeze` refuses to change an existing frozen record, and the resolver checks the reusable index against those snapshots. No owner acceptance is inferred from successful parsing/rendering. Every NAS file now has a rendered preview; only the annotated selections have been semantically classified. File categories alone still do not prove what an object is.

## Story identity, hidden items and cinematic review

Creative scene choices now have a YAML authoring path in
`worlds/do-vesny/godot-poc/scene.yaml`. Object/state YAML stays separate from
camera, look, performance and beat-timing YAML. `materials/interior.yaml` stores
reusable finish presets; each scene binds object IDs and source-material
overrides to those names. Shader formulas stay in implementation code.
Compilation produces validated JSON runtime files with source/output hashes;
see the POC's `AUTHORING.md` for the division and launch workflow. Finishes do
not overwrite frozen baseline geometry.

Metric placements are paired with a source-bound `story-objects/1` ledger. The shared perform plugin's `docs/OBJECT-STORY.md` defines the executable format and scenario/film integration. Keep design identity, physical entity identity, owner, location/holder and concealment distinct. `watch_123` can start hidden in Anton's coat, be mentioned without appearing, move into his hand, pass to Lena and survive a cut while remaining Anton's property. A validated source example and semantic review are in `worlds/do-vesny/development/object-story/`.

The current impossible-space proof has `room.fountain`, `room.objects.yaml` and `room.film.json`. Preflight compares all fifteen set entities' baseline/support references, validates source-bound state events and checks the cinematic camera plan. The release uses five authored shots. `Review.command` opens one live four-viewport window sharing a scene and clock; it is the primary review workflow. Its release pane uses the authored shot while left/right/top views aid geometry checks. The final movie contains one viewport. `research/rendering-choice.md` explains why Blender is the recommended main film tool; the current implemented POC remains Godot.

## Private source handling and reproduction

Purchased source files remain in the LifeSim clone or NAS. The full converted GLB cache is outside the repository under `~/Library/Caches/ru-film-assets`; older proof caches remain under `/private/tmp/ru-film-private-assets`. Only metadata and completed renders are stored here. A cache miss fails explicitly. Do not publish/bundle private meshes as an asset library.

`snapshot_baselines.py` protects the frozen models in content-addressed private copies under `~/Library/Caches/ru-film-assets/baselines/<sha256>.glb`. `catalog/artifact-locations.json` maps hashes to those locations; resolution verifies the selected file hash. Rebuilding a working adaptation therefore cannot silently change a saved design.

For the full collection, `build_nas_catalog.py` performs checkpointed conversion; `restore_office_atlas.py` restores the pack's shared material where FBXs lack slots; `normalize_materials.py` records the diffuse/metal/glass policy. `asset-library/catalog-renderer` renders the sheets. `audit_catalog.py` checks every image cell (run with Pillow). `adapt_room.py` and `adapt_pantry.py` build declared private derivatives; `build_doorway.py` authors a full-height door and L partition for the revised room; `curate_room.py` records selections. Once versions are frozen, a changed derivative requires a new version rather than overwriting the saved design.

`tools/convert_lifesim.py` is a Blender conversion script. It reads source FBXs and Unity material GUIDs, retains base-colour textures, exports private GLBs and records measured bounds and hashes. Default conversion covers the 32 locally used meshes. The NAS shortlist is reproducible with:

```sh
blender --background --python asset-library/tools/convert_lifesim.py -- \
  --root /Volumes/nas/local/workspaces/lifesim-assets/raw/ithappy/Interior_Realistic \
  --ids chair_001,chair_002,chair_003,chair_004,chair_005,chair_006,work_table_001,work_table_002,work_table_003,kitchen_table_001,kitchen_table_002,kitchen_table_003 \
  --report nas-candidates.json
```

The older shortlist conversion and `seed_poc_catalog.py` rebuild only the legacy candidate catalog; they do not update frozen selections. The original source files are never modified. Automatic semantic classification of all 3,199 previews, arbitrary AI shape modelling and a Blender-native animated scene are not delivered capabilities.
