# Metric props and continuity

`registry.json` supplies 24 reusable vector prop types, 49 state sprites, metre
sizes, placement/grip/seat anchors and initial states. Occupied seating and an
inserted key describe scene relationships; they do not bake a person or a door
into the sprite. Vehicle movement still needs authored placement changes.

A metric set declares `m_px`. Legacy `size`/`place` in stage-height units continue
to work. Registered props and explicit `size_m` use metres; `place_m` uses metres
for x, dx, gap and up. `on`, `centered_on`, `left_of` and `right_of` keep their
existing relation semantics. `depth_layer` applies the world parallax factor once.

```json
{"stage":{"H":500,"floor":620,"m_px":200},
 "sets":{"room":{"objects":[
   {"id":"table","registry":"table","place_m":{"x":2.3},"from":"invented"},
   {"id":"cup","registry":"mug","place_m":{"x":2,"on":"table"},"from":"invented"}],
   "characters":{"paper":{"x_m":1.6}}}}}
```

With m_px, proto placement defaults to `m_px * head_m / 64`, unless a placement
scale is explicit. Character height/style/look proportions remain authored data.
`x_m` places a character in metres. A metric chair's seat anchor controls
`seated_on`; measured seat offsets align the body contact and hide an embedded
native chair when an external chair is supplied.

A shot's `prop_state` changes only the named fields. State, holder, clock, screen
and destination persist through cuts and scene boundaries. A held prop follows
measured hand contact, including height, placement scale, lean and mirrored
profiles. The compiler selects a grip hand; shared finger overlays keep the grip
in front of the sprite. Explicit camera inserts follow the held object's bounds.

```json
{"prop_state":{"cup":{"owner":"paper:R"},"door":"open"}}
```

Release explicitly, e.g. `{"owner":null,"location":{"on":"table","dx_m":-0.3}}`.
`location` can select a named host `anchor` or the floor. A visible transfer needs
`handoff:true` with both actors' hands staged together; `handoff:"offscreen"`
declares an intentional unseen transfer. Two props cannot occupy the same hand.
`owner.offset_heads` adjusts the contact in hand-local head units. A prop's
`rotation` can override its hand-following orientation.

Clocks use HH:MM. Backward jumps, jumps exceeding one minute and changing a stopped
clock require `time_jump:true`. Screens reference existing design `screens`;
their playback start is carried across cuts/scenes. A new screen id starts its
own clock. Continuity gates detect undeclared resets and metric size drift over
15%. Invalid ownership, states and screen references fail during compilation.

Scene `sync` points bind existing timeline sounds to a cut, snap, prop state or
screen change. Events must be visible and occur within one frame (at least 40 ms).
For example, use `lead:0` on the corresponding shot:

```json
{"sync":[{"beat":3,"sfx":"door_slam",
 "picture":{"type":"prop_state","prop":"door","state":"shut"}}]}
```

Reproduce the at-scale sheet, state gallery and 15-second AV proof:

```sh
uv run --with numpy --with soundfile python video/engine/demo/build_props_review.py --out /tmp/props-review
node video/engine/demo/render_frames.mjs /tmp/props-review/metric /tmp/props-review/metric-svg 1
node video/engine/demo/render_frames.mjs /tmp/props-review/states /tmp/props-review/states-svg 1
uv run --with numpy --with soundfile python video/engine/demo/build_props_motion.py --out /tmp/props-motion
node video/engine/render.mjs --scene /tmp/props-motion/scenes/s01 --cache /tmp/props-motion/cache --chrome "$PERFORM_CHROME"
```

The AV builder creates a deterministic synthetic door thump at six seconds and a
continuity/sync report. The engine renders video only; mux its output with the
builder's proof.wav to hear the sync. Sprite data is embedded in the compiled
scene, so asset edits invalidate its cache after recompilation.
