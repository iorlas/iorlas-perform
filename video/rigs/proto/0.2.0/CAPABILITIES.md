# Proto capability reference

Generated from `HF.PROTO.capabilities()` by `scripts/sync_proto_capabilities.py`.
All looks support the twelve shared poses. Native source poses are listed separately in rig.json.
A shared seated pose uses the skeleton; native seating includes source furniture/body composition.

| Look | Three-quarter | Profile | Rear | Native seating | Native walk frames |
|---|---|---|---|---|---|
| paper | yes | yes | no | no | 0 |
| vadik | yes | yes | yes | no | 0 |
| mihalych | yes | yes | yes | yes | 8 |
| mama | yes | yes | yes | yes | 8 |
| hooded | yes | yes | no | no | 0 |
| monster | yes | yes | no | no | 0 |
| kristina | yes | yes | yes | yes | 8 |
| friend | yes | yes | yes | yes | 8 |
| palych | yes | no | yes | no | 0 |
| stas | yes | no | yes | no | 0 |

## Hand appearance

These are actual arm-renderer mappings. Distinct API names may share a source drawing.
Use a paper-family look for six distinct shared hand shapes.

| Look | open | flat | fist | point | grip | phone |
|---|---|---|---|---|---|---|
| paper | open | flat | fist | point | grip | phone |
| vadik | relaxed | relaxed | relaxed | point | grip | phone |
| mihalych | relaxed | relaxed | fist | relaxed | fist | fist |
| mama | mitten | mitten | mitten | mitten | grip | grip |
| hooded | open | flat | fist | point | grip | phone |
| monster | open | flat | fist | point | grip | phone |
| kristina | relaxed | relaxed | relaxed | relaxed | grip | grip |
| friend | relaxed | relaxed | relaxed | relaxed | grip | grip |
| palych | relaxed | relaxed | relaxed | point | relaxed | relaxed |
| stas | relaxed | relaxed | relaxed | point | relaxed | relaxed |

The approved Vadik profile silhouette is fixed; frontal v.hw/v.jw/v.fh/v.ch do not reshape it.
Head-frame boxes define camera reference height, excluding long hair tails and accessories.
