Continue the cinematic film/substrate project on this same Mac.

Work in `/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale`,
branch `codex/film-handover-20261109`, remote `iorlas/iorlas-perform`.
Read `AGENTS.md`, `docs/FILM-HANDOVER.md`, then
`projects/ru-voice-clone/tools/blender-agent/README.md` and the latest sections
of `projects/ru-voice-clone/proto-handover.md`.

Everything is now organized in this one repository. The film project is under
`projects/ru-voice-clone/`; shared renderer/scenario code is at repository root.
The old `/Users/iorlas/Workspaces/ru-voice-clone/` path contains compatibility
links into this project, not a second source tree. Private native scenes,
licensed meshes, local environments and ignored media remain available on this
PC. Do not reset the checkout, delete caches, reinstall tools or rebuild the
scene just to recover context.

Blender/Cycles is primary. The real Lab MCP stdio client is implemented and
tested, including simultaneous four-view captures, reversible edits, frame
changes, exception/reconnect/file-open recovery and a separate CLI render.
First inspect the current bridge/file state using the documented client; keep
the original blend untouched and experiment on `scene-mcp-trial.blend`.
Use the client's explicit redraw before captures. Do not use computer use as
the default control path, and keep full renders outside a long MCP request.

The current Blender film is only a 12-second technical/art proof with a planar
SVG character. It is not the completed three-minute family film. Read the
current source at `projects/ru-voice-clone/worlds/do-vesny/scene/scene.yaml`,
the development screenplay options and Beads issue `iorlas-perform-4m1` before
planning the next film pass. Custom casts reuse the substrate; objects need
concrete briefs, selected baselines and verifiable placement/usage relations.
Preserve dialogue/narration and cinematic geography. Follow the user's next
instruction from this recovered state; do not invent an approved final film.

Use Beads for work status. Keep YAML/Fountain declarative and implementation
in Python/JS/shaders. Preserve licensed/private inputs outside Git. The user
authorized the handover consolidation, commit and push; do not assume that
authorizes unrelated future publication. Continue authorized work autonomously
and ask only when a material decision is needed.
