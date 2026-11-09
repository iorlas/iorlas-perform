"""Prepare explicit architectural variants and a finished original radiator mesh."""
import bpy
import bmesh
import hashlib
import json
import math
from pathlib import Path
from mathutils import Matrix,Vector

LIB=Path(__file__).resolve().parents[1]
rows={r['id']:r for r in json.loads((LIB/'catalog/nas-visual.json').read_text())['assets']}
OUT=Path('/Users/iorlas/Library/Caches/ru-film-assets/curated')
OUT.mkdir(parents=True,exist_ok=True)
reports={}
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def load(identity):
 clear();bpy.ops.import_scene.gltf(filepath=rows[identity]['private_glb'])
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH']
 pts=[o.matrix_world@Vector(c) for o in objs for c in o.bound_box]
 lo=Vector([min(v[i] for v in pts) for i in range(3)]);hi=Vector([max(v[i] for v in pts) for i in range(3)])
 center=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
 for o in objs:
  matrix=o.matrix_world.copy()
  for v in o.data.vertices:v.co=matrix@v.co-center
  o.parent=None;o.matrix_world=Matrix.Identity(4)
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join()
 return objs[0],hi-lo
def export(key,source,notes,planar=False):
 target=OUT/(key+'.glb');bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_yup=True)
 objs=[o for o in bpy.context.scene.objects if o.type=='MESH'];pts=[o.matrix_world@Vector(c) for o in objs for c in o.bound_box]
 lo=[min(v[i] for v in pts) for i in range(3)];hi=[max(v[i] for v in pts) for i in range(3)]
 reports[key]={'private_glb':str(target),'glb_sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'source_asset':source,'adaptation':notes,'dimensions_m':[hi[0]-lo[0],hi[2]-lo[2],hi[1]-lo[1]],'planar_axes':['y'] if planar else []}

wall_id='ithappy.Interior_Realistic.wall_003'
for key,width,hole in [('north-wall-v1',8,True),('west-wall-v1',4.5,False)]:
 obj,dims=load(wall_id)
 for vertex in obj.data.vertices:
  vertex.co.x*=width/dims.x;vertex.co.y*=.16/dims.y;vertex.co.z*=3.2/dims.z
 paint=bpy.data.materials.new('Winter plaster');paint.use_nodes=True
 shader=paint.node_tree.nodes.get('Principled BSDF');shader.inputs['Base Color'].default_value=(.37,.47,.46,1);shader.inputs['Metallic'].default_value=0;shader.inputs['Roughness'].default_value=1
 obj.data.materials.clear();obj.data.materials.append(paint)
 if hole:
  bpy.ops.mesh.primitive_cube_add(size=1,location=(-1.55,0,1.733))
  cut=bpy.context.object;cut.dimensions=(1.13,.8,1.38)
  bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
  bpy.context.view_layer.objects.active=obj
  modifier=obj.modifiers.new('Real window opening','BOOLEAN');modifier.operation='DIFFERENCE';modifier.object=cut
  bpy.ops.object.modifier_apply(modifier=modifier.name);bpy.data.objects.remove(cut,do_unlink=True)
 export(key,wall_id,'Dimensioned room panel from the owned wall mesh; real Boolean window aperture' if hole else 'Dimensioned side-wall panel from the owned wall mesh')

floor_id='ithappy.Interior_Realistic.floor_002'
obj,dims=load(floor_id)
tiles=[]
for x in [-2,2]:
 for y in [-2,2]:
  tile=obj.copy();tile.data=obj.data.copy();bpy.context.collection.objects.link(tile);tile.location=Vector((x,y,0));tiles.append(tile)
bpy.data.objects.remove(obj,do_unlink=True)
bpy.ops.object.select_all(action='DESELECT')
for obj in tiles:obj.select_set(True)
bpy.context.view_layer.objects.active=tiles[0];bpy.ops.object.join()
obj=tiles[0];bpy.ops.object.transform_apply(location=True,rotation=False,scale=False)
bm=bmesh.new();bm.from_mesh(obj.data)
for y,normal in [(3,(0,1,0)),(-3,(0,-1,0))]:
 bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),plane_co=(0,y,0),plane_no=normal,clear_outer=True,clear_inner=False)
bm.to_mesh(obj.data);bm.free()
export('timber-floor-v1',floor_id,'Four original 4m timber tiles joined and trimmed to 8×6m; UV scale retained, not stretched',True)

window_id='ithappy.Interior_Realistic.window_002'
obj,dims=load(window_id)
for vertex in obj.data.vertices:vertex.co*=.78
for mat in obj.data.materials:
 if mat and 'glass' in mat.name.lower():
  mat.use_nodes=True;shader=mat.node_tree.nodes.get('Principled BSDF')
  shader.inputs['Base Color'].default_value=(.55,.75,.83,.18);shader.inputs['Alpha'].default_value=.18
  mat.surface_render_method='DITHERED'
export('cross-window-v1',window_id,'Uniform scale 0.78; glass made translucent for the real wall aperture')

# Purpose-built cast-iron radiator replaces the nine rectangular blockout bars.
# No matching old sectional radiator was identified in the reviewed pack categories.
clear()
def material(name,color,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 shader=m.node_tree.nodes.get('Principled BSDF');shader.inputs['Base Color'].default_value=(*color,1);shader.inputs['Metallic'].default_value=metal;shader.inputs['Roughness'].default_value=.7
 return m
enamel=material('Aged cream enamel',(.58,.61,.52));steel=material('Valve steel',(.22,.28,.25),.45)
def cylinder(name,location,radius,depth,rotation=(0,0,0),mat=None):
 bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=radius,depth=depth,location=location,rotation=rotation)
 o=bpy.context.object;o.name=name;o.data.materials.append(mat or enamel)
 return o
for x in [(-.60+i*.15) for i in range(9)]:
 for y in [-.045,.045]:
  cylinder('Cast iron upright',(x,y,.34),.042,.54)
 for z in [.075,.605]:
  cylinder('Rounded section header',(x,0,z),.047,.16,(math.pi/2,0,0))
for z in [.075,.605]:cylinder('Manifold',(0,0,z),.025,1.38,(0,math.pi/2,0))
cylinder('Valve body',(.755,0,.605),.041,.10,(0,math.pi/2,0),steel)
cylinder('Valve spindle',(.755,0,.67),.013,.10,mat=steel)
cylinder('Valve wheel',(.755,0,.72),.056,.018,mat=steel)
export('sectional-radiator-v1','project-authored','Nine paired rounded cast-iron sections, two manifolds and an accessible valve; original authored baseline, not a NAS asset')
(LIB/'catalog/room-adaptations.json').write_text(json.dumps(reports,indent=2)+'\n')
print('ROOM_VARIANTS',len(reports))
