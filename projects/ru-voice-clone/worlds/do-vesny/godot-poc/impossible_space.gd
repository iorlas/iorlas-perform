extends Node

var scene: Node3D
var config: Dictionary
var room_root: Node3D
var destination: World3D
var views: Array=[]
var appearance_materials: Array=[]
var wall_material: ShaderMaterial

func _init(host: Node3D, plan: Dictionary) -> void:
	scene=host
	config=plan
	process_priority=20

func _ready() -> void:
	var viewport := SubViewport.new()
	viewport.name="ImpossibleRoomWorld"
	viewport.world_3d=World3D.new()
	destination=viewport.world_3d
	add_child(viewport)
	room_root=Node3D.new()
	room_root.name="PocketRoom"
	viewport.add_child(room_root)

func install(objects: Dictionary) -> void:
	var look=scene.look_plan.pocket
	var environment := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode=Environment.BG_COLOR
	env.background_color=Color(look.background_color)
	env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color=Color(look.ambient_color)
	env.ambient_light_energy=look.ambient_energy
	env.tonemap_mode=Environment.TONE_MAPPER_LINEAR
	preload("res://look.gd").environment_quality(env,scene.look_plan.quality)
	environment.environment=env
	room_root.add_child(environment)
	var lamp := OmniLight3D.new()
	lamp.position=Vector3(look.light_position_m[0],look.light_position_m[1],look.light_position_m[2])
	lamp.light_color=Color(look.light_color)
	lamp.light_energy=look.light_energy
	lamp.omni_range=look.light_range_m
	lamp.light_size=look.light_size_m
	lamp.shadow_enabled=true
	room_root.add_child(lamp)
	# Door and frame emerge from a flush plaster surface, before contact.
	var door=objects[config.door_object]
	for name in config.appearing_parts:
		var part=door.find_child(name,true,false)
		assert(part!=null,"Missing appearing door part: "+name)
		collect_materials(part)
	var wall=door.find_child("PartitionRightPier",true,false)
	wall_material=wall.get_active_material(0).duplicate()
	wall_material.set_shader_parameter("reveal_role",2.0)
	var patch := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size=Vector3(config.blank_wall.size_m[0],config.blank_wall.size_m[1],config.blank_wall.size_m[2])
	patch.mesh=mesh
	patch.material_override=wall_material
	scene.add_child(patch)
	patch.position=Vector3(config.blank_wall.center_m[0],config.blank_wall.center_m[1],config.blank_wall.center_m[2])
	bind_view(scene.camera,2)

func collect_materials(node: Node) -> void:
	if node is MeshInstance3D:
		for index in range(node.mesh.get_surface_count()):
			var mat=node.get_active_material(index)
			if mat is ShaderMaterial:
				var unique=mat.duplicate()
				unique.set_shader_parameter("reveal_role",1.0)
				node.set_surface_override_material(index,unique)
				appearance_materials.append(unique)
	for child in node.get_children():collect_materials(child)

func bind_view(source: Camera3D, layer: int) -> void:
	var viewport := SubViewport.new()
	viewport.size=Vector2i(1280,720) if layer==2 else Vector2i(640,360)
	viewport.world_3d=destination
	viewport.render_target_update_mode=SubViewport.UPDATE_ALWAYS
	preload("res://look.gd").viewport_quality(viewport,scene.look_plan.quality,layer==2)
	add_child(viewport)
	var camera := Camera3D.new()
	viewport.add_child(camera)
	camera.current=true
	var surface := MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size=Vector2(config.aperture.size_m[0],config.aperture.size_m[1])
	surface.mesh=quad
	surface.layers=layer
	surface.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var material := ShaderMaterial.new()
	material.shader=preload("res://portal.gdshader")
	material.set_shader_parameter("room_view",viewport.get_texture())
	surface.material_override=material
	scene.add_child(surface)
	surface.position=Vector3(config.aperture.center_m[0],config.aperture.center_m[1],config.aperture.center_m[2])
	source.cull_mask=1|layer
	views.append({"source":source,"camera":camera,"surface":surface,"material":material})

func _process(_delta: float) -> void:
	var frame=scene.clock*scene.performance.fps
	var appear=scene.smooth_range(config.appear.f0,config.appear.f1,frame)
	for material in appearance_materials:material.set_shader_parameter("reveal_amount",appear)
	if wall_material:wall_material.set_shader_parameter("reveal_amount",appear)
	for view in views:
		view.camera.global_transform=view.source.global_transform
		view.camera.projection=view.source.projection
		view.camera.fov=view.source.fov
		view.camera.size=view.source.size
		view.material.set_shader_parameter("reveal",scene.door_open_fraction)
		view.surface.visible=scene.door_open_fraction>0.0001
