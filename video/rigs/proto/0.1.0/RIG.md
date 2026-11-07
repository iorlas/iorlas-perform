# proto 0.1.0

Parametric prototype rig. One drawing module; a character is a parameter dict in `variants/variants.json`, never new drawing code.

- Units: 1 head = 64 px = 0.25 m (`video/world.json`). Bodies: adult_m 7.0 heads, adult_f 6.75, elder 6.5 (+5 deg stoop), child 5.0. Hand = 0.75 head (palm 0.4 + fingers 0.35), fixed in `RIG.proto.hand`, not a per-pose number.
- 17 anchors (`HF.PROTO.geometry(ch, pose).A`): head_top, neck, pelvis, sh/el/wr, hip/kn/an/ft (L and R).
- Poses: stand, sit, arm_raised. Arm targets are in heads from the neck base; elbow side is automatic (outward and low) unless `bend` is +1 or -1.
- Expressions: neutral, glad, worried.
- Contact sheets: `node golden/harness/sheet.mjs [--pose NAME] [--expr NAME] [--out NAME]` (needs rsvg-convert; no npm packages). `--json` prints metrics for the tests.
- Not yet: gaze, yaw, back/profile views, grip and phone hands, walk, the 12-pose / 6-hand / 8-expression sets.
