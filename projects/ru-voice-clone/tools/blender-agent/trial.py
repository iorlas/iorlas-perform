"""Exercise real Lab MCP on the copied scene; persist evidence and restore artistic edits."""
import asyncio
import hashlib
import json
import time
from datetime import datetime, timezone
from PIL import Image, ImageChops, ImageStat
from client import call, connect, result_of
from settings import CACHE, COPY, EVIDENCE, ORIGINAL, REVISION

CONFIGURE = '''
import bpy
from mathutils import Vector
assert bpy.data.filepath == EXPECTED_COPY, bpy.data.filepath
s = bpy.context.scene
light = bpy.data.objects['Window bounce'].data
snapshot = {'energy': light.energy, 'color': list(light.color), 'frame': s.frame_current,
            'preview_samples': s.cycles.preview_samples, 'device': s.cycles.device}
bpy.app.driver_namespace['lab_trial_snapshot'] = snapshot
prefs = bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type = 'METAL'
prefs.get_devices()
for device in prefs.devices:
    device.use = device.type == 'METAL'
s.cycles.device = 'GPU'
s.cycles.preview_samples = 8
s.cycles.use_preview_denoising = True
s.frame_set(274)
focus = Vector((-.25, .25, 1.1))
views = []
for area in bpy.context.window.screen.areas:
    if area.type != 'VIEW_3D': continue
    space = area.spaces.active
    assert len(space.region_quadviews) == 4
    space.overlay.show_overlays = False
    space.show_region_toolbar = False
    space.clip_end = 40
    space.camera = s.camera
    for i, v in enumerate(space.region_quadviews):
        v.lock_rotation = False
        v.show_sync_view = False
        v.use_box_clip = False
        v.view_location = focus
        v.view_distance = 6
        if i == 0:
            v.view_rotation = Vector((0,0,-1)).to_track_quat('-Z','Y')
            v.view_perspective = 'ORTHO'
        elif i in (1,2):
            eye = focus + Vector(((-5 if i == 1 else 5), -5, 3))
            v.view_rotation = (focus-eye).to_track_quat('-Z','Y')
            v.view_perspective = 'PERSP'
        else:
            v.view_perspective = 'CAMERA'
            v.view_camera_zoom = 0
        views.append({'index':i, 'perspective':v.view_perspective, 'locked':v.lock_rotation})
    space.shading.type = 'RENDERED'
    area.tag_redraw()
result = {'snapshot':snapshot, 'views':views, 'frame':s.frame_current,
          'engine':s.render.engine, 'version':bpy.app.version_string,
          'objects':len(s.objects), 'metal_devices':[d.name for d in prefs.devices if d.use],
          'image_paths':[bpy.path.abspath(i.filepath) for i in bpy.data.images if i.filepath]}
'''

RESTORE_LIGHT = '''
import bpy
snapshot = bpy.app.driver_namespace['lab_trial_snapshot']
light = bpy.data.objects['Window bounce'].data
light.energy = snapshot['energy']
light.color = snapshot['color']
for area in bpy.context.window.screen.areas: area.tag_redraw()
result = {'energy':light.energy,'color':list(light.color), 'frame':bpy.context.scene.frame_current}
'''

def viewport_tiles(path):
    """Ignore UI text/progress icons. The trial uses the saved Layout proportions."""
    with Image.open(path) as image:
        w,h = image.size
        tiles = []
        for x0,y0,x1,y1 in ((.03,.08,.39,.43),(.43,.08,.79,.43),
                             (.03,.50,.39,.85),(.43,.50,.79,.85)):
            tiles.append(image.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h))).convert('RGB').resize((160,100)))
        return tiles

async def settled_capture(session, record, path):
    """Require nonempty and stable viewports; a successful tool result isn't visual readiness."""
    started = time.monotonic()
    previous = None
    observations = []
    while time.monotonic()-started < 150:
        await asyncio.sleep(5)
        result_of(await record(session, 'get_screenshot_of_window_as_image',
            {'size_limit_in_bytes':2500000}, image_path=path))
        tiles = viewport_tiles(path)
        spreads = [round(sum(ImageStat.Stat(t).stddev)/3,2) for t in tiles]
        differences = ([round(sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3,3)
                        for a,b in zip(tiles,previous)] if previous else None)
        observations.append({'after_seconds':round(time.monotonic()-started,2),
                             'stddev':spreads,'mean_absolute_change':differences})
        print(json.dumps({'capture':str(path),'convergence':observations[-1]}),flush=True)
        if differences and min(spreads)>8 and max(differences)<1.2:
            return observations
        previous = tiles
    raise RuntimeError(f'Four rendered views did not converge: {observations}')

