---
name: film
description: Develop and revise a film or animated short through visual treatment, screenplay, causal setups and payoffs, character design using the shared rig substrate, and an animatic. Use for cinematic storytelling, movie scripts, dramatic shorts, film endings, or a film that feels like illustrated narration. Audio plays use scenario; rendering uses video; platform packaging uses shorts.
---

# Film development

Choose the story medium before the production tool. A vertical film is still a film. The audio-story requirements in `../scenario/` (narrator introductions, closed-eyes comprehension, spoken turn density) do not govern screen action. Keep the requested genre, length and audience; comedy tags and loops are not universal film structure.

## Develop the story

1. Establish whose experience we follow, what they want now, what prevents it, and what choice changes the outcome. Write the opening promise and the ending's concrete answer together. An ensemble may share the dramatic question without having identical arcs.
2. Build a short treatment from actions and consequences. Each scene changes a practical situation, relationship or piece of knowledge. Remove competing ideas that the runtime cannot develop. Use approximate duration budgets as hypotheses, not page-count laws.
3. Track consequential setups: where the audience notices them, what expectation they create, and the action or emotional change that pays them off. Distinguish mechanisms from atmosphere and character motifs. Not every object is a gun. An emphasized clue should affect our understanding or an outcome; otherwise reduce its emphasis or remove it.
4. Write the screenplay in present-tense observable action, scene headings, essential sound and purposeful dialogue. Keep private character psychology in development notes; put its visible evidence in the script. Camera and frame specifications belong in the subsequent shooting/design plan unless the exact image is essential to understanding the script.
5. Follow the user’s actual narration preference. Film format does not imply removing the narrator or minimizing conversation. Narration can orient place/time, carry a viewpoint and close an episode; dialogue should carry relationships and decisions. Judge their combined effect in the completed scene. Do not infer a zero-narrator constraint from a complaint that narration is missing.

## Close the right question

Separate the climax (a choice/action changes the conflict) from evidence of its consequence (which can be one final image). In an ambiguous ending, specify what the audience **can establish**, what they may infer, and what intentionally stays unknown. They need enough information to understand the choice and local outcome even when the larger world is mysterious. Do not substitute a new emergency or an explanation of the mythology for the promised emotional ending. An intentionally unresolved outcome is possible, but identify and earn that intention rather than calling any omission mystery.

## Design a cast with the existing substrate

Reuse the compatible skeleton, controls, parts, proportions, anchors, mouth/gaze system and tested motion. Design story-specific people on top: silhouette, facial shape/profile, hair, wardrobe, posture, gesture and relationship blocking. A palette swap on a stock avatar is insufficient. A new film does not require a new rig engine or replacement of approved characters.

Before final art, use `references/cast-brief.md` for each principal. `../video-art/SKILL.md` owns drawing and rig verification. Label sketches, existing capabilities, required new parts and final accepted assets separately. If a design needs a missing part or paired gesture, record the gap; do not imply the runtime already supports it. Preserve frozen versions and earlier film drafts.

## Describe and track physical entities

Before staging object-bearing action, use `../../docs/OBJECT-STORY.md` for entity briefs/reused design IDs, parent/holder/owner relations, hidden items and ordered scene/beat/transition changes. Attach the sidecar to the screenplay and bind its beats through `film-timeline/1.object_story` and event `object_beat` IDs. Check the source/state review packet for undeclared items and prose/action mismatches, then inspect metric placement, contact and visibility in the animatic. Mechanical continuity is not proof of semantic or visual correctness. Preserve one physical entity ID across cuts; reveal a pocketed object by action rather than inventing it at first appearance.

## Prove it in an animatic

Order for film: treatment → screenplay and cast briefs → rough storyboard/animatic with temporary sound → performances and integrated edit → production design/art → scene render and final mix. Iterate earlier steps when staging exposes a story defect. Art exploration can inform writing; final voice timing must not dictate all screen action.

Author silent actions and holds explicitly; do not manufacture dialogue to create timeline entries. Extract only spoken lines for `../perform/SKILL.md`; its speech-format lint does not judge the entire screenplay. Track final recordings as cues in the picture edit. `../video/SKILL.md` owns assembly, using the action-authored input documented in `../../docs/FILM-TIMELINE.md`.

Review the actual script/animatic, not the author's explanation:
- Can the viewer follow space, the immediate danger, who knows what, the decisive choice and its result?
- Remove dialogue temporarily while keeping effects: which necessary actions remain legible? Test fully muted viewing separately for platform accessibility. Neither test requires all meaning to survive removal of sound.
- Does a planted clue change what someone does or what the viewer understands? Does the last image answer the opening promise?
- Are characters distinct in shape and behavior, with credible physical contacts and restrained expressions?
- Listen to the complete mixed sequence. Measure actual spoken seconds and long speech gaps as diagnostic evidence, then judge whether the visible action/performance earns those gaps. There is no universal minimum speech ratio, but sparse speech over mostly static figures is not automatically cinematic.
- Check whether the viewer can identify body-part ownership and action. Usually establish the person and setting before an insert; deliberately anonymous suspense still needs legible action and a purpose. The arm must connect convincingly to a person or continue naturally beyond the crop. A sleeve ending inside an abstract panel still reads as disembodied.
- Inspect the closing sequence without production annotations. Giant feet, detached hands and confusing contact diagrams cannot substitute for staging the family’s movement. Simplify the blocking when a difficult pose fails visually.
- Does the intended feeling land? Technical duration/rig/camera passes cannot establish this.

Describe remaining weaknesses concretely and revise them before presenting work. Continue within existing user authorization; do not invent repeated approval stops. A treatment or design brief is a draft, not an accepted design or a completed render.

Research and the scope of these practitioner-derived judgments: `../../docs/research/film-storytelling.md`. Use that reference when explaining the method or changing its assumptions.
