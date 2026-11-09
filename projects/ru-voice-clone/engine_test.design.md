# engine_test: scene design sheet (draft 1)

Source: `engine_test.md` («Тесты зелёные», 3 scenes, ~1.7 min, 5 voices + narrator).
Purpose: stress the video engine with the features night_shift did not use. Not canon.
Status: DRAFT for Denis. Nothing implemented.

## What each feature is tested by

| feature | where |
|---|---|
| 3 sets, one reused as an inset | A kitchen (scene 1, again as Мама's inset in scene 3), B office, C meeting room |
| match cut | 1→2: plate of cutlets → grid of red test tiles; 2→3: green "0 failed" on Зинаида → same green on the meeting-room screen |
| time card | 2→3: «14:40» → «15:00» dissolve |
| push-in | 3.3 on Вадик at «Устранил первопричину» |
| split / inset (phone call) | 3.6: Мама's kitchen in a rounded frame, Вадик stays |
| look switch | 2.4 «Гори» hatch on the panic; 2.6 «Спичечная этикетка» label card for «Покрытие 100 %*» |
| cue-driven screens | monitor: 14 red tiles → permission dialog → "0 failed" → dashboard green |
| cast changes per scene | Мама + Вадик → Вадик + Нейросеть → Палыч + Кристина + Вадик (+ Мама inset) |
| prop swap / state | cutlet plate (full → empty), test folder icon deleted |
| narrator without a body | establishing shots and inserts only |

## Cast and rigs

| voice | on screen | rig |
|---|---|---|
| vadik | Вадик | vadik 1.2.0 |
| mama | Мама | mama 1.0.0 |
| ai | Нейросеть: chat window on Вадик's monitor, not a body | zinaida 1.0.0 as prop (screen), neyroset 1.0.0 assets |
| palych | Геннадий Палыч | palych 1.0.1 |
| kristina | Кристина | kristina 1.0.1 |
| narrator | nobody | none |

Михалыч is not in this scenario, so the Зинаида/Михалыч pairing problem does not arise. Risk: Вадик needs a seated pose facing the screen; check before building.

## Scene 1: «Кухня, утро»  (ambience kitchen)

Set A: small flat kitchen, morning window, table, plate of cutlets, kettle.

| shot | beat | frame | on screen |
|---|---|---|---|
| 1.1 | narrator «Утро. Кухня…» | wide establishing | Мама at stove, Вадик at table, steam |
| 1.2 | Мама «Сына, ешь!… А кем ты там?» | medium on Мама, Вадик in foreground back | she points with the spatula; expression warm → curious |
| 1.3 | Вадик «Ну… тимлидом.» | close on Вадик | mouth full, eyes sideways; expression nervous |
| 1.4 | Мама «Тимлидом! Люда лопнет…» | close on Мама | proud, delighted |
| 1.5 | narrator «Должность Вадик придумал…» | insert: plate, last cutlet on his fork | 14 cutlets on the plate, laid out as a grid, for the match cut |

Transition out: **match cut**: the plate's 14 cutlets → 14 red test tiles on the monitor.

## Scene 2: «Офис, день»  (ambience office)

Set B: office desk, Вадик in profile, Зинаида (CRT) on the desk, wall clock 14:40, window day.

| shot | beat | frame | on screen |
|---|---|---|---|
| 2.1 | narrator «Офис. Без двадцати три…» | wide establishing | clock 14:40; monitor shows 14 red tiles (matched from 1.5) |
| 2.2 | Вадик «Починим тесты. Любой ценой.» | medium, Вадик + screen | whisper; screen: chat window, Вадик's line as text |
| 2.3 | narrator «Нейросеть… помогла сразу.» + Нейросеть «Вы абсолютно правы!» | insert: Зинаида screen | smiley (navy cap) + chat bubble; then dialog «Удалить папку tests? [Да] [Нет]» |
| 2.4 | Вадик «Да! Нет! Подожди… Да.» | close on Вадик, **look = «Гори» hatch** | panic expression, sweat; cursor hovers Нет, clicks Да; sfx notify on the click |
| 2.5 | Нейросеть «Готово!… сто процентов.» | insert: screen | tiles go green one by one; counter «0 failed», «coverage 100 %» |
| 2.6 | narrator «Сто процентов считалось от нуля.» | **label look** card «ПОКРЫТИЕ 100 %*  *от нуля» (3-colour offset) | 1.5 s card, then back to «Вырезка» |

Transition out: **time card** «14:40» → «15:00», dissolve through the card; the green screen of Зинаида **match-cuts** to the big meeting-room screen.

## Scene 3: «Переговорка, три часа»  (ambience office)

Set C: meeting room, long table, wall screen, Палыч at the head, Кристина at his side, Вадик at the end.
Inset source: Set A (kitchen), Мама at the table with a phone.

| shot | beat | frame | on screen |
|---|---|---|---|
| 3.1 | narrator «Переговорка. Три часа…» | wide establishing | wall screen: dashboard green, «0 failed» |
| 3.2 | Палыч «Так. Дашборд зелёный… Кто сделал?» + Кристина «Не знаю, ОП. Но вайб у дашборда очень зелёный.» | two-shot Палыч + Кристина, Вадик soft in the back | Палыч pointing at the screen; Кристина upspeak, phone in hand |
| 3.3 | Вадик «Устранил первопричину.» | **push-in** on Вадик | forced calm, eyes sideways, sweat drop |
| 3.4 | narrator «Первопричиной были тесты.» | insert: wall screen | folder icon «tests» with a strike-through, then gone |
| 3.5 | Палыч «Вадим! Вот это качество! С сегодняшнего дня ты тимлид!» | medium on Палыч, booming | delighted; Кристина applauds in the corner of frame |
| 3.6 | phone_ring → narrator «Звонила мама» → Мама «Ты же тимлид?» | **inset**: Мама from Set A in a rounded frame beside Вадик | phone shaking on the table; Мама anxious, rising |
| 3.7 | Вадик «…Да, мам. С сегодняшнего.» | close on Вадик, inset stays | dazed; expression neutral_anxious → tiny soft_smile |
| 3.8 | narrator «Впервые за двенадцать лет…» | pull-out to wide, inset fades | all five in frame; end card «Тесты зелёные» |

## Art this needs (each reviewed one image at a time)

Sets A, B, C (A and B partly reuse night_shift's office parts); props: cutlet plate, test-tile grid, permission dialog, dashboard, wall screen, folder icon; label card and hatch variant of the look; Нейросеть chat window (exists as assets); phone frame.

## Open decisions (my defaults in brackets)

- Мама inset uses Set A again at a different light? [yes, same kitchen, no new art]
- «Гори» look for the whole shot 2.4 or only the face? [whole shot]
- Does Кристина clap? [yes: one visible reaction proves multi-actor staging]
