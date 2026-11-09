# Review: ЗВОНИТ САМО (4:25, 20 stills, 46 speech turns)

Facts: speech = 213 s of 265 s (80%). Narrator = 23 of 46 turns. 20 images in 265 s = one picture change per 13 s. No music. Scene starts (s): 0, 23.1, 46.5, 71.7, 96.3, 131.3, 163.9, 199.0, 220.7, 241.7.

## 1. What is missing in the film
- Hook: 0:00-0:23 is a rain-courtyard still + 20 s of narrator preamble that explains the premise ("оно живёт в проводах"). The first scare (intercom ring) is not in the first 3 s. Nothing happens until ~0:16 (green button).
- Reveal: narrator states the rules before the viewer sees a threat (s1, s2). In s6 the narrator says "Рука на защёлке. Записка: настоящая позвонит." (turn 5): narrating what the picture should show, and the picture cannot show it.
- Long holds on one still: s6 = 32.7 s on s06_latch only (131-164). s7 = 35 s on 2 stills. s5 = 35 s on 2 stills (hall 0:00-0:21 spec, then peephole). Viewer watches a pushing-in rectangle while 2-3 voices talk.
- Motion: only monotone push-in per scene, 1.00 to 1.14-1.30, then a cut resets to 1.00. Ten sawtooth cycles = the "zoom in and out repeatedly". Zero character animation: no blink, no mouth, no head turn, no hand move. The E7 "Действие" column ("отдёргивает руку", "наклоняется к трубке") is written and never rendered.
- Shot variety: 17 of 20 stills are wide/medium frontal. Only 3 close shots (panel, note, peephole). No insert on handset, no reaction close-up of Anya during Vera/golos lines, no POV, no over-the-shoulder.
- Sound: beds + synth stings only; no score, no sustained drone, no silence design (the 2.4 s pause at end of s6 is the only designed silence). Stings (bang 3:21+... s3 21.0, relay, voice_stack at s6 11.3) sit at fixed offsets, not tied to a picture change, so nothing "hits" visually.
- Retention: no escalation of picture. Same hall image reused s5/s6/s7 with only small variants; the third night looks like the first.
- Ending: s10 phone ring is good, but 16.4-23.0 is a held title card, no sting after the cut to black.
- Time continuity bug: s4 kitchen clock 02:41, s5/s6 hall "02:40".

## 2. Missing in the INPUT FORMAT (PROMPT-production-scenario.md)
| Missing | Visible defect | Add |
|---|---|---|
| Shot list separate from camera blocks. E4 is "blocks of at most 4 s" of one still, so the model slices a push-in into time bins | 1 image per 13 s, scene 6 single still | `E4 Shots`: shot id, duration 1.5-6 s, size (ECU/CU/MS/WS), subject, image id. Rule: no shot > 6 s; a dialogue turn >4 s must cover >=2 shots |
| Camera motion intent (push/pull/pan/hold/whip) | monotone push-ins, resets at every cut | `motion: push-in / pull-out / drift L / hold / snap-zoom`, with `ease: in-out`; rule: zoom direction alternates or holds across a cut, never resets |
| Per-line pose/gesture/gaze | "Действие" is prose, not executable; no animation | `E7b Action cue`: `turn N: pose=<id>, look_at=<object>, hands=<prop>, mouth=talk/closed` choosing from the rig's pose set |
| Who looks at what / eyeline map | Anya never looks at the door, handset or Vera | `gaze` field per shot (target object, left/right) |
| Prop state changes | latch, paper, handset, phone screen change but images are variants described only in prose | `Props table`: prop, state per shot (e.g. handset: cradle / lifted / swinging) |
| Cut-on-action / insert shots | cuts fall on turn boundaries, not on gestures | `cut_on:` field (action or word), plus `inserts[]` (ECU of object, 1-2 s) |
| Sound-to-picture sync | sting offsets hard-coded in assemble.py:165-186 | `sync[]`: `{t: word/cue, sfx, picture_event}`; sting must coincide with a cut or snap-zoom |
| Music + silence design | no music, no dead air | `Score`: per scene drone/pulse level, rise points, `silence: start,dur` beats (>=2 per film) |
| Hook (0-3 s) and retention beats | slow open | `Hook`: first 3 s picture + sound; `Beats`: a new visual event every <=8 s |
| Image/cast bible with proportions | two big hands, scale jumps | `G. Rig`: head=1 unit, hand=0.75 head, etc.; poses only from the list |
| Loop/ending + thumbnail test | no post-ending sting; thumbnail not tested | `Ending sting` + `Thumbnail frame id` (must be an existing still) |

