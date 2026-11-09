"""Runs inside graphical Blender. Load the unmodified upstream add-on for this process."""
import os
import sys
from pathlib import Path
import bpy
import addon_utils

sys.path.insert(0, str(Path(os.environ['BLENDER_AGENT_SOURCE']) / 'addon'))
# Lab reads its preferences during register(), so Blender must create that entry.
# This changes only factory session preferences: disable auto-save, never save_userpref.
bpy.context.preferences.use_preferences_save = False
addon_utils.enable('blender_mcp_addon', default_set=True, persistent=True)
import blender_mcp_addon
# register() schedules auto-start before we can set its preferences. Cancel
# that pending callback explicitly so our window-ready start cannot race it.
if bpy.app.timers.is_registered(blender_mcp_addon._autostart_timer):
    bpy.app.timers.unregister(blender_mcp_addon._autostart_timer)
preferences = bpy.context.preferences.addons['blender_mcp_addon'].preferences
preferences.host = '127.0.0.1'
preferences.port = int(os.environ['BLENDER_MCP_PORT'])
preferences.use_autostart = False
preferences.timer_interval_active = .1
preferences.timer_interval_idle = .25
# Upstream verbose logging includes entire base64 image payloads; keep it off.
preferences.use_log = False

def ready():
    window = next(iter(bpy.context.window_manager.windows), None)
    if window is None:
        return .25
    # Use solid mode while establishing control; rendered previews are an explicit later step.
    for area in window.screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.shading.type = 'SOLID'
    if not blender_mcp_addon.mcp_to_blender_server.is_running():
        with bpy.context.temp_override(window=window):
            bpy.ops.blmcp.server_start()
    print('BLENDER_LAB_MCP_READY', bpy.data.filepath, preferences.port, flush=True)

bpy.app.timers.register(ready, first_interval=.5)
