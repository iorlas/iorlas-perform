"""Blender batch conversion with per-file checkpoints. Source assets are read-only.

blender --background --python asset-library/tools/build_nas_catalog.py
Derived licensed files remain in the owner's private cache, outside repositories.
"""
import bpy
from mathutils import Vector
import hashlib
import json
from pathlib import Path
import re
import time
import traceback

LIB=Path(__file__).resolve().parents[1]
CACHE=Path('/Users/iorlas/Library/Caches/ru-film-assets/v1')
JOURNAL=LIB/'catalog/nas-visual.jsonl'
INDEX=LIB/'catalog/nas-visual.json'
inventory=json.loads((LIB/'catalog/nas-inventory.json').read_text())
done={}
if JOURNAL.exists():
    for line in JOURNAL.read_text().splitlines():
        try:
            row=json.loads(line)
            if row.get('status')=='converted' and Path(row['private_glb']).is_file():
                done[row['id']]=row
        except (ValueError,KeyError):
            pass
rows=[]
if INDEX.exists():
    for row in json.loads(INDEX.read_text()).get('assets',[]):
        if row.get('status')=='converted' and Path(row['private_glb']).is_file():
            done[row['id']]=row  # keep atlas/PBR recovery metadata on resume
started=time.time()
for pack in inventory['packs']:
    root=Path(pack['root'])
    target_dir=CACHE/pack['pack']
    target_dir.mkdir(parents=True,exist_ok=True)
    textures={}
    for meta in (root/'Textures').rglob('*.meta'):
        match=re.search(r'^guid: (\w+)',meta.read_text(),re.M)
        if match:
            textures[match[1]]=meta.with_suffix('')
    materials={}
    for source in (root/'Materials').rglob('*.mat'):
        text=source.read_text()
        texture=re.search(r'_(?:BaseMap|MainTex):\s*\n\s*m_Texture: \{fileID: \d+, guid: (\w+)',text)
        tint=re.search(r'_(?:BaseColor|Color): \{r: ([\d.]+), g: ([\d.]+), b: ([\d.]+), a: ([\d.]+)',text)
        materials[source.stem]=(textures.get(texture[1]) if texture else None,[float(x) for x in tint.groups()] if tint else [1,1,1,1])
    for relative in pack['files']:
        source=root/relative
        category=source.parent.name
        identity='ithappy.'+pack['pack']+'.'+source.stem
        if identity in done:
            rows.append(done[identity])
            continue
        row={'id':identity,'name':source.stem,'pack':pack['pack'],'category':category,'source':str(source),'license':'ITHappy One-Time Purchase','license_url':'https://ithappystudios.com/one-time-purchase-licence-agreement/','redistribute_raw':False,'semantic_status':'not-yet-classified'}
        try:
            # Read/hash before using the file; never rename or modify NAS originals.
            content_hash=hashlib.sha256(source.read_bytes()).hexdigest()
            row['source_sha256']=content_hash
            output=target_dir/(source.stem+'-'+content_hash[:12]+'.glb')
            bpy.ops.object.select_all(action='SELECT')
            bpy.ops.object.delete(use_global=False)
            for mesh in list(bpy.data.meshes):
                if mesh.users==0:
                    bpy.data.meshes.remove(mesh)
            for material in list(bpy.data.materials):
                if material.users==0:
                    bpy.data.materials.remove(material)
            bpy.ops.import_scene.fbx(filepath=str(source))
            if pack['pack']=='Office_2':
                for obj in bpy.context.scene.objects:
                    if obj.type=='MESH' and not obj.data.materials:
                        shared=bpy.data.materials.get('Color') or bpy.data.materials.new('Color')
                        obj.data.materials.append(shared)
            for material in bpy.data.materials:
                name=re.sub(r'\.\d+$','',material.name)
                if name not in materials:
                    continue
                texture,tint=materials[name]
                material.use_nodes=True
                bsdf=material.node_tree.nodes.get('Principled BSDF')
                if bsdf is None:
                    continue
                bsdf.inputs['Roughness'].default_value=.8
                bsdf.inputs['Metallic'].default_value=.65 if 'metal_' in name.lower() else 0.0
                bsdf.inputs['Base Color'].default_value=tint
                if texture and texture.is_file():
                    node=material.node_tree.nodes.new('ShaderNodeTexImage')
                    node.image=bpy.data.images.load(str(texture),check_existing=True)
                    material.node_tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
            meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
            corners=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
            if not corners:
                raise ValueError('No mesh geometry')
            low=[min(c[i] for c in corners) for i in range(3)]
            high=[max(c[i] for c in corners) for i in range(3)]
            temp=output.with_suffix('.partial.glb')
            bpy.ops.export_scene.gltf(filepath=str(temp),export_format='GLB',export_yup=True,export_cameras=False,export_lights=False)
            temp.replace(output)
            row.update(status='converted',private_glb=str(output),glb_sha256=hashlib.sha256(output.read_bytes()).hexdigest(),dimensions_m=[high[0]-low[0],high[2]-low[2],high[1]-low[1]],mesh_count=len(meshes),triangles=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes),material_slots=sorted({slot.material.name for o in meshes for slot in o.material_slots if slot.material}),source_bytes=source.stat().st_size)
        except Exception as error:
            row.update(status='failed',error=str(error))
            traceback.print_exc()
        rows.append(row)
        with JOURNAL.open('a') as stream:
            stream.write(json.dumps(row)+'\n')
        if len(rows)%25==0:
            INDEX.write_text(json.dumps({'assets':rows,'complete':False,'expected':sum(len(p['files']) for p in inventory['packs'])},indent=2)+'\n')
            print('CATALOG_PROGRESS',len(rows),'elapsed',round(time.time()-started),flush=True)
INDEX.write_text(json.dumps({'assets':rows,'complete':True,'expected':sum(len(p['files']) for p in inventory['packs']),'elapsed_seconds':time.time()-started},indent=2)+'\n')
print('CATALOG_COMPLETE',len(rows),'failed',sum(r['status']!='converted' for r in rows),flush=True)
