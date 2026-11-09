# Blender Lab MCP trial — 2026-11-09

Passed on this Mac's Blender 5.2.2 LTS with the copied Do vesny scene. Control
uses real MCP stdio and the unmodified Lab add-on, without computer use. Native
host-application MCP configuration was not changed; agents can use the repo
client immediately. Reusable instructions:
[`tools/blender-agent/README.md`](../../../../../tools/blender-agent/README.md).

Pinned source: `dbbf836ad4b1025f14a2b3b504c43903f39e0b04`; server package 1.0.2,
Python 3.15.2 and MCP SDK 1.30.0. Sources/environment stay in the private tools
cache. The add-on is enabled for this Blender session, without saving global
preferences. The copied native file is
`~/Library/Caches/ru-film-assets/blender/do-vesny/scene-mcp-trial.blend`.

| Passed check | Evidence |
|---|---|
| Scene identity, 205 objects, Metal device, four native regions | `trial.json` |
| Missing dependencies: none reported | `trial.json`, `verification.json` |
| Single simultaneous rendered four-view capture | `quad-rendered-before.png`, `quad-final.png` |
| Live light edit: 160 W → 480 W and warmer colour | `quad-rendered-edited.png`, `trial.json` |
| Original light energy and RGB restored exactly | `quad-rendered-restored.png`, `recovery.json` |
| Shared frame changes at 172 and 274 | `trial.json` |
| Controlled Python exception, recovery and stdio reconnect | `trial.json` |
| File reopen preserves views and restored light | `recovery.json` |
| Separate CLI worker renders a 640×360/8-sample release still | `cli-probe.png`, `cli-probe.json` |
| Current hierarchy, final live state and unchanged original SHA-256 | `verification.json` |

Original hash:
`cbffebdd3f852b6e86c4d3ec7e62115f02e5069f4a1a29fac23fd52b56294265`.
Viewport sampling/denoising introduces slight pixel variation after restoration:
mean RGB changes per crop were 9.5–18.6 levels for the edit and 0–0.86 after
restoration (8-bit scale).

Structured calls in the successful main run took 0.025–0.438 seconds. Image
calls took about 1–10 seconds, including first-use/active-render costs. The
first rendered comparison converged in 29 seconds; edit/restoration comparisons
took about 20/25 seconds. The separate preview rendered in 2.192 seconds inside
its worker, about three seconds including file loading. These measurements
apply to this scene and preview settings, not general production performance.

## Observed limits and corrections

- Lab needs an in-memory add-on preferences entry during registration.
  `default_set=False` failed. The launcher creates the entry with preference
  auto-save disabled and never calls `save_userpref`.
- Registration schedules auto-start before settings can be changed. The
  bootstrap cancels that timer and starts once the graphical window is ready.
  Restarting the corrected launcher was verified.
- Quad View rotation locks prevented custom diagnostic angles. The copied
  workspace now has two contextual views, top view and authored camera.
- Valid PNGs initially contained empty views during preview initialization.
  The trial waits for nonempty, stable viewport pixels, with layout-specific
  thresholds; a successful tool response alone is insufficient.
- After reopening, bare screenshots cycled through stale swapchain buffers,
  including a blank image. Explicit `DRAW_WIN_SWAP` redraws fixed three
  consecutive captures. The client now refreshes before image tools, and final
  verification passed after restarting with the corrected bootstrap.
- Default image limits shrink noisy screenshots aggressively. This local SDK
  trial uses a 2.5 MB cap; clients with smaller message limits need a lower cap.
- Upstream verbose logging prints screenshot base64, so it is disabled. The
  client records output paths/timings and returns exit status 1 for a deliberate
  Blender Python failure even when MCP transport delivery succeeded.
- An early interrupted run ended with a clean Blender quit, not a reproduced
  crash. Its report/images and the later stale-capture failure log remain in
  `attempt-01/`; successful evidence does not erase those findings.

Reproduce sequentially: `trial.py`, `recovery.py`, the separate CLI probe, then
`verify.py`, following the shared workflow README. Full renders stay on the
native CLI pipeline. The accepted creative YAML and original generated blend
were unchanged; only the copied review workspace was saved.
