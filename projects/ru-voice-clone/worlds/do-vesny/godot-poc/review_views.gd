extends RefCounted

static func capture(scene: Node3D) -> void:
	scene.set_process(false)
	scene.sound.stop()
	scene.get_node("UI").visible=false
	var folder="res://renders/multiview"
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(folder))
	var views=[
		{"id":"01-main-open","t":9.1,"mode":"main"},
		{"id":"02-camera-left","t":9.1,"angle":-45},
		{"id":"03-camera-right","t":9.1,"angle":45},
		{"id":"04-reverse","t":9.1,"angle":180},
		{"id":"05-overhead","t":9.1,"mode":"top"},
		{"id":"06-profile-depth","t":9.1,"angle":90},
		{"id":"07-hand-contact","t":5.7,"mode":"hand"},
		{"id":"08-doorway-interior","t":9.1,"mode":"doorway"},
		{"id":"09-tabletop-support","t":9.1,"mode":"table"},
		{"id":"10-walking-feet","t":3.0,"mode":"feet"},
		{"id":"11-main-closed","t":0.5,"mode":"main"}
	]
	var records=[]
	for view in views:
		scene.clock=view.t
		scene.update_scene()
		var camera: Camera3D=scene.camera
		camera.projection=Camera3D.PROJECTION_PERSPECTIVE
		camera.fov=42
		var target=Vector3(-.25,1.1,-.25)
		var eye=Vector3(-.6,2.4,6.5)
		match view.get("mode",""):
			"main":
				scene.apply_film_camera()
				eye=camera.global_position
				target=eye-camera.global_basis.z*5
			"top":
				camera.projection=Camera3D.PROJECTION_ORTHOGONAL
				camera.size=8.8
				target=Vector3(0,0,0)
				eye=Vector3(0,9,0)
			"hand":
				target=scene.handle_marker.global_position+Vector3(-.10,.13,0)
				eye=target+Vector3(.05,.15,1.8)
				camera.fov=35
			"doorway":
				target=Vector3(.62,1.1,.15)
				eye=target+Vector3(-.6,.25,2.0)
				camera.fov=40
			"table":
				target=Vector3(-2.65,.80,-.75)
				eye=target+Vector3(.2,1.25,1.0)
				camera.fov=38
			"feet":
				target=Vector3(scene.actor.position.x,.25,.47)
				eye=target+Vector3(.1,.10,2.3)
				camera.fov=32
			_:
				# Same review origin, rotated around the scene target relative to
				# the establishing camera's viewing direction.
				eye=target+(eye-target).rotated(Vector3.UP,deg_to_rad(view.angle))
		camera.position=eye
		camera.look_at(target,Vector3.FORWARD if view.get("mode")=="top" else Vector3.UP)
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		var image=camera.get_viewport().get_texture().get_image()
		var file=folder+"/"+view.id+".png"
		assert(image.save_png(ProjectSettings.globalize_path(file))==OK)
		records.append({"id":view.id,"time":view.t,"file":view.id+".png","eye_m":[eye.x,eye.y,eye.z],"target_m":[target.x,target.y,target.z],"projection":camera.projection,"fov":camera.fov,"orthographic_size":camera.size})
	var output=FileAccess.open(folder+"/views.json",FileAccess.WRITE)
	output.store_string(JSON.stringify({"schema":"scene-multiview/1","purpose":"Geometry/contact/occlusion diagnostics; separate from the cinematic edit","views":records},"  "))
	output.close()
	print("MULTIVIEW_COMPLETE ",records.size())
	scene.get_tree().quit()
