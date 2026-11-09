extends SceneTree

func _initialize() -> void:
	call_deferred("verify")

func press(scene: Node,key: Key) -> void:
	var event := InputEventKey.new()
	event.keycode=key
	event.pressed=true
	scene._unhandled_key_input(event)

func verify() -> void:
	var scene=load("res://main.tscn").instantiate()
	root.add_child(scene)
	scene.set_process(false)
	assert(scene.textures.size()==360)
	assert(scene.get_node("WinterSky").environment.background_mode==Environment.BG_SKY)
	var sun=scene.get_node("WinterSun")
	assert(sun.shadow_enabled and (-sun.global_basis.z).z>0.5)
	var glass=scene.get_node("north_wall/window").find_child("DaylightTransmittingGlass",true,false)
	assert(glass!=null and glass.cast_shadow==GeometryInstance3D.SHADOW_CASTING_SETTING_OFF)
	assert(glass.get_parent().cast_shadow!=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF)
	var structure=scene.get_node("doorway")
	assert(structure.find_child("RoomReturnWall",true,false)!=null)
	assert(structure.find_child("PartitionLintel",true,false)!=null)
	var plaster=structure.find_child("RoomReturnWall",true,false).get_active_material(0)
	assert(plaster.get_meta("look_profile")=="winter_plaster")
	assert(abs(plaster.get_shader_parameter("mottle_strength")-0.13)<.0001)
	assert(scene.look_plan.surfaces.bindings.sofa=="cloth")
	assert(scene.portal.room_root.get_node("sofa/side_table/preserving_jar")!=null)
	assert(scene.portal.room_root.get_world_3d()!=scene.get_world_3d())
	assert(scene.get_node("WinterSky").environment.ssao_enabled)
	assert(scene.get_viewport().msaa_3d==Viewport.MSAA_4X)
	assert(abs(scene.get_viewport().scaling_3d_scale-1.5)<.001)
	assert(not scene.get_viewport().use_taa)
	scene.clock=0
	scene.update_scene()
	scene.portal._process(0)
	assert(scene.portal.appearance_materials[0].get_shader_parameter("reveal_amount")==0.0)
	assert(not scene.portal.views[0].surface.visible)
	var table=scene.get_node("writing_table")
	var phone=table.get_node("table_phone")
	var old_position: Vector3=phone.global_position
	table.position.x+=0.2
	assert(abs(phone.global_position.x-old_position.x-0.2)<0.00001)
	table.position.x-=0.2
	scene.clock=5.7
	scene.update_scene()
	scene.portal._process(0)
	assert(scene.portal.appearance_materials[0].get_shader_parameter("reveal_amount")==1.0)
	assert(abs(scene.actor.position.x)<0.00001)
	assert(scene.door_open_fraction==0.0)
	var handle=scene.handle_marker.global_position
	assert(abs(handle.x-0.42)<0.00001 and abs(handle.z-0.47)<0.00001)
	press(scene,KEY_SPACE)
	assert(scene.paused and scene.sound.stream_paused)
	scene._process(0.5)
	assert(scene.clock==5.7)
	assert(scene.camera.fov<25) # authored 50mm contact shot, not a free-orbit game camera
	press(scene,KEY_R)
	assert(scene.clock==0)
	press(scene,KEY_SPACE)
	scene.clock=9.0
	scene.update_scene()
	assert(scene.door_open_fraction>.99 and scene.warmth.light_energy>0.2)
	scene.portal._process(0)
	assert(scene.portal.views[0].surface.visible)
	assert(scene.handle_marker.global_position.distance_to(handle)>.2)
	assert(scene.caption.text.length()>0)
	scene.clock=11.99
	scene._process(0.05)
	assert(scene.clock<0.1)
	print("PASS: assets, inherited parent placement, handle world position, pause/audio, camera, restart, door/light, captions, loop")
	scene.queue_free()
	await process_frame
	quit()
