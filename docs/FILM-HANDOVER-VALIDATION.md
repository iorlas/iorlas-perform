# Film handover validation — 2026-11-09

This is a source/development handover checkpoint, not artistic approval or a
lint-clean production release.

| Check | Result |
|---|---|
| Shared Python suite, with pytest/numpy/soundfile/PyYAML | 324 passed, 2 skipped; exit 0 |
| Shared JavaScript tests, run from repository root | 59 passed; exit 0 |
| Rig integrity verifier | All listed rig versions passed |
| Relocated object-library unit tests | 10 passed |
| Relocated scene-authoring unit tests | 15 passed |
| Active scene compile and stale-output check | Passed |
| Source/story/baseline/support/sightline/camera preflight | Passed |
| Active SVG actor build with repo-relative rig import | 360 frames generated successfully |
| Relocated Lab MCP client and simultaneous rendered four-view capture | Passed |
| Original private scene SHA-256 | Unchanged |
| Staged credential-pattern/private-path/oversized-file scan | Passed |
| Git whitespace check | Passed after removing eight imported trailing/EOF whitespace defects |
| `uvx ruff check scripts` | **Fails: 716 existing accumulated violations** |
| `uvx ruff format --check scripts` | **Fails: 20 existing files need formatting** |

Lint/format follow-up is Beads `iorlas-perform-d50`. Do not claim the entire
checkpoint is lint-clean. The handover did not reformat/refactor the accumulated
shared implementation to hide these results.

Python test recovery: the worktree's plain `.venv` lacks pytest; use the command
in the handover with explicit test dependencies. PyYAML is needed for the YAML
story-object test. One complete run then stalled in pytest's cleanup of old
numbered temporary directories after reaching 100%; it was interrupted and the
trace identified `_pytest/tmpdir.py` cleanup. A fresh isolated base directory
completed cleanly:

```sh
uv run --with pytest --with numpy --with soundfile --with pyyaml python -m pytest tests -q --basetemp=/private/tmp/perform-film-handover-20261109-tests
```

Do not reuse that base directory blindly if it contains another run's evidence.
Use a new explicit base directory when old pytest cleanup is slow. No unrelated
old temp trees were deleted for this handover. Full logs from this session are
local at `/tmp/film-handover-{pytest-final,node-tests,objects,scene-tests,scene-compile,preflight,assets,mcp,ruff,format,rigs}.log`.

Live proof artifacts and prior failure/recovery evidence are under
`projects/ru-voice-clone/worlds/do-vesny/blender-poc/renders/mcp-trial/`.
Full-quality movie rendering was not repeated for a repository relocation;
the existing encoded proof and private native scene remain available.
