"""Run with Blender --background --python; originals remain read-only.

Derived licensed GLBs stay outside every source repository. Only inventory
metadata is written to this workspace. Unity base-colour textures are recovered
from material GUID references rather than guessed from numbered FBX names.
"""
import bpy
import hashlib
import json
from pathlib import Path
import re
import argparse
import sys
from mathutils import Vector

parser=argparse.ArgumentParser()
parser.add_argument('--root',default='/Users/iorlas/Workspaces/lifesim-assets/ithappy/Interior_Realistic')
parser.add_argument('--ids',default='')
parser.add_argument('--report',default='lifesim-inventory.json')
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
ROOT = Path(args.root)
CACHE = Path('/private/tmp/ru-film-private-assets') / ROOT.name
REPORT = Path(__file__).resolve().parents[1] / 'catalog' / args.report
CACHE.mkdir(parents=True, exist_ok=True)
guid_paths = {}
for meta in (ROOT/'Textures').rglob('*.meta'):
    match = re.search(r'^guid: (\w+)', meta.read_text(), re.M)
    if match:
        guid_paths[match[1]] = meta.with_suffix('')

def repair_materials():
    for mat in bpy.data.materials:
        source = ROOT / 'Materials' / (mat.name.split('.')[0] + '.mat')
        if not source.exists():
            continue
        text = source.read_text()
        match = re.search(r'_BaseMap:\s*\n\s*m_Texture: \{fileID: \d+, guid: (\w+)', text)
        texture = guid_paths.get(match[1]) if match else None
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        if not bsdf:
            continue
        bsdf.inputs['Roughness'].default_value = 0.8
        if texture and texture.exists():
            image = bpy.data.images.load(str(texture), check_existing=True)
            node = mat.node_tree.nodes.new('ShaderNodeTexImage')
            node.image = image
            mat.node_tree.links.new(node.outputs['Color'], bsdf.inputs['Base Color'])

rows = []
files=sorted((ROOT / 'Meshes').rglob('*.fbx'))
if args.ids:
    wanted=set(args.ids.split(','))
    files=[p for p in files if p.stem in wanted]
    if {p.stem for p in files}!=wanted:
        raise ValueError('Requested mesh missing')
for fbx in files:
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    # Clear per-file materials so same-name slots resolve consistently.
    for mat in list(bpy.data.materials):
        if mat.users == 0:
            bpy.data.materials.remove(mat)
    bpy.ops.import_scene.fbx(filepath=str(fbx))
    repair_materials()
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    corners = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    lo = [min(c[i] for c in corners) for i in range(3)]
    hi = [max(c[i] for c in corners) for i in range(3)]
    target = CACHE / (fbx.stem + '.glb')
    bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB', export_yup=True)
    # Blender uses Z-up, glTF/Godot Y-up. Width/height/depth in metres.
    dimensions = [hi[0]-lo[0], hi[2]-lo[2], hi[1]-lo[1]]
    rows.append({'id':'ithappy.'+fbx.stem,'source':str(fbx),'source_sha256':hashlib.sha256(fbx.read_bytes()).hexdigest(),'private_glb':str(target),'glb_sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'dimensions_m':dimensions,'mesh_count':len(meshes),'triangles':sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes),'material_slots':sorted({s.material.name for o in meshes for s in o.material_slots if s.material}),'license':'ITHappy One-Time Purchase','license_url':'https://ithappystudios.com/one-time-purchase-licence-agreement/','review_status':'unreviewed','redistribute_raw':False})
REPORT.write_text(json.dumps({'source_root':str(ROOT),'private_cache':str(CACHE),'count':len(rows),'assets':rows},indent=2)+'\n')
print('INVENTORY',len(rows),str(REPORT))
