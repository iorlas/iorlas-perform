# Set census: «Правила проекта» (`pravila.md`, cut version 2)

Style source: approved Set A (`art/set_a/`) and the sibling sets B (office + Зинаида corner, night variant) and C (meeting room) in `art/`. Tiers: **A** hand-designed anchor, **B** assembled from the kit, **C** one-off generated from the grammar. The first, longer version (market, storeroom, paper copies) is dropped; its two extra places are listed at the end as spare.

## 1. Census

5 places, 5 scenes. The server room is only the night flashback now (the day unplug scene is cut).

| id | scenes | recurs in the series | tier | time of day / light |
|---|---|---|---|---|
| `kitchen` | S1 «Кухня, полдень» | very high (Мама, home, every «Мама звонит») | **A** (exists: Set A, re-timed to noon) | day |
| `server_room` | S2 «Серверная, ночь» (flashback) | high (Зинаида, Михалыч, every night wish) | **A** (Set B corner exists with a night variant; wants its own small closed room, see §4) | night, blue + amber LED |
| `marshrutka` | S3 «Маршрутка, день» | medium (commute, free crowd gag) | **B** (vehicle + crowd + rain window) | day, overcast, rain on glass |
| `meeting_room` | S4 «Переговорная, ровно два» | very high (every планёрка, every approval) | **A** (exists: Set C; the wall display is a swappable module) | day, flat office light |
| `moscow_office` | S5 «Москва, сорок второй этаж» | low-medium (owners, a standing off-screen threat) | **C** (one-off: glass wall + skyline + long table) | day, high, cold |

Counts: A = 3 (all exist), B = 1, C = 1.

### Shots by scene, with focus (AR1)

Format: shot → **focus**; framing; side of the frame.

