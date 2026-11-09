"""Private architectural variants for the exterior-wall/pocket-space staging."""
import hashlib
import json
from pathlib import Path
import bpy
import bmesh
from mathutils import Matrix, Vector

LIB=Path(__file__).resolve().parents[1]
OUT=Path.home()/'Library/Caches/ru-film-assets/curated'
rows=[]

def clear():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)

def load_base(identity):
    record=json.loads((LIB/'baselines'/f'{identity}.json').read_text())
    bpy.ops.import_scene.gltf(filepath=record['private_glb'])
    objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
    bpy.context.view_layer.update()
    points=[o.matrix_world@v.co for o in objects for v in o.data.vertices]
    low=Vector([min(v[i] for v in points) for i in range(3)])
    high=Vector([max(v[i] for v in points) for i in range(3)])
    center=Vector(((low.x+high.x)/2,(low.y+high.y)/2,low.z))
    for obj in objects:
        matrix=obj.matrix_world.copy()
        for vertex in obj.data.vertices:vertex.co=matrix@vertex.co-center
        obj.parent=None;obj.matrix_world=Matrix.Identity(4)
    return objects,record

def clip(obj, axis, value, positive):
    mesh=bmesh.new();mesh.from_mesh(obj.data)
    point=[0,0,0];point[axis]=value
    normal=[0,0,0];normal[axis]=1 if positive else -1
    bmesh.ops.bisect_plane(mesh,geom=list(mesh.verts)+list(mesh.edges)+list(mesh.faces),plane_co=point,plane_no=normal,clear_outer=True,clear_inner=False)
    mesh.to_mesh(obj.data);mesh.free()

def material(name,color,roughness=1):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    node=mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Roughness'].default_value=roughness
    return mat

def box(name,at,size,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(at[0],-at[2],at[1]))
    obj=bpy.context.object;obj.name=name;obj.dimensions=(size[0],size[2],size[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.data.materials.append(mat)
    return obj

def export(identity,name,analogy,features,source=None,planar=False):
    objects=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.vertices)>0]
    for obj in list(bpy.context.scene.objects):
        if obj.type=='MESH' and not len(obj.data.vertices):bpy.data.objects.remove(obj,do_unlink=True)
    bpy.context.view_layer.update()
    points=[o.matrix_world@v.co for o in objects for v in o.data.vertices]
    low=[min(v[i] for v in points) for i in range(3)];high=[max(v[i] for v in points) for i in range(3)]
    origin=[(low[0]+high[0])/2,low[2],-(low[1]+high[1])/2]
    target=OUT/(identity+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_yup=True)
    row={'id':identity,'kind':'environment' if not planar else 'floor','name':name,'aliases':[name.lower(),*features], 'features':features,'appearance':{'description':name,'analogy':analogy,'materials':'Source timber/plaster with authored architectural geometry' if source else 'Authored snow, paving, asphalt and facade materials','condition':'Winter apartment/street'},'dimensions_m':[high[0]-low[0],high[2]-low[2],high[1]-low[1]],'private_glb':str(target),'glb_sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'pivot':'bottom_center','front':'+Z','color_slots':[],'planar_axes':['y'] if planar else [],'review_status':'candidate','review':{'by':'session','owner_approved':False,'authority':'User requested street behind the exterior wall and impossible room, 2026-11-09'},'provenance':source['provenance'] if source else {'author':'Project-authored geometry','source':'asset-library/tools/build_impossible_set.py','license':'project-owned'},'architecture':{'world_origin_m':origin}}
    rows.append(row)

clear();objects,source=load_base('film.timber-floor.v1')
for obj in list(objects):
    south=obj.copy();south.data=obj.data.copy();bpy.context.collection.objects.link(south)
    clip(obj,0,.04,True);clip(obj,1,2.25,True)
    clip(south,0,.04,False);clip(south,1,-.40,True)
export('film.exterior-floor.v1','L-shaped apartment timber floor','An apartment floor ending at an exterior corner: no floor occupies the street behind the mysterious door',['timber','planks','exterior-cutout'],source,True)

clear();objects,source=load_base('film.north-wall.v1')
for obj in objects:clip(obj,0,.2,True)
export('film.exterior-window-wall.v1','Short exterior wall with existing window aperture','A window wall ending at the apartment exterior corner; street continues beyond it',['plaster','window-aperture','exterior-corner'],source)

clear();objects,source=load_base('film.timber-floor.v1')
for obj in objects:
    clip(obj,0,.2,False);clip(obj,0,4,True)
    clip(obj,1,-.2,False);clip(obj,1,2.17,True)
cream=material('Pocket room plaster',(.48,.43,.33),.93)
box('PocketBackWall',(2.1,1.6,-2.23),(3.96,3.2,.12),cream)
box('PocketSideWall',(.14,1.6,-.985),(.12,3.2,2.49),cream)
box('PocketEastWall',(4.06,1.6,-.985),(.12,3.2,2.49),cream)
box('PocketCeiling',(2.1,3.23,-.985),(4.04,.06,2.49),cream)
export('film.pocket-shell.v1','Warm room shell in a separate render space','A floor, three plaster walls and ceiling; this geometry exists only in the portal destination World3D',['timber','plaster','separate-space'],source)

clear()
snow=material('Winter snow',(.69,.76,.77),.95)
paving=material('Cold pavement',(.22,.25,.26),.92)
road=material('Asphalt',(.075,.085,.09),.96)
stone=material('Distant stucco',(.24,.29,.31),.92)
glass=material('Dark street windows',(.07,.12,.15),.35)
box('StreetNorth',(-6,-.3,-9),(28,.28,13),snow)
box('StreetBehindImpossibleDoor',(8,-.3,-1.1),(15.6,.28,2.7),snow)
box('Pavement',(-2,-.13,-3.0),(24,.1,.9),paving)
box('SnowKerb',(-2,-.13,-3.55),(24,.17,.12),snow)
box('Road',(-2,-.24,-5.4),(24,.08,3.5),road)
for x,height in [(-6,5.2),(0,6.1),(6,4.7)]:
    box('OppositeFacade',(x,height/2-.2,-9.8),(5.6,height,2.0),stone)
    for column in [-1.8,-.6,.6,1.8]:
        for level in [.9,2.3,3.7]:
            box('FacadeWindow',(x+column,level,-8.78),(.65,.8,.025),glass)
export('film.winter-street.v1','Snowy pavement and opposite apartment facades','Snow-covered ground directly behind the exterior wall, a kerb/asphalt lane and repeated windows on the opposite street',['snow','pavement','road','opposite-facades'])
(LIB/'catalog/impossible-set-candidates.json').write_text(json.dumps({'assets':rows},indent=2)+'\n')
print('IMPOSSIBLE_SET_COMPLETE',len(rows))
