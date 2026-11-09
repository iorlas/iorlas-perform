extends Control

const SOURCE="/Users/iorlas/Workspaces/ru-voice-clone/asset-library/catalog/nas-visual.json"
const DEST="/Users/iorlas/Workspaces/ru-voice-clone/worlds/asset-catalog"
const SIZE=Vector2i(320,270)
var entries: Array=[]
var page_index := 0
var tiles: Array=[]
var models: Array=[]

func bounds_of(node: Node3D, transform: Transform3D, boxes: Array) -> void:
	var current := transform*node.transform
	if node is MeshInstance3D:
		boxes.append(current*node.get_aabb())
	for child in node.get_children():
		if child is Node3D:
			bounds_of(child,current,boxes)

func tile(row: Dictionary,index: int) -> Dictionary:
	var container := SubViewportContainer.new()
	container.position=Vector2((index%5)*320,floori(index/5.0)*270)
	container.size=Vector2(320,235)
	add_child(container)
	tiles.append(container)
	var viewport := SubViewport.new()
	viewport.size=Vector2i(320,235)
	viewport.own_world_3d=true
	viewport.msaa_3d=Viewport.MSAA_2X
	container.add_child(viewport)
	var stage := Node3D.new()
	viewport.add_child(stage)
	var env := WorldEnvironment.new()
	env.environment=Environment.new()
	env.environment.background_mode=Environment.BG_COLOR
	env.environment.background_color=Color("23393f")
	env.environment.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color=Color("c7d2cc")
	env.environment.ambient_light_energy=.65
	stage.add_child(env)
	var light := DirectionalLight3D.new()
	light.rotation_degrees=Vector3(-48,-30,0)
	light.light_energy=.9
	light.shadow_enabled=true
	stage.add_child(light)
	var state := GLTFState.new()
	var gltf := GLTFDocument.new()
	var error := gltf.append_from_file(row.private_glb,state)
	var result=row.duplicate()
	result.erase("private_glb")
	result.erase("source")
	result.preview={"page":"pages/%03d.png"%page_index,"column":index%5,"row":floori(index/5.0),"columns":5,"rows":4}
	if error!=OK:
		result.preview_error="GLB load error %s"%error
	else:
		var model=gltf.generate_scene(state)
		stage.add_child(model)
		models.append(model)
		var boxes: Array=[]
		bounds_of(model,Transform3D.IDENTITY,boxes)
		if boxes.is_empty():
			result.preview_error="No visible mesh"
		else:
			var bounds: AABB=boxes[0]
			for b in boxes.slice(1):
				bounds=bounds.merge(b)
			var factor=1.8/maxf(.001,maxf(bounds.size.x,maxf(bounds.size.y,bounds.size.z)))
			var center=bounds.position+bounds.size/2
			model.position-=center
			model.position*=factor
			model.scale=Vector3.ONE*factor
	var camera := Camera3D.new()
	camera.projection=Camera3D.PROJECTION_ORTHOGONAL
	camera.size=2.45
	camera.position=Vector3(2.8,1.7,3.9)
	stage.add_child(camera)
	camera.look_at(Vector3.ZERO)
	var label := Label.new()
	label.position=container.position+Vector2(8,235)
	label.size=Vector2(305,35)
	label.text=row.pack+" / "+row.name
	label.add_theme_font_size_override("font_size",13)
	label.add_theme_color_override("font_color",Color("e2dac4"))
	add_child(label)
	tiles.append(label)
	return result

func _ready() -> void:
	DirAccess.make_dir_recursive_absolute(DEST+"/pages")
	for argument in OS.get_cmdline_user_args():
		if argument.begins_with("--start-page="):
			page_index=argument.get_slice("=",1).to_int()
			var previous=JSON.parse_string(FileAccess.get_file_as_string(DEST+"/catalog.json"))
			entries=previous.assets.slice(0,page_index*20)
	while true:
		var data=JSON.parse_string(FileAccess.get_file_as_string(SOURCE))
		if data==null or (page_index*20>=data.assets.size() and not data.complete):
			await get_tree().create_timer(4).timeout
			continue
		if page_index*20>=data.assets.size() and data.complete:
			break
		if not data.complete and (page_index+1)*20>data.assets.size():
			await get_tree().create_timer(4).timeout
			continue
		var rows=data.assets.slice(page_index*20,mini((page_index+1)*20,data.assets.size()))
		for i in range(rows.size()):
			if rows[i].status=="converted":
				entries.append(tile(rows[i],i))
			else:
				entries.append(rows[i])
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		var image=get_viewport().get_texture().get_image()
		var error=image.save_png(DEST+"/pages/%03d.png"%page_index)
		assert(error==OK)
		for node in tiles:
			node.queue_free()
		tiles.clear()
		models.clear()
		await get_tree().process_frame
		page_index+=1
		var file=FileAccess.open(DEST+"/catalog.json",FileAccess.WRITE)
		file.store_string(JSON.stringify({"schema":"visual-catalog/1","assets":entries,"complete":data.complete and page_index*20>=data.assets.size(),"expected":data.expected,"pages":page_index},"  "))
		file.close()
		print("PREVIEW_PAGE ",page_index," / assets ",entries.size())
	print("PREVIEW_COMPLETE ",entries.size())
	get_tree().quit()
