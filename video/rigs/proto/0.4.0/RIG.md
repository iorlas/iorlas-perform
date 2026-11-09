# proto 0.1.0

One shared skeleton, with appearance supplied by looks. Characters are parameter dictionaries; select an existing look with `look`.

- Units: 1 head = 64 px = 0.25 m (`video/world.json`). The default real-style bodies are adult_m 7 heads, adult_f 6.75, elder 6.5, child 5. Looks can override proportions.
- 17 anchors: head_top, neck, pelvis, sh/el/wr, hip/kn/an/ft (L and R). `HF.PROTO.geometry(ch, pose).A` also reports `floor_y`. `HF.PROTO.measure(ch, pose, override)` returns rendered floor/hip/ankle and arm dimensions, including character height, for scene placement; `module.registers.measure` declares this optional engine entry point.
- 12 poses, 6 hand kinds, 8 core expressions; see `rig.json`. Look-specific expression presets take precedence over the core presets.
- Contact sheets: `node golden/harness/sheet.mjs [--pose NAME] [--expr NAME] [--out NAME]` (needs rsvg-convert; no npm packages). `--json` prints metrics for tests.

## Look contract

`HF.LOOKS.<name>` supplies `parts: {hair_back, legs, torso, neck, head, arms}`, plus `handKind` and `hand`. The core owns skeleton geometry, two-bone IK, poses, numeric expression resolution, transforms and draw order. Looks own all appearance and may ignore character parameters. Optional `whole(G, ch, st)` replaces the six-part composition; optional `expr` supplies named expression presets. Optional `poses` supplies look-specific poses; `HF.PROTO.resolvePose(ch, name, override)` resolves these before the 12 shared poses. Optional `floor(G, ch)` measures contact from a look's shoe outline; the scene measurement export uses it when present.

Parts receive `(G, ch)`. Parts can also receive `{ex, reveal, mouth, t, uid, pose, prop, tether}` as their third argument. `G` includes anchors, resolved proportions, pose and actor UID. SVG IDs must be deterministic and unique per actor and part. Draw order is hair back, legs, then torso, neck, head and arms within the leaned upper-body group.

Proportions merge in this order: `STYLES[ch.style]`, then `look.fit.prop`, then `ch.prop`. `prop.armHang` opts into relaxed wrists below the shoulders; relaxed hands use 0.2 times the forearm angle unless the pose explicitly chooses a hand or absolute rotation.

Registered looks: paper (default), vadik, mihalych, mama, hooded, monster, kristina, friend, palych, stas. Production loading uses only `module.file` and `module.also` from `rig.json`.

## Kristina and friend

`art/looks/female.js` vendors the original 1.0.2 face and garment drawings as parts. The original mk15/mk21/GEO cast builders are resolved into fixed skull and hair paths; no legacy rig is loaded at runtime. Both characters retain their own expression presets, including friend's panic_soft and panic_hard. Friend faces are pixel-compared with the frozen originals; Kristina is compared outside her intentionally refined mouth region.

```js
const kristina = HF.PROTO.define("kristina", {look: "kristina", body: "adult_f"});
const friend = HF.PROTO.define("friend", {look: "friend", body: "adult_f"});
HF.RIGS.proto({uid: "k", pose: "stand", expr: "smile", mouth: 0}, kristina);
```

Additional poses on both looks:

- `stand_3q`, `stand_side`, `back_view`.
- `sit_front`, `sit_3q`, `sit_side`, `sit_side_crossed` (with the original chair art; set `pose_override: {chair: false}` to use scene furniture).
- `walk_f0` through `walk_f7` (one in-place cycle), plus `walk_contact`, `walk_down`, `walk_contact_b`, `walk_passing`.

