# До весны: writing and design experiments

2026-11-09. These are two new screenplay drafts and a short design/movement proof. V3 remains the current full-length rendered cut. Neither draft is an approved film or a timed performance.

## Writing skills actually tried

The three requested repositories were downloaded into `research/writing-skills/` at the workspace root, with their original files and licenses. `snapshots.json` records their exact commits. They were not added to personal skill directories, registered as plugins, or installed globally.

| Source | Useful scope here | Limit respected |
| --- | --- | --- |
| [writing-clearly](https://github.com/fockus/writing-clearly) | Clear production explanations and comparison notes | Its SKILL.md explicitly excludes literary fiction. Its main-idea-first rule was not imposed on suspense or character dialogue. |
| [redaktura](https://github.com/gennadiifedorov/redaktura-skills-by-ajtbd/tree/main/redaktura) | Check meaning, concrete action, sequence and rhythm before polishing words | These are editorial tools, not a screenplay method. The adjacent article dramaturgy reference informed the conflict/payoff review without turning the film into an article. |
| [humanizer-ru](https://github.com/ilyautov/humanizer-ru/tree/main/skills/humanizer-ru) | A restrained fiction-language check after drafting, plus a fresh-reader comparison | Used `--genre fiction`; preserved dialogue, images and intentional repetition. A scanner result is not an authorship verdict or proof of dramatic quality. |

The film workflow supplied the story development. These tools did not independently generate three competing stories. Their useful contribution is an editing pass with a clear scope. The initial cold read caught two real prop-continuity omissions: carrying the blanket in A and retrieving the keys in B. Both are now explicit. The short initial drafts and the later pre-edit drafts are retained in `writing-review/` to distinguish story authoring from language editing.

## Two screenplay alternatives

| Draft | What happens | What closes | Production implication |
| --- | --- | --- | --- |
| **A — Шкаф** (`v4-a-cupboard.fountain`) | The family fails to reach their car. An anticipatory reflection leads them to the same shallow cupboard whose ordinary contents we saw earlier. It now opens onto a deep warm corridor. | Nika needs her mother to fasten her clothes; after sheltering, she fastens a button herself. Survival is visible. A reflection suggests another presence watching over her. | Recommended basis for the next cut: familiar kitchen, entry, warm corridor; existing cast and object kit. Walking, dressing, handle contact, supporting/carrying a child and a continuous crossing are real staging requirements. |
| **B — Лишняя площадка** (`v4-b-landing.fountain`) | The family cannot escape a repeating landing. Keys mark their failed route. An unseen helper opens a warm room. | They drink, lie down together and keep their keys. A child's earlier window drawing appears without a visible hand. | A stronger spatial puzzle, but needs convincing stairs, three-person travel, repeated geography and distant duplicates. More demanding to animate clearly. |

Both retain a narrator and family conversation. The added exchanges concern clothing, the escape plan, the child's condition and crossing together. Silence must be earned by visible action. The three-minute target still needs a scratch read and animatic; written word counts cannot establish final runtime.

Consequential objects have jobs: the cupboard establishes impossible depth; buttons show loss/recovery of dexterity; keys test the landing loop; the drawing connects the unseen observer to the child. The helper's identity stays unknown. The family's immediate outcome is clear.

## Visual direction tested

Keep the cut-paper people, but give their environment a consistent architectural vocabulary: recessed cupboard panels, an actual tabletop/apron/legs, window frames with a sill, a radiator valve, floor supports and restrained wear. Cold is blue-green and grey; warmth is muted ochre. Frost accumulates at recognizable surfaces. The uncanny event changes space or a reflection, while hands and faces remain physically readable.

The code-owned object kit is `video/v4/object-kit.mjs`. Its five object types support dimension, palette and wear variations; the cupboard also has an opening state. Dimensions and contact anchors are in metres. The 16-second proof uses these same anchors for the moving handle and the hand contact. This is a tested world-local prototype, not yet a replacement for all 24 shared registry props or a complete room-layout solver.

The paper finish uses fixed-seed, low-opacity [SVG turbulence](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence). Clean and textured versions are retained in the proof scene folder. The filter is on the set, leaving the text and character edges crisp. It adds surface texture; composition and object design still come from the scene geometry. No displacement filter, face warping, changing grain seed or random frame-to-frame redraw was introduced.

Captions now support `caption_style: {align: "frame", theme: "paper"}` in a format profile. This centers on the actual image, leaves symmetric space inside the UI-safe region, and draws a quiet complete phrase in warm white with a thin dark edge. The earlier default is retained for existing formats. V3 media and format remain unchanged; `video/v4/format.json` opts into the experiment.

## Performance tested and limits

The short proof shows a root-moving walk with explicit side-view gait keys, a reach to the moving handle, a small cupboard opening, recoil, and a face close-up. It reuses one V3 voice take with a synchronized mouth envelope and simple room/step sounds. It is a design test, not a finished excerpt from either script.

The shared renderer now supports explicit `motion` travel on actors and shot cast entries, using scene coordinates and scene-relative times. Held props and light sampling follow that travel. Travel alone does not generate a walk; this proof authors the foot cycle. Stops, turns, stairs, carrying a child, paired contacts and obstacle avoidance still need their own performance work and sequence review.

`proto@0.3.0` adds opt-in `appearance.expressive: true` for clearer custom-face eyelids, mirrored brows, pupil size and mouth curvature. Existing expression presets drive it. This addresses controls the 0.2.0 custom artwork ignored or compressed. Without the flag, 0.2.0 drawings are preserved. Neither frozen 0.1.0 nor 0.2.0 was modified. This is experimental performance artwork, not a claim that the user has accepted the new faces.

## Where AI can help next

Already demonstrated: an AI-authored, deterministic object generator makes constrained variants while retaining dimensions and contacts. The reusable output is inspectable SVG and metadata. Automatic checks can catch missing supports, bad dimensions, NaNs, contact error and caption bounds; they cannot decide that the room feels lived in or that fear lands.

For raster concept exploration, [ControlNet's documented edge/depth/pose conditioning](https://huggingface.co/docs/diffusers/using-diffusers/controlnet) offers layout guidance; the [original paper](https://arxiv.org/abs/2302.05543) describes those spatial controls. A sensible experiment would use our blockout as the structural input, keep character and contact regions protected, and compare several still concepts before rebuilding selected shapes into the kit. That is a proposed experiment, not a tested improvement to this film. No image model or video-generation pipeline was installed or run in this pass.

A full-frame AI redraw is a separate production choice: it would need explicit tests for identity, scale, hand contact and temporal continuity. The current proof keeps those properties directly authored and reproducible.

## Evidence

The proof folder contains the encoded video, actual-frame review images, clean/textured set SVGs, object gallery, handle-contact samples and delivery verification. `writing-review/` contains scanner reports and the independent language/continuity review. Project checks cover caption alignment, travel and held-object attachment, opt-in face compatibility, and primitive contacts. These checks support those specific claims; the final look and pacing remain review judgments.
