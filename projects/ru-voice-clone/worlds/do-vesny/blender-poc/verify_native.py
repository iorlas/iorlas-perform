"""Inspect actual native animation/topology before accepting the migration."""
import json
import math
from pathlib import Path
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parent
CACHE=Path.home()/'Library/Caches/ru-film-assets/blender/do-vesny'
bpy.ops.wm.open_mainfile(filepath=str(CACHE/'scene.blend'))
main=bpy.data.scenes['FILM — impossible exterior'];bpy.context.window.scene=main
assert (main.frame_start,main.frame_end,main.render.fps)==(1,360,30)
assert len(main.timeline_markers)==5
main.frame_set(172);bpy.context.view_layer.update()
grip=bpy.data.objects['GripTarget'];closed=grip.matrix_world.translation.copy()
assert (closed-Vector((.42,-.47,1.1421341658))).length<1e-5,tuple(closed)
assert main.camera.data.lens==50 and main.camera.data.sensor_fit=='VERTICAL'
actor=bpy.data.objects['Anton — animated SVG cutout']
assert actor.animation_data and actor.animation_data.action
assert actor.data.materials[0].node_tree.nodes.get('Image Texture').image_user.frame_duration==360
main.frame_set(274);bpy.context.view_layer.update()
assert (grip.matrix_world.translation-closed).length>.2
assert main.camera.data.lens==35
assert not bpy.data.objects['Impossible aperture'].hide_render
assert not bpy.app.handlers.frame_change_pre and not bpy.app.handlers.frame_change_post
portal=bpy.data.materials['Portal — native Cycles ray transport']
assert any(node.bl_idname=='ShaderNodeBsdfRayPortal' for node in portal.node_tree.nodes)
assert not any(node.type=='TEX_IMAGE' for node in portal.node_tree.nodes)
assert bpy.data.objects['sofa'].matrix_world.translation.x>100
quad=max((len(area.spaces.active.region_quadviews) for screen in bpy.data.screens for area in screen.areas if area.type=='VIEW_3D'),default=0)
report={'native_animation':'passed','frame_rate':30,'frames':360,'camera_markers':5,'contact_error_m':(closed-Vector((.42,-.47,1.1421341658))).length,'open_handle_travel_m':(grip.matrix_world.translation-closed).length,'source_pixel_art':'native image sequence','frame_handlers_required':False,'native_ray_portal':True,'cached_portal_images_required':False,'saved_quad_view_regions':quad,'engine':main.render.engine,'blend':str(CACHE/'scene.blend')}
(ROOT/'renders/native-verification.json').write_text(json.dumps(report,indent=2)+'\n')
print('BLENDER_NATIVE_VERIFIED',json.dumps(report))