The shared skeleton projects shoulders and hips, solves profile legs, applies walk hip motion, and mirrors side views with `pose_override: {face: -1}`. Three-quarter seated knees project forward; front seated thighs use the original end-on shape. Profile and rear heads, boots/sneakers from the rear, side-on garments and seated thighs are vendored drawing parts. The look assembles these parts in view-specific depth order, without loading or calling the legacy rig. Relaxed standing arms hang straight; explicit action poses retain their IK bends. Walk floor measurements include the rotated sole outline.

Profile, rear and three-quarter face pixels are compared against frozen 1.0.2 art, excluding only Kristina’s intentionally refined mouth paint. Its profile remains the original simplified drawing; eye movement follows its original gaze-capable features. Palych, Stas and Vadik also have rear and three-quarter artwork. Mama and Mihalych expose native three-quarter, profile and rear views as described below. Paper, Hooded and Monster retain their existing front-view artwork.


## Palych and Stas

`art/looks/palych.js` and `stas.js` vendor their frozen 1.0.2 drawing parts, original expression presets, seeded hair, clothing and footwear. Segment ratios in `fit.prop.split` and `fit.prop.arm` preserve the original body proportions while the shared skeleton continues to solve the joints. Palette and face variants use the existing `pal` and `v` character fields.

Both expose `stand`, `stand_still`, `stand_fidget`, `stand_3q`, `back_view`, `hold_receiver`, and `hold_prop`; Palych also has `point_order`. Relaxed standing arms hang straight. Receiver poses draw their original handset. The habitual thermos/notebook remains optional: set actor `prop: {on: true, at: "hand" | "side", hand: "L" | "R"}`. Source tie/badge and hair motion remain deterministic functions of time. These ports do not add profile, walk or seated artwork absent from their source rigs.

The new heads are pixel-compared with frozen originals across front, three-quarter and rear poses, expressions, mouth openings and time. Production loads the vendored drawing parts, never the legacy human rigs.

Zinaida remains `zinaida@1.0.0`, an object rig with its own projection, desk, CRT, tower, screen states and LED/cable motion. She is not mapped onto the human skeleton. Engine-rendered object frames are pixel-compared against that frozen rig.


## World styles and optional accessories

`video/world.json` is the style source: `styles` contains `real`, `serious`, `stylized`, `cute`; `default_style` remains `real`. A world can select a default with `worlds.<id>.default_style`, and a design selects it with `world: "<id>"`. Designs/shots may also carry a complete world snapshot. An omitted/null character `style` inherits that world; an explicit character style wins. Geometry still merges style < look fit < `ch.prop`, preserving the original characters' fitted proportions.

Placement and rendering receive the same resolved world context, including actor/shot overrides. Staging stores it in shots.json, so style-table edits change the scene cache key. The standalone rig's `art/styles.js` fallback is generated with `python3 scripts/sync_proto_styles.py`; `--check` detects drift. Refresh the development rig lock after regeneration.

`ch.hat` is independent of `hairStyle`, so scarves and ponytails remain in place. Values are `none`, `beanie`, `cap`, `brim`, `hardhat`, or `{kind, color, band}`. Headwear is attached in the look's head frame and moves with tilt/view. Existing figures have no added headwear unless requested.

Monster appendages live in `ch.mon`: `tail: true | {length, curl, color}`, `wings: true | {span, fold, color}`. Length/span are head units; curl is -1..1, fold is 0..1. Appendages draw behind the body and follow its lean, independently of horns, fangs, extra eyes, claws and spots.

`ch.handTint` sets hand paint to a hex colour or `{color, mix}` (mix 0..1). Draw state/scene `hand_tint` overrides it, with `null` explicitly clearing it. The operation recolours skin/glove paint inside the hand drawing, preserving shading, held props, nails/stains, forearms, clothing and faces. Scene defaults may be set on a design or set; actor, placement and per-shot cast settings override them. All ten looks support it.

`demo/build_accessories.mjs` builds a six-second engine preview plus a four-tier style sheet. It demonstrates a beanie with ponytail, a brimmed hat over a scarf, a hardhat on Kristina, monster tail/wings, and cool/warm scene hand tints. Optional features leave existing artwork unchanged when absent.

