extends Node3D

func _ready() -> void:
	var env := WorldEnvironment.new()
	env.environment=Environment.new()
	env.environment.background_mode=Environment.BG_COLOR
	env.environment.background_color=Color("24383e")
	env.environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color=Color("e0e3d1")
	env.environment.ambient_light_energy=.5
	add_child(env)
	var light := DirectionalLight3D.new()
	light.rotation_degrees=Vector3(-50,-25,0)
	light.light_energy=.8
	light.shadow_enabled=true
	add_child(light)
	var camera := Camera3D.new()
	camera.projection=Camera3D.PROJECTION_ORTHOGONAL
	camera.size=11
	camera.position=Vector3(1,12,13)
	add_child(camera)
	camera.look_at(Vector3(0,0,0))
	var data=JSON.parse_string(FileAccess.get_file_as_string("res://nas-candidates.json"))
	var helper=preload("res://objects.gd")
	for i in range(data.assets.size()):
		var spec=data.assets[i]
		var state := GLTFState.new()
		var gltf := GLTFDocument.new()
		assert(gltf.append_from_file(spec.private_glb,state)==OK)
		var model=gltf.generate_scene(state)
		var boxes: Array=[]
		helper.collect_bounds(model,Transform3D.IDENTITY,boxes)
		var bounds: AABB=boxes[0]
		for b in boxes.slice(1):
			bounds=bounds.merge(b)
		var scale_factor=1.45/maxf(bounds.size.x,maxf(bounds.size.y,bounds.size.z))
		var wrapper := Node3D.new()
		add_child(wrapper)
		wrapper.position=Vector3((i%4-1.5)*2.5,0,(floori(i/4.0)-1)*2.8)
		wrapper.add_child(model)
		model.position-=Vector3(bounds.position.x+bounds.size.x/2,bounds.position.y,bounds.position.z+bounds.size.z/2)
		model.position*=scale_factor
		model.scale=Vector3.ONE*scale_factor
		var label := Label3D.new()
		label.text=spec.id.trim_prefix("ithappy.")
		label.font_size=38
		label.pixel_size=.005
		label.billboard=BaseMaterial3D.BILLBOARD_ENABLED
		label.no_depth_test=true
		label.modulate=Color("e6dcc3")
		wrapper.add_child(label)
		label.position=Vector3(0,-.1,1.02)
		var base := MeshInstance3D.new()
		var mesh := BoxMesh.new()
		mesh.size=Vector3(2.25,.04,2.35)
		base.mesh=mesh
		var material := StandardMaterial3D.new()
		material.albedo_color=Color("687e78")
		base.material_override=material
		wrapper.add_child(base)
		base.position.y=-.03
