# rig-charm: why proto is lifeless, and the fix

Units: H = HEAD = 64px. Numbers are for the "stylized" proportion unless stated.

## 1. Why it looks dead (verdict: owner is right)
1. Eyes are 5px dots. er = 0.078H, about 8% of head width. Older rigs: eyes plus glasses fill about 40% of face width. No lids, no highlight, no lash/upper-lid shape. Even "cute" (eyeK 1.5) is only 7.5px.
2. Faces are generic. Same ellipse, same hairline-thin nose, 1.8px mouth stroke, 3.2px brow bar on every character. Vadik has glasses and spiky hair, Palych a mustache and heavy brows. Proto has no per-character face feature.
3. Real-style 7-head bodies. Heads are about 1/7 of height, so the face (the only charm carrier) is about 14px of detail. Stylized 5.4 still gives a pinhead on stick legs.
4. Sticks for limbs. capsule() arms are 0.3H to 0.19H wide and 2.4 heads long. The ball-joint circle at the shoulder reads as a robot joint. Legs and arms are dead-straight tubes with no muscle/calf swell.
5. Torso is a trapezoid of straight lines (Pt.torso). No shoulder slope, no waist curve, no collar, no hem, no pocket, no buttons. Grey tee on grey-blue pants is a flat mass. Older rigs have vests, ties, lanyards, cardigans.
6. Palette is desaturated and low-contrast: grey 8d9299, slate 4a5160, tan skin. No accent colour on any figure. Older rigs: mustard, teal, orange, white sneakers on navy.
7. Hair is one flat cap with no highlight or second shape. Babushka scarf and the man's cap are blobs.
8. Hands are spidery (finger rects 4px wide, hands=fingers) and oversized in real style. Shadow is a 14,10 hard offset of the whole figure at 24% opacity. It is large and grey, so it adds mud, not depth.