async def main():
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    session_info = json.loads((CACHE / 'session.json').read_text())
    report = {'started_utc':datetime.now(timezone.utc).isoformat(), 'upstream_revision':REVISION,
              'original_sha256':session_info['original_sha256'], 'copy':str(COPY), 'calls':[]}
    async def record(session, name, arguments=None, **kwargs):
        response = await call(session, name, arguments, **kwargs)
        report['calls'].append(response)
        save_report()
        print(json.dumps({'tool':name,'seconds':response['seconds'],'is_error':response['is_error']}), flush=True)
        return response
    async def execute(session, code):
        return result_of(await record(session, 'execute_blender_code', {'code':code}))
    def save_report():
        temp = EVIDENCE / 'trial.json.tmp'
        temp.write_text(json.dumps(report, indent=2)+'\n')
        temp.replace(EVIDENCE / 'trial.json')
    try:
        async with connect() as session:
            report['tools'] = [t.name for t in (await session.list_tools()).tools]
            for name in ('get_blendfile_summary_datablocks','get_blendfile_summary_missing_files','get_screenshot_of_window_as_json'):
                result_of(await record(session, name))
            report['configuration'] = await execute(session, 'EXPECTED_COPY = '+repr(str(COPY))+'\n'+CONFIGURE)
            report['before_settle'] = await settled_capture(session, record, EVIDENCE/'quad-rendered-before.png')
            report['live_edit'] = await execute(session, '''
import bpy
light=bpy.data.objects['Window bounce'].data
light.energy *= 3
light.color = (1,.45,.12)
for area in bpy.context.window.screen.areas: area.tag_redraw()
result={'energy':light.energy,'color':list(light.color)}
''')
            report['edited_settle'] = await settled_capture(session, record, EVIDENCE/'quad-rendered-edited.png')
            report['restored'] = await execute(session, RESTORE_LIGHT)
            assert report['restored']['energy'] == report['configuration']['snapshot']['energy']
            assert report['restored']['color'] == report['configuration']['snapshot']['color']
            report['restored_settle'] = await settled_capture(session, record, EVIDENCE/'quad-rendered-restored.png')
            for frame in (172,274):
                report[f'frame_{frame}'] = await execute(session, f'''
import bpy
bpy.context.scene.frame_set({frame})
result={{'frame':bpy.context.scene.frame_current,'camera':bpy.context.scene.camera.name,
        'quad_regions':sum(len(a.spaces.active.region_quadviews) for a in bpy.context.window.screen.areas if a.type=='VIEW_3D')}}
''')
                assert report[f'frame_{frame}']['quad_regions'] == 4
            failed = await record(session, 'execute_blender_code', {'code':'raise RuntimeError("intentional_lab_trial_failure")'})
            report['controlled_error_observed'] = 'intentional_lab_trial_failure' in json.dumps(failed)
            assert report['controlled_error_observed']
            report['recovered'] = await execute(session, 'import bpy\nresult={"frame":bpy.context.scene.frame_current,"file":bpy.data.filepath}')
            # Save only the copied workspace; the temporary light experiment is already restored.
            await execute(session, 'import bpy\nbpy.ops.wm.save_as_mainfile(filepath='+repr(str(COPY))+')\nresult={"saved":bpy.data.filepath}')
        async with connect() as session:
            report['reconnected'] = result_of(await record(session, 'get_blendfile_summary_path_info'))
        report['original_unchanged'] = hashlib.sha256(ORIGINAL.read_bytes()).hexdigest() == report['original_sha256']
        assert report['original_unchanged']
        report['status'] = 'passed'
    except BaseException as error:
        report['status'] = 'failed'
        report['error'] = repr(error)
        # A cancelled/failed request may have taken effect. Always attempt a fresh-session restore.
        try:
            async with connect() as session:
                report['cleanup_restore'] = await execute(session, RESTORE_LIGHT)
        except BaseException as cleanup_error:
            report['cleanup_error'] = repr(cleanup_error)
        raise
    finally:
        report['finished_utc'] = datetime.now(timezone.utc).isoformat()
        save_report()

if __name__ == '__main__':
    asyncio.run(main())
