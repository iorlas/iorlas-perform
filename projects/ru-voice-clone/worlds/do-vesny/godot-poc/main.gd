extends Node3D

var LENGTH := 12.0
var PIXEL := 0.0042
var clock := 0.0
var paused := false
var camera: Camera3D
var actor: Sprite3D
var contact_shadow: MeshInstance3D
var hinge: Node3D
var hinge_rest: Transform3D
var door_open_fraction := 0.0
var handle_marker: Node3D
var warmth: OmniLight3D
var caption: Label
var chapter: Label
var progress: ColorRect
var sound: AudioStreamPlayer
var textures: Array[Texture2D] = []
var snow: Array[MeshInstance3D] = []
var paper_shader = preload("res://paper.gdshader")
var camera_plan: Dictionary
var look_plan: Dictionary
var performance: Dictionary
var actor_floor_px: float
var portal: Node

func paper(hex: String, grain := 0.018) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = paper_shader
	m.set_shader_parameter("paper_color", Color(hex))
	m.set_shader_parameter("grain", grain)
	return m

func box(parent: Node3D, at: Vector3, size: Vector3, color: String) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	n.mesh = mesh
	n.material_override = paper(color)
	parent.add_child(n)
	n.position = at
	return n

func cylinder(parent: Node3D, at: Vector3, radius: float, height: float, color: String) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	var mesh := CylinderMesh.new()
	mesh.top_radius = radius
	mesh.bottom_radius = radius
	mesh.height = height
	mesh.radial_segments = 20
	n.mesh = mesh
	n.material_override = paper(color)
	parent.add_child(n)
	n.position = at
	return n

func label_ui(text: String, pos: Vector2, size: int, color: Color) -> Label:
	var label := Label.new()
	label.text = text
	label.position = pos
	label.add_theme_font_size_override("font_size", size)
	label.add_theme_color_override("font_color", color)
	$UI.add_child(label)
	return label

func _ready() -> void:
	performance=JSON.parse_string(FileAccess.get_file_as_string("res://performance.json"))
	LENGTH=float(performance.frames)/performance.fps
	PIXEL=performance.actor.source_pixel_m
	actor_floor_px=JSON.parse_string(FileAccess.get_file_as_string("res://asset-check.json")).floor
	portal=preload("res://impossible_space.gd").new(self,performance.portal)
	add_child(portal)
	var objects=preload("res://objects.gd").build(self,{performance.portal.destination_space:portal.room_root})
	preload("res://look.gd").install(self,objects)
	look_plan=JSON.parse_string(FileAccess.get_file_as_string("res://look.json"))
	hinge=objects[performance.door.object].find_child("DoorHinge",true,false)
	handle_marker=objects[performance.actor.reach.object].find_child("GripTarget",true,false)
	assert(hinge!=null and handle_marker!=null)
	hinge_rest=hinge.transform
	warmth=OmniLight3D.new()
	add_child(warmth)
	warmth.position=Vector3(look_plan.reveal.position_m[0],look_plan.reveal.position_m[1],look_plan.reveal.position_m[2])
	warmth.light_color=Color(look_plan.reveal.color)
	warmth.omni_range=look_plan.reveal.range_m
	warmth.shadow_enabled=look_plan.reveal.shadows
	for i in range(performance.snow.count):
		var flake := box(self,Vector3.ZERO,preload("res://objects.gd").vec(performance.snow.size_m),performance.snow.color)
		snow.append(flake)
	for i in range(performance.frames):
		textures.append(load("res://"+performance.actor.texture_directory+"/%03d.svg" % i))
	actor=Sprite3D.new()
	actor.pixel_size=PIXEL/2.0
	actor.shaded=true
	actor.alpha_cut=SpriteBase3D.ALPHA_CUT_OPAQUE_PREPASS
	actor.texture=textures[0]
	add_child(actor)
	contact_shadow=cylinder(self,Vector3.ZERO,0.23,0.003,"485a56")
	contact_shadow.scale=Vector3(1.0,1.0,0.5)
	contact_shadow.visible=false # use the real SVG silhouette shadow on the timber floor
	camera=Camera3D.new()
	camera.fov=42
	add_child(camera)
	camera.current=true
	camera_plan=JSON.parse_string(FileAccess.get_file_as_string("res://camera.json"))
	portal.install(objects)
	var ui := CanvasLayer.new()
	ui.name="UI"
	add_child(ui)
	label_ui("ДО ВЕСНЫ",Vector2(48,32),30,Color("eee4cc"))
	label_ui("ОБЪЁМ И БУМАГА  /  GODOT × SVG",Vector2(50,73),14,Color("c0ccc8"))
	chapter=label_ui("",Vector2(50,636),16,Color("e1deca"))
	var style=performance.caption_style
	caption=label_ui("",Vector2(0,style.y_px),style.font_size,Color(style.color))
	caption.size=Vector2(1280,style.height_px)
	caption.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	caption.add_theme_constant_override("outline_size",style.outline_size)
	caption.add_theme_color_override("font_outline_color",Color(style.outline_color))
	label_ui("ПРОБЕЛ — пауза   ·   R — сначала",Vector2(50,671),13,Color("a8beb9"))
	progress=ColorRect.new()
	progress.position=Vector2(50,661)
	progress.size=Vector2(0,2)
	progress.color=Color("c8b78e")
	ui.add_child(progress)
	sound=AudioStreamPlayer.new()
	sound.stream=load("res://assets/room.wav")
	add_child(sound)
	sound.play()
	for control in ui.get_children():
		if control!=caption:
			control.visible=false
	update_scene()
	if "--review" in OS.get_cmdline_user_args():
		preload("res://review_views.gd").capture.call_deferred(self)
	elif "--workspace" in OS.get_cmdline_user_args():
		var workspace=preload("res://review_workspace.gd").new(self)
		workspace.name="ReviewWorkspace"
		add_child(workspace)
		for argument in OS.get_cmdline_user_args():
			if argument.begins_with("--pause-at="):
				clock=clampf(argument.get_slice("=",1).to_float(),0,LENGTH-.001)
				paused=true
				sound.play(clock)
				sound.stream_paused=true
				update_scene()
		if "--snapshot" in OS.get_cmdline_user_args():
			capture_workspace.call_deferred()

