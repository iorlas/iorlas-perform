"""Run INSIDE a separate background Blender process, outside the live MCP request."""
import json
from pathlib import Path
import sys
import time
import bpy

output = Path(sys.argv[sys.argv.index('--')+1]).resolve()
output.mkdir(parents=True, exist_ok=True)
started = time.monotonic()
scene = bpy.context.scene
scene.frame_set(274)
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for device in prefs.devices:
    device.use = device.type == 'METAL'
scene.cycles.device = 'GPU'
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.render.resolution_x = 640
scene.render.resolution_y = 360
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(output/'cli-probe.png')
bpy.ops.render.render(write_still=True)
report = {'file':bpy.data.filepath,'frame':scene.frame_current,'camera':scene.camera.name,
          'engine':scene.render.engine,'samples':scene.cycles.samples,'resolution':[640,360],
          'seconds':round(time.monotonic()-started,3),'output':scene.render.filepath,
          'saved_blend':False}
(output/'cli-probe.json').write_text(json.dumps(report,indent=2)+'\n')
print('BLENDER_AGENT_PROBE',json.dumps(report),flush=True)
