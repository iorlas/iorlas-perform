"""Build native, keyed Blender scenes from the shared film manifests.

Run with Blender --background --python; licensed geometry is saved privately.
No frame handlers or Godot runtime are needed to play the resulting blend.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import shutil
import sys
import time

import bpy
from mathutils import Matrix, Vector

ROOT=Path(__file__).resolve().parent
SOURCE=ROOT.parent/'scene'
CACHE=Path.home()/'Library/Caches/ru-film-assets/blender/do-vesny'
CONFIG=json.loads((ROOT/'render.json').read_text())
PERF=json.loads((SOURCE/'performance.json').read_text())
CAMERA=json.loads((SOURCE/'camera.json').read_text())
LOOK=json.loads((SOURCE/'look.json').read_text())
OBJECTS=json.loads((SOURCE/'objects.resolved.json').read_text())['objects']
FRAMES=PERF['frames']

def point(p):return Vector((p[0],-p[2],p[1]))
def smooth(a,b,x):
    t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
def rgba(value):
    def linear(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(linear(int(value[i:i+2],16)/255) for i in [0,2,4])+(1,)
def activate(scene):bpy.context.window.scene=scene
def camera_pose(camera,eye,target):
    camera.location=point(eye)
    camera.rotation_euler=(point(target)-camera.location).to_track_quat('-Z','Y').to_euler()
def move_to(obj,collection):
    for owner in list(obj.users_collection):owner.objects.unlink(obj)
    collection.objects.link(obj)
def empty(name,collection):
    obj=bpy.data.objects.new(name,None);collection.objects.link(obj);return obj
def setup(scene,samples):
    scene.render.engine=CONFIG['engine']
    scene.cycles.samples=samples
    scene.cycles.preview_samples=CONFIG['preview_samples']
    scene.cycles.use_denoising=CONFIG['denoise']
    scene.cycles.transparent_max_bounces=16
    scene.cycles.device='GPU'
    scene.render.resolution_x=round(CONFIG['width']*CONFIG['resolution_scale'])
    scene.render.resolution_y=round(CONFIG['height']*CONFIG['resolution_scale'])
    scene.render.resolution_percentage=100
    scene.render.fps=PERF['fps'];scene.frame_start=1;scene.frame_end=FRAMES
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.film_transparent=False
    scene.render.use_file_extension=True
    scene.render.use_persistent_data=True
    scene.view_settings.view_transform=CONFIG['view_transform']
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.view_settings.exposure=0
    scene.render.film_transparent=False

def world(scene,name,color,strength):
    result=bpy.data.worlds.new(name);result.use_nodes=True
    background=result.node_tree.nodes.get('Background')
    background.inputs['Color'].default_value=rgba(color)
    background.inputs['Strength'].default_value=strength
    scene.world=result
    return result

def light(scene,name,kind,position,color,energy,size):
    data=bpy.data.lights.new(name,kind);data.energy=energy;data.color=rgba(color)[:3]
    if kind=='SUN':data.angle=math.radians(size)
    elif kind=='AREA':data.shape='DISK';data.size=size
    else:data.shadow_soft_size=size
    if hasattr(data,'use_shadow_jitter'):data.use_shadow_jitter=CONFIG['shadow_jitter']
    obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj)
    obj.location=point(position)
    return obj

def mesh_plane(name,center,size,collection):
    x,y,z=center;w,h=size
    coordinates=[(x-w/2,-z,y-h/2),(x+w/2,-z,y-h/2),(x+w/2,-z,y+h/2),(x-w/2,-z,y+h/2)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(coordinates,[],[(0,1,2,3)]);mesh.update()
    uv=mesh.uv_layers.new()
    for loop,xy in zip(mesh.loops,[(0,0),(1,0),(1,1),(0,1)]):uv.data[loop.index].uv=xy
    obj=bpy.data.objects.new(name,mesh);collection.objects.link(obj);return obj

def image_sequence(file,frames):
    image=bpy.data.images.load(str(file),check_existing=False);image.source='SEQUENCE'
    return image

def texture_node(tree,image):
    texture=tree.nodes.new('ShaderNodeTexImage');texture.image=image
    texture.image_user.frame_duration=FRAMES;texture.image_user.frame_start=1
    texture.image_user.use_auto_refresh=True
    return texture

def finish(obj,identity):
    if obj.type!='MESH':return
    for slot in obj.material_slots:
        if not slot.material or not slot.material.use_nodes:continue
        original=slot.material
        material=original.copy();slot.material=material
        nodes=material.node_tree.nodes;links=material.node_tree.links
        bsdf=nodes.get('Principled BSDF')
        if not bsdf:continue
        alpha=bsdf.inputs['Alpha']
        if alpha.default_value<.99 or alpha.is_linked:
            # Preserve window transmission without a shadow-blocking opaque pane.
            output=next(n for n in nodes if n.type=='OUTPUT_MATERIAL')
            transparent=nodes.new('ShaderNodeBsdfTransparent')
            mix=nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.10
            links.new(transparent.outputs[0],mix.inputs[1]);links.new(bsdf.outputs[0],mix.inputs[2])
            links.new(mix.outputs[0],output.inputs['Surface'])
            material.surface_render_method='DITHERED'
            continue
        preset=LOOK['surfaces']['bindings'][identity]
        for rule in LOOK['surfaces']['overrides']:
            if ('source_material' in rule and original.name.split('.')[0]==rule['source_material']) or ('source_metallic_min' in rule and bsdf.inputs['Metallic'].default_value>=rule['source_metallic_min']):preset=rule['preset']
        profile=LOOK['surfaces']['presets'][preset];material['look_profile']=preset
        bsdf.inputs['Roughness'].default_value=profile['roughness']
        bsdf.inputs['Sheen Weight'].default_value=profile['sheen']
        bsdf.inputs['Specular IOR Level'].default_value=profile['specular']
        noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=profile['mottle_scale']
        noise.inputs['Detail'].default_value=2
        texture=nodes.new('ShaderNodeTexCoord')
        geometry=nodes.new('ShaderNodeNewGeometry');links.new(geometry.outputs['Position'],noise.inputs['Vector'])
        base=bsdf.inputs['Base Color']
        if base.is_linked:base_source=base.links[0].from_socket
        else:
            constant=nodes.new('ShaderNodeRGB');constant.outputs[0].default_value=base.default_value;base_source=constant.outputs[0]
        tint=nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1;tint.inputs[2].default_value=rgba(profile['tint']);links.new(base_source,tint.inputs[1])
        def variation(socket,strength):
            math_node=nodes.new('ShaderNodeMath');math_node.operation='MULTIPLY_ADD';math_node.inputs[1].default_value=strength;math_node.inputs[2].default_value=1-strength/2;links.new(socket,math_node.inputs[0]);return math_node.outputs[0]
        fine=nodes.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=240;fine.inputs['Detail'].default_value=1;links.new(geometry.outputs['Position'],fine.inputs['Vector'])
        factors=[variation(noise.outputs['Fac'],profile['mottle_strength']),variation(fine.outputs['Fac'],profile['fine_strength'])]
        if profile['weave_strength']:
            waves=[]
            for axis in ['X','Y']:
                wave=nodes.new('ShaderNodeTexWave');wave.wave_type='BANDS';wave.bands_direction=axis;wave.inputs['Scale'].default_value=profile['weave_scale'];links.new(texture.outputs['UV'],wave.inputs['Vector']);waves.append(wave)
            weave=nodes.new('ShaderNodeMath');weave.operation='MULTIPLY';links.new(waves[0].outputs['Fac'],weave.inputs[0]);links.new(waves[1].outputs['Fac'],weave.inputs[1]);factors.append(variation(weave.outputs[0],profile['weave_strength']))
        color=tint.outputs[0]
        for factor in factors:
            multiply=nodes.new('ShaderNodeMixRGB');multiply.blend_type='MULTIPLY';multiply.inputs[0].default_value=1;links.new(color,multiply.inputs[1]);links.new(factor,multiply.inputs[2]);color=multiply.outputs[0]
        links.new(color,bsdf.inputs['Base Color'])
        bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=profile['micro_strength']
        bump.inputs['Distance'].default_value=.012
        links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
        rough=nodes.new('ShaderNodeMapRange')
        rough.inputs['To Min'].default_value=max(.12,profile['roughness']-profile['roughness_variation']/2)
        rough.inputs['To Max'].default_value=min(1,profile['roughness']+profile['roughness_variation']/2)
        links.new(noise.outputs['Fac'],rough.inputs['Value']);links.new(rough.outputs[0],bsdf.inputs['Roughness'])

def reveal(obj,role):
    if obj.type=='MESH':
        for slot in obj.material_slots:
            if not slot.material:continue
            material=slot.material.copy();slot.material=material
            material.surface_render_method='DITHERED'
            nodes=material.node_tree.nodes;links=material.node_tree.links
            output=next(n for n in nodes if n.type=='OUTPUT_MATERIAL')
            old=output.inputs['Surface'].links[0].from_socket
            geometry=nodes.new('ShaderNodeNewGeometry');separate=nodes.new('ShaderNodeSeparateXYZ')
            links.new(geometry.outputs['Position'],separate.inputs[0])
            threshold=nodes.new('ShaderNodeValue');threshold.name='Appearance frontier'
            compare=nodes.new('ShaderNodeMath');compare.operation='LESS_THAN' if role==1 else 'GREATER_THAN'
            links.new(separate.outputs['Z'],compare.inputs[0]);links.new(threshold.outputs[0],compare.inputs[1])
            transparent=nodes.new('ShaderNodeBsdfTransparent');mix=nodes.new('ShaderNodeMixShader')
            links.new(compare.outputs[0],mix.inputs[0]);links.new(transparent.outputs[0],mix.inputs[1]);links.new(old,mix.inputs[2]);links.new(mix.outputs[0],output.inputs['Surface'])
            for frame in range(1,FRAMES+1):
                p=smooth(PERF['portal']['appear']['f0'],PERF['portal']['appear']['f1'],frame-1)
                threshold.outputs[0].default_value=-.1+2.6*p
                threshold.outputs[0].keyframe_insert('default_value',frame=frame)
    for child in obj.children:reveal(child,role)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    main=bpy.context.scene;main.name='FILM — impossible exterior'
    setup(main,CONFIG['samples'])
    pocket=bpy.data.scenes.new('POCKET — separate impossible interior');setup(pocket,CONFIG['samples'])
    world(main,'Winter daylight',LOOK['sky']['horizon'],LOOK['sky']['ambient_energy']*.65)
    world(pocket,'Warm isolated interior',LOOK['pocket']['ambient_color'],LOOK['pocket']['ambient_energy'])
    scene_by_space={'impossible_room':pocket}
    wrappers={};parts={};geometry_hashes={}
    for spec in OBJECTS:
        scene=scene_by_space.get(spec['placement'].get('space'),main);activate(scene)
        file=Path(spec['private_glb'])
        assert hashlib.sha256(file.read_bytes()).hexdigest()==spec['glb_sha256']
        geometry_hashes[spec['id']]=spec['glb_sha256']
        before=set(scene.objects)
        bpy.ops.import_scene.gltf(filepath=str(file))
        imported=set(scene.objects)-before
        roots=[o for o in imported if o.parent not in imported]
        meshes=[o for o in imported if o.type=='MESH']
        bpy.context.view_layer.update()
        bounds=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
        low=Vector([min(v[i] for v in bounds) for i in range(3)])
        high=Vector([max(v[i] for v in bounds) for i in range(3)])
        center=Vector(((low.x+high.x)/2,(low.y+high.y)/2,low.z))
        wrapper=empty(spec['id'],scene.collection);geometry=empty(spec['id']+' geometry',scene.collection)
        geometry.parent=wrapper;geometry.location=-center*spec['scale'];geometry.scale=(spec['scale'],)*3
        for obj in roots:obj.parent=geometry
        parent=spec['placement'].get('parent')
        if parent:wrapper.parent=wrappers[parent]
        wrapper.location=point(spec['local_position_m']);wrapper.rotation_euler.z=math.radians(spec['placement'].get('yaw_deg',0))
        wrappers[spec['id']]=wrapper
        parts[spec['id']]={o.name.split('.')[0]:o for o in imported}
        for obj in meshes:finish(obj,spec['id'])
        wrapper['baseline']=spec['baseline'];wrapper['space']=spec['placement'].get('space','room')
    activate(main)
    key=light(main,'Winter sun','SUN',(0,0,5),LOOK['sun']['color'],LOOK['sun']['energy']*CONFIG['sun_energy_scale'],LOOK['sun']['angular_distance_deg'])
    # Convert the Godot sunlight direction to Blender rather than reusing Euler axes.
    rx,ry=[math.radians(x) for x in LOOK['sun']['rotation_deg'][:2]]
    direction=point((-math.sin(ry)*math.cos(rx),math.sin(rx),-math.cos(ry)*math.cos(rx)))
    key.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
    fill=light(main,'Window bounce','AREA',LOOK['window_bounce']['position_m'],LOOK['window_bounce']['color'],CONFIG['window_power_w'],2)
    fill.rotation_euler=(point((-1.2,.5,0))-fill.location).to_track_quat('-Z','Y').to_euler()
    bounce=light(main,'Broad interior bounce','AREA',(0,2.8,2.8),LOOK['sky']['horizon'],CONFIG['interior_fill_power_w'],4)
    bounce.rotation_euler=(point((-.2,1,0))-bounce.location).to_track_quat('-Z','Y').to_euler()
    spill=light(main,'Warm reveal spill','POINT',LOOK['reveal']['position_m'],LOOK['reveal']['color'],0,.32)
    lamp=light(pocket,'Warm room lamp','POINT',LOOK['pocket']['light_position_m'],LOOK['pocket']['light_color'],CONFIG['pocket_power_w'],LOOK['pocket']['light_size_m'])
    lamp.rotation_euler=(point((1.3,.5,-1))-lamp.location).to_track_quat('-Z','Y').to_euler()
    pocket_fill=light(pocket,'Interior bounce','AREA',(.8,1.8,.15),LOOK['pocket']['ambient_color'],CONFIG['interior_fill_power_w']*.55,3)
    pocket_fill.rotation_euler=(point((1.4,1,-1.3))-pocket_fill.location).to_track_quat('-Z','Y').to_euler()
    door=next(o for o in parts[PERF['door']['object']].values() if o.name.split('.')[0]=='DoorHinge')
    bpy.context.view_layer.update()
    rest=door.matrix_world.copy()
    parent_inverse=door.parent.matrix_world.inverted()
    pivot=rest.translation.copy()
    door.rotation_mode='QUATERNION'
    for frame in range(1,FRAMES+1):
        opening=smooth(PERF['door']['f0'],PERF['door']['f1'],frame-1)
        turn=Matrix.Translation(pivot)@Matrix.Rotation(math.radians(PERF['door']['angle_deg'])*opening,4,'Z')@Matrix.Translation(-pivot)
        location,rotation,scale=(parent_inverse@turn@rest).decompose()
        door.location=location;door.rotation_quaternion=rotation;door.scale=scale
        door.keyframe_insert('location',frame=frame);door.keyframe_insert('rotation_quaternion',frame=frame);door.keyframe_insert('scale',frame=frame)
        spill.data.energy=CONFIG['reveal_power_w']*smooth(PERF['warmth']['f0'],PERF['warmth']['f1'],frame-1)
        spill.data.keyframe_insert('energy',frame=frame)
    for name in PERF['portal']['appearing_parts']:
        reveal(parts[PERF['door']['object']][name],1)
    patch_spec=PERF['portal']['blank_wall']
    bpy.ops.mesh.primitive_cube_add(size=1,location=point(patch_spec['center_m']))
    patch=bpy.context.object;patch.name='Unbroken exterior plaster'
    sx,sy,sz=patch_spec['size_m'];patch.dimensions=(sx,sz,sy)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    patch.data.materials.append(parts[PERF['door']['object']]['PartitionRightPier'].data.materials[0].copy())
    reveal(patch,2)
    # The native image sequence carries the existing rig performance.
    actor=mesh_plane('Anton — animated SVG cutout',(0,0,0),(640*PERF['actor']['source_pixel_m']/2,920*PERF['actor']['source_pixel_m']/2),main.collection)
    actor_image=image_sequence(CACHE/'anton/0001.png',FRAMES)
    material=bpy.data.materials.new('Anton artwork');material.use_nodes=True
    bsdf=material.node_tree.nodes.get('Principled BSDF');tex=texture_node(material.node_tree,actor_image)
    material.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color']);material.node_tree.links.new(tex.outputs['Alpha'],bsdf.inputs['Alpha'])
    bsdf.inputs['Roughness'].default_value=.9
    material.surface_render_method='DITHERED';actor.data.materials.append(material)
    floor=json.loads((SOURCE/'asset-check.json').read_text())['floor']
    path=PERF['actor']['path'];px=PERF['actor']['source_pixel_m']
    for frame in range(1,FRAMES+1):
        u=max(0,min(1,(frame-1-path['f0'])/(path['f1']-path['f0'])))
        actor.location=point((path['from'][0]+(path['to'][0]-path['from'][0])*u,(floor-100)*px,path['from'][1]))
        actor.keyframe_insert('location',frame=frame)
    snow_material=bpy.data.materials.new('Outside snowflakes');snow_material.use_nodes=True
    snow_material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=rgba(PERF['snow']['color'])
    for index in range(PERF['snow']['count']):
        bpy.ops.mesh.primitive_cube_add(size=1)
        flake=bpy.context.object;flake.name=f'Snowflake {index:02d}'
        sx,sy,sz=PERF['snow']['size_m'];flake.scale=(sx,sz,sy);flake.data.materials.append(snow_material)
        for frame in range(1,FRAMES+1):
            t=(frame-1)/PERF['fps'];snow=PERF['snow']
            x=snow['x_min']+(index*.137+t*snow['drift_m_s'])%snow['x_span']
            y=snow['y_min']+(index*.173-t*snow['fall_m_s']+20)%snow['y_span']
            flake.location=point((x,y,snow['z']));flake.keyframe_insert('location',frame=frame)
    projection=bpy.data.objects.new('Portal projection camera',bpy.data.cameras.new('Portal camera data'));pocket.collection.objects.link(projection);pocket.camera=projection
    projection.data.sensor_fit='VERTICAL';projection.data.sensor_height=CAMERA['sensor_height_mm']
    cameras={}
    for shot in CAMERA['shots']:
        camera=bpy.data.objects.new('SHOT '+shot['id'],bpy.data.cameras.new(shot['id']))
        camera.data.sensor_fit='VERTICAL';camera.data.sensor_height=CAMERA['sensor_height_mm'];camera.data.lens=shot['lens_mm']
        main.collection.objects.link(camera);cameras[shot['id']]=camera
        marker=main.timeline_markers.new(shot['id'],frame=shot['f0']+1);marker.camera=camera
        camera['intent']=shot['intent']
        for frame0 in range(shot['f0'],shot['f1']):
            u=smooth(shot['f0'],shot['f1']-1,frame0)
            eye=Vector(shot['eye']).lerp(Vector(shot.get('eye_end',shot['eye'])),u);target=Vector(shot['target'])
            if shot.get('subject')=='anton_floor':
                walk=max(0,min(1,(frame0-path['f0'])/(path['f1']-path['f0'])))
                anchor=Vector((path['from'][0]+(path['to'][0]-path['from'][0])*walk,0,path['from'][1]));eye+=anchor;target+=anchor
            camera_pose(camera,eye,target);camera.keyframe_insert('location',frame=frame0+1);camera.keyframe_insert('rotation_euler',frame=frame0+1)
            projection.location=camera.location;projection.rotation_euler=camera.rotation_euler;projection.data.lens=shot['lens_mm']
            projection.keyframe_insert('location',frame=frame0+1);projection.keyframe_insert('rotation_euler',frame=frame0+1);projection.data.keyframe_insert('lens',frame=frame0+1)
    main.camera=cameras[CAMERA['shots'][0]['id']]
    # Native Cycles portal: no per-camera render texture or external image feed.
    destination=bpy.data.collections.new('PORTAL DESTINATION — isolated offstage')
    main.collection.children.link(destination)
    offset=Vector(CONFIG['portal_offset_blender_m'])
    for obj in list(pocket.objects):
        if obj.type=='CAMERA':continue
        destination.objects.link(obj)
        for owner in list(obj.users_collection):
            if owner==pocket.collection:owner.objects.unlink(obj)
        if obj.parent is None:obj.location+=offset
    bpy.data.scenes.remove(pocket)
    pocket=None
    activate(main)
    surface=mesh_plane('Impossible aperture',PERF['portal']['aperture']['center_m'],PERF['portal']['aperture']['size_m'],main.collection)
    material=bpy.data.materials.new('Portal — native Cycles ray transport');material.use_nodes=True
    nodes=material.node_tree.nodes;links=material.node_tree.links;nodes.clear()
    geometry=nodes.new('ShaderNodeNewGeometry');translation=nodes.new('ShaderNodeVectorMath');translation.operation='ADD';translation.inputs[1].default_value=offset
    links.new(geometry.outputs['Position'],translation.inputs[0])
    portal=nodes.new('ShaderNodeBsdfRayPortal');links.new(translation.outputs['Vector'],portal.inputs['Position'])
    transparent=nodes.new('ShaderNodeBsdfTransparent');sided=nodes.new('ShaderNodeMixShader')
    links.new(geometry.outputs['Backfacing'],sided.inputs[0]);links.new(portal.outputs[0],sided.inputs[1]);links.new(transparent.outputs[0],sided.inputs[2])
    output=nodes.new('ShaderNodeOutputMaterial');links.new(sided.outputs[0],output.inputs['Surface']);surface.data.materials.append(material)
    for frame in [1,PERF['door']['f0']+1]:surface.hide_render=True;surface.hide_viewport=True;surface.keyframe_insert('hide_render',frame=frame);surface.keyframe_insert('hide_viewport',frame=frame)
    frame=PERF['door']['f0']+2;surface.hide_render=False;surface.hide_viewport=False;surface.keyframe_insert('hide_render',frame=frame);surface.keyframe_insert('hide_viewport',frame=frame)
    portal_image=None
    prefs=bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type=CONFIG['device'];prefs.get_devices()
    for device in prefs.devices:device.use=device.type==CONFIG['device']
    main['authoring_source']=str(SOURCE/'scene.yaml');main['portal_collection']=destination.name;main['frame_convention']='Blender frame 1 = source frame 0'
    for image in bpy.data.images:
        if image.source!='SEQUENCE' and image.has_data and image.name!='Render Result':
            try:image.pack()
            except RuntimeError:pass
    activate(main);main.frame_set(274)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.region_3d.view_perspective='CAMERA'
                area.spaces.active.clip_end=100
    CACHE.mkdir(exist_ok=True,parents=True)
    blend=CACHE/'scene.blend'
    bpy.ops.wm.save_as_mainfile(filepath=str(blend))
    report={'blend':str(blend),'source':str(SOURCE/'scene.yaml'),'frames':FRAMES,'fps':PERF['fps'],'engine':CONFIG['engine'],'objects':len(OBJECTS),'protected_geometry':geometry_hashes,'scenes':[main.name],'portal_method':'native Cycles Ray Portal BSDF','destination_offset_blender_m':list(offset),'camera_markers':len(CAMERA['shots']),'actor_sequence':str(CACHE/'anton')}
    (ROOT/'production.json').write_text(json.dumps(report,indent=2)+'\n')
    print('BLENDER_SCENE_BUILT',blend)
    return main,pocket,portal_image

def render(main,pocket,portal_image,frames):
    folder=CACHE/'release';folder.mkdir(exist_ok=True)
    for frame in frames:
        start=time.monotonic()
        activate(main);main.frame_set(frame)
        main.render.filepath=str(folder/f'{frame:04d}.png');bpy.ops.render.render(write_still=True)
        print('BLENDER_FRAME',frame,'seconds',round(time.monotonic()-start,2),flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--frames',default='');parser.add_argument('--existing',action='store_true')
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
    if args.existing:
        bpy.ops.wm.open_mainfile(filepath=str(CACHE/'scene.blend'))
        main=bpy.data.scenes['FILM — impossible exterior'];pocket=None;portal_image=None
        prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type=CONFIG['device'];prefs.get_devices()
        for device in prefs.devices:device.use=device.type==CONFIG['device']
    else:main,pocket,portal_image=build()
    frames=list(range(1,FRAMES+1)) if args.frames=='all' else [int(f) for f in args.frames.split(',') if f]
    render(main,pocket,portal_image,frames)
