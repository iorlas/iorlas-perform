"""Configure native Quad View after the graphical Blender window is ready."""
import json
from pathlib import Path
import bpy
from mathutils import Vector

ROOT=Path(__file__).resolve().parent
CACHE=Path.home()/'Library/Caches/ru-film-assets/blender/do-vesny'

def configure():
    windows=list(bpy.context.window_manager.windows)
    if not windows:return .25
    window=windows[0]
    scene=bpy.data.scenes.get('FILM — impossible exterior')
    if scene is None:raise RuntimeError('Open the generated scene.blend first')
    window.scene=scene
    preferences=bpy.context.preferences.addons['cycles'].preferences
    preferences.compute_device_type='METAL';preferences.get_devices()
    for device in preferences.devices:device.use=device.type=='METAL'
    scene.frame_set(274)
    focus=Vector((-.25,.25,1.1))
    regions=0
    for area in window.screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        region=next(r for r in area.regions if r.type=='WINDOW')
        with bpy.context.temp_override(window=window,screen=window.screen,area=area,region=region):
            if not space.region_quadviews:bpy.ops.screen.region_quadview()
        space.clip_end=40
        space.overlay.show_overlays=False
        space.camera=scene.camera
        for index,view in enumerate(space.region_quadviews):
            view.view_location=focus;view.view_distance=8.0;view.view_perspective='ORTHO'
            if index==0:view.view_rotation=Vector((0,0,-1)).to_track_quat('-Z','Y')
            elif index in [1,2]:
                eye=focus+Vector(((-5 if index==1 else 5),-5,3))
                view.view_rotation=(focus-eye).to_track_quat('-Z','Y')
            else:view.view_perspective='CAMERA'
            regions+=1
        space.shading.type='RENDERED'
    if regions!=4:raise RuntimeError('Expected one four-region 3D editor')
    scene['review_layout']='Quad View: inspection angles and authored camera; one timeline'
    with bpy.context.temp_override(window=window):bpy.ops.wm.save_as_mainfile(filepath=str(CACHE/'scene.blend'))
    (ROOT/'renders/review-layout.json').write_text(json.dumps({'viewports':regions,'shared_scene':scene.name,'shared_frame':scene.frame_current,'portal':'native view-dependent Cycles ray portal','layout':'Blender Quad View'},indent=2)+'\n')
    print('BLENDER_QUAD_VIEW_READY',regions,flush=True)
    return None

if bpy.app.background:
    print('Use Review.command for graphical Quad View configuration.')
else:
    bpy.app.timers.register(configure,first_interval=.5)