| scene | shots |
|---|---|
| S1 kitchen | 1 **Вадик in earbuds** (medium, right third, looks left toward Мама, a soft shape at the stove) → 2 **the voice-message card** (phone insert, small, on the side opposite his look) → 3 **Вадик's whisper** (close, right third) → 4 **the AI line** (small waveform on the phone, same side as the card) |
| S2 server night | 1 **the amber LED** (close; the dark room is the establish) → 2 **Вадик slumped at the tower** (medium, left third, looks right toward the LED) → 3 **Вадик's face** on «Я обычно не занят» (close, no inset, nothing else bright) → 4 **the AI answer** (small waveform inset, right) |
| S3 marshrutka | 1 **the crowd in rain** (medium-wide, toned-down silhouettes, establish) → 2 **Вадик at the rail** (medium, right third, looks left) |
| S4 meeting | 1 **the wall display with Москва and the file** (medium-wide; the table cropped out at the bottom, AR3) → 2 **Палыч reading** (medium, left third, looks right at Вадик's side) → 3 **the phone on the table** (insert close, «Мама» card; table toned down) → 4 **Палыч on the curse** (close, flat, no inset) → 5 **Вадик small** (medium, low in frame, right third) |
| S5 Moscow | 1 **three silhouettes at the glass wall** (wide, establish) → 2 **the signing hand** (close) → 3 **the résumé table, forty rows, one reads 13** (display insert, full frame) |

AR7 held through cuts: Вадик right third in S1, S3, S4; Палыч left third in S4.

### Screen-in-screen and insets (UI modules, not sets)

- Wall display in 2 states: the file (rules list, scrolling) and the Москва call tile.
- Phone insert: voice-message waveform; incoming call card «Мама».
- Résumé table: 40 rows, one different (S5).

## 2. Kit modules needed (for B and C tiers)

Each module is a bundle of flat shapes with base + one shadow shape per part, re-colourable by palette (see §3).

1. **Room shells:** back wall + floor plane + baseboard line, with variants: office-flat, kitchen-flat, windowless, glass wall.
2. **Windows:** single, double, bus window with rain, glass curtain wall; each with a sky/skyline slot (day, evening, night, rain).
3. **Doors:** office door with exit sign, narrow storeroom door, bus door.
4. **Light sources:** window glow, fluorescent pool, desk-lamp pool, LED dot (Зинаида amber); each = one flat translucent shape + one floor patch.
5. **Furniture:** table (long meeting, small kitchen), chairs (rig-friendly backs), shelf unit, crate stack (variable height, stencil markings, «ТУШЁНКА» in tone-on-tone), cabinet, counter, stall counter.
6. **Transport:** bus/marshrutka interior (rail, seat row, window band, ceiling handrail, fare sign «Передайте на проезд» in tone-on-tone).
7. **Crowd:** 6-8 flat silhouettes in 2 depths (back row darker/smaller), with variants: umbrella, shopping bag, grandmother with headscarf, kid, man with phone. No faces; hands at rails.
8. **Exterior:** ground plane (wet asphalt/market stones), stall (table + awning + hanging goods), lamp post, building band behind (one flat skyline strip), kiosk.
9. **Weather/sky layer:** clear, overcast, rain streaks (flat diagonal slabs, never thin lines), night.
10. **Props, story:** paper stacks (3 copies), cans, printed pages, rabbit carcasses on a hook (see §3, kept simple), cords, notebooks. Max 2-3 per shot.
11. **Props, background:** posters, clocks, calendars, ficus, radiators, small signs; tone-on-tone.
12. **UI modules:** wall display (3 states), phone insert, résumé table.
13. **Foreground framers:** plant, chair back, doorframe, bus rail: the parallax 1.15 layer.

## 3. Style grammar (from approved Set A, sets B/C and Denis's feedback)

Rules:

1. **One floor plane.** Everything stands on one `floor_y`; a wall-floor junction line; actors' feet on one y. Wall furniture sits at the junction, floor furniture at the foot line.
2. **Depth layers:** `bg` (wall, floor, window, decor), `mid` (furniture behind the cast), `cast` (actor slots), `mid_front` (things in front of the actors: tables, counters hide rig gaps), `fg` (a framer, parallax 1.15). Same order for every set.
3. **Each part = flat base + ONE flat shadow shape.** No gradients, no thin stripes, no circles as decoration (clocks and lamp shades are rounded squares or flat trapezoids; round things get drawn as rounded rectangles).
4. **Story props few and sharp.** At most 2-3 per set, readable at thumbnail size, unmistakable (a stack of paper, a rabbit, a can); **background texts small and tone-on-tone**, quiet; story texts large enough to read once.
5. **Unmistakable objects.** A server looks like a server (beige tower, LED), a marshrutka like a marshrutka (rail, tiny seat row, window band), a rabbit like a rabbit; never an abstract shape that needs a caption.
6. **Rigs hide behind mid_front.** Island, table or counter covers the rig's baked-in slab (Set A island at y=417); only stand-still and bust poses exist, so scenes that need sitting or walking use standing frames with a framer.
7. **Re-lightable.** Same object list; palette swap per time of day; one flat glow shape for each light source; rigs get a brightness filter (0.62 at night). Light is one direction per set.
8. **Palette per time of day** (names from Set A: `wall`, `floor`, `glow`, plus the three accents):
   - **Day (morning/noon):** warm peach and cream (Set A), grey-green office (Set B/C), accents terracotta/teal/mustard.
   - **Overcast / rain:** desaturate wall and floor 25%, sky `#cfd6d9`, add two flat dark diagonal rain slabs on glass only.
   - **Evening:** warm orange glow shape, wall `#e7b98f`, floor shadow longer.
   - **Night:** wall navy `#32384f`, floor darker, window with lit yellow squares, one amber LED, one cool screen-glow shape (Set B night).
9. **One accent per set.** Set A's terracotta, Set B's Зинаида beige, Set C's army green: a unique saturated block the eye finds first.
10. **Text on walls = identity.** The wall carries the one joke the room can tell without a character (Set A: «Senior Dev» job ad; Set B: sprint board; Set C: «ГРАФИК, правки не вносить»). Plan one per set.
11. **Crowds are silhouettes**, two depths, no individual jokes except one foreground figure.

12. **Attention design (Denis).** Every shot has one named `focus`:
    - **AR1** one subject per frame, named in the shot list.
    - **AR2** crop to the subject: close or medium for dialogue, wide only to establish.
    - **AR3** no big non-subject object in the middle of the frame (a table steals attention): push it to an edge, crop it or tone it down.
    - **AR4** the subject has the highest contrast and saturation; the background is calmer; a story prop is loud only when a line points at it.
    - **AR5** the subject stands on a third line and looks toward open space.
    - **AR6** an inset is smaller than the subject, on the side opposite his look, never over a face.
    - **AR7** across a cut the next subject lands near the same screen position, or the jump is deliberate (here: Вадик right third through S1, S3, S4; Палыч left third in S4).
    For sets this means: every set needs a calm tone-on-tone layer, a clear left and right third with open space beside the usual subject, and a table or counter that can be cropped or desaturated (meeting table, kitchen island).

Known risks seen in the sibling sets: rig has no seated pose and no pose facing a screen (use standing + framer), Cyrillic text on rig stickers renders garbled (draw text in the set, not on the rig), night uses a CSS filter on rigs (not a real re-light).

## 4. Notes on the set to watch

- **`server_room`** is the design hole: Set B is an office with Зинаида on a desk, but the soul file says a former кладовка. The night flashback wants a small closed room with the tower, the LED, no desk. Same Зинаида module.
- **`marshrutka`** is the engine's hardest B: many silhouettes, a rail, rain, a rig that hangs on a rail (no rig pose: `stand_still` plus a hand-on-rail prop in `fg`).
- **`moscow_office`** is cheap on purpose: no cast on screen, three silhouettes, a table.
- Places from the dropped drafts (storeroom with тушёнка, market, server room by day) are the next anchors in the recommendation, not needed here.

## 5. Recommendation: anchors to design first

Rooms with a window are already fixed by A, B, C. The next anchors should each teach the kit a **new** dimension so later sets follow one theme:

1. **Server room, day and night pair (A).** The only set whose point is re-lighting (amber LED lit at night, dead by day); carries the series' most tender recurring beat (Михалыч and Зинаида). Proves the palette swap on a dark scene.
2. **Marshrutka interior (B kit seed).** First non-room set: forces the crowd module, window band with weather, the rail as framer, and the standing-pose rule. Metro, taxi, электричка reuse it.
3. **Storeroom with тушёнка (A).** Modular crate wall, the series' most reusable unique prop, windowless fluorescent light; Палыч's home ground, recurs (cans as forgiveness, the count one can short).
4. **Street / market exterior (B kit seed).** First outdoor floor plane and sky layer: stall, queue, wet ground, a skyline strip instead of a wall; the only way Мама leaves the kitchen.
5. **Glass-wall owners' office (C test).** Built only from grammar and kit by someone who did not design the anchors: if it matches, the kit works; if not, the grammar needs rules.

Order 1 → 2 → 3 → 4 → 5. After 1-4 every room and street can be assembled from modules; later hand-design goes only to places that recur and carry a unique prop (парадная, курилка, factory).
