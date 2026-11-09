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
	atmosphere.sky_curve=plan.sky.curve
	atmosphere.sun_angle_max=plan.sky.sun_angle_max
	sky.sky_material=atmosphere
	env.sky=sky
	env.ambient_light_source=Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy=plan.sky.ambient_energy
	env.tonemap_mode=Environment.TONE_MAPPER_FILMIC
	environment_quality(env,plan.quality)
	viewport_quality(scene.get_viewport(),plan.quality,true)
	RenderingServer.directional_shadow_atlas_set_size(plan.quality.shadow_atlas_size,true)
	world.environment=env
	scene.add_child(world)
	var sun := DirectionalLight3D.new()
	sun.name="WinterSun"
	sun.rotation_degrees=Vector3(plan.sun.rotation_deg[0],plan.sun.rotation_deg[1],plan.sun.rotation_deg[2])
	sun.light_color=Color(plan.sun.color)
	sun.light_energy=plan.sun.energy
	sun.light_angular_distance=plan.sun.angular_distance_deg
	sun.shadow_enabled=plan.sun.shadows
	sun.directional_shadow_max_distance=plan.sun.shadow_distance_m
	sun.shadow_bias=plan.sun.shadow_bias
	sun.directional_shadow_mode=DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	sun.directional_shadow_blend_splits=true
	scene.add_child(sun)
	# Broad, motivated window bounce supplements direct sunlight in the
	# compatibility renderer. It doesn't cast another conflicting hard shadow.
	var fill := OmniLight3D.new()
	fill.name="WindowBounce"
	fill.position=Vector3(plan.window_bounce.position_m[0],plan.window_bounce.position_m[1],plan.window_bounce.position_m[2])
	fill.light_color=Color(plan.window_bounce.color)
	fill.light_energy=plan.window_bounce.energy
	fill.omni_range=plan.window_bounce.range_m
	fill.omni_attenuation=plan.window_bounce.attenuation
	fill.shadow_enabled=plan.window_bounce.shadows
	scene.add_child(fill)
	for id in objects:
		# Child scene entities have their own surface family. Don't finish a
		# sofa as plaster merely because it is parented to the north wall.
		finish(objects[id].get_node("Geometry"),id,plan.surfaces)
	for rule in plan.surfaces.overrides:
		if rule.has("source_material"):
			assert(rule.get("_matched",false),"Source material override did not match: "+rule.source_material)

static func environment_quality(env: Environment, quality: Dictionary) -> void:
	env.ssao_enabled=quality.ssao_enabled
	env.ssao_radius=quality.ssao_radius_m
	env.ssao_intensity=quality.ssao_intensity
	env.ssil_enabled=quality.ssil_enabled
	env.ssil_intensity=quality.ssil_intensity
	env.glow_enabled=quality.glow_enabled
	env.glow_intensity=quality.glow_intensity
	env.glow_hdr_threshold=1.2

static func viewport_quality(viewport: Viewport, quality: Dictionary, release: bool) -> void:
	viewport.msaa_3d=Viewport.MSAA_4X
	viewport.use_taa=quality.temporal_aa
	viewport.scaling_3d_scale=quality.release_scale if release else quality.review_scale
	viewport.positional_shadow_atlas_size=quality.shadow_atlas_size

static func material(profile: Dictionary, source: StandardMaterial3D=null) -> ShaderMaterial:
	var mat := ShaderMaterial.new()
	mat.shader=GLASS if profile.shader=="glass" else SURFACE
	for key in profile:
		if key in ["shader","tint","roughness"]:continue
		mat.set_shader_parameter(key,profile[key])
	mat.set_shader_parameter("tint",Color(profile.tint))
	mat.set_shader_parameter("base_roughness",profile.roughness)
	if source:
		mat.set_shader_parameter("base_color",source.albedo_color)
		mat.set_shader_parameter("vertex_tint",source.vertex_color_use_as_albedo)
		mat.set_shader_parameter("metalness",source.metallic)
		if source.albedo_texture:
			mat.set_shader_parameter("textured",true)
			mat.set_shader_parameter("base_texture",source.albedo_texture)
	return mat

static func finish(node: Node3D, identity: String, plan: Dictionary) -> void:
	if node is MeshInstance3D:
		separate_glass(node,material(plan.presets[plan.glass]))
		for index in range(node.mesh.get_surface_count()):
			var source=node.get_active_material(index)
			if not source is StandardMaterial3D:continue
			var preset: String=plan.bindings[identity]
			for rule in plan.overrides:
				var matched=false
				if rule.has("source_material"):
					matched=source.resource_name==rule.source_material
				else:
					matched=source.metallic>=rule.source_metallic_min
				if matched:
					preset=rule.preset
					rule["_matched"]=true
			var mat=material(plan.presets[preset],source)
			mat.set_meta("look_profile",preset)
			node.set_surface_override_material(index,mat)
	for child in node.get_children():
		if child is Node3D:finish(child,identity,plan)

static func separate_glass(node: MeshInstance3D, glass: ShaderMaterial) -> void:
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
	for index in range(panes.get_surface_count()):panes.surface_set_material(index,glass)
	var pane_node := MeshInstance3D.new()
	pane_node.name="DaylightTransmittingGlass"
	pane_node.mesh=panes
	pane_node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.add_child(pane_node)
	node.mesh=opaque
