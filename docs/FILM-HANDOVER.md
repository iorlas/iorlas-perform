# Film substrate and Blender handover — 2026-11-09

Everything is organized in the existing `iorlas/iorlas-perform` repository.
Use the existing worktree:
`/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale`.
The handover branch is `codex/film-handover-20261109`; do not switch or reset the
main checkout. The remote is https://github.com/iorlas/iorlas-perform (public).
The user explicitly requested this consolidation, commit and push. No new
ru-voice-clone repository is needed.

## Where things live

| Path from repository root | Purpose |
|---|---|
| `scripts/`, `video/`, `skills/`, `tests/` | Shared scenario, film timeline, SVG character/rig, camera, captions, objects and validation substrate |
| `docs/SUBSTRATE.md`, `docs/FILM-TIMELINE.md`, `docs/OBJECT-STORY.md` | Shared implementation/authoring contracts |
| `projects/ru-voice-clone/` | Film worlds, authoring sources, object library, voice experiments and Blender adapters |
| `projects/ru-voice-clone/worlds/do-vesny/scene/scene.yaml` | Current renderer-neutral film proof authoring root |
| `projects/ru-voice-clone/worlds/do-vesny/blender-poc/` | Native Cycles builder, configuration, player, render/verify commands |
| `projects/ru-voice-clone/tools/blender-agent/README.md` | Agentic Blender best practices, setup, real MCP stdio client and trial scripts |
| `projects/ru-voice-clone/asset-library/README.md` | Object briefs, selected baselines/variants, NAS inventory and curation |
| `projects/ru-voice-clone/proto-handover.md` | Detailed historical development record; latest sections supersede early plans |
| `projects/ru-voice-clone/worlds/plumbus-review/` | Separate Plumbus review writing/rendering work; downloaded references remain ignored |

## Current deliverable and limits

Blender 5.2.2 LTS/Cycles/Metal is primary; Godot is an archived comparison.
The current native proof is **12 seconds / 360 frames / 1280×720**, not the full
three-minute film. It includes 17 reused set entities, baked door/snow/camera
animation, a planar animated SVG actor and a native view-dependent Cycles Ray
Portal BSDF. The impossible destination is offstage by 100 m; ordinary space
behind the wall remains street. No cached portal-camera images are used.
Character traversal and a skinned 3D performer are not implemented.

The current movie is
`projects/ru-voice-clone/worlds/do-vesny/blender-poc/renders/blender-proof.mp4`.
Its player is `index.html` in that directory. The existing same-PC loopback
player URL is `http://127.0.0.1:55658/do-vesny/blender-poc/index.html`; verify the
server before starting another. Full older films and comparison videos remain
local/ignored. V3 is the previous full-length delivery; V4 scripts are in
`worlds/do-vesny/development/` and are not a finished three-minute Blender film.

## Same-PC state outside Git

- Original native scene: `~/Library/Caches/ru-film-assets/blender/do-vesny/scene.blend`.
- MCP copy: the neighbouring `scene-mcp-trial.blend`; keep neighbouring `anton/`
  PNG sequence. Original SHA-256:
  `cbffebdd3f852b6e86c4d3ec7e62115f02e5069f4a1a29fac23fd52b56294265`.
- Pinned Lab source/environment: `~/Library/Caches/ru-film-tools/blender-lab-mcp/`.
  Upstream revision `dbbf836ad4b1025f14a2b3b504c43903f39e0b04`; local bridge
  `127.0.0.1:9877`. `session.json` records the actual PID/copy/port; do not rely
  on an old PID or kill all Blender instances.
- NAS source packs and converted licensed meshes remain in private cache/NAS
  paths recorded in the object library. Never commit raw purchased meshes.
- The film project's moved `.venv` and the shared worktree's `.venv` are local.
  Command examples must run from the stated root. The old project path is a
  real compatibility directory with linked entries, not another editable copy.
