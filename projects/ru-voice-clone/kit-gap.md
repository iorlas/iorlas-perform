# Kit gap: what exists in iorlas-perform vs the owner's goal

Correction first: the brief says the prototype is "mostly on other branches". It is not. `git log main..spike/video-engine` and `main..rig-freeze` are both 0 commits; both branches are ancestors of main (0.8.0). Nothing needs merging for the code. Repo root: `/Users/iorlas/Workspaces/iorlas-perform` (R).

## 1. Kit item by item (kit-requirements §4)

| Item | Exists? | Where | Parametric? |
|---|---|---|---|
| Bodies + anchors | Partly. 10 rigs, 23 frozen versions | `R/video/rigs/<id>/<semver>/rig.json` (`dim`, `pivots` root/hip/torso/neck/head) | No. Each art module is a hand-drawn cutout: `vadik_cut.js` 494 lines, `female_cut.js` 3134 lines |
| Poses | Per rig, 4-28 | vadik 6, palych 5, stas 4, mama 28 (`rig.json` `poses`) | No shared set. Names differ per rig |
| Hand states | Almost none | `hand_kinds` only in vadik 1.3.0 (mitten, grip_v, phone). mihalych: "small blocks"; kristina: "rigid, relaxed/grip only" | Hand size is not tied to head |
| Expressions | Yes, per rig, 9-14 | `rig.json` `expressions` + `expression_channels` (eye open, brow, pupil) | Channels are shared in spirit; names are per-rig and role-specific (`file_it`, `hate_stare`) |
| Camera + easing | Basic | `R/video/engine/src/core.js:82-87`: smoothstep push from `viewBox` to `push_to`, union-box camera, zoom clamp 1.6 | No presets, no shake, no whip, no cross-cut continuity |
| Transitions | Time-card and fade only | `core.js:272` `transitions()`, card SVGs `R/video/art/cards/` | No dissolve/dip/match/whip |
| Props | Ad hoc | Per rig (`mug`, `phone`, `ladle` inside mama; `handset`) and `zinaida` CRT/tower | No library, no state table |
| Sets | 5 office/kitchen sets | `R/video/art/set_a..f.json` (kitchen, server room, meeting room). Layered bg/mid/cast/mid_front/fg, `floor_y`, `slots` | No horror, no night corridor, no exterior parallax |
| Lighting | Ad hoc | `light` block in set JSON, "night grade" per commit 82d2b9d, `layout.json looks` (office, night as flat bg colour) | No 5 presets, no candle/fluorescent |
| Sound kit | Half | `R/scripts/sfx.py` (ring, door, creak, thud, click, keyboard, kettle... ~20 numpy synths), `R/scripts/ambience.py` (beds, ducking, 1.5 s xfade) | No music beds, no stings, no silence presets, no filters registry |
| Voice kit | Yes, separate | `R/scripts/voices.py`, `design_voice.py`, `speak.py`, `skills/voice` (tags) | Voices per profile |
| Input fields | Mostly | `R/skills/video/contracts.md`, `shots.json` (subjects, camera, cast, pose cues), `design-template.md` | Per-shot `pose`/`look`: yes. `hand`, `cut_on`, `props state` per shot: no |

**Do the rigs share proportions/anchors? No.** Three families, each its own numbers:
- Male cutout: vadik, palych, stas share the `P.*` part names and `dim` keys (`hw, UA, FA, UL, LL`) but with different values (hipY 272/230/250, floor 612/516/568).
- Female: mama, friend, kristina share `female_cut.js` (`PF.*`), copied byte-for-byte per rig ("per-rig snapshot of the shared women module"). mama 0.91 of vadik height.
- Mihalych, zinaida (a CRT computer), neyroset (a chat window) are one-offs.

Hair, clothes, palette are baked into each art file. The only "parameters" are expression channels, `mouth_open`, `variant` (stubble/goatee in `variants.json`) and `glasses/shoes/props`. There is no `age`, no body type, no child. Re-skinning a rig means copying it, editing its art, bumping the semver, running `verify.py --lock`.

## 2. Missing or wrong against the goal