Paper-family hand and shoulder drawing: `paper`, `hooded`, and `monster` share tapered fingers with staggered little/ring/middle/index tips and a connected thumb web. Their painted hands use 0.72 of the 0.75-head maximum budget (0.54 heads before the style hand factor), with narrower forearms and wrists. Monster claws follow the painted hand extent. Sleeves stay in the upper-arm joint frame with a rounded proximal join; they never stretch a polygon back to the neck. This avoids chest wedges in folded poses and muscle-like doubled arm shapes in seated poses.


## Hand placement reference

The established Vadik-world characters are the visual quality reference, including Vadik, Mama, Mihalych, Kristina/friend and Palych/Stas. Review hand placement against these characters alongside the drawing itself: relaxed hands hang down alongside the body, thumbs face inward, and wrists connect without a visible gap. A relaxed pose should not read as a deliberate gesture or push the hands away from the body. The paper family and Vadik use the same near-vertical resting-hand treatment as Mama, Kristina and the office characters (0.2 × forearm angle), with wrists nearly below their shoulders. Their look fits request straight resting arms; character `prop` overrides still take precedence.

Explicit hand kinds/absolute angles and seated poses preserve their wrist targets. A low gesture target is not an instruction to hang the arm: pointing, hips, grip and other authored gestures continue through IK. Native character drawings and their look-specific proportions remain the reference rather than being replaced with the generic hand renderer.

A per-arm `pose_override.h` is an authored wrist target and disables automatic resting placement for that arm. Set `relaxed: true` explicitly to request rest again, or `relaxed: false` in pose data to retain a target without specifying a hand kind. Explicit hand kinds and absolute hand angles take precedence over inherited resting flags.


## Folded and face-covering poses

`arms_crossed` uses per-arm `at: "crossed"` targets computed from each character's shoulder width and upper-arm length. The elbows point down/out and the forearms cross at staggered chest heights. `cover_face` uses `at: "face"` targets and `upperProjection: 0.45`: the upper arms point toward the viewer and are foreshortened in the 2D drawing. Physical `G.arm.upper` remains the reference length; shoulder-to-elbow anchor distance is its projected length in this pose. Other poses retain their normal segment lengths. A look's `fit.faceWrist` sets its face-contact wrist height in heads below the neck (negative y in rendering); this accounts for the different original head placements. An explicit per-arm `h` overrides semantic targets.

Vadik's head parts, variants and expression defaults are vendored from frozen `vadik@1.3.0`. The head uses one exact `64/130` scale on both axes, preserving his facial proportions across style tiers. `neutral` aliases his original `neutral_anxious`. Native hand drawing uses that same scale rather than the former forearm-dependent 2× enlargement. `golden/harness/vadik_qa.mjs` compares the normalized original head drawing (engine shadows excluded) across yaw, expressions, mouth opening and time.

Neutral `sit` uses per-arm `at: "lap"` targets derived from the pelvis and hip spacing, with fingers down. This keeps hands close to the thighs across body proportions; explicit wrist overrides still win. `slump_sit` and the original female seated variants retain their authored poses. `video/engine/demo/build_seating.mjs OUT_DIR` renders the current poses on chairs fitted to their hip/knee geometry, including the original front, three-quarter and side views. It is a contact/silhouette review, not a fixed world-size furniture calibration.


## Rear hair and paper face rendering

Rear hair stays behind the legs/torso in depth order but inherits the same upper-body lean as the head. The core applies this transform to `parts.hair_back`; look renderers supply unleaned back layers. Female whole-figure composition applies the same rule to its separate rear-hair pass. Monster appendages inherit that pass once, without a second renderer-local lean. Paper rear hair also shares the face's local head translation and tilt. This prevents detached hair silhouettes in `slump_sit`, leaning and asymmetric poses.

