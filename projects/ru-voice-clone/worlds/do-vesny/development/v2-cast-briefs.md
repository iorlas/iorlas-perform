# До весны — custom cast briefs v2

Draft design direction, 2026-11-09. Implemented design candidates and front/profile/silhouette evidence are in `renders/v2/family-design.png`; paired contact evidence is in `renders/v2/paired-contacts.json`. These have technical and visual review evidence, with no human design acceptance implied. These are film-specific characters built using the existing shared character substrate. The v1 `paper` cast remains construction/reference material and the source for the preserved first render; it is not the accepted final design for this film.

## Shared construction, individual design

Reuse adult/child proportions, skeleton and joint controls, tested hand construction, gaze/mouth controls, anchor conventions and compatible motion. Use tested parts where they fit; make versioned compatible parts where necessary. Do not rebuild three rig engines. Do not modify Vadik, Mama or other approved named characters into these people. Prior approved work is a quality reference for appealing heads, readable fingers, shoulders and profiles, not a requirement to copy those identities.

Appearance should remain distinct in grayscale and in a cold low-saturation scene. All three need real nose/jaw silhouettes and restrained mouths, not circle-token heads, lipstick-like mouth outlines or a smile standing in for fear. No giant hands, inflated forearms, squeezed arms or broken side hair. Head front/three-quarter/profile and seated shoulder/hand views are part of review, not optional cleanup after the film.

## Anton — 38, a man used to making things work

**Story job.** A maintenance-minded working father; the occupation need not be stated. Checks seals, heating and a route to the car. His protective competence becomes repetition when ordinary systems fail. His change is to test an inexplicable piece of evidence and invite his family with him, rather than insist on a fix he understands.

**Silhouette and face.** Moderately tall, practical build, gently sloping shoulders, no heroic chest or enlarged forearms. A slightly longer lower face and blunt, visible nose; a small asymmetry in the brows. Short brown hair with a soft irregular outline and covered sides, a little grey at the temples. No giant scalp dome, shaved sides or copied Vadik skull.

**Clothes.** Washed charcoal half-zip and soft work trousers at home; a faded blue windbreaker is pulled on for the car attempt. Worn low shoes. The jacket's body and collar should change the outline, not merely recolor a generic torso. Keys appear only when needed.

**Performance.** Hands test surfaces before he speaks. Stress draws one shoulder forward; elbows still have room from the torso. After the failed heating attempt the hand lowers rather than repeating a loop. At the threshold he offers an open palm and turns back. Relief is a tiny eye/shoulder change after feeling Nika's squeeze.

**Reuse / gaps.** Shared adult male construction and tested open/point/grip hands are candidates. Verify clothing shape and hair/profile support; new compatible parts may be necessary. Wrist support and assisted threshold crossing need a paired contact test; a generic raised arm does not prove them.

## Lena — 36, holds the family together through tasks

**Story job.** Makes the next useful small decision: dry feet, blanket, hand response, warmth verification. She is frightened and acts anyway. She does not supply a speech explaining the theme or act as a passive witness to Anton's solution.

**Silhouette and face.** A little shorter than Anton, compact sturdy build, softly broad shoulders, different torso/hip balance from him. More angular cheek planes and a shorter jaw than Anton, a gently convex nose profile. Dark wavy hair gathered low and close to the nape; a few broad locks, no long loose strands that can read as extra limbs behind a seated head.

**Clothes.** Ochre knit cardigan over a plain pale shirt, loose dark home trousers, indoor footwear. The cardigan and the low hair mass distinguish her outline before color. A blanket wraps around both her and Nika only after she fetches it; avoid unexplained costume changes and copying the same coat onto all three.

**Performance.** Turns toward the daughter with her whole upper body; thumbs check and wrap instead of finger-pointing. In the cold her jaw tightens and shoulders lift. Her final exhale lowers them. Mouth has a plain small speaking contour and a neutral closed rest, without decorative lipstick or an exaggerated grin.

**Reuse / gaps.** Shared adult female body/control foundation. Low gathered hair, cardigan hem and wrapped blanket need part/occlusion checks. Seated sheltering, holding a wrist and replacing footwear need targeted paired poses. Do not infer that a stock crossed-arms pose can substitute for comforting contact.

## Nika — 10, observant, cold and dependent on her parents

**Story job.** Notices the first reflection mismatch because she is looking there. She does not know what it means and does not become a supernatural guide. Her changing hand response gives the family and audience evidence of immediate danger and recovery.

**Silhouette and face.** Clearly a child: shared child proportions with short lower face and modest chin, not a reduced adult or an oversized ball head. A visible small nose. Uneven fringe and two short plaits ending above the shoulders. One family resemblance in brow shape to Lena, while the jaw and overall hair outline remain her own.

**Clothes.** Faded apricot summer top, loose blue trousers, damp canvas shoes. At first a towel dries a foot; later the blanket and dry cloth alter her silhouette through shown actions. No adult trench coat scaled down.

**Performance.** Interested hands at the window; later protective elbows and heavy fingers. No broad smile during fear, no constant head bob. Final squeeze and thumb movement are small, deliberate, responsive actions. Avoid letting stillness alone imply either sleep or death.

**Reuse / gaps.** Shared child body and tested finger proportions. Verify child-specific head/profile and small plait parts; existing hair presets are not assumed sufficient. Hand-closing recovery, parents supporting her wrist/elbow and the assisted step need tests at the child's actual scale.

## Review evidence before production assets

1. One comparable family lineup, with a grayscale silhouette version. Check distinctness without relying on labels or color.
2. Head front/three-quarter/profile for each; neutral, cold concentration and contained relief. Inspect hair/skull, nose, mouth and neck joins.
3. One shared scene study: Lena supports Nika while Anton offers his hand. Check eye lines, shoulder clearance, wrists, fingers, garment overlap and weight-bearing feet at full scene scale and in a close crop.
4. Short targeted gesture studies for failed/successful squeeze, surface test and threshold crossing. Pair contacts in the same frame; no independent arm animation pretending to be a handhold.

These proofs may reveal missing geometry or controls. Record the actual capability gap before choosing an additive implementation. Keep the existing frozen rig release intact. Appearance modules, new part loading and all gestures remain unverified until tested; this document is not an implementation claim.

## Implemented candidate
World-owned `video/v2/cast.json` supplies distinct front/profile face and hair paths, small mouths, a half-zip, cardigan details and short plaits through the additive `proto@0.2.0` appearance hook. Shared body proportions, skeleton, IK, gaze, speech envelopes and hand construction are reused. The current test cut uses home clothing and a shared blanket; the proposed additional windbreaker and detailed cloth/footwear performance remain outside this limited-animation cut.
