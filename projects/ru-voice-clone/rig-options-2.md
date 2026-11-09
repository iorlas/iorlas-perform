## 1. Why it still feels amateur (ranked; H=64)

1. **Rectangle-stack silhouette.** Torso, sleeves, legs all parallel verticals, symmetric.
   - Torso trapezoid: shoulders 2.0H, waist 1.5H, hem 1.7H.
   - Shoulder line slopes 6-8deg; drop the round deltoid caps (read as pads).
   - Break symmetry: torso lean 3deg, head offset 3px opposite, one hip 3px higher.
2. **One value per mass.** Max 3 values per garment: base, shade (L-0.07), accent (L+0.06). One form-shadow band (0.3H) on the far side; one darker "inside" shape (hood interior, coat opening, sleeve mouth).
3. **Tube arms, oversized pale hands.** Upper arm 0.30H to 0.24H; forearm 0.24H to 0.17H; hand 0.55H long, palm 0.20H wide. Multiply hands by scene tint in dark scenes (they are the brightest thing).
4. **Dead ground contact.** Add contact ellipse under feet (rx 0.55H, ry 0.07H, black 35%); toes out 10-15deg; one foot 2px lower.
5. **Uniformly clean.** One asymmetric detail per character (collar flip, rolled cuff, 0.12H patch), on edges only.

## 2. Cloak/hood options

Shared: hem 5-7 points, never straight; width at hem <= shoulders + 0.15H (no skirt). Folds = filled dark wedges (0.08H top to 0.2H bottom), not strokes.

- **A. Drape**: 4 vertical wedges from shoulders, pointing down. Zig-zag hem, 5 points, depth 0.12H, outer longer. Bell sleeves (wrist 0.3H), cuff = dark inner ellipse. Clasp: 0.1H dark diamond at throat. Reads: reaper.
- **B. Poncho**: one bell, 1.2H at neck to 1.9H at hem; arms inside, hands out at 0.9H through slits. 3 diagonal wedges from one shoulder only. 3-arc scalloped hem (0.15H dip). Clasp: pale 0.14H disc. Costly with the IK.
- **C. Trench-hood**: hem at knee (0.6 thigh). V front opening, darker lining polygon. 2 short waist-bunch wedges, 2 vertical hem wedges. Straight sleeves, lighter 0.1H cuff band. Belt + 0.1H buckle. 0.1H side-vent notch. Reads: urban threat.
- **D. Rags**: A with 8-9 irregular hem points (depth 0.1-0.35H), 2 hanging strips (0.06H), 3-spike frayed cuffs, rope-loop clasp.

**Pick: C base, params `tatter` (0-1, morphs hem to D) and `drape` (0-1, lengthens toward A).** Least skirt-like, one polygon + 4 wedges, works with the 2-bone IK. B refused (arms inside cloak).

**Hood (all)**: apex 0.15H past the head, leaning 4deg back; back-fall lump 0.2H behind the neck; interior = separate polygon (L-0.12) inset 0.07H; skin clipped to the interior; shadow mode fills interior near-black, no skin drawn. Lit face: 0.04H dark rim band inside the hood edge across brow and one cheek, so the face sits recessed.

## 3. Alive arms and hands (2-bone IK)

- **Elbow**: bend always out and back. Current max reach (u+l-0.5) is near-locked, which is why arms are stiff. Clamp reach to 0.94; rest target 0.9 for an 8-12deg bend.
- **Rest**: shoulder in 4deg, elbow 0.1H out, forearm in 6deg, hand 0.15H in front of the thigh seam. Hands turned 15deg inward, never identical (one 10deg more open).
- **Hand angle** = forearm angle + offset (rest -8, point 0, hold +15), eased with a 3-frame lag and 6deg overshoot.
- **Rest shapes**: relaxed curl (fingers one blob 0.2H x 0.5H, notch, thumb 25deg), loose fist, staggered flat (finger lengths 0.9/1.0/0.95/0.75). No splay.
- **Fist/thumb**: thumb never on the outer edge. Hips pose: back of hand on the hip, thumb hidden behind the palm, fist = rounded rect with 2 knuckle bumps, wrist bent 20deg, elbow 0.5H out and back, forearm 50deg in.
- **Cuff overlaps hand 0.06H.**

## 4. Horror tricks (flat shapes)

1. **Proportion wrongness**: height +8-10%, no visible neck, arms +8% (fingers reach the knee), 3deg frozen lean, one 10deg head tilt when all else is still.
2. **Mismatched eyes**: two pale slits (0.07H x 0.015H) in the black interior, 2px height difference, 10% size difference, spacing +15%; appear by 2-frame flicker.
3. **Lighting violation**: figure dead centre and symmetric, 0.03H rim edge on one side only, and a wall shadow 1.5x its height (or none) fighting the scene light.
