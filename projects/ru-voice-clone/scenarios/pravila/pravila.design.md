# pravila: scene design sheet (draft 1)

Source: `pravila.md` (final, 5 scenes, ~2370 spoken characters, about 3.5 min, voices vadik, palych, mama, ai + narrator).
Purpose: second engine stress test: a flashback, a call on speaker, an overlay chat in a vehicle, a wall screen, a crowd. Not canon.
Status: DRAFT for Denis. Nothing implemented. Attention rules AR1-AR7 are in `set_census.md` §3 item 12.

## What each feature is tested by

| feature | where |
|---|---|
| 5 sets, 2 of them non-rooms | A kitchen, D server room (night), E маршрутка, C meeting room, F Москва |
| screen inserts through dictation | 2.3, 2.5, 2.8, 2.10: rule text typed on the Зинаида CRT, current rule loud |
| flashback marker | scene 2 only: desaturated palette + paper-tape strip along the top edge (not the rejected red hatch) |
| phone-call inset | 4.5 (Мама on speaker): inset B tilted, slides in from the right edge only on a Вадик close-up |
| overlay chat on a phone | 3.2-3.3: the AI chat on Вадик's phone in the маршрутка, drawn as an overlay, not as a set |
| wall screen as cue-driven prop | 4.1-4.4: Москва tile + the file, scrolling |
| match cut | 1.5 → 2.1: the AI's recording waveform → the amber LED of Зинаида |
| time card | 1→2 is not a time card (the flashback marker does the job); 2→3 and 3→4 use time cards from `art/cards/v2/` |
| push-in | 4.6 on Палыч's «Это про меня» |
| crowd | 3.1: toned-down silhouettes in the маршрутка |
| narrator without a body | establishing shots and inserts |

## Cast and rigs

| voice | on screen | rig |
|---|---|---|
| vadik | Вадик (a developer: laptop with an editor on the kitchen table, phone with the AI chat) | vadik 1.2.0 |
| palych | Палыч | palych 1.0.1 |
| mama | Мама (kitchen, at the stove; the phone card on speaker) | mama 1.0.0 |
| ai | no body: waveform and chat bubble overlays; the Зинаида tower with LED in the night scene | zinaida 1.0.0 as prop, neyroset 1.0.0 assets |
| narrator | nobody | none |

Not used: Михалыч, Кристина, Раджеш, Стас. Mama appears twice (kitchen in person; as a phone card in the meeting room).

## Overlays and inserts (separate from sets)

| overlay | where | look |
|---|---|---|
| AI waveform | 1.5, 2.10 | small flat bar shape, navy on cream, a smiley cap from neyroset, sits on the side away from Вадик's look (AR6) |
| AI chat bubble on the phone | 3.2-3.3 | the phone drawn at medium size in Вадик's hands; bubbles tone-on-tone except the one the line points at |
| voice-message card | 1.2 | rounded card, waveform, name «Палыч» |
| phone call frame (inset B, tilted) | 4.5 | Мама's kitchen from Set A in the rounded frame; slides in from the right edge; only over a Вадик close-up, never over a face |
| wall display | 4.1-4.4 | the Москва call tile (silent, owners as three small silhouettes) + the file's lines in large type |
| résumé table | 5.3 | 40 rows, one different |

## Flashback signalling (scene 2)

The AI says it aloud at the end of scene 1 («Воспроизвожу запись от двадцать девятого октября»). In scene 2:

- palette: Set D night, saturation −25%, so it reads as a memory;
- a paper-tape strip (cut-paper label strip, cream, torn edge) along the top edge with «ЗАПИСЬ 29.10 03:12» in tone-on-tone type, for the whole scene;
- the AI waveform on the Зинаида screen is the only moving overlay;
- return to the present: the tape strip peels off and the time card «13:30» (end of scene 2) lands on the маршрутка.

## Scene 1: «Кухня, полдень»  (ambience kitchen) · Set A (`art/set_a/`, approved)

