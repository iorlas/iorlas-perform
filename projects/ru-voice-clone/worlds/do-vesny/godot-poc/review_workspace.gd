extends Node

var scene: Node3D
var cameras: Array[Camera3D]=[]
var slider: HSlider
var time_label: Label
var pause_button: Button
var focus_selector: OptionButton
var release_caption: Label

func _init(subject: Node3D) -> void:
	scene=subject
	process_priority=10

func _ready() -> void:
	scene.get_node("UI").visible=false
	var layer := CanvasLayer.new()
	layer.layer=10
	add_child(layer)
	var background := ColorRect.new()
	background.color=Color("142a31")
	background.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	layer.add_child(background)
	var stack := VBoxContainer.new()
	stack.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	stack.add_theme_constant_override("separation",6)
	layer.add_child(stack)
	var bar := HBoxContainer.new()
	bar.custom_minimum_size.y=42
	stack.add_child(bar)
	var title := Label.new()
	title.text="  CINEMATIC REVIEW · ONE SCENE / ONE CLOCK  "
	title.add_theme_font_size_override("font_size",15)
	bar.add_child(title)
	pause_button=Button.new()
	pause_button.text="Pause"
	pause_button.pressed.connect(func():
		scene.paused=not scene.paused
		scene.sound.stream_paused=scene.paused)
	bar.add_child(pause_button)
	var restart := Button.new()
	restart.text="Restart"
	restart.pressed.connect(func():
		scene.clock=0
		scene.sound.play()
		scene.sound.stream_paused=scene.paused)
	bar.add_child(restart)
	slider=HSlider.new()
	slider.min_value=0
	slider.max_value=scene.LENGTH-.001
	slider.step=1.0/scene.performance.fps
	slider.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	slider.value_changed.connect(func(value):
		scene.clock=value
		scene.sound.seek(value))
	bar.add_child(slider)
	time_label=Label.new()
	time_label.custom_minimum_size.x=92
	bar.add_child(time_label)
	focus_selector=OptionButton.new()
	for name in ["Focus: room","Focus: Anton","Focus: doorway","Focus: table"]:
		focus_selector.add_item(name)
	bar.add_child(focus_selector)
	var grid := GridContainer.new()
	grid.columns=2
	grid.size_flags_vertical=Control.SIZE_EXPAND_FILL
	grid.size_flags_horizontal=Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation",6)
	grid.add_theme_constant_override("v_separation",6)
	stack.add_child(grid)
	for index in range(4):
		var panel := VBoxContainer.new()
		panel.size_flags_vertical=Control.SIZE_EXPAND_FILL
		panel.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		grid.add_child(panel)
		var label := Label.new()
		label.text=["  RELEASE · authored cinematic shot","  CAMERA LEFT · depth and obstruction","  CAMERA RIGHT · hand and prop relationships","  TOP · support, clearances and routes"][index]
		label.add_theme_font_size_override("font_size",14)
		label.add_theme_color_override("font_color",Color("e4c897") if index==0 else Color("a7c3bd"))
		panel.add_child(label)
		var aspect := AspectRatioContainer.new()
		aspect.ratio=16.0/9.0
		aspect.size_flags_horizontal=Control.SIZE_EXPAND_FILL
		aspect.size_flags_vertical=Control.SIZE_EXPAND_FILL
		aspect.stretch_mode=AspectRatioContainer.STRETCH_FIT
		panel.add_child(aspect)
		var viewport := SubViewport.new()
		viewport.size=Vector2i(640,360)
		viewport.world_3d=scene.get_world_3d()
		viewport.render_target_update_mode=SubViewport.UPDATE_ALWAYS
		preload("res://look.gd").viewport_quality(viewport,scene.look_plan.quality,false)
		add_child(viewport)
		var camera := Camera3D.new()
		viewport.add_child(camera)
		camera.current=true
		cameras.append(camera)
		if index==0:
			camera.cull_mask=3
		else:
			scene.portal.bind_view(camera,1<<(index+1))
		var picture := TextureRect.new()
		picture.texture=viewport.get_texture()
		picture.expand_mode=TextureRect.EXPAND_IGNORE_SIZE
		picture.stretch_mode=TextureRect.STRETCH_SCALE
		aspect.add_child(picture)
		if index==0:
			release_caption=Label.new()
			release_caption.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
			release_caption.vertical_alignment=VERTICAL_ALIGNMENT_BOTTOM
			release_caption.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
			release_caption.add_theme_font_size_override("font_size",14)
			release_caption.add_theme_color_override("font_outline_color",Color("142a31"))
			release_caption.add_theme_constant_override("outline_size",3)
			picture.add_child(release_caption)
	_process(0)

func _process(_delta: float) -> void:
	if cameras.is_empty():return
	slider.set_value_no_signal(scene.clock)
	time_label.text="%05.2f / %.0fs"%[scene.clock,scene.LENGTH]
	pause_button.text="Play" if scene.paused else "Pause"
	release_caption.text=scene.caption.text
	cameras[0].global_transform=scene.camera.global_transform
	cameras[0].projection=scene.camera.projection
	cameras[0].fov=scene.camera.fov
	var focus=Vector3(-.25,1.1,-.25)
	var radius=6.0
	var height=2.3
	var top_size=8.6
	match focus_selector.selected:
		1:
			focus=Vector3(scene.actor.position.x,.9,.47)
			radius=3.0
			height=1.3
			top_size=3.8
		2:
			focus=Vector3(.64,1.1,.2)
			radius=3.0
			height=1.3
			top_size=3.8
		3:
			focus=Vector3(-2.78,.8,-.75)
			radius=2.7
			height=1.5
			top_size=3.5
	var direction=scene.camera.global_position-focus
	direction.y=0
	direction=direction.normalized()
	for index in [1,2]:
		var side=direction.rotated(Vector3.UP,deg_to_rad(-55 if index==1 else 55))
		cameras[index].projection=Camera3D.PROJECTION_PERSPECTIVE
		cameras[index].fov=42
		cameras[index].position=focus+side*radius+Vector3.UP*height
		cameras[index].look_at(focus)
	cameras[3].projection=Camera3D.PROJECTION_ORTHOGONAL
	cameras[3].size=top_size
	cameras[3].position=focus+Vector3.UP*8
	cameras[3].look_at(focus,Vector3.FORWARD)