## 3. Technical causes and fixes
Zoom glitch (build_zvonit.py):
1. Line 31-38 `scale ... eval=frame` + `crop x='(iw-W)*...'` use integer sizes: the scaled width is truncated each frame (~0.6 px/frame growth at 0.26 zoom / 28 s) and crop offsets are truncated to integers, so pan and zoom step in 1 px quanta = shimmer on wallpaper, rain, noise. Fix: pre-scale each still to 4x (7680x4320), run `zoompan`/crop on that with float offsets, then downscale to 1920x1080 (or use `scale` with flags=lanczos on a supersampled crop).
2. Lines 59-65: each E4 row is a separate ffmpeg clip with its own linear ramp: velocity jumps at row boundaries (s5: peephole 1.05→1.15 in 4 s = 0.025/s vs 0.0125/s before) = hitch. Fix: one continuous ease-in-out ramp per image (merge rows with the same img into one keyframe path), smoothstep `k`.
3. Spec itself: every scene ends at zoom 1.14-1.30 and the next starts at 1.00 (lines 79-540 of the package), so each cut visibly "zooms out". Fix in the format: cross-cut zoom continuity rule; start next scene at the same scale or alternate pull-outs.
4. Lines 72-86: `xfade` hold of the previous scene's last frame (tpad) freezes motion for the transition duration; the next scene's first 0.4-1.2 s run under the fade. Fix: have both clips keep moving (extend the outgoing clip by running the ramp past `ln`).
5. Line 52-54: K rescale stretches rows to the soundtrack, so spec zoom speeds are not what was designed.

Two large hands: art_zvonit.py:812-823 (`s02_note`, 4th still): each hand = palm ellipse 62x96 (124x192 px) plus thumb 30x62 plus three finger ellipses 72x30, drawn at cx±300 = hands about 40% of sheet height, twice life-size, and camera zooms to 1.30 on top. Fix: build one `hand(size_rel_to_head, pose)` helper with hand = 0.75 head height, derive both from it; reduce palm to ~62x80 and draw only the fingers wrapping the sheet edge.

## 4. Perspective
Verdict: do not switch the whole medium; narrator-as-participant (first person, "я", "мы с Вадимом") is common on YouTube horror, but here the story is already narrated retrospectively by Anya (voice `narrator`). Gains: a 1st-person narrator can say what stills cannot show, justifies off-screen voice, and fits one TTS voice. Costs: no body on screen, so she cannot be animated; every action becomes narration ("я взялась за защёлку"), which is the exact defect in s6 turn 5; Russian TTS first-person emotion is flat. Use it only for the hook and ending (2-3 lines); keep scene dialogue as scenes with POV insert shots.

## 5. Reusable rig kit, ranked by payoff
1. Character prototype (adult, elder, child): fixed proportions (head unit, hand=0.75 head), anchor points (shoulder, elbow, wrist, neck, eyes, mouth), swappable palette/hair/clothing layers.
2. Pose set (10): stand, sit, lean-in, hand-to-door, hold-object, cover-mouth, turn-away, point, crouch, reach. Per pose a hand state.
3. Expression set (6): neutral, fear, listen, whisper-mouth, eyes-closed, blank.
4. Camera presets: push-in slow, pull-out reveal, drift, whip-snap, hold, with easing curves and zoom-continuity rule.
5. Sound kit: 3-4 music beds (drone, pulse), stings (hit, riser, dropout), foley set (door, chain, phone), bed library, silence presets.
6. Voice kit: the 4 voices + delivery-tag vocabulary.
7. Set/prop kit: corridor, door, kitchen, bedroom shells; prop sprites with states.
Per film: story, palette, set layouts, character faces, voices' wording, thumbnail.

## 6. Secret sauce: top 5
1. Shot list with 1.5-6 s shots, close/insert/reaction, plus a visual event every <=8 s. Fixes: long holds (s5/s6/s7), shot monotony.
2. Rig + per-line pose/gaze cues (blink, head turn, hand to latch, mouth flap) from the pose set. Fixes: no animation, narrator-narrating-picture.
3. Camera engine rewrite: supersampled float zoom, one eased path per image, cross-cut continuity. Fixes: glitch/shimmer, sawtooth zoom.
4. Sound design: score drone + designed silences + stings synchronised to cuts/snap-zooms. Fixes: no "magic", no jolt.
5. Hook/retention contract: 3-s hook, escalate picture each night, ending sting; cut narrator preamble to <=6 s. Fixes: slow open, repetitive middle.