Set A re-timed to noon (same objects, palette: day). Laptop with a code editor on the table (Вадик is a developer), earbuds in. Мама at the stove, a plate of cutlets on the table.

| shot | beat | frame | focus | on screen | cast |
|---|---|---|---|---|---|
| 1.1 | narrator «Четверг, полдень…» | wide (establish only) | the kitchen | Мама stirring, Вадик with the laptop, code on screen | both |
| 1.2 | Мама «Сына, ешь!…» | medium | Мама, left third, looks right | warm; laptop edge in the corner, toned down | mama |
| 1.3 | palych+phone | insert | the voice-message card (small, right of his look) over a medium Вадик | the card shows the waveform and «Палыч» | vadik |
| 1.4 | Вадик whisper «Нейросеть…» | close | Вадик, right third, looks left | whisper; one earbud visible | vadik |
| 1.5 | AI refuses; «Я прошу!»; «Особенно если будете просить…» | close, then waveform | Вадик's face, then the AI waveform on the side away from his look | the waveform grows on «Воспроизвожу…» and fills the frame | vadik, ai overlay |

Transition out: **match cut**: the waveform → the amber LED of Зинаида (Set D night), the flashback begins.

## Scene 2: «Серверная, ночь» (flashback)  (ambience night) · Set D (`art/set_d/`, in design)

Small closed room: the Зинаида tower with the amber LED, a chair, a mug. Palette desaturated, tape strip on top.

| shot | beat | frame | focus | on screen | cast |
|---|---|---|---|---|---|
| 2.1 | narrator «Три часа ночи, серверная…» | close | the amber LED | the dark room is the establish; the LED blinks | none |
| 2.2 | Вадик «Так. Записывай. Правило раз…» (first words) | medium | Вадик slumped, left third, looks right toward the LED | slurred; a can of тушёнка on the floor by the chair (the narrator line) | vadik |
| 2.3 | **insert 1**: same line, from «Врать — только про опыт» | insert, Зинаида CRT | the current rule, loud: «Правило 1. Врать — только про опыт. В остальном — честно.» | AI chat (neyroset): text types in time with his voice; cut in ~0.8 s after the line starts, hold until «…честно» | ai overlay |
| 2.4 | «Я же не лгун какой-нибудь.» then «Правило два… Даже если я скажу, что занят.» | medium → close | Вадик (proud, then quiet) | back on Вадик for the tail of rule 1 and the opening of rule 2 | vadik |
| 2.5 | **insert 2**: «бери трубку, что бы ни было» | insert, Зинаида CRT | «Правило 2. Если звонит Мама — бери трубку, что бы ни было.»; rule 1 tone-on-tone above | same screen position and size as 2.3; cut in on «Если звонит Мама», out before «Я обычно не занят» | ai overlay |
| 2.6 | «Я обычно не занят.» | close | Вадик's face, nothing else bright, no inset | the quiet beat: no sfx, ambience down; the screen is not in frame | vadik |
| 2.7 | «Правило три. Правила не менять. Никому.» | medium | Вадик, firm, slurred | text visible only on the next insert | vadik |
| 2.8 | **insert 3**: «Даже мне, если я утром буду просить. Особенно если буду просить.» | insert, Зинаида CRT | «Правило 3. Правила не менять. Никому. Даже мне, если я утром буду просить.» loud; rules 1-2 tone-on-tone above | same position and size; line fills in on «Даже мне», «Особенно если буду просить» is the last typed words | ai overlay |
| 2.9 | «Утром я паникую.» then «И последнее. Палыч пусть идёт на хуй со своей тушёнкой.» | close | Вадик (sour on the curse) | the LED turns red-orange for one beat on the curse | vadik |
| 2.10 | AI «Записала. Правило четыре.» | insert, Зинаида CRT | «Правило 4» typed, text of the curse tone-on-tone | same position and size; the AI waveform beside it | ai overlay |