## 2. Charm spec (numbers)
- Head: width 0.78H to 0.9H (rx 0.39-0.45H), cute head is 1/3.2 to 1/3.6 of height, stylized 1/4.2 (heads 4.2-4.6 for adults). Jaw: wide cheek, round chin, jaw curve control at ry*0.8, not a taper to a point. Ears 0.09H x 0.13H, skin shade 0.92, plus an inner-ear half-shape at shade 0.8.
- Eyes: white ellipse rx 0.12H, ry 0.13H (open); iris r 0.075H, pupil dark; highlight circle r 0.025H at (+0.03H, -0.03H) of the iris, colour #fff. Spacing: centres at +-0.2H, y = cy+0.06H. Upper lid: skin-shade-0.85 path over the top 35% of the white, drops with `open`. Lower lid is a thin shade-0.92 crescent. Glasses option: two circles r 0.17H, fill white at 0.25 opacity, rim 3px stroke is allowed since a rim is a shape, bridge 0.06H.
- Brows: tapered wedge, width 0.17H, thick end 5px, thin end 2px, hair colour shade 0.7. Sits 0.17H above the eye centre. A bushy variant for the elder.
- Mouth: neutral is a 0.14H curve with a 0.02H smile and a small lower-lip shape beneath (shade 0.95 lip). Open mouth: dark fill + tongue shape (#c4574f, lower third) + upper-teeth strip (white, 0.04H) for glad/surprised.
- Nose: a 0.07H-wide filled rounded triangle or ellipse at shade 0.88, not a line. Variant: round 0.09H ball.
- Cheeks: ellipse rx 0.07H, ry 0.045H, pink (#e07a6a at 0.28 opacity, or flat shade) at +-0.27H, y = cy+0.2H. On for women, children, drunk/embarrassed.
- Hair: 3 shapes. (a) back mass, shade 0.85. (b) front cap, base colour, with a distinct fringe edge (3-5 scallops or a swoop). (c) highlight band, shade 1.25 (clamp), a crescent about 0.08H thick along the top-left of the cap. Hair overshoots skull by 0.04H.
- Torso: shoulder slope 12deg falling from the neck over 0.3H, then rounded shoulder (radius 0.18H). Waist inset to 0.82 x shoulder at y=0.55 torso (men) / 0.72 (women). Hem flares 4%. Torso bottom is a curved path, not a straight line. Add a neckline or collar shape (see slots).
- Limbs: stylized upper arm 0.34H at shoulder to 0.28H at elbow, forearm 0.26H to 0.2H, thigh 0.42H to 0.3H, shin 0.3H to 0.2H with a calf bulge (control point +0.03H). Elbow and knee joints get a circle of the same colour as the segment (radius = half width) to hide gaps. Remove the visible contrasting shoulder circle.
- Hands: 0.5H long, palm 0.36H, fingers rounded and fused except the thumb. Keep mitten for default and use fingers only in close-up. Feet: shoes 0.5H long, 0.2H high, rounded toe, sole stripe shade 1.7 (exists), plus a toe-cap shade 0.85.
- Allowed shading: only flat second-tone shapes at one fixed light (top-left): under-chin shadow on neck (exists), hair highlight, sleeve shade on the right/underside, 1 crescent on shoe, 1 collar shadow. Never gradient. No outlines. Edges stay clean; overlap shapes by 1px to avoid seams.
- Shadow: reduce to 0.16 opacity, offset (9,7), tinted to the background hue (#0a0d17 multiplied is fine), not grey on beige.
- Palette: skin base, skin shade = HSL L-8, S+4, hue +3 toward red; hair shade = L-10, highlight L+12; clothing shade = L-12 hue -4. Per character: 1 dominant clothing colour with saturation 45-60%, 1 neutral (pants), 1 accent (scarf, tie, lanyard, shoe sole, bag) with saturation >70% and a complementary hue. No more than 4 hues in a figure. Never use grey 8d9299 as the dominant colour.

## 3. Slot kit (6 options each, flat SVG)
- face: oval, round, square jaw, long, heart, chubby (jowl shapes).
- eyes: round white+iris, small beady, big wide, half-lidded sleepy, almond (women), squint-wrinkle (elder).
- brows: thin arc, thick bar, bushy, arched, unibrow, none.
- nose: dot, ball, triangle, long, button, hooked.
- mouth: simple smile, flat, thin-lip, full-lip, toothy, small-pout.
- hair: crew, spiky, side-part, bald+fringe, bob, long, bun, ponytail, pigtails, scarf, mullet, curly (cloud of 5 circles). Colours: black, dark brown, auburn, blond, grey, white, dyed.
- facial hair: stubble (shade overlay), mustache, handlebar, goatee, full beard, sideburns.
- glasses: round, square, aviator, half-rim, sunglasses, none.
- hats: flat cap, ushanka, beanie, cap, babushka scarf, fedora.
- necklines: crew, V, collar+tie, hoodie, turtleneck, scoop.
- outfits: tee, hoodie, cardigan, vest+shirt, dress, coat, tracksuit, apron.
- accessories: lanyard, scarf, bag strap, watch, necklace, earrings, badge.
- shoes: sneaker, boot, loafer, slipper, heel, valenki.

Build first (charm per effort): 1 eyes, 2 hair (3-shape), 3 glasses, 4 facial hair/mustache, 5 brows, 6 necklines+accent accessory (lanyard/scarf).

## 4. Proportion style: stylized, pushed to about 4.6 heads
Cute (4.2) shrinks to infantile and kills horror. Real (7) cannot hold a face. Stylized gives a head big enough for 25px eyes, and a 4.6-head body keeps adult menace. In horror, shrink pupils and drop eye highlights for the monster frame. Comedy gets big eyes plus highlight. One rig, two moods.

## 5. Ranked code changes in proto_cut.js
1. Pt.head eyes block: raise er to 0.12H, add iris r 0.075H, highlight circle, upper-lid path. Biggest gain, about 20 lines.
2. STYLES: set stylized heads to 4.6/4.4/4.2/3.8, eyeK 1.0 after the new base, headW 1.12.
3. Pt.head brow rect becomes a wedge path; nose becomes a filled shape; mouth gets lower-lip + tongue/teeth when open.
4. Pt.head hair front branch: split into back/mid/highlight shapes for short, long, ponytail; Pt.hair_back uses shade 0.85.
5. P0 and character palettes: replace greys, add `accent` field and derive shades from HSL helper replacing shade().
6. Pt.torso: replace polygon with curved path (shoulder slope, waist control points); add neckline slot via ch.neck.
7. capsule(): add mid-bulge control point and round the joint; delete the shoulder circle in Pt.arms; widen widths per section 2.
8. draw() shadow: opacity 0.16, offset (9,7), tinted. Then Pt.head: add cheeks, glasses, facial hair slots.
