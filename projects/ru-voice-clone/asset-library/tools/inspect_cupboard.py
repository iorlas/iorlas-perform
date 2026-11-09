import bpy
import json
from pathlib import Path
from mathutils import Vector

root=Path(__file__).resolve().parents[1]
row=next(r for r in json.loads((root/'catalog/nas-visual.json').read_text())['assets'] if r['id']=='ithappy.Interior_Realistic.cupboard_006')
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=row['private_glb'])
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
for obj in meshes:
 bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
parts=[]
for obj in [o for o in bpy.context.scene.objects if o.type=='MESH']:
 corners=[obj.matrix_world@Vector(c) for c in obj.bound_box]
 low=[min(v[i] for v in corners) for i in range(3)];high=[max(v[i] for v in corners) for i in range(3)]
 parts.append({'name':obj.name,'low_xyz':low,'high_xyz':high,'vertices':len(obj.data.vertices)})
(root/'reviews/cupboard-006-components.json').write_text(json.dumps(parts,indent=2)+'\n')
print(json.dumps(parts,indent=2))