Insert rules: the CRT is always the same screen position and size (AR7); the current rule is the loud line, earlier rules shrink and go tone-on-tone above it (AR4); the Вадик shots between inserts keep him left third looking right toward the screen (AR5/AR7). Inserts are cue-driven overlays: the text types at speech pace, so the cue is the line's start time + 0.8 s.

Transition out: **time card** from `art/cards/v2/time_1` («13:30»), dissolve; the tape strip peels off to the right.

## Scene 3: «Маршрутка, день»  (ambience rain) · Set E (`art/set_e/`, in design)

Interior: window band with rain, a rail across, 5-6 silhouettes at two depths.

| shot | beat | frame | focus | on screen | cast |
|---|---|---|---|---|---|
| 3.1 | narrator «Маршрутка, дождь, давка…» | medium-wide | the crowd in rain (establish) | silhouettes toned down, window rain | none |
| 3.2 | Вадик «Скажи Палычу…» | medium | Вадик, right third, looks left | holds the phone near his ear (one hand), earbud | vadik |
| 3.3 | AI «Врать можно только про опыт…» | insert | the phone with the AI chat, the bubble «только про опыт» is the loud one | overlay over a medium Вадик; bubbles tone-on-tone otherwise | vadik, ai overlay |
| 3.4 | Вадик «Ты издеваешься?» (new) | close | Вадик, right third, looks left; subjects: vadik | hiss; the phone drops to the chest, the chat overlay is gone | vadik |

Transition out: **cut** to a time card `art/cards/v2/time_2` («14:00») and a cut into the meeting room.

## Scene 4: «Переговорная, ровно два»  (ambience office) · Set C (`art/set_c/`)

Wall display (Москва tile + the file), long table, Палыч at the head. Вадик at the door end. The table is cropped out at the bottom edge of every frame (AR3).

| shot | beat | frame | focus | on screen | cast |
|---|---|---|---|---|---|
| 4.1 | narrator «Переговорная, ровно два…» | medium-wide | the wall display | Москва tile silent, the file with the lines «Правило раз», «Правило два» | none |
| 4.2 | Палыч «Правило раз…» (no verdict, autopilot) | medium | Палыч, left third, looks right | reading from the wall, eyes on the screen, moves on at once; the screen small, off his face | palych |
| 4.3 | «Правило два…», «Я обычно не занят», «Хорошая строчка…» | close | Палыч, flat | the quiet beat; ambience down | palych |
| 4.4 | phone_vibrate; narrator «зазвонил телефон…» | close, insert | the phone card «Мама» | on the table, toned down, the card is the focus | none |
| 4.5a | Вадик «Пал Палыч, это мама…» (new) | close | Вадик, right third, looks left toward Палыч; subjects: vadik | hissed, phone buzzing in his hand, no inset yet | vadik |
| 4.5 | Палыч «Вадим! Правило два. Громкую связь.» → Мама «Сына! Ты кушаешь?…» | close Вадик + **phone inset B** | Вадик, right third; the phone frame slides in from the right edge, beside the face | Мама's kitchen (Set A) in the tilted frame | vadik, mama (inset), palych off |
| 4.6 | «Продолжаем. Правило три. Не менять. Принято. Правило четыре… Палыч пусть идёт на хуй…» (rule three added: wall file scrolls past «Правило 3» in tone-on-tone, then «правило 4» goes loud) | **push-in** | Палыч's face, flat | the file on the wall behind, line «правило 4» highlighted | palych |
| 4.7 | «Это про меня. Показываем всё…» | close | Палыч, stubborn | no inset, no sfx | palych |
| 4.7a | Мама «Вадик!! Что за слова?!» (new) | close Вадик + **phone inset B** | Вадик, right third, flinches; the inset slides in from the right edge beside the face; subjects: vadik (inset: mama) | same inset position and size as 4.5 (AR7); Палыч off | vadik, mama (inset) |
| 4.8 | Вадик «Дальше ничего нет…»; Палыч «Корпоратив — не оправдание…» | medium, low in frame | Вадик small, right third; Палыч answers off or in a quick cut | the Москва tile in the corner shows the owners nodding | vadik, palych |

