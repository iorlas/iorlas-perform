# Kit requirements, derived from 7 scenarios

## 1. Scenarios (cast; place/time; person; action)
- S1 «Мы с Вадиком и зомби»: 2 friends + zombie; yard, bus stop, shop, dusk; 1st person narrator; high action.
- S2 True-crime, one off-screen narrator, 3 silent figures; house, tape, office, map, night; 3rd; documents, low action.
- S3 Couple argue over the last dumpling: 2; one kitchen, day; 3rd; gesture-heavy.
- S4 Grandmother tells 2 kids a well-ghost story, then flashback: 5; candlelit table, village well, night; low, then spike.
- S5 Office absurd, printer prints the boss: 5; meeting room, corridor, fluorescent day; medium.
- S6 Courier chases thief with dog: 3; street, market, stairs, roof, day; very high.
- S7 Daughter phones father after a year: 1 on screen + phone voice; flat, window, rain, night; minimal, long silences.

## 2. Needs per beat (condensed)
- SEE: runs, glance back, point, trip, hide (S1,S6); document/photo inserts, map (S2); arms folded, snatch, turn away (S3,S5,S7); close face by candle, ghost reveal (S4); five seated, hand raise, printer close-up (S5); vault, hand-off (S6); phone close-up, look at window, hand over mouth (S7).
- HEAR: footsteps, doors, phone, clink, creak, crash, sirens, bark, printer; beds rain/night/office/kitchen/street; drone or pulse; silence before reveals (S4,S7); tape hiss (S2).

## 3. Cross-tab and rank
Cost to redo per film: 1 low, 2 mid, 3 high. Score = count x cost.

| Item | Count/7 | Cost | Score |
|---|---|---|---|
| Character rig (layered, joints, 5 head angles) | 7 | 3 | 21 |
| Pose set | 7 | 3 | 21 |
| Hand states | 7 | 3 | 21 |
| Camera presets + easing + continuity | 7 | 3 | 21 |
| Interior set shells (S2-S5,S7) | 5 | 3 | 15 |
| Gaze/expression | 7 | 2 | 14 |
| Sound kit (beds, foley, stings, silence) | 7 | 2 | 14 |
| Voice kit + delivery tags | 7 | 2 | 14 |
| Lighting presets | 7 | 2 | 14 |
| Prop library (not S6) | 6 | 2 | 12 |
| Insert-shot mechanism (not S3) | 6 | 2 | 12 |
| Music beds (S1,S2,S4,S6,S7) | 5 | 2 | 10 |
| Exterior parallax sets (S1,S4,S6) | 3 | 3 | 9 |
| Transitions | 7 | 1 | 7 |
| Phone/off-screen voice filter (S2,S4,S5,S7) | 4 | 1 | 4 |

Per-film, not kit (≤2): full run cycle (S1,S6; use pose swap plus shake), animal rig (S6), ghost effect (S4), map/document overlay (S2), crowd/extras (S5,S6).

## 4. Kit
- **Bodies: 3** (adult head=1, total 7 heads; child total 4.5; elder = adult with 10 degree stoop). Zombie, ghost, boss = palette/face/clothes swaps. 14 anchors: eyes 2, mouth, neck, shoulders 2, elbows 2, wrists 2, hips, knees 2. Hand = 0.75 head. Layers: head, torso, 2 arms, 2 hands, legs, one shadow.
- **Poses, 18:** stand, slouch, sit-front, sit-side, walk, run, lean-in, turn-away, point, arms-fold, hand-to-mouth, hand-to-face, hold-object, reach, crouch, hands-up, slump, hug-self.
- **Hands, 6:** open, fist, point, pinch, grip, flat-on-table.
- **Expressions, 8:** neutral, joy, fear, anger, sad, listen, blank, suspicious. Mouth: closed, flap (2 frames), O. Blink timer. Head angles 5: front, 3/4 L/R, profile L/R. Gaze target = object id or L/R/camera/down.
- **Props, 24 with states:** phone (idle/lit/lifted), door (shut/open), plus mug, plate, chair, table, paper, folder, bag, parcel, window, lamp, candle, clock, TV, bin, printer, bed, sofa, car, bus, bench, stairs, key.
- **Sets:** 4 interior shells (room, kitchen, office, corridor); 3 exteriors, 3 parallax layers (street, yard, rural). **Light, 5:** day-flat, dusk-warm, night-cool, candle-point, fluorescent.
- **Camera, 8** (smoothstep unless noted): push-in slow 1.00 to 1.12, pull-out, drift, hold, snap-zoom 0.25 s ease-out, whip-pan 0.3 s, handheld shake, cut-to-insert. Shots 1.5-6 s. Rule: zoom never resets at a cut.
- **Transitions, 6:** cut, dissolve 0.5-1 s, dip to black 0.5-1.5 s, match cut, whip, hold-on-black.
- **Sound:** 8 beds (kitchen, office, night, rain, wind, street, village, market); foley (3 footsteps, door, chair, phone, clink, paper, creak, crash, bark, siren); 3 stings (hit, riser, dropout); 3 music beds (drone, pulse, piano); silence presets 2/4/6 s; phone, off-screen and reverb filters.
- **Voices:** narrator + 4 types (adult m/f, child, elder) + delivery-tag vocabulary.

## 5. Minimal input fields
- Film: `palette/style`, `cast[]` (slug, body, face, voice), `places[]` (shell, light, bed), `hook` (first 3 s), `ending_sting`, `thumbnail_shot`.
- Shot: `id, dur, size, place, camera preset+ease, subject, cut_on, transition_out`.
- Per character per shot: `pose, hand, expression, gaze, mouth`. Per prop: `state per shot`.
- Turn: `slug, tag, text, speed, loudness, filter`.
- Sound: `bed+level`, `sfx[]{t, event, anchor}`, `music{preset, level}`, `silence[]{start, dur}`.

## 6. Build order
1. Adult rig, 14 anchors; 18 poses on a contact sheet.
2. Child and elder bodies; 3 types side by side at scale.
3. Hands, 8 expressions, 5 angles; 5x8 grid.
4. Camera engine (supersampled float zoom, 8 presets, continuity); 20 s test, no shimmer, no hitch.
5. Room shell + 5 light presets; same figure in all 5.
6. 24 prop sprites with states; sheet.
7. Sound kit; 30 s demo where hits land on cuts.
8. Parser for section 5 + one 30 s two-person scene (S3 type) using every field.

## 7. Open questions (owner's taste)
- Character: paper puppet or outlined cartoon; how realistic faces?
- Pose: pose swaps only, or tweened joints?
- Expression: dots, pupils, or shapes for eyes?
- Hands: mitten or five fingers?
- Sets/props: hand texture or clean vector?
- Light: how dark may night go?
- Camera: how much shake and zoom is acceptable?
- Transition: is a whip-pan too «TikTok»?
- Sound: music under dialogue, or beds only?
- Voice: is a TTS child voice acceptable?
- Input: hand-write shots, or generate from script?
