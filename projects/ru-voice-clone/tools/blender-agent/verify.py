"""Verify the separate CLI probe and leave the live trial in rendered four-view mode."""
import asyncio
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageStat
from client import call, connect, result_of
from settings import COPY, EVIDENCE, ORIGINAL, REVISION
from trial import settled_capture

async def main():
    trial = json.loads((EVIDENCE/'trial.json').read_text())
    recovery = json.loads((EVIDENCE/'recovery.json').read_text())
    probe = json.loads((EVIDENCE/'cli-probe.json').read_text())
    assert trial['status'] == recovery['status'] == 'passed'
    assert probe['file'] == str(COPY) and probe['frame']==274 and probe['saved_blend'] is False
    with Image.open(EVIDENCE/'cli-probe.png') as image:
        assert image.size == (640,360)
        assert sum(ImageStat.Stat(image.convert('RGB')).stddev)/3 > 15
    report = {'upstream_revision':REVISION, 'calls':[], 'cli_probe':probe}
    async def record(session, name, arguments=None, **kwargs):
        response = await call(session,name,arguments,**kwargs)
        report['calls'].append(response)
        return response
    async with connect() as session:
        report['hierarchy'] = result_of(await record(session,'get_objects_summary'))
        report['missing_dependencies'] = result_of(await record(session,'get_blendfile_summary_missing_files'))
        assert report['missing_dependencies']['missing_files'] == []
        report['final_live_state'] = result_of(await record(session,'execute_blender_code',{'code':f'''
import bpy
assert bpy.data.filepath == {str(COPY)!r}
scene=bpy.context.scene
scene.frame_set(274)
areas=[a for a in bpy.context.window.screen.areas if a.type=='VIEW_3D']
for area in areas:
    area.spaces.active.shading.type='RENDERED'
    area.tag_redraw()
light=bpy.data.objects['Window bounce'].data
result={{'file':bpy.data.filepath,'frame':scene.frame_current,'camera':scene.camera.name,
        'quad_regions':sum(len(a.spaces.active.region_quadviews) for a in areas),
        'energy':light.energy,'color':list(light.color),
        'key_object_dimensions_m':{{o.name:list(o.dimensions) for o in scene.objects if o.name in ('writing_table','door','Anton — animated SVG cutout')}}}}
'''}))
        assert report['final_live_state']['quad_regions']==4
        assert report['final_live_state']['energy']==trial['configuration']['snapshot']['energy']
        assert report['final_live_state']['color']==trial['configuration']['snapshot']['color']
        report['final_capture_settle'] = await settled_capture(session,record,EVIDENCE/'quad-final.png')
    report['original_sha256'] = hashlib.sha256(ORIGINAL.read_bytes()).hexdigest()
    report['original_unchanged'] = report['original_sha256']==trial['original_sha256']
    assert report['original_unchanged']
    report['status']='passed'
    (EVIDENCE/'verification.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps({k:v for k,v in report.items() if k not in ('calls','hierarchy')},indent=2))

if __name__=='__main__':
    asyncio.run(main())
