# night_shift: scene design sheet (draft 1)

Source: `examples/night_shift.md` (31 lines, 2 `##` sections, 3 voices).
Look: «Вырезка» (flat cut paper, dusk palette). Audio unchanged.
Status: DRAFT for Denis. Nothing here is implemented; edit freely.

## Cast on screen

| voice in script | on screen | rig | note |
|---|---|---|---|
| vadik | Вадик | vadik 1.2.0 | the old layout.json mapped this voice to the mihalych rig: wrong |
| praporshchik+phone | Геннадий Палыч | palych 1.0.1 | only in scene 2, only as a phone inset (his own place) |
| narrator | nobody | none | off screen; his lines get establishing shots and inserts |

Not in this scenario: Михалыч, Зинаида. `layout.json` puts Зинаида on stage by default; props must be per scenario, so she is out here.

## Transition vocabulary (proposal)

| name | use |
|---|---|
| cut | default between shots inside a scene |
| time card | between scenes when time jumps: dissolve through a caption card («ПТ 18:00» → «СБ 03:00») |
| push-in | slow zoom on the camera viewBox, for a beat the narrator points at |
| inset | second place in a frame (phone call: Палыч in a rounded frame, Вадик stays) |
| match cut | same object, new time (clock, monitor) |

## Scene 1: «Офис, вечер»  (ambience office, dusk palette)

Set A: open-space office, window with orange dusk, 4 desks, coat-rack. Background colleagues are static grey cutouts walking out; Вадик's desk is the only lit monitor.

| shot | audio beat | frame | on screen / screen content |
|---|---|---|---|
| 1.1 | narrator: «Пятница. Офис. Шесть вечера…» | wide establishing | colleagues leave, Вадик small at desk, monitor glow; wall clock 18:00 |
| 1.2 | vadik: «Последний деплой. Пять минут. И домой.» | medium, Вадик + monitor | monitor: deploy progress bar, label «prod ← main», bar jumps to 99 %; expression nervous, mouth fast |
| 1.3 | narrator@0.12: «Это была его главная ошибка за неделю.» | push-in on Вадик | monitor: bar freezes at 99 %, a single red tile; expression wince |

Transition out: time card «СБ 03:00». Palette dusk → night navy; colleagues gone.

## Scene 2: «Офис, ночь»  (ambience night)

Set B: same office, lights off, navy; wall dashboard glows red; window with a small cricket silhouette on the sill (recurring gag).

| shot | audio beat | frame | on screen / screen content |
|---|---|---|---|
| 2.1 | narrator: «Ночь. Офис. Тишина. Только сверчок…» | wide establishing | dark office, red dashboard on wall, cricket on the sill |
| 2.2 | vadik: «Ну давай. Ну пожалуйста. Зелёный…» | close on Вадик, lit by monitor | monitor: grid of red tiles, one flickers toward green at the line «зелёный»; pleading expression |
| 2.3 | sfx keyboard | insert: hands on keyboard | typing, no face; screen reflects in glasses |
| 2.4 | narrator@0.12: «В три часа ночи… зазвонил телефон.» | cut to phone on desk | phone buzzes (sfx phone_ring), screen «Геннадий Палыч» |
| 2.5 | praporshchik+phone: «Вадим! Ты почему… «всё под контролем»?» | inset: Палыч in own place (set C) right, Вадик left | Палыч loud, suspicious question face; monitor behind Вадик shows chat line «всё под контролем» |
| 2.6 | vadik: «Потому что всё под контролем…» | close on Вадик, panic | expression panic (flat oval mouth, sweat); chat line repeats on his monitor |
| 2.7 | narrator: «Под контролем было только одно: сверчок.» | wide, back to 2.1 framing | cricket does a tiny deadpan pose; dashboard still red; end |

Set C (inset only): Палыч's flat at night: armchair, lamp, dressing gown not needed (office clothes rule), phone to ear. One background, never a full scene.

## Art this needs (each reviewed one image at a time)

1. Set A office dusk. 2. Set B office night (same layout, re-lit). 3. Set C Палыч inset. 4. Props: wall clock, wall dashboard, desk phone, cricket, monitor screens (deploy bar, red tiles, chat line). 5. Time cards.

## Open decisions (my defaults in brackets)

- Палыч at home inset or at the office door? [home inset, keeps the phone gag]
- Narrator ever on screen? [no]
- Cricket recurring beyond this scene? [yes, as a series gag]
- Time card style: label in «Спичечная этикетка» look for the gag? [yes: card only, scenes stay «Вырезка»]
