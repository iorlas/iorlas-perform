# Physical entities in scenarios and films

Use `story-objects/1` for physical continuity across scenes, action beats and cuts. The screenplay stays readable; an attached source file carries entity identity, appearance, reused design references, ownership, physical location, concealment and explicit changes. The same entity ID persists across the episode. A new camera angle or first appearance does not create a new object.

## Attach it to the source

Markdown audio scenario:

```markdown
<!-- objects: episode.objects.json -->
<!-- object-beat: watch_taken -->
- narrator: Антон достаёт часы из внутреннего кармана.
```

Fountain film source:

```text
[[objects: episode.objects.yaml]]
[[object-beat: watch_taken]]
Антон достаёт часы из внутреннего кармана.
```

JSON is the dependency-free production format. YAML is equally supported with PyYAML (`uv run --with pyyaml ...`). Each source-bound beat has a globally unique ID and a `source_excerpt` copied from that marker's segment. A changed/missing excerpt or marker, duplicate cue or different cue order fails validation. The complete source segment is retained for semantic review, including text outside the excerpt.

## Describe once, reference thereafter

Every concrete physical entity needs either an appearance brief or `use: baseline_id` resolving to an existing design record in `libraries`. The brief states what it is, a recognisable visual analogy, distinguishing silhouette/details, materials/condition and relevant dimensions. Names such as `prop_031` alone do not establish appearance. Houses, rooms, walls and scene furniture count as entities, as do props that have not yet appeared on camera. Smaller parts such as a door's handle or a coat pocket can remain named parts/slots of their parent.

```yaml
schema: story-objects/1
libraries: [../assets/reusable.json]
entities:
  phone_123: {kind: prop, use: film.smartphone.v1}
  watch_123:
    kind: prop
    appearance:
      description: Worn silver round pocket watch with hinged lid and short chain.
      analogy: A traditional mechanical family pocket watch, without branding.
    dimensions_m: [0.05, 0.06, 0.012]
  anton:
    kind: character
    appearance:
      description: Existing Anton cast design, wearing his winter coat.
      analogy: Anton in this world's cast reference.
    slots:
      right_hand: {kind: hand, capacity: 1}
      coat_pocket: {kind: container, capacity: 2, conceals: true}
```

`use` reuses a **design**, not another instance's history. The entity ID `watch_123` is the physical watch; it remains that ID in every beat. A second phone of the same model needs a second entity ID. Reusing the same phone elsewhere means referencing `phone_123` in that beat rather than declaring a new phone. A design-only brief is allowed during writing; record missing render assets explicitly rather than substituting an unrelated model.

## Four distinct questions

- **Appearance/design:** what would this entity look like if shown? Stored once or referenced from a baseline.
- **Owner:** whose property is it? `owner: anton` persists during a loan or handoff unless `new_owner` explicitly changes it.
- **Location/holder:** where is the actual object now? Exactly one canonical `location` relation, including its parent/surface/slot.
- **Visibility:** is it concealed, and has the current shot established it? `concealed` records hiding; scene/beat visibility records what the audience can see. Being absent from the frame is not nonexistence.

```yaml
initial:
  watch_123:
    owner: anton
    concealed: true
    condition: {running: true}
    location: {relation: in, target: anton, slot: coat_pocket}
```

All entities, including places and hidden possessions, have an initial state. Places can have `{}`; characters/furniture/props have a location. Relations are `at` a place, `on` a declared surface, `in` a declared container slot, or `held_by` a character's hand slot. Parent chains establish the current place and are checked for cycles. Hand/container capacity is checked. A pocket inside a character travels with that character; ownership alone does not carry an object.

## Scenes, beats and transitions

```yaml
scenes:
  - id: apartment
    location: living_room
    present: [anton]
    visible: [anton, table]
    beats:
      - id: watch_taken
        prose: Anton takes the same watch from his coat pocket and checks it.
        source_excerpt: Антон достаёт часы из внутреннего кармана.
        items: [anton, watch_123]
        events:
          - op: take
            item: watch_123
            actor: anton
            from: {relation: in, target: anton, slot: coat_pocket}
            hand: right_hand
          - op: use
            item: watch_123
            actor: anton
            requires: {running: true}
        show: [watch_123]
```