func smooth_range(a: float,b: float,t: float) -> float:
	return smoothstep(0.0,1.0,clampf((t-a)/(b-a),0.0,1.0))

func update_scene() -> void:
	var t := clock
	var frame=t*performance.fps
	var path=performance.actor.path
	var walk := clampf((frame-path.f0)/(path.f1-path.f0),0.0,1.0)
	actor.position=Vector3(lerpf(path.from[0],path.to[0],walk),(actor_floor_px-100)*PIXEL,lerpf(path.from[1],path.to[1],walk))
	actor.texture=textures[mini(int(frame),performance.frames-1)]
	contact_shadow.position=Vector3(actor.position.x,0.006,actor.position.z)
	door_open_fraction=smooth_range(performance.door.f0,performance.door.f1,frame)
	var closed=hinge.get_parent().global_transform*hinge_rest
	hinge.global_transform=Transform3D(Basis(Vector3.UP,deg_to_rad(performance.door.angle_deg)*door_open_fraction)*closed.basis,closed.origin)
	warmth.light_energy=look_plan.reveal.energy*smooth_range(performance.warmth.f0,performance.warmth.f1,frame)
	apply_film_camera()
	for i in range(snow.size()):
		var x: float=performance.snow.x_min+fposmod(i*0.137+t*performance.snow.drift_m_s,performance.snow.x_span)
		var y: float=performance.snow.y_min+fposmod(i*0.173-t*performance.snow.fall_m_s+20,performance.snow.y_span)
		snow[i].position=Vector3(x,y,performance.snow.z)
	chapter.text="01  /  КОМНАТА И ГЛУБИНА" if t<1.5 else ("02  /  ШАГИ В ПРОСТРАНСТВЕ" if t<4.5 else ("03  /  КОНТАКТ С ПРЕДМЕТОМ" if t<6.2 else "04  /  СВЕТ И ПОВОРОТ ДВЕРЦЫ"))
	caption.text=""
	for cue in performance.captions:
		if frame>=cue.f0 and frame<cue.f1:caption.text=cue.text
	progress.size.x=1180*t/LENGTH

func apply_film_camera() -> void:
	var frame=mini(int(clock*camera_plan.fps),camera_plan.frames-1)
	for shot in camera_plan.shots:
		if frame>=shot.f0 and frame<shot.f1:
			var u=smoothstep(0.0,1.0,float(frame-shot.f0)/maxf(1,shot.f1-shot.f0-1))
			var eye=Vector3(shot.eye[0],shot.eye[1],shot.eye[2])
			if shot.has("eye_end"):
				eye=eye.lerp(Vector3(shot.eye_end[0],shot.eye_end[1],shot.eye_end[2]),u)
			var target=Vector3(shot.target[0],shot.target[1],shot.target[2])
			if shot.get("subject","")=="anton_floor":
				var anchor=Vector3(actor.position.x,0,actor.position.z)
				eye+=anchor
				target+=anchor
			camera.projection=Camera3D.PROJECTION_PERSPECTIVE
			camera.fov=rad_to_deg(2*atan(camera_plan.sensor_height_mm/(2*shot.lens_mm)))
			camera.position=eye
			camera.look_at(target,Vector3.UP)
			return

func _process(delta: float) -> void:
	if not paused:
		var before := clock
		clock=fmod(clock+delta,LENGTH)
		if clock<before:
			sound.play()
	update_scene()

func capture_workspace() -> void:
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(ProjectSettings.globalize_path("res://renders/workspace-review.png"))
	print("WORKSPACE_SNAPSHOT_COMPLETE")
	get_tree().quit()

func _unhandled_key_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed:
		if event.keycode==KEY_SPACE:
			paused=not paused
			sound.stream_paused=paused
		elif event.keycode==KEY_R:
			clock=0
			sound.play()
			sound.stream_paused=paused

func _exit_tree() -> void:
	if is_instance_valid(sound):
		sound.stop()
		sound.stream=null
