# Agentic Blender workflow

Use this for film scene authoring, inspection and rendering. The current
integration is Blender Lab MCP at pinned revision
`dbbf836ad4b1025f14a2b3b504c43903f39e0b04`, with a small repository client.
It uses the real MCP stdio protocol and the unmodified upstream Blender add-on;
it is not a replacement socket protocol or a mouse automation script.

## Responsibilities

| Layer | Owns |
|---|---|
| Fountain and YAML | Story, entities, relationships, shot intent, supported animation keys, appearance and look decisions |
| Python/JavaScript and shader code | Validation, solvers, geometry/rig algorithms, native scene construction and unsupported new behavior |
| Live MCP | Inspect the running editor, evaluate reversible changes, capture the shared four-view workspace |
| Background Blender CLI | Reproducible builds, isolated validation, still/sequence production rendering |
| Computer use | An exceptional editor check when the native interfaces cannot supply the evidence |

MCP changes interaction latency; it does not speed up path tracing. Final
renders remain separate processes, with explicit output paths and observable
completion. Do not keep a tool request open for an entire movie render.

## Install and open the copied scene

From `projects/ru-voice-clone/` (the film project root), with Blender, Git,
`uv` and Python 3.15 available:

```sh
python3 tools/blender-agent/setup.py
python3 tools/blender-agent/start.py
```

Setup installs the pinned server/add-on sources and an isolated environment in
`~/Library/Caches/ru-film-tools/blender-lab-mcp/`. The dependency lock records
the trial environment; it excludes the local-path server package, which is
installed from the pinned checkout. Do not silently upgrade that pair.

The launcher opens a **copy** at
`~/Library/Caches/ru-film-assets/blender/do-vesny/scene-mcp-trial.blend` next to
the generated scene, preserving the `anton/` sequence relationship. Existing
copies are kept; `--reset-copy` explicitly discards trial changes. The launcher
records the original SHA-256 and process/port metadata in the private cache.
Close the previous trial instance before launching another on the same port.

The add-on is loaded from the pinned source for this Blender process only.
`--factory-startup`, disabled preference auto-save and no `save_userpref` call
keep global preferences unchanged. `--online-mode` is needed by Lab even for
loopback; it applies to this launch and permits Blender's normal online
behavior, including standard asset-library synchronization. This is not a
network-isolated process. The bridge binds `127.0.0.1:9877`; this adapter starts
no HTTP server and configures no third-party asset service. It provides local
Python execution, not a security sandbox. Do not expose its unauthenticated
socket on the LAN.

`BLENDER_BIN`, `BLENDER_AGENT_CACHE` and `BLENDER_MCP_PORT` override local paths
and port. `settings.py` currently selects the Do vesny scene; generalize that
selection explicitly before using it for another world.

## Agent control without restarting the host application

```sh
agent_python="$HOME/Library/Caches/ru-film-tools/blender-lab-mcp/venv/bin/python"
"$agent_python" tools/blender-agent/client.py list
"$agent_python" tools/blender-agent/client.py get_screenshot_of_window_as_json
"$agent_python" tools/blender-agent/client.py get_screenshot_of_window_as_image \
  --image /tmp/blender-workspace.png
"$agent_python" tools/blender-agent/client.py execute_blender_code --code /tmp/inspect-scene.py
```

The client starts the official server over stdio. Each invocation can reconnect
to the same persistent Blender state. `trial.py` also exercises multiple calls
in one connection. This route works immediately through a terminal tool; it
does not register new native tools in an already-running Codex conversation.
A host that supports MCP stdio can launch the cached `venv/bin/blender-mcp`
with `--transport stdio` and environment `BLENDER_MCP_HOST=127.0.0.1`,
`BLENDER_MCP_PORT=9877`. Host configuration is separate and was not changed.

For Python tools, return a small JSON-compatible dictionary named `result`.
Prefer multiline code files over shell-interpolated expressions. Use direct
`bpy.data` access for data edits; use `bpy.context.temp_override` with the actual
window/area/region for context-dependent operators. Work runs on Blender's main
thread through Lab's timer; never access `bpy` from a worker thread.

## Inspect → edit → verify → preserve

1. Check the active absolute file path, scene, frame, camera, engine, object IDs
   and dependencies before editing. A connection to the wrong open file is a
   failed precondition. Inspect the missing-files list, not only tool success.
2. Save a snapshot of every property about to change. Check whether animation,
   drivers or constraints own it: a frame change can overwrite an unkeyed edit.
   Avoid modifying shared materials/data without checking their users.
3. Make one bounded, motivated change. Validate its numerical value and capture
   the actual viewport/render; a setter returning successfully is not visual QA.
