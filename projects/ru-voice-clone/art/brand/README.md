# Сеньор Вадик: brand kit (Shorts-first)

Palette and lettering = approved cards v2 (Arial Black, cream paper, ink shadow offset 14/16, apricot/rose accents). Source: `src/` (`gen_title.js`, `gen_mark.js`, `gen_sting.py`, `shot.mjs`).

## Old intro (replaced)
`stories/intro.wav`: 9.40 s, -22.7 LUFS. Beatbox 4.35 s, series name only at 4.40 s, then a 4-voice gag. Problems: name arrives after 4.4 s (Shorts hook window is ~1.5 s); 9.4 s is 3x the 3 s card cap and ~20x the 0.5 s sting cap; beatbox is a track, not a voice-friendly cue; 6 dB quieter than the -16 LUFS target.

## Files
| file | what | size |
|---|---|---|
| `title_{A,B,C}_169.png` | title card 16:9 | 1920x1080 |
| `title_{A,B,C}_916.png` | title card 9:16 (end card / thumbnail / cover; NOT a Shorts intro) | 1080x1920 |
| `corner_mark_{1,2}.png` | tight mark, transparent | 600x340 (2x of 300x170) |
| `corner_mark_{1,2}_overlay_1080x1920.png` | same mark pre-positioned for a 9:16 frame, transparent | 1080x1920 |
| `sting/sting_{A,B,C}_short.{wav,mp3}` | end / punchline sting | 0.45-0.48 s |
| `sting/sting_{A,B,C}_long.{wav,mp3}` | 16:9 title-card sting | 1.45 s |
| `sting/preview_*_voice_context.mp3` | 2.3 s voice line (cherdak, -16 LUFS) + short sting, gap, voice + long sting | 7.7 s |

## Usage rules
**Shorts 9:16**
- No intro card, no pre-roll. Audio and hook line start at t=0.
- Corner mark: 1.0 s, fade 0.15 s in/out, starting at ~0.3 s (after the hook is on screen). Overlay PNG is placed at x=60 (5.5%), y=250 (13%): clear of top 12% / bottom 30% / right 15% UI zones. Never over subtitles (55-70% height band).
- Sting: short version only, on the punchline or last frame, start it on the laugh beat (voice may still decay under it). Never before the first line.
- Title in the video title ("Сеньор Вадик #N"), not in an opening card.

**16:9**
- Cold open (best 10-20 s) first, then title card 16:9 for <= 3 s (2-2.5 s recommended), long sting (1.45 s) starts with the cut to the card; card cuts out at sting end + 0.5 s at most.
- Short sting still usable on the final punchline.