Paper-family faces use a rounded chin, a symmetrical crown and slightly smaller eyes. The default button nose has a visible bridge, rounded tip, flat shadow plane and small nostrils. `nose: "none"`, `ball`, and `long` remain available. Eyelid paint masks the whole covered eye area, avoiding white fringes above the lid. These changes apply to shared paper artwork. Native face drawings retain their vendored source art, with the explicit Kristina mouth refinement below.


## Gaze and speech animation

Draw state accepts `gaze: {x, y, cam}`: x/y are normalized additive eye offsets; `cam: 1` requests eye contact with the camera by compensating for head yaw. The core folds gaze into `ex.gx/gy` exactly once before calling look parts, clamps it to safe ranges, and never mutates expression presets. Look adapters consume those channels and must not apply the raw gaze again. Omitted gaze preserves the original artwork and expression gaze.

The engine accepts static actor/per-shot gaze and `gaze` tracks with object values; partial keys inherit the actor's static gaze. `null` resets to centred gaze. Keys ease over 0.2 seconds by default (`blend: 0` cuts immediately), including camera-mode transitions, which resolve to eye offsets before interpolation. The actor gaze remains active until the first cue. Scene-design cues use `{beat, actor, gaze: {x, y, cam}, blend?}` and placement `gaze` survives into shot cast entries.

All paper-family faces combine the speech `mouth` envelope with expression opening as `1-(1-expression.mo)*(1-mouth)`. The engine keeps its existing rule that a supplied speech envelope owns the jaw, so expression opening cannot pin a speaking actor's mouth open. Paper open-mouth curves share the smile curve as their baseline to avoid crossing during speech.

`video/engine/demo/build_animation.mjs OUT_DIR` creates a silent eight-second close-up review with synthetic mouth envelopes, eye-direction cues and a camera-facing head turn. Render through `demo/render_frames.mjs`; the same controls consume the real audio-derived envelope in production.


## Revised speech mouths

Paper-family mouths use a continuous cubic aperture: expression corners stay fixed while the centre lowers with the speech envelope. Teeth and tongue are clipped inside that aperture, so partial openings cannot draw a white grin beyond the mouth. The smile baseline softens with jaw opening to keep the lower lip within the chin.

Kristina's frontal/three-quarter mouth uses the same centre-led opening principle with thinner, muted lip paint. The former glossy lipstick polygons and the 0.45-opening shape switch are removed. Profile lip paint follows the same restrained treatment. Expression widths, smile and smirk remain active; Friend and the other native characters keep their original mouth drawings.

QA retains exact frozen-source pixels for Friend and for Kristina outside the revised mouth in front, three-quarter, profile and rear views. `golden/harness/mouth_region.mjs` removes only the marked mouth group from actual art and suppresses only Kristina mouth paint in the in-memory frozen reference. Separate aperture tests enforce smooth opening, stable corners, clipping and unchanged artwork outside the mouth.


Vadik's current close neutral arm placement is retained as a guarded stance: it reads as uneasy and trying to take up little space. Resting hand alignment and emotional posture are separate controls. His look-specific `arm_raised` lifts the elbow diagonally and continues the forearm direction through the hand. Per-arm `at: "raised"` fits the wrist target to upper+forearm reach (0.4 outward, 0.83 upward), so the gesture retains its geometry across body/style proportions. Explicit wrist and hand-angle overrides retain precedence; other looks keep their own raised-arm pose.


Raised-pose transitions resolve the fitted wrist targets before easing and follow an outward arc around the shoulder. The elbow branch remains consistent through the lift and lower cycle. Blended frames use an explicit IK `reach` allowance up to 0.999 to keep the resting endpoint from snapping inward; static pose targets and proportions retain their own defaults. `video/engine/demo/build_vadik_gesture.mjs OUT_DIR` builds a full-body lift/hold/lower review with a 0.8-second blend.


## Remaining native standing views