- **Parameterised prototypes: absent.** A grep for age/child/elder in all rig.json finds nothing. This is the largest gap. The freeze discipline (immutable, hash-locked) is the opposite of parametric: a new palette is a new directory.
- **Hand = 0.75 head: not enforced.** `skills/video-art/rigs.md` says hands <= 1.3x wrist width, judged by eye. No rig stores a head unit, so the check cannot be a test.
- **Camera engine: weaker than the review demands.** One smoothstep path per shot (good), but no 8 presets, no shake/whip/snap, no zoom carry-over across cuts. Shimmer is handled only by a rule in `skills/video/remotion-rules.md` ("integer pixel positions"). Remotion rasterises in Chrome, so float zoom is not controlled by us.
- **Visual event <= 8 s: no gate.** `videogates.py` checks subject framing; nothing counts events per 8 s.
- **Per-line pose/gaze cues: half.** Pose cues exist in the resolver, but `core.js:63` hardcodes `gaze: {x:0,y:0,cam:0}`, so look-at never reaches the rig even though `vadik_cut.js:355` reads `st.gaze`. Gaze targets (object id, L/R/camera) do not exist.
- **Dependency never set up:** `R/video/engine/node_modules` is missing.

## 3. Why the last film bypassed it

1. **Wrong world.** The engine/rigs are the «Правила» office comedy cast (Вадик, Палыч, Мама, CRT). Zvonit is an `anomaly` horror profile with a woman, a stranger and a door at night: no rig, no night corridor/landing/peephole set. The kit was male/office-specific.
2. **Wrong input.** `build_zvonit.py` reads `~/Downloads/ZVONIT_SAMO_production_package.md` (E4/E8 tables), not a perform timeline v2. The engine's front half (`videoplan.py`, scene sheet) requires perform output.
3. **Habit.** `anomaly/renders/demo-src` holds `art_fonar`, `art_pereschet`, `art_stul`, `art_tretiy`, `art_zvonit`: five films of one-off SVG stills plus ffmpeg. `art_zvonit.py` imports `art_pereschet`. Nothing in the profile mentions rigs.
4. **Node/Remotion cost.** Not installed (no `node_modules`), a heavy dependency for stills.
5. The skill text itself says "where a rule says spec, it is written here and not in code yet". Zvonit's author had no animated cast to reach for.

Not the cause: "unmerged". It is on main since 0.6.0.

## 4. Recommendation

**Extend the existing engine; do not start a new Python substrate. Replace only the rig layer.**

Why: the hard, boring parts are already built and tested: timeline to shots, mouth envelope, cache keys, rig lock, union-box camera, gates, voice and sfx scripts. A fresh Python substrate rebuilds all of that to get one new thing, the parametric body. What is wrong is the rig authoring model: 10 hand-drawn immutable one-offs. Add a new rig kind next to them, and leave the frozen ones alone for «Правила».

First 5 steps (in a new worktree off main, no commits until asked, release later through `R/dev/release.py`):

1. `R/video/rigs/proto/0.1.0/proto.js` + `rig.json`: one adult body, one head unit, 14 anchors from §4, hand = 0.75 head, parameters `palette, hair, outfit, age`. Output: `R/video/rigs/proto/out/contact_adult.png`, one figure in 4 palettes, 3 hairstyles.
2. Same module, child and elder body types (4.5 heads, 10 degree stoop). Output: `sheet_bodies.png`, three bodies at scale next to vadik for comparison.
3. Pose + hand table in `rig.json`: 18 poses, 6 hand states, 8 expressions as data. A test asserts head unit, hand ratio, and that every pose references only existing anchors. Output: `sheet_poses.png` (the 18x6 contact sheet).
4. Wire `gaze` through `core.js:63` and add `camera_presets.json` (push, pull, drift, hold, snap, whip, shake) with continuity carried across cuts. Output: a 20 s test mp4 of two proto figures, with a per-frame float-zoom log checked for jumps.
5. One horror set in `R/video/art/set_g.json` (night corridor + door, with day/night/candle light states), plus a `videogates.py` rule: a new picture event at least every 8 s. Output: the same proto figure in 3 light states in front of the door.

Merge to main first: nothing for code. Do these before step 4: `npm ci` in `R/video/engine`; commit or stash the dirty files (`skills/world-bootstrap/*`, `skills/platform-research/SKILL.md`, `uv.lock`) so the worktree starts clean. Do not reuse the stale detached worktrees under `R/.claude/worktrees/`.

Decision for the owner: Remotion's Chrome path cannot guarantee sub-pixel-stable zoom. If step 4 shows shimmer, swap in the plain Chrome+ffmpeg adapter that `video/engine/README.md` already describes as replaceable (`src/adapter.mjs`). Do not abandon the engine.
