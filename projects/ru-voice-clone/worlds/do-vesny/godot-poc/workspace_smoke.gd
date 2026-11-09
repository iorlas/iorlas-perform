extends SceneTree

func _initialize() -> void:
	call_deferred("verify")

func verify() -> void:
	var scene=load("res://main.tscn").instantiate()
	root.add_child(scene)
	scene.set_process(false)
	scene.paused=true
	scene.sound.stream_paused=true
	var workspace=preload("res://review_workspace.gd").new(scene)
	scene.add_child(workspace)
	assert(workspace.cameras.size()==4)
	assert(scene.portal.views.size()==4)
	for camera in workspace.cameras:
		assert(camera.get_viewport().world_3d==scene.get_world_3d())
		assert(not camera.get_viewport().own_world_3d)
	scene.clock=5.7
	scene.update_scene()
	workspace._process(0)
	assert(workspace.time_label.text=="05.70 / 12s")
	assert(workspace.cameras[0].global_position.distance_to(scene.camera.global_position)<.00001)
	assert(workspace.cameras[0].fov==scene.camera.fov)
	workspace.slider.value=9.0
	scene.update_scene()
	workspace._process(0)
	assert(abs(scene.clock-9.0)<.04)
	assert(scene.door_open_fraction>.99)
	var release_position: Vector3=scene.camera.global_position
	workspace.focus_selector.select(3)
	workspace._process(0)
	assert(abs(workspace.cameras[3].global_position.x+2.78)<.001)
	assert(scene.camera.global_position==release_position)
	scene.portal._process(0)
	for view in scene.portal.views:
		assert(view.camera.get_world_3d()!=scene.get_world_3d())
		assert(view.camera.get_world_3d()==scene.portal.destination)
		assert(view.camera.global_transform==view.source.global_transform)
	print("PASS: four simultaneous cameras share one world/clock; release transform/lens match; scrub and focus synchronize without changing release camera")
	scene.queue_free()
	await process_frame
	quit()