Declare the scene's place and physically present characters. `visible` is the initial frame; `show` checks an important result after the beat. `items` references existing entities involved in the beat. Events change the declared physical state in order. An invalid event is reported and rolled back; it is not guessed into a valid action.

| Event | Meaning and checks |
|---|---|
| `mention` | Reference an existing item without moving or revealing it. It may be offscreen or elsewhere. |
| `take` | Match the exact prior `from` location, then hold it in the actor's declared hand. Reveals the item unless explicitly offscreen. |
| `use` | Actor must hold it, or declare `interaction: in_place` for a stationary object. Visible use needs a visible/unconcealed item. Conditions can be required and declared condition fields changed through `effects`. |
| `give` | Giver must hold it; receiver must be present and have room in the requested hand. Owner remains unchanged unless explicit. |
| `put` | Actor must hold it; destination surface/container must exist. Putting into a container explicitly declares `concealed: true/false`. |
| `show` / `reveal` | Establish visible objects. `reveal` cannot move an item through an opaque pocket; take it out first. |
| `conceal` | Hide the item without deleting it. |
| `travel` | Explicit offscreen scene transition, matching origin and destination places. Carries contained/held possessions, not merely owned ones. |
| `destroy` | A visible item ceases to exist. Later use fails; no implicit resurrection/spawn occurs. |

For a location-changing cut, use `scene.transition` with explicit `travel` events and a `transition_beat` containing `id`, `prose`, `items` and `source_excerpt`. Its ID uses the same `object-beat` source marker convention as actions. The transition is evaluated before checking the next scene's presence/visibility. A cut alone does not teleport a character or possession.

## Bind to frame-authored films

`film-timeline/1` accepts `object_story: "episode.objects.json"`. Action events carry `object_beat: watch_taken`. Every sidecar beat, including transition beats, must bind exactly once in film time order. The compiler resolves paths against the film source directory, rejects invalid continuity/bindings and retains the report plus event times in `timeline/2.object_continuity`. Existing films without a sidecar keep their existing behavior.

```sh
uv run --with pyyaml scripts/storyobjects.py episode.objects.yaml --output episode.objects.report.json
uv run --with pyyaml scripts/scenario.py episode.md
```

The normal scenario `load`/`lint` path checks an attached sidecar, including when called by production tooling. For cinematic Fountain, validate the sidecar and film timeline; do not run the audio-story spoken-turn grammar over the full screenplay.

## What scripts establish, and what an LLM must check

Scripts establish references, initial existence, relation targets, container/hand capacities, explicit origins, ownership versus possession, concealment, ordered transitions, required conditions, source cue/excerpt drift and film beat bindings. They produce a before/after ledger and a `semantic_review` packet containing complete source segments, entity briefs and declared events.

Review that packet against the actual writing. Find physical nouns missing from the registry, ambiguous references, prose that says “left hand” while the event says right, a supposed reveal without the action that makes it visible, unearned substitutions, a missing possession across a cut, physically impossible reach/support and ownership language inconsistent with a loan. Record findings and revisions. A mechanically clean ledger does not prove that free-form prose, mesh geometry, animation or final pixels agree.

Metric placement, actual contacts and materials remain production-design checks; narrative `on: table.top` does not itself solve a tabletop position. A world can reference the same reusable baseline from its metric object YAML and this story sidecar. Keep those references consistent and review the actual render.

## Windows and impossible-space sightlines

A scene may show entities in another place without placing them inside the
current room. Declare the aperture and its visibility gate explicitly:

```yaml
sightlines:
  - place: outside
    via: window
    kind: window
  - place: impossible_room
    via: doorway
    kind: portal
    requires: {open: true}
```

These places retain independent locations. The aperture must physically belong
to the current scene, be visible and unconcealed; its required conditions must
hold. `show`/`reveal` and visible-object checks can follow that sightline. Hidden
containers still conceal their contents. A sightline does **not** grant physical
reach: take/use/give/put and actor presence retain local-place checks. This
separates seeing a room through a portal from claiming its geometry fits behind
an exterior wall. Actual projection, geometry, masking and visual continuity
still require render review. Semantic-review segments include sightlines with
their source text and state changes.
