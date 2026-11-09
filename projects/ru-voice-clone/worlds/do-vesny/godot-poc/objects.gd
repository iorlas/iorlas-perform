extends RefCounted

static func vec(values: Array) -> Vector3:
	return Vector3(values[0],values[1],values[2])

static func collect_bounds(node: Node3D, transform: Transform3D, boxes: Array) -> void:
	var here := transform*node.transform
	if node is MeshInstance3D:
		boxes.append(here*node.get_aabb())
	for child in node.get_children():
		if child is Node3D:
			collect_bounds(child,here,boxes)

static func build(host: Node3D, spaces: Dictionary={}) -> Dictionary:
	var document=JSON.parse_string(FileAccess.get_file_as_string("res://objects.resolved.json"))
	assert(document.schema=="resolved-objects/1")
	var nodes := {}
	for spec in document.objects:
		var wrapper := Node3D.new()
		wrapper.name=spec.id
		var parent_id=spec.placement.get("parent","")
		if parent_id!="":
			nodes[parent_id].add_child(wrapper)
		else:
			spaces.get(spec.placement.get("space","room"),host).add_child(wrapper)
		wrapper.position=vec(spec.local_position_m)
		wrapper.rotation_degrees.y=spec.placement.get("yaw_deg",0)
		nodes[spec.id]=wrapper
		var geometry := Node3D.new()
		geometry.name="Geometry"
		wrapper.add_child(geometry)
		geometry.scale=Vector3.ONE*spec.scale
		var parts := {"":geometry}
		if spec.has("private_glb"):
			var state := GLTFState.new()
			var gltf := GLTFDocument.new()
			var error := gltf.append_from_file(spec.private_glb,state)
			assert(error==OK,"Private asset missing; regenerate cache: "+spec.private_glb)
			var model=gltf.generate_scene(state)
			geometry.add_child(model)
			var boxes: Array=[]
			collect_bounds(model,Transform3D.IDENTITY,boxes)
			assert(not boxes.is_empty())
			var bounds: AABB=boxes[0]
			for b in boxes.slice(1):
				bounds=bounds.merge(b)
			model.position-=Vector3(bounds.position.x+bounds.size.x/2,bounds.position.y,bounds.position.z+bounds.size.z/2)
			if spec.has("hinge_node"):
				parts["door"]=model.find_child(spec.hinge_node,true,false)
				assert(parts["door"]!=null)
		for recipe in spec.get("recipe",[]):
			var parent: Node3D=parts[recipe.get("parent","")]
			var item: Node3D
			var at := vec(recipe.position_m)
			if recipe.shape=="pivot":
				item=Node3D.new()
				parent.add_child(item)
				item.position=at
			elif recipe.shape=="svg":
				var sprite := Sprite3D.new()
				sprite.texture=load(recipe.file)
				sprite.pixel_size=recipe.pixel_size
				sprite.shaded=true
				parent.add_child(sprite)
				sprite.position=at
				item=sprite
			else:
				var color: String=spec.colors.get(recipe.color,recipe.color)
				if recipe.shape=="cylinder":
					item=host.cylinder(parent,at,recipe.size_m[0],recipe.size_m[1],color)
				else:
					item=host.box(parent,at,vec(recipe.size_m),color)
				if recipe.has("emission"):
					var material := StandardMaterial3D.new()
					material.albedo_color=Color(color)
					material.emission_enabled=true
					material.emission=Color(recipe.emission)
					item.material_override=material
			if recipe.get("name","")!="":
				item.name=recipe.name
				parts[recipe.name]=item
	return nodes
