# Kit plan

Paths: `/Users/iorlas/Workspaces/iorlas-perform`.

## 1. World-scale model

Chain: head unit (rigs) -> metres (sets, props) -> frame fraction (shots). Adult = 7 heads = 1.75 m: **1 head = 0.25 m**. A set declares `m_px` (px per metre on the cast layer); a rig declares `head_px`.

- Rig units: `rigs/vadik/1.3.0/rig.json` `dim` in px, no head unit. Add `head_px`, `heads`, anchors in heads.
- Bodies: none. Add adult 7.0 (m) / 6.75 (f); elder 6.5 effective; child 5.0 (age 7-10).
- Hand: `skills/video-art/rigs.md` <= 1.3x wrist, by eye. Add length 0.75 head, palm 0.4, tested.
- Props: `video-art/SKILL.md` #4 desk 0.42, seat 0.25; lesson 5 promises stage scale `H`, `videodesign.py:67` reads raw `bbox`.
- Layers: `set_a.json` bg/mid/cast/mid_front/fg, fg 1.15, `floor_y`. Add parallax per layer, sky/back.
- Shots: `layout.json` `frames` fixed widths (wide 1900, medium 1000, close 420); MAX_ZOOM 1.6.

**Metres** (height): door 2.0x0.9; ceiling 2.7; table 0.75; counter 0.9; seat 0.45; bed 0.55; sill 0.9, window top 2.1; fridge 1.8; printer 0.4; candle 0.2; phone 0.15x0.07; cup 0.1; stair riser 0.17; lamp post 4.0; bus 3.0; car 1.5.

**Automatic prop size:** sprite carries `size_m` + anchor (floor/wall/table); `px = size_m * m_px * layer.parallax`. set_a: fridge bbox 457 px = 1.8 m, `m_px` ≈ 254 (vadik slot agrees). First audit hit: table top 446, floor 575 = 129 px = 0.51 m vs 0.75 (-32 %); island top 417 = 0.62 m vs 0.9. Off > 15 % = failure.

**Depth, parallax (cast = 1.0):** sky 0.0 -> back 0.6 -> bg 0.9 -> mid 0.95 -> cast 1.0 -> mid_front 1.05 -> fg 1.15. Ground line = `floor_y`; figures scale by layer factor. Eye line = `floor_y - 1.6 m`.

**Shot sizes** (subject head height / frame height): extreme wide <= 1/20 (body <= 1/3); wide 1/12 (feet in); medium 1/5 (waist up); medium close 1/3 (chest up); close 1/2 (one subject); extreme close: eyes band 1/4; insert: object 0.6 frame width. Zoom cap = `fraction * frame_h / head_px`, no fixed number.

Finding: today's `close` (w 420 on 1280) puts a ≈50 px head at ≈21 % of frame: a medium close.

## 2. Other missing foundations (ranked; each needed by >= 3 scenarios)

1. **Stage scale in code** (lesson 5, unbuilt). Defect: giant hands, tiny server.
2. **Continuity table** per shot: prop states, clocks, who holds what. Defect: 02:41/02:40 clocks.
3. **Gaze**: `core.js:63` hardcodes 0; targets object/L/R/camera/down; 180-degree side per scene. Defect: nobody looks at the door.
4. **Shot grammar**: establish -> medium -> close/insert; reaction on a line > 4 s; cut on action; hold <= 6 s; event <= 8 s (no gate today). Defect: 32 s on one still.
5. **Camera continuity**: a push never returns to its start scale at the next cut on the same subject; one move per shot. Defect: sawtooth zoom.
6. **AV sync points**: `sync[]{cue, sfx, picture_event}`; sting on a cut or snap. Defect: stings hit nothing.
7. **Light as data**: 3 states (day, night, point-source; dusk/fluorescent = palette offsets) as `lights{state}{slot}` + rig matrix. Defect: CSS-filter night at close-up.
8. **Safe areas**: Shorts zones exist (`skills/shorts/packaging.md`); missing 16:9 action/title-safe 90/80 % and the 9:16 crop column. Defect: subject cropped.
9. **Goldens**: Chrome PNGs are float-noisy; SVG-string goldens from `core.js` frame(t). Defect: regressions by eye.
10. **Prop registry** (`video/props/registry.json`: size_m, anchor, states). Defect: sprites per rig.

Cut (< 3 types): music beds, animal rig, crowd, map, ghost.

## 3. Build order (worktree off main; `npm ci` first)

1. `video/world.json` + `scripts/worldscale.py`; `scale_audit.md`. Test: every object bbox within 15 % of metre table. Files: world.json, worldscale.py, tests/.
2. `rigs/proto/0.1.0`: 3 bodies, 17 anchors; `sheet_bodies.png` with vadik. Test: `verify.py` hand 0.75, palm 0.4, heads per body, pose anchors exist. Files: rigs/proto, verify.py.
3. Shot sizes from head box; 6 crops. Test: head fraction within 10 % per type. Files: videodesign.py, layout.json.
4. Gaze wired + `camera_presets.json` (push, pull, drift, hold, snap) + zoom carry; 20 s mp4 + viewBox log. Test: same frame type across a cut = no jump > 2 %; monotone velocity in a shot. Files: core.js, videoplan.py.
5. Prop registry (24) + continuity block; props sheet at scale. Test: state/clock consistent across consecutive shots. Files: video/props, videogates.py.
6. set_g shell in 3 lights with the proto figure. Test: every slot/filter defined; rig luminance -30 % at night. Files: set_g.json, core.js light.
7. Gates (8 s, 6 s, sting-on-cut, safe areas) + SVG goldens; 30 s S3 scene using every field. Test: gates green, goldens match. Files: videogates.py, tests/.

Parallel: 1 + 2 (1 is Python only, today); then 3 + 4 + 5; 6 after 2 and 4; 7 last.

## 4. Changes to the plan

- **14 anchors -> 17**: + 2 feet (ground contact) + head top (shot sizing).
- **Hand 0.75**: keep, as hand length vs head height; wrist 1.3x stays as second check; needs `head_px`.
- **Camera presets**: after shot sizes; targets in head fractions, not px. Drop shake and whip: shake is a per-shot amplitude (sheet cue), whip is a transition. Single-subject zoom uncapped (vector art); 1.6 for several.
- **Lighting**: 3 states as palette data, not duplicate SVGs. Shell after the rig, else it is approved blind.
- **18 poses -> 12** (review.md's 10 + walk, sit); the rest on demand.
- **Child 4.5 -> 5.0 heads** (4.5 reads as toddler); elder = height drop + neck forward, not rotation.