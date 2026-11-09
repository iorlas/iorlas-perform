extends RefCounted

const SURFACE = preload("res://surface.gdshader")
const GLASS = preload("res://window.gdshader")

static func install(scene: Node3D, objects: Dictionary) -> void:
	var plan=JSON.parse_string(FileAccess.get_file_as_string("res://look.json"))
	var world := WorldEnvironment.new()
	world.name="WinterSky"
	var env := Environment.new()
	env.background_mode=Environment.BG_SKY
	var sky := Sky.new()
	var atmosphere := ProceduralSkyMaterial.new()
	atmosphere.sky_top_color=Color(plan.sky.top)
	atmosphere.sky_horizon_color=Color(plan.sky.horizon)
	atmosphere.ground_bottom_color=Color(plan.sky.ground)
	atmosphere.ground_horizon_color=Color(plan.sky.horizon)
	atmosphere.sky_curve=0.22
	atmosphere.sun_angle_max=2.2
	sky.sky_material=atmosphere
	env.sky=sky
	env.ambient_light_source=Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy=plan.sky.ambient_energy
	env.tonemap_mode=Environment.TONE_MAPPER_FILMIC
	world.environment=env
	scene.add_child(world)
	var sun := DirectionalLight3D.new()
	sun.name="WinterSun"
	sun.rotation_degrees=Vector3(plan.sun.rotation_deg[0],plan.sun.rotation_deg[1],plan.sun.rotation_deg[2])
	sun.light_color=Color(plan.sun.color)
	sun.light_energy=plan.sun.energy
	sun.light_angular_distance=plan.sun.angular_distance_deg
	sun.shadow_enabled=true
	sun.directional_shadow_max_distance=24
	sun.shadow_bias=0.025
	scene.add_child(sun)
	# Broad, motivated window bounce supplements direct sunlight in the
	# compatibility renderer. It doesn't cast another conflicting hard shadow.
	var fill := OmniLight3D.new()
	fill.name="WindowBounce"
	fill.position=Vector3(plan.window_bounce.position_m[0],plan.window_bounce.position_m[1],plan.window_bounce.position_m[2])
	fill.light_color=Color(plan.window_bounce.color)
	fill.light_energy=plan.window_bounce.energy
	fill.omni_range=plan.window_bounce.range_m
	fill.omni_attenuation=0.7
	scene.add_child(fill)
	for id in objects:
		# Child scene entities have their own surface family. Don't finish a
		# sofa as plaster merely because it is parented to the north wall.
		finish(objects[id].get_node("Geometry"),id)

static func finish(node: Node3D, identity: String) -> void:
	if node is MeshInstance3D:
		if identity=="window":separate_glass(node)
		for index in range(node.mesh.get_surface_count()):
			var source=node.get_active_material(index)
			if not source is StandardMaterial3D:continue
			if source.transparency!=BaseMaterial3D.TRANSPARENCY_DISABLED:
				var glass := ShaderMaterial.new()
				glass.shader=GLASS
				node.set_surface_override_material(index,glass)
				# Glass transmits daylight. The frame and walls cast real shadows.
				node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				continue
			var mat := ShaderMaterial.new()
			mat.shader=SURFACE
			mat.set_shader_parameter("base_color",source.albedo_color)
			mat.set_shader_parameter("vertex_tint",source.vertex_color_use_as_albedo)
			if source.albedo_texture:
				mat.set_shader_parameter("textured",true)
				mat.set_shader_parameter("base_texture",source.albedo_texture)
			var kind=0.0
			if identity in ["floor","writing_table","chair","table_book"]:kind=1.0
			if identity=="sofa":kind=2.0
			if source.metallic>0.4:kind=3.0
			mat.set_shader_parameter("finish",kind)
			mat.set_shader_parameter("base_roughness",clampf(source.roughness,0.3,0.92))
			mat.set_shader_parameter("metalness",source.metallic)
			node.set_surface_override_material(index,mat)
	for child in node.get_children():
		if child is Node3D:finish(child,identity)

static func separate_glass(node: MeshInstance3D) -> void:
	# A source mesh may combine glass and frame. Split only its transparent
	# surfaces so the frame keeps casting shadows while panes transmit sun.
	var opaque := ArrayMesh.new()
	var panes := ArrayMesh.new()
	for index in range(node.mesh.get_surface_count()):
		var material=node.get_active_material(index)
		var is_glass=material is StandardMaterial3D and material.transparency!=BaseMaterial3D.TRANSPARENCY_DISABLED
		var destination=panes if is_glass else opaque
		destination.add_surface_from_arrays(node.mesh.surface_get_primitive_type(index),node.mesh.surface_get_arrays(index))
		destination.surface_set_material(destination.get_surface_count()-1,material)
	if panes.get_surface_count()==0:return
	var glass := ShaderMaterial.new()
	glass.shader=GLASS
	for index in range(panes.get_surface_count()):panes.surface_set_material(index,glass)
	var pane_node := MeshInstance3D.new()
	pane_node.name="DaylightTransmittingGlass"
	pane_node.mesh=panes
	pane_node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.add_child(pane_node)
	node.mesh=opaque