Vadik adds `stand_3q` and `back_view`. His frozen 1.3.0 head already includes a rear silhouette; rear yaw is centred, the front badge/lanyard is replaced by the original nape strap, and the approved guarded resting arms stay in place. The source has no true profile head or authored walk cycle. The profile extension below is newly drawn from his approved identity; no native walk cycle is advertised.

Mama and Mihalych add `stand_3q`, `stand_side` and `back_view` from frozen Mama 1.1.1 and Mihalych 1.0.0 parts. Mama uses her custom profile face and lob hair, side knit jacket and rear sneakers. Mihalych uses his profile glasses/nose/moustache, rear bald head and hair fringe, side coat and hanging panels. Rear clothing omits front pockets, tools, blouse and zip detail. Profile arms hang at fitted reach; the far arm is behind the body and the near arm is in front. `pose_override: {face: -1}` mirrors the complete profile, including the feet and hands. Split arm draws use separate clip-ID namespaces.

The approved front poses retain their previous geometry and artwork. These registrations cover standing viewpoints. Mama/Mihalych source-specific seated furniture and walk cycles remain a separate port; the shared `sit` and `slump_sit` poses are still available. Do not substitute the female walk poses and assume they match these bodies.

`golden/harness/remaining_views_qa.mjs` checks 30 normalized frozen-source head comparisons (excluding the intentionally refined Mama profile) across views, expressions and speech opening. Vadik's source comparison includes rear views (72 cases). Engine regressions check deterministic clip references, four style tiers, profile mirroring, relaxed wrists, depth order and hidden front accessories. `video/engine/demo/build_remaining_views.mjs OUT_DIR` creates a labelled standing-view review without interpolating between incompatible view drawings.


## Profile construction

Vadik exposes `stand_side` as a drawn extension of his default frontal head, using his seeded hair tufts, original eye/brow functions, square glasses, nose palette and separate profile mouth. It is not frozen-source profile art. Side clothing uses a narrow crew collar, edge-on badge/lanyard, forward-pointing sneakers and view-specific limb layering. `face: -1` mirrors the complete character. Front, three-quarter and rear artwork is unchanged.

Vadik and Mama use compact silhouette A from the separate skull study. The rear-to-jaw curves form a continuous contour without the rejected inward corner beneath an enlarged back of the head. Crown, eye and chin heights stay aligned with their approved frontal drawings. Vadik retains the existing 8-source-unit profile placement offset; Mama uses the frontal head-frame height. These are default-character silhouette fits, not a generic anatomical projection. Vadik's frontal skull-shape variant fields (`v.hw`, `v.jw`, `v.fh`, `v.ch`) do not currently reshape the profile outline.

Profile hair is fitted to the compact skulls. A local posterior-coordinate mapping affects only the rear cap/lob geometry, preserving the fringe and face-side feature positions. Vadik's short temple hair and sideburns are clipped to the skull and connect into the cap; the ear and glasses are layered above them. Rear skin shading is clipped to the skull. Mama retains her lob hairstyle, aligned profile glasses, restrained clipped speech aperture and a collar below the neck opening. Her obsolete jaw-notch shadow is removed.

`video/engine/demo/build_profile_review.mjs OUT_DIR` creates a silent speech/gaze review followed by mirrored profiles. The original front, three-quarter and rear comparisons remain in place. The profile regressions cover mouth isolation, blink/gaze behavior, deterministic clip references, mirroring, side-arm depth and smooth tangents around the rear skull/jaw contour.

`golden/harness/skull_qa.mjs OUT_DIR` renders bare skulls through the actual head transforms using only in-memory diagnostic substitutions. A geometry regression checks crown/chin alignment and guards against collapsed or exaggerated depth. These checks prevent specific geometry regressions; they do not replace reviewing the finished character artwork for likeness.


