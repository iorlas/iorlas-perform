---
name: shorts
description: >-
  Make and package a YouTube Short (9:16, up to 3 minutes, best 40-60 s) from a dialogue sketch: format facts, the first-second hook checklist, the beat sheet, cutting a 3-minute sketch to 45-60 s, burned-in subtitle spec, safe zones, intro/sting/corner-mark rules, cover spec, policy points, and the engine spec for 9:16 output. Use for "Shorts", "vertical video", "hook", "cut this sketch down", "subtitles", "cover", "intro for Shorts", or any scenario meant for the feed. The render pipeline is the video skill; the script is scenario; art is video-art.
---

# shorts

## Cinematic shorts
For a film, use `../film/SKILL.md` for story and `shorts` for applicable platform packaging. The sketch recommendations below (40–50 seconds, immediate speech, funniest hook, twist/tag/loop) are not requirements for other genres. Preserve an explicitly requested three-minute film; opening tension may be entirely visual. Verify current platform facts separately when delivering. Captions represent actual speech and meaningful sounds; they must not become replacement narration.

Facts and numbers carry tags: **FACT** primary source, **3P** third-party/unverified, **FOLK** creator wisdom, **JUDGE** our recommendation. YouTube publishes almost no hook/retention numbers; the channel's own Studio curve beats every benchmark here. Source research: `docs/research/shorts_hooks.md`, `docs/research/kylo_workflow_digest.md`, `docs/research/claude_video_workflows.md` (in this repo; the audit is `docs/research/toolkit_audit.md`).

| file | holds |
|---|---|
| `hooks.md` | format facts, hook patterns, the 15-line checklist, beat sheet, loop, CTA, fair craft vs penalised |
| `packaging.md` | subtitle spec, safe zones, intro/sting/corner mark, cover, titles, delivery, policy, licences |
| `cut-down.md` | turning a 3-minute sketch into 45-60 s |
| `originality.md` | the originality / demonetisation guardrail (policy text, what is allowed, the guard rules); the gate itself is `world-bootstrap/distinctness.md` |
| `spec.md` | the engine requirements for 9:16 (for the later coding): format profile, portrait cameras, hook gate, length gate |

## The seven decisions
1. **Length:** target 40-50 s; legal up to 3 min (FACT); test a 55 s cut against the full sketch (A/B on your own channel).
2. **First frame:** a character in motion, not a card, logo or empty paper; voice by 0.5 s; no greeting.
3. **Hook line:** the funniest standalone sentence, or an open question; readable in <= 1.5 s silent (image + <= 6 words).
4. **Muted viewing:** plan for 30-50 % muted (JUDGE): burned-in subtitles are mandatory.
5. **Intro:** none. A <= 0.5 s sting on the punchline or last frame; a 1 s corner mark; the series name in the title and a corner number.
6. **Ending:** twist in the last 20 %, a 2-4 s tag, a loop bridge; play the file twice and listen for the seam.
7. **Originality:** every episode passes the distinctness gate (`${CLAUDE_SKILL_DIR}/../world-bootstrap/distinctness.md`) before script approval and before delivery.
8. **Honesty:** the first frame matches what the video delivers; each episode has an original script, voices and scenes (policy).