| 4.9 | Палыч «Вадим. Тушёнку верни.» (new) | close | Палыч, left third, flat, subjects: palych | no inset; a can of тушёнка is not shown (the line points at it only by sound) | palych |
| 4.10 | Мама «Сына, так ты поел?» (new) | close Вадик + inset B | Вадик, right third, frozen; subjects: vadik (inset: mama) | inset kept as in 4.5/4.7a; hold 1 s on his face after the line | vadik, mama (inset) |

Transition out: **cut** to `art/cards/v2/time_3` («15:10») and Москва.

## Scene 5: «Москва, сорок второй этаж»  (ambience wind) · Set F (`art/set_f/`, in design)

Glass wall, cold skyline, long table, three silhouettes with notebooks. No rig on screen.

| shot | beat | frame | focus | on screen | cast |
|---|---|---|---|---|---|
| 5.1 | narrator «Москва, сорок второй этаж…» | wide | three silhouettes at the glass wall | skyline, the display behind them with the Москва tile mirrored | none |
| 5.2 | «записал «прозрачность» и подписал приказ…» | close | the signing hand | a paper «ПРИКАЗ» with the line «Пункт 1» | none |
| 5.3 | «К пятнице у всех сорока…» | display insert, full frame | the résumé table: 40 rows, all «12 лет» | rows scroll, one reads «13 лет» (Вадик's) | none |
| 5.4 | «Вадик дописал себе тринадцатый год.» | close | one row «Вадик — 13» | the row's number flips 12 → 13; then the end card (`art/cards/v2/end_1`) | none |

## Sets used

| scene | set | status |
|---|---|---|
| 1 | Set A kitchen (`art/set_a/`) | approved; re-time to noon |
| 2 | Set D server room night (`art/set_d/`) | in design |
| 3 | Set E маршрутка (`art/set_e/`) | in design |
| 4 | Set C meeting room (`art/set_c/`) | built; wall display must be a swappable module |
| 5 | Set F Москва (`art/set_f/`) | in design |

## Rig gaps and blockers

| blocker | where | workaround |
|---|---|---|
| vadik has no seated pose and no pose facing a screen | 1.1-1.2 (laptop at the table), 2.2 (slumped at the tower) | stand_still behind the table (Set A hides legs); for 2.2 a lean against the tower with a prop chair in front |
| no hand-on-rail pose, no hold-a-phone-near-ear for Вадик (only a corded handset) | 3.2, 3.3 | stand_still + a rail prop in `fg` over the hand; the phone is a separate prop; no real ear contact |
| palych has no seated pose at the table head | 4.1-4.8 | stand_still behind the table, the table crop hides legs |
| no clap, no arm raise | not used here | none |
| mama stir_hold bakes in a counter slab | 1.2 | island cover from Set A |
| rigs cannot be re-lit | 2.x night | CSS brightness 0.62 plus a desaturation filter for the flashback |
| Cyrillic on rig stickers garbles | none used | all text lives in the set or overlay |

## Art this needs

1. Time cards: three from `art/cards/v2/` (time_1 «13:30», time_2 «14:00», time_3 «15:10») re-lettered.
2. End card `end_1`, text «Правила проекта».
3. Paper-tape strip with «ЗАПИСЬ 29.10 03:12».
4. Overlays: Зинаида CRT rule-typing insert (one module, 4 states),  AI waveform, AI chat bubble set, voice-message card, phone inset B (Мама), wall display states (Москва tile, file, row highlight), ПРИКАЗ paper, résumé table.
5. Props: laptop with editor (developer), can of тушёнка, mug.
6. Sets D, E, F from their own sessions.
