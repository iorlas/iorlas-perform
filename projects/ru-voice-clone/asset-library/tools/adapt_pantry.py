"""Make a non-destructive, articulated variant of the visually selected pantry."""
import bpy
import hashlib
import json
from pathlib import Path
from mathutils import Matrix,Vector

LIB=Path(__file__).resolve().parents[1]
row=next(r for r in json.loads((LIB/'catalog/nas-visual.json').read_text())['assets'] if r['id']=='ithappy.Interior_Realistic.cupboard_006')
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=row['private_glb'])
for obj in [o for o in bpy.context.scene.objects if o.type=='MESH']:
 bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
parts=[o for o in bpy.context.scene.objects if o.type=='MESH']
def bounds(obj):
 points=[obj.matrix_world@Vector(c) for c in obj.bound_box]
 return [min(p[i] for p in points) for i in range(3)],[max(p[i] for p in points) for i in range(3)]
def empty(name,at):
 obj=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(obj);obj.location=at;return obj
root=empty('PantryDesign',Vector((0,0,0)))
hinge=empty('DoorHinge',Vector((.349,-.331,0)))
hinge.parent=root
bpy.context.view_layer.update()
door=[];handles=[]
blocking=[]
for obj in parts:
 low,high=bounds(obj)
 # Front full-height panel above the two drawers, plus its vertical handle.
 is_panel=low[2]>.66 and high[1]<-.29
 is_handle=low[0]<-.25 and low[1]<-.34 and low[2]>1.3 and high[2]<1.7
 if low[0]<-.36 and high[0]>.36 and low[1]>-.33 and high[1]<-.29 and low[2]<.12 and high[2]>2.79: blocking.append(obj)
 matrix=obj.matrix_world.copy();parent=hinge if is_panel or is_handle else root;obj.parent=parent;obj.matrix_parent_inverse=Matrix.Identity(4);obj.matrix_basis=parent.matrix_world.inverted()@matrix
 if is_panel or is_handle:door.append(obj)
 if is_handle:handles.append(obj)
assert len(door)==11 and len(handles)==6,(len(door),len(handles))
all_points=[obj.matrix_world@Vector(c) for obj in parts for c in obj.bound_box]
low=[min(p[i] for p in all_points) for i in range(3)]
high=[max(p[i] for p in all_points) for i in range(3)]
handle_points=[obj.matrix_world@Vector(c) for obj in handles for c in obj.bound_box]
grip=Vector(((min(p.x for p in handle_points)+max(p.x for p in handle_points))/2,min(p.y for p in handle_points),(min(p.z for p in handle_points)+max(p.z for p in handle_points))/2))
contact=empty('GripTarget',grip);contact.parent=hinge;contact.matrix_parent_inverse=Matrix.Identity(4);contact.matrix_basis=hinge.matrix_world.inverted()@Matrix.Translation(grip)
# The source has an empty upper compartment: add two actual shelves in its wood material.
material=next(s.material for p in parts for s in p.material_slots if s.material and 'wood' in s.material.name.lower())
assert len(blocking)==1
for obj in blocking:bpy.data.objects.remove(obj,do_unlink=True)
# The closed source model has a solid front behind its door. Replace that face
# with proper narrow stiles and a top rail so the compartment is actually hollow.
for location,dimensions in [((-.354,-.31,1.45),(.024,.025,2.7)),((.354,-.31,1.45),(.024,.025,2.7)),((0,-.31,2.766),(.73,.025,.072))]:
 bpy.ops.mesh.primitive_cube_add(size=1,location=location)
 frame=bpy.context.object;frame.name='HollowedFrame';frame.dimensions=dimensions
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 frame.data.materials.append(material);matrix=frame.matrix_world.copy();frame.parent=root;frame.matrix_parent_inverse=Matrix.Identity(4);frame.matrix_basis=root.matrix_world.inverted()@matrix
for z in [1.0,1.85]:
 bpy.ops.mesh.primitive_cube_add(size=1,location=(0,.03,z))
 shelf=bpy.context.object;shelf.name='AddedShelf';shelf.dimensions=(.67,.65,.025)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 shelf.data.materials.append(material);matrix=shelf.matrix_world.copy();shelf.parent=root;shelf.matrix_parent_inverse=Matrix.Identity(4);shelf.matrix_basis=root.matrix_world.inverted()@matrix
root.scale=Vector((.75,.75,.75))
target=Path('/Users/iorlas/Library/Caches/ru-film-assets/curated/pantry-door-v1.glb')
target.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_yup=True)
anchor=[(grip.x-(low[0]+high[0])/2)*.75,(grip.z-low[2])*.75,(-grip.y+(low[1]+high[1])/2)*.75]
metadata={'source_asset':row['id'],'source_sha256':row['source_sha256'],'private_glb':str(target),'glb_sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'dimensions_m':[(high[0]-low[0])*.75,(high[2]-low[2])*.75,(high[1]-low[1])*.75],'grip_anchor_m':anchor,'hinge_node':'DoorHinge','grip_node':'GripTarget','adaptation':'Original single door and handle articulated on their right hinge; original two lower drawers retained; solid source front hollowed into a framed compartment; two interior timber shelves added; uniform scale 0.75','surfaces':{'lower_shelf':{'origin_m':[0,(1.0125-low[2])*.75,-.0225],'size_m':[.5025,.4875]},'upper_shelf':{'origin_m':[0,(1.8625-low[2])*.75,-.0225],'size_m':[.5025,.4875]}}}
(LIB/'catalog/pantry-adaptation.json').write_text(json.dumps(metadata,indent=2)+'\n')
print(json.dumps(metadata,indent=2))