## Loudness
Target -16 LUFS integrated (measured with ffmpeg ebur128 on the file padded to 1 s, since stings are shorter than the 3 s window). Transient-heavy shorts were limited to -1 dBTP, which costs loudness: see table below. Existing voice renders (scenes/*.wav) sit at about -19 to -24 LUFS, so a sting at -16 is 3-8 dB louder than an un-normalised voice track; if the final mix is normalised to -16, they match. Preview voice was normalised to -16.

| sting | duration | LUFS | true peak |
|---|---|---|---|
| A short | 0.46 s | -16.4 | -1.0 |
| A long | 1.45 s | -15.9 | -1.8 |
| B short | 0.45 s | -17.0 | -1.0 |
| B long | 1.45 s | -15.9 | -2.7 |
| C short | 0.48 s | -18.0 | -1.0 |
| C long | 1.45 s | -15.8 | -1.0 |

## Stings
Synthesised (numpy): band-passed noise snap + body thump, noise flap swoosh, woody sine blip with one harmonic, tiny 3-tap echo. No voice, no beat.
- **A**: snap, blip G5, then C6 (rising fourth, resolved). Recommended for punchline.
- **B**: flap, snap, one blip gliding down from A5 (deflate). Comic, reads as "fail".
- **C**: double snap, one warm E5 blip. Driest, quietest.

Not checked by ear: synthesis was verified by length and loudness only.

## Animated title v1 (rejected: too silly): `title_anim_169.mp4`
1920x1080, 30 fps, 3.0 s (the whole 16:9 card budget), audio -15.8 LUFS / -1.1 dBTP (`title_anim_169.wav`, synthesised, no voice).
Gag: plate slams in (snap) -> Vadik (rig `vadik@1.3.0`, frozen, driven directly by `src/anim_title.html`) rises from behind it and grips the top rim (tk-tk) -> lets go with one hand, grins, waves, mouth flaps "при-вет, при-вет" (0.95-1.85 s is left free in the audio for the real voice line) -> grip slips, panic, he falls behind the plate (falling blip + whoosh) -> plate wobbles back and settles on a resolved blip.
Rebuild: `node src/anim_render.mjs $PWD/src/anim_title.html /tmp/af 90 30 1.5`, `uv run --with numpy python src/gen_title_audio.py`, ffmpeg frames + wav.
Not for Shorts (no intro card there). Voice line not recorded yet. Timing is hand-authored in `frame(t)`.

## Animated title v2 "label": `title_label_169.mp4` (16:9 only)
1920x1080, 30 fps, 2.8 s, no character, no voice. Audio `title_label_169.wav`: -18.0 LUFS, -1.0 dBTP (snap/thump heavy, limited).
Idea: the series name is a job title. The plate says ДЖУНИОР ВАДИК; at 0.55 an apricot label СЕНЬОР is slapped over ДЖУНИОР (snap + thump + rising blip). It is a little too small: a bit of «Д» and «Р» sticks out. At 1.4 the label's corner lifts for a moment (truth showing), at 1.95 it is pressed back (tk). Ends on the plate. Source: `src/anim_label.html`, `src/gen_label_audio.py`.
Same gag works as a Short end card (reverse order not needed) and as corner mark idea: the label alone.

## Title concepts round 3 (16:9, 2.8 s each, no characters, no voice; audio -16.5..-17.7 LUFS, -1.0 dBTP)
| file | idea |
|---|---|
| `title_flap_169.mp4` | split-flap board: ДЖУН flips to СЕНЬОР, the last flap sticks on «Н» (СЕНЬОН), then drops to «Р» |
| `title_slider_169.mp4` | "seniority slider": knob drags ДЖУН -> МИДЛ, hesitates, jumps to СЕНЬОР |
| `title_diff_169.mp4` | git diff on paper: red `− ДЖУНИОР ВАДИК` pulled out, green `+ СЕНЬОР ВАДИК` stays |
| `title_type_169.mp4` | paper chips typed: ДЖУНИОР backspaced away (chips fall), СЕНЬОР typed, bell |
| `title_lift_169.mp4` | СЕНЬОР label rides a rickety paper scissor-lift above ВАДИК in three jerks |
Sources: `src/anim_{flap,slider,diff,type,lift}.html` + `src/anim_common.js`, audio `src/gen_more_audio.py`, render `src/anim_render.mjs`.

## Round 4 (refinements of flap and diff + a new one), 16:9, no characters, no voice
| file | s | LUFS | what changed |
|---|---|---|---|
| `title_flap2_169.mp4` | 3.0 | -18.5 | ДЖУН -> МИДЛ (climbs the ladder) -> СЕНЬОР; last flap hangs half-flipped and twitches, board is kicked, it drops, then ВАДИК row flips through random letters and back (refresh) |
| `title_diff2_169.mp4` | 2.8 | -19.0 | word-level highlight on changed word (ДЖУНИОР / СЕНЬОР) like a real diff, ВАДИК unchanged; red line pulled, plus fades, one centered strip left |
| `title_conflict_169.mp4` | 2.8 | -17.4 | merge conflict: `<<<<<<< ДЖУН / ДЖУНИОР ВАДИК / ======= / СЕНЬОР ВАДИК / >>>>>>> ГРЕЙД`; pointer clicks the green line ("accept incoming"), the rest sweeps away |
Sources: `src/anim_{flap2,diff2,conflict}.html`, audio in `src/gen_more_audio.py`.

## Round 5 (16:9, no characters, no voice)
Feedback applied: diff starts with a plain line (no minus by default); flap lost the МИДЛ step and the ВАДИК "refresh" (it read as ВАДИК changing into something else); merge-conflict option dropped.
| file | s | LUFS | idea |
|---|---|---|---|
| `title_diff3_169.mp4` | 3.0 | -18.1 | plain line `ДЖУНИОР ВАДИК`; a `+ СЕНЬОР ВАДИК` line is added, the old line turns red and gets its `−`; changed words highlighted; red pulled, plus fades |
| `title_flap3_169.mp4` | 2.8 | -18.4 | split-flap ДЖУН -> СЕНЬОР; last flap tries twice to flip and falls back, board is kicked, it drops, shock wave ripples through the cells |
| `title_kanban_169.mp4` | 3.0 | -17.2 | kanban board ДЖУН / МИДЛ / СЕНЬОР; card ВАДИК dragged over МИДЛ without stopping, dropped in СЕНЬОР; other columns leave, header + card = title |
| `title_elevator_169.mp4` | 2.8 | -15.8 | floor indicator: lamp jumps from 1 (ДЖУН) to 3 (СЕНЬОР), МИДЛ never lights and flinches; two-tone elevator ding |
| `title_autocorrect_169.mp4` | 2.8 | -17.1 | ДЖУНИОР typed, red squiggle, suggestion bubble СЕНЬОР, click, word replaced |
Sources: `src/anim_{diff3,flap3,kanban,elevator,autocorrect}.html`; audio `src/gen_more_audio.py`.

## Round 6 (software-correction family, after "autocorrect")
| File | Idea | Duration | LUFS |
|---|---|---|---|
| `title_search_169.mp4` | Search box: «ВАДИК ДЖ…», top suggestion «ВАДИК СЕНЬОР» jumps in, Enter, box turns into the title | 2.8 s | -17.4 |
| `title_stamp_169.mp4` | Stamp block slams down, «ДЖУНИОР» becomes red «СЕНЬОР» | 2.8 s | -18.7 |
| `title_findreplace_169.mp4` | Find/replace bar: «1 из 1», Replace, word swaps, panel leaves | 2.8 s | -16.9 |
Sources: `src/anim_{search,stamp,findreplace}.html`; audio in `src/gen_more_audio.py` (round 6). Not watched or heard, only frames and loudness checked.

## Round 7 (he labels himself, silly)
Feedback: UI-correction family dropped. Picture must show a junior who writes/sticks "СЕНЬОР" on himself.
| File | Idea | Duration | LUFS |
|---|---|---|---|
| `title_scrawl_169.mp4` | Marker strikes «ДЖУНИОР», scrawls a crooked red «СЕНЬОР!» | 2.8 s | -15.9 |
| `title_sticker_169.mp4` | СЕНЬОР sticker slapped on, «Д…Р» of ДЖУНИОР leak out, corner keeps peeling | 2.8 s | -18.2 |
| `title_pump_169.mp4` | Limp tiny «СЕНЬОР» is pumped up with a bike pump | 2.8 s | -17.1 |
Sources: `src/anim_{scrawl,sticker,pump}.html`, audio in `src/gen_more_audio.py` (round 7). Not watched or heard, only frames and loudness.

## Round 8 (Ералаш-style)
| File | Idea | Duration | LUFS |
|---|---|---|---|
| `title_eralash_169.mp4` | Scrawl, redone as bouncy multicolour outlined letters, jiggling after landing, stars pop; original jingle (not the show's tune or logo) | 2.8 s | -15.9 |
Source: `src/anim_eralash.html`. Outlined letters break the flat-cut-paper rule on purpose (homage look).

## Round 9 (IT version, shorter)
| File | Idea | Duration | LUFS |
|---|---|---|---|
| `title_eralash_it_169.mp4` | Same marker scrawl on a laptop screen: `// ДЖУНИОР` crossed out, outlined multicolour «СЕНЬОР!», code glyphs `</>` `{ }` `>_` `;` pop, key clacks, short jingle | 1.8 s | -15.8 |
Source: `src/anim_eralash_it.html` (timeline sped up by 1/0.62 inside `frame`).

## Round 10 (IT scrawl, five frames, 1.8 s each, same audio -15.8 LUFS)
`title_it_{term,postit,lid,mug,badge}_169.mp4`: terminal window, post-it on a monitor, sticker-covered laptop lid, mug, conference badge. Built from `src/build_it_vars.py` (generates `src/anim_it_*.html`). Not watched or heard.

## LOCKED title (Denis, 11-06): badge
`title_FINAL_169.mp4` / `.wav` = copy of `title_it_badge_169.*` (1.8 s, -15.8 LUFS, peaks -2.1 dBTP). `title_FINAL_169_endframe.png` = last frame (usable as a still).
Usage: 16:9 only, after the cold open, ≤3 s. Shorts get no title card (corner mark + sting only). Laptop lid was rejected: reads as a board, not a laptop.
