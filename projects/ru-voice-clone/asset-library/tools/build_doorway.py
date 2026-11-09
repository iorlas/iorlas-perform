"""Author an architectural doorway/partition; never modify the saved pantry.

Run with Blender --background --python. Geometry stays in the private cache.
Coordinates in this recipe are room coordinates (Godot metres); to_b converts
them to Blender axes. The actual hand contact remains (0.42, 1.142134, 0.47).
"""
import hashlib
import json
from pathlib import Path

import bpy
from mathutils import Vector

LIB = Path(__file__).resolve().parents[1]
OUT = Path.home() / 'Library/Caches/ru-film-assets/curated/room-doorway-v1.glb'
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)


def to_b(p):
    return Vector((p[0], -p[2], p[1]))


def material(name, color, roughness=.7, metal=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Roughness'].default_value = roughness
    node.inputs['Metallic'].default_value = metal
    return mat


plaster = material('Lime plaster', (.48, .49, .43), .92)
trim = material('Ivory painted wood', (.63, .59, .47), .55)
paint = material('Sage painted door', (.22, .29, .25), .58)
panel = material('Recessed sage panels', (.18, .24, .21), .68)
brass = material('Aged brass hardware', (.39, .28, .12), .32, .72)


def box(name, at, size, mat, bevel=.008, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=to_b(at))
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = (size[0], size[2], size[1])
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        modifier = obj.modifiers.new('Soft manufactured edges', 'BEVEL')
        modifier.width = bevel
        modifier.segments = 3
        bpy.ops.object.modifier_apply(modifier=modifier.name)
        modifier = obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    if parent:
        world = obj.matrix_world.copy()
        obj.parent = parent
        obj.matrix_world = world
    return obj


# An L partition joins the existing north wall. A real 1.04m x 2.32m
# aperture opens into the existing north-east portion of the apartment.
box('PartitionLeftJamb', (.185, 1.6, .28), (.13, 3.2, .16), plaster)
box('PartitionRightPier', (2.67, 1.6, .28), (2.76, 3.2, .16), plaster)
box('PartitionLintel', (.77, 2.76, .28), (1.04, .88, .16), plaster)
box('RoomReturnWall', (.12, 1.6, -.985), (.16, 3.2, 2.69), plaster)
box('DoorTrimLeft', (.277, 1.165, .382), (.075, 2.33, .075), trim, .005)
box('DoorTrimRight', (1.263, 1.165, .382), (.075, 2.33, .075), trim, .005)
box('DoorTrimHead', (.77, 2.305, .382), (1.06, .08, .075), trim, .005)
box('Threshold', (.77, .012, .28), (1.04, .024, .30), trim, .003)
box('MainRoomSkirting', (.025, .055, -.985), (.035, .11, 2.69), trim, .004)
box('AdjoiningSkirting', (2.67, .055, .175), (2.76, .11, .035), trim, .004)

bpy.ops.object.empty_add(location=to_b((1.24, 0, .38)))
hinge = bpy.context.object
hinge.name = 'DoorHinge'
bpy.context.view_layer.update()
box('FullHeightDoor', (.77, 1.125, .38), (.94, 2.23, .055), paint, .009, hinge)
for y, height in [(.54, .71), (1.62, .83)]:
    box('InsetPanel', (.77, y, .410), (.69, height, .009), panel, .005, hinge)
    for x in [.411, 1.129]:
        box('PanelBeading', (x, y, .418), (.018, height+.04, .012), trim, .003, hinge)
    for edge in [y-height/2-.01, y+height/2+.01]:
        box('PanelBeading', (.77, edge, .418), (.736, .018, .012), trim, .003, hinge)
box('HandleBackplate', (.48, 1.1421341658, .426), (.04, .16, .014), brass, .008, hinge)
box('LeverStem', (.48, 1.1421341658, .45), (.024, .024, .048), brass, .008, hinge)
box('BrassLever', (.42, 1.1421341658, .47), (.15, .023, .025), brass, .008, hinge)
for y in [.27, 1.12, 1.98]:
    box('RightHinge', (1.24, y, .413), (.024, .075, .03), brass, .006, hinge)
bpy.ops.object.empty_add(location=to_b((.42, 1.1421341658, .47)))
grip = bpy.context.object
grip.name = 'GripTarget'
world = grip.matrix_world.copy()
grip.parent = hinge
grip.matrix_world = world

bpy.context.view_layer.update()
points = [o.matrix_world @ Vector(c) for o in bpy.context.scene.objects if o.type == 'MESH' for c in o.bound_box]
lo = [min(p[i] for p in points) for i in range(3)]
hi = [max(p[i] for p in points) for i in range(3)]
origin = [(lo[0]+hi[0])/2, lo[2], -(lo[1]+hi[1])/2]
OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format='GLB', export_yup=True)
row = {
    'id': 'film.room-doorway.v1', 'kind': 'doorway',
    'name': 'Panelled apartment doorway in an L partition',
    'aliases': ['door', 'interior door', 'partition', 'adjoining room'],
    'features': ['right-hinge', 'left-handle', 'full-height-door', 'real-aperture', 'room-return-wall'],
    'appearance': {'description': 'Full-height sage panelled door in a thick lime-plaster L partition, ivory architraves, aged brass lever and skirting.', 'analogy': 'A traditional apartment doorway leading into a furnished adjoining room, rather than a freestanding cabinet.', 'materials': 'Lime plaster, painted timber, aged brass', 'condition': 'Maintained older apartment; softened edges'},
    'dimensions_m': [hi[0]-lo[0], hi[2]-lo[2], hi[1]-lo[1]],
    'private_glb': str(OUT), 'glb_sha256': hashlib.sha256(OUT.read_bytes()).hexdigest(),
    'pivot': 'bottom_center', 'front': '+Z', 'color_slots': [],
    'review_status': 'candidate',
    'review': {'by': 'session', 'owner_approved': False, 'authority': 'User requested a door in a wall and credible room depth, 2026-11-09'},
    'provenance': {'author': 'Project-authored geometry', 'source': 'asset-library/tools/build_doorway.py', 'license': 'project-owned'},
    'anchors': {'handle_closed_m': [.42-origin[0], 1.1421341658, .47-origin[2]]},
    'hinge_node': 'DoorHinge', 'grip_node': 'GripTarget',
    'architecture': {'room_origin_m': origin, 'opening_world_m': {'x': [.25, 1.29], 'y': [0, 2.32], 'z': .28}, 'adjoining_room_bounds_m': [[.20, 0, -2.17], [4, 3.2, .20]], 'ceiling': 'Open cutaway for inspection; exterior walls retain physical shadows'}
}
(LIB/'catalog/doorway-candidate.json').write_text(json.dumps(row, indent=2)+'\n')
print('DOORWAY_COMPLETE', json.dumps({'origin': origin, 'dimensions': row['dimensions_m']}))