- Original local-only film Git history is preserved at
  `~/Library/Caches/ru-film-tools/handover/legacy-ru-voice-clone-20261109.git`.
  Migration metadata is in the neighbouring `migration-20261109.json`.
- No global Blender preferences or host MCP configuration were saved. The repo
  SDK client works immediately without registering native host tools/restarting.

The project was physically moved intact, including local ignored media.
Commit selection excludes personal voice/reference recordings, third-party
downloads, browser state, environments, native meshes and bulk generated media.
Small proof evidence and the current proof movie are included. A fresh clone
therefore requires private inputs; this is specifically a same-PC handover.

## Blender agent operation

From `projects/ru-voice-clone/`:

```sh
agent_python="$HOME/Library/Caches/ru-film-tools/blender-lab-mcp/venv/bin/python"
"$agent_python" tools/blender-agent/client.py get_screenshot_of_window_as_json
"$agent_python" tools/blender-agent/client.py get_screenshot_of_window_as_image --image /tmp/blender-current.png
```

If the bridge is absent, inspect `session.json`/`blender-session.log`, then run
`python3 tools/blender-agent/start.py`. This preserves an existing trial copy;
`--reset-copy` deliberately discards it. Do not run setup/rebuild by habit.
The client explicitly redraws before screenshots to fix stale/blank swapchain
captures observed after file reopen. Rendered captures must also be nonempty
and converged. Use native four simultaneous views with one shared clock.

The Lab trial passed structured inspection, rendered captures, reversible
lighting changes with exact value restoration, frame changes, controlled
errors, reconnect, file reopen and a separate CLI render worker. Reports/images
are in `worlds/do-vesny/blender-poc/renders/mcp-trial/`. Failed-attempt evidence
is retained. A successful test is not owner artistic approval.

Keep YAML/Fountain as creative source and Python/JS/shaders as implementation.
Return small JSON dictionaries from live tools. Prefer direct data edits;
use main-thread/context-aware operators when necessary. Snapshot/restore
experiments, save accepted native variants separately, and reconcile accepted
changes into source. Rebuilding replaces generated `scene.blend`; there is no
automatic Blender-to-YAML round trip. Long renders remain external CLI jobs.

## Validation and continuation

From repository root:

```sh
uv run --with pytest --with numpy --with soundfile --with pyyaml python -m pytest tests -q
node --test video/engine/test/*.test.mjs
uvx ruff check scripts
uvx ruff format --check scripts
uv run video/rigs/verify.py
```

Run Node tests from repository root (the npm command from the engine directory
does not resolve several fixture paths). Include PyYAML in the Python test
environment for story-object YAML tests. Scoped project checks are the scene
compiler tests, asset-library tests, source compilation/preflight and actual
native/capture evidence. The Blender proof need not be fully rerendered merely
to recover context. Final gate results are in `docs/FILM-HANDOVER-VALIDATION.md`: Python 324 passed /
2 skipped, Node 59 passed, rig and scoped project/MCP checks passed. Broad Ruff
lint/format remain failing (716 violations / 20 files); follow-up is
`iorlas-perform-d50`. This is a development checkpoint, not a lint-clean release.

Beads is the source of work status. Read `AGENTS.md`, use its Beads skill and
`bd prime`. Handover issue: `iorlas-perform-8z4`. Existing open film task:
`iorlas-perform-4m1` (full V4 animatic, family locomotion/paired interactions).
Inspect its current wording before acting: some descriptions predate the
Blender migration. Do not mark it complete from the 12-second proof.

The user wants cinematic films, practical object reuse, concrete per-object
briefs/relations and custom casts reusing the substrate. The original full-film
idea is a frightening Russian family story about unexpected global cooling,
with a subtle fourth-dimensional observer preserving some humanity. Keep
meaningful dialogue/narration; earlier near-silence and disconnected limb
inserts were rejected. Avoid asking the user to say “next” repeatedly; continue
authorized work and pause only for a material decision. Do not silently expand
the handover into another full render or invent creative acceptance.
