"""Prepare renderer-neutral sources and private Blender raster assets."""
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import yaml

ROOT=Path(__file__).resolve().parent
SOURCE=ROOT.parent/'scene'
CACHE=Path.home()/'Library/Caches/ru-film-assets/blender/do-vesny'
WORKSPACE=ROOT.parents[2]
python=WORKSPACE/'.venv/bin/python'
for script in ['compile_scene.py']:
    subprocess.run([str(python),str(SOURCE/script)],check=True)
subprocess.run([str(python),str(WORKSPACE/'asset-library/tools/objects.py'),'resolve',str(SOURCE/'objects.yaml')],check=True)
subprocess.run([str(python),str(SOURCE/'preflight_story.py')],check=True)
subprocess.run(['node',str(SOURCE/'build_assets.mjs')],check=True)
subprocess.run([str(python),str(SOURCE/'build_sound.py')],check=True)
sys.path.insert(0,str(SOURCE))
from compile_scene import AuthoringLoader
config=yaml.load((ROOT/'render.yaml').read_text(),Loader=AuthoringLoader)
expected='schema engine samples preview_samples device denoise portal_offset_blender_m width height resolution_scale view_transform shadow_jitter sun_energy_scale window_power_w interior_fill_power_w reveal_power_w pocket_power_w'.split()
if set(config)!=set(expected) or config['schema']!='blender-render/1' or config['engine']!='CYCLES' or config['device']!='METAL' or config['view_transform']!='AgX':
    raise ValueError('Unsupported Blender render configuration')
for key in ['samples','preview_samples','width','height']:
    if isinstance(config[key],bool) or not isinstance(config[key],int) or config[key]<1:raise ValueError('Positive integer required: '+key)
if not isinstance(config['denoise'],bool) or len(config['portal_offset_blender_m'])!=3:raise ValueError('Invalid Cycles configuration')
if not 1<=config['resolution_scale']<=2 or not isinstance(config['shadow_jitter'],bool):raise ValueError('Invalid quality settings')
for key in ['sun_energy_scale','window_power_w','interior_fill_power_w','reveal_power_w','pocket_power_w']:
    if not isinstance(config[key],(int,float)) or not 0<=config[key]<=2000:raise ValueError('Invalid light adapter: '+key)
(ROOT/'render.json').write_text(json.dumps(config,indent=2)+'\n')
(CACHE/'anton').mkdir(parents=True,exist_ok=True)
def raster(frame):
    source=SOURCE/f'assets/anton/{frame:03d}.svg'
    target=CACHE/f'anton/{frame+1:04d}.png'
    signature=hashlib.sha256(source.read_bytes()).hexdigest()
    stamp=target.with_suffix('.sha256')
    if not target.exists() or not stamp.exists() or stamp.read_text()!=signature:
        subprocess.run(['rsvg-convert','-o',str(target),str(source)],check=True)
        stamp.write_text(signature)
with ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(raster,range(360)))
print('BLENDER_PREPARED',CACHE)