Measured camera contract: `HF.PROTO.measure()` returns `head_box`, `anchors`, and
`dim.head_px` in character-height-scaled pixels. A look's optional `headFrame(G,ch)`
supplies its source crown-to-chin reference box and rotation pivot. Measurement
applies pose head offsets/tilt and upper-body lean without modifying the art.
Placement scale is applied by the scene compiler. The reference excludes long
hair tails and accessories; `hand_unit` is still 64×character height. The framing
compiler uses this box rather than the frozen Vadik-sized fallback. Shared
`head_top` is the top center of the measured head box; other anchors retain their
skeleton-space definitions.


Capability API: `HF.PROTO.capabilities({look})` reports supported named poses,
expressions, views, native/shared seating, walk frames, actual hand appearance
mappings, and explicit limitations. `CAPABILITIES.md` and `rig.json` are generated
by `scripts/sync_proto_capabilities.py`; `--check` detects stale metadata. Authoring
checks select the character's look before validating poses and expressions.
Unsupported named poses and unsupported profile/rear overrides fail explicitly.

Paper, hooded and monster now have authored `stand_3q` and `stand_side` turns;
profile left uses `pose_override.face:-1`. Their approved twelve shared-pose
renderings are preserved. Profiles retain skin/hair/eye colours, glasses, hair
length, beard, hood, and monster features, and respond to speech/gaze. These are
new generic drawings, rather than ports from a frozen character. Their front
artwork and the approved native cast heads remain unchanged.


Native seating/walk ports: Mama now provides `sit_front`, `sit_3q`, `sit_side`,
`sit_side_crossed`, and `walk_f0`–`walk_f7`, using her 1.1.1 authored pose pool and
original shorter-stride/sway adapter. Her body primitives share the existing
female source library; her approved head, hair, jacket and standing poses remain
her own. Mihalych provides `sit_front`, `sit_side`, and `walk_f0`–`walk_f7` (original
`walk_0`–`walk_7` aliases), with his 1.0.0 authored step curve, native trousers,
boots, chair, and seated coat drape. These named poses retarget source joints to
the shared skeleton rather than changing frozen rigs.

Native seated poses include source chairs; `pose_override.chair:false` hides a
chair for an externally supplied seat. `floor` measurement includes rotated shoe
sole extrema, including cubic sole curves, so stage placement keeps the drawn
contact at the floor. Per-phase cast placement should be compiled for walk cycles,
as in `demo/build_native_motion.py`; pose tracks alone do not recompute actor
offsets. `golden/shared-pose.sha256.json` protects all 120 approved shared-pose SVGs.
Reproduce the two-character native seating/walk review with
`uv run --with numpy --with soundfile python video/engine/demo/build_native_motion.py --out /tmp/native-motion`.

## 0.2.0: world-owned appearance data

Optional `char.appearance` on `look: paper` provides `faceFront/faceSide`, hair and single-shadow SVG paths in head-local units (100 = HEAD), `front/profile` facial landmarks (`eye` arrays, nose path, mouth x/y/halfwidth), measured `boxFront/boxSide`, and optional cardigan/halfzip/summer garment accents. Character identities and path recipes live in world files. Missing appearance preserves the existing paper art. The shared skeleton, IK, hands, expressions, pose resolution and engine contract are reused. This is additive; 0.1.0 is untouched. Profile and three-quarter views remain subject to visual review.

## 0.3.0: optional custom-face performance

Set `char.appearance.expressive: true` to read existing numeric eyelid openness, mirrored brow tilt/height, pupil scale and mouth curvature more clearly. This is opt-in; absent/false preserves 0.2.0 drawings byte-for-byte. It changes no skeleton or anchors. Mouth envelopes still own spoken opening. Inspect real faces before using in a film; this is an experimental version, not accepted character art.

## 0.4.0: strict-profile arm occlusion
Generic paper-family profiles draw the far arm behind the body and legs, the near arm in front. Set pose.occlude_far_arm=true for a strict silhouette where the hidden arm is fully occluded. Do not use that option when the far hand must perform a visible interaction. Front/three-quarter art is unchanged apart from nonvisual arm group markers. Older snapshots remain intact.
