"""Test file-load recovery, collect image comparisons, and pause previews for a CLI probe."""
import asyncio
import hashlib
import json
from PIL import ImageChops, ImageStat
from client import call, connect, result_of
from settings import COPY, EVIDENCE, ORIGINAL
from trial import viewport_tiles

async def main():
    report = json.loads((EVIDENCE/'trial.json').read_text())
    recovery = {'calls':[]}
    async def record(session, name, arguments=None):
        response = await call(session,name,arguments)
        recovery['calls'].append(response)
        return result_of(response)
    async with connect() as session:
        await record(session,'execute_blender_code',{'code':f'''
import bpy
assert bpy.data.filepath == {str(COPY)!r}
def reopen():
    bpy.ops.wm.open_mainfile(filepath={str(COPY)!r})
bpy.app.timers.register(reopen,first_interval=1)
result={{'reopen_scheduled':True}}
'''})
    await asyncio.sleep(3)
    async with connect() as session:
        recovery['after_reopen'] = await record(session,'execute_blender_code',{'code':f'''
import bpy
assert bpy.data.filepath == {str(COPY)!r}
light = bpy.data.objects['Window bounce'].data
views = [a for a in bpy.context.window.screen.areas if a.type=='VIEW_3D']
result={{'file':bpy.data.filepath,'frame':bpy.context.scene.frame_current,
        'quad_regions':sum(len(a.spaces.active.region_quadviews) for a in views),
        'energy':light.energy,'color':list(light.color)}}
for a in views: a.spaces.active.shading.type='SOLID'
'''})
    assert recovery['after_reopen']['quad_regions']==4
    assert recovery['after_reopen']['energy']==report['configuration']['snapshot']['energy']
    assert recovery['after_reopen']['color']==report['configuration']['snapshot']['color']
    assert hashlib.sha256(ORIGINAL.read_bytes()).hexdigest()==report['original_sha256']
    tiles = {name:viewport_tiles(EVIDENCE/f'quad-rendered-{name}.png') for name in ('before','edited','restored')}
    def differences(a,b):
        return [round(sum(ImageStat.Stat(ImageChops.difference(x,y)).mean)/3,3) for x,y in zip(tiles[a],tiles[b])]
    recovery['image_comparison']={'before_vs_edited':differences('before','edited'),
                                  'before_vs_restored':differences('before','restored')}
    assert max(recovery['image_comparison']['before_vs_edited'])>1
    assert sum(recovery['image_comparison']['before_vs_restored'])<sum(recovery['image_comparison']['before_vs_edited'])
    recovery['status']='passed'
    (EVIDENCE/'recovery.json').write_text(json.dumps(recovery,indent=2)+'\n')
    print(json.dumps(recovery,indent=2))

if __name__=='__main__':
    asyncio.run(main())