4. Restore experimental edits in a `finally`/recovery path, including after a
   failed or timed-out call. A timeout is an unknown outcome, not proof that
   Blender did nothing. Reconnect, inspect state, then decide whether to retry.
5. Reconcile accepted creative changes into YAML, or save a distinctly named
   native variant with provenance. There is no automatic Blender-to-YAML round
   trip. Rebuilding the generated scene overwrites native-only changes.
6. Save only the intended copy/variant. Recheck the original hash. A successful
   test or agent review does not establish owner artistic acceptance.

Purchased meshes stay in private cache/NAS locations. Repository evidence may
contain rendered images and metadata, never redistributed source geometry.

## Four simultaneous views

Use one Blender scene, one timeline, and native Quad View: authored release
camera at upper right, contextual angles at upper left/lower right and top view
at lower left. Frame changes update all four together. Export only the release
camera for the finished film. Do not replace this workspace with four sequential
camera renders or a contact-sheet composite.

Set `RegionView3D.lock_rotation=False` and disable quad synchronization/box
clipping before assigning custom contextual rotations. Otherwise the diagnostic
views can remain fixed-axis elevations. Solid mode is useful for geometry but
cannot validate alpha cutouts, lighting or ray-portal appearance; use Cycles
rendered mode for those checks.

A screenshot tool can return a valid PNG while all rendered views are still
blank or compiling. `trial.py` waits for nonempty, stable viewport pixels before
capturing comparisons. Its crop coordinates and thresholds are tailored to this
saved Layout; adapt and visually inspect them for other workspaces. Progressive
noise and UI changes must not be confused with a meaningful scene change.
After reopening on this Mac, bare upstream screenshots also cycled through
stale swapchain buffers, including a blank image. Three explicit
`DRAW_WIN_SWAP` redraws fixed consecutive captures. `client.call` performs this
bounded redraw through MCP before image tools and records its latency. Callers
using Lab directly should reproduce that refresh when needed; an error-free
screenshot response alone does not establish current pixels.
Lab's default image byte limit can shrink noisy screenshots aggressively. The
trial uses a 2.5 MB cap with this local SDK; use a smaller cap for clients with a
1 MB message limit, or capture the `VIEW_3D` area alone. Avoid base64 in logs:
upstream verbose request logging includes complete screenshot responses.

## Checks, failures and rendering

```sh
agent_python="$HOME/Library/Caches/ru-film-tools/blender-lab-mcp/venv/bin/python"
"$agent_python" tools/blender-agent/trial.py
```

The acceptance trial records real calls, timings and images under
`worlds/do-vesny/blender-poc/renders/mcp-trial/`. Read its report and inspect the
images. Its controlled Python exception should return an error and leave the
connection usable; a new MCP client should see the same saved copied file.
`recovery.py` then checks reopening that file and pauses live GPU previews.
After the separate CLI probe below, `verify.py` checks its PNG, scene identity,
hierarchy, missing dependencies and original hash, then restores rendered
four-view review. Run these stages sequentially; the latter stages expect the
earlier evidence files.

Use bounded calls (default 45 seconds), an explicit Blender Python failure exit
code (`--python-exit-code 7`), and logs/results for external jobs. Stop
GPU-heavy live previews before starting another GPU render, then restore them.
Do not treat a job PID, log line or process exit as sufficient output validation:
check frame count, dimensions, audio and actual images for the requested job.
For a short separate-process probe after pausing live previews:

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
  --disable-autoexec "$HOME/Library/Caches/ru-film-assets/blender/do-vesny/scene-mcp-trial.blend" \
  --python-exit-code 7 --python tools/blender-agent/render_probe.py -- /tmp/blender-probe
```

The probe saves one 640×360/8-sample preview and JSON, without saving the blend.
Use the world's `Render.command` for production quality and encoding. Keep a
long job asynchronous in the calling agent, poll its process/log, and cancel
that specific process when needed. Never kill all Blender instances.

For a dead bridge, inspect `blender-session.log` and whether the known process
still exists. A clean quit is not a crash. Relaunch the copy with `start.py`;
do not fall back to blind repeated UI actions. If the process remains alive,
first test a small structured inspection. File-load/reconnect behavior must be
verified before depending on it. Preserve failed-attempt evidence separately
instead of overwriting the record with an unqualified success claim.

Upstream: [Blender Lab](https://www.blender.org/lab/mcp-server/),
[pinned source](https://projects.blender.org/lab/blender_mcp/src/commit/dbbf836ad4b1025f14a2b3b504c43903f39e0b04),
[Blender threading guidance](https://docs.blender.org/api/main/info_gotchas_threading.html).
