extends Node3D
## Smooth chase camera + cockpit camera toggle.

@export var target_path: NodePath
@export var distance := 10.5
@export var height := 4.2
var cockpit := false
var target: Node3D

func _ready() -> void:
	target = get_node(target_path)

func _process(delta: float) -> void:
	if Input.is_action_just_pressed("camera_toggle"):
		cockpit = not cockpit
	if target == null:
		return
	if cockpit:
		global_transform = target.global_transform.translated_local(Vector3(-0.42, 1.35, -0.25))
	else:
		var back := target.global_transform.basis.z * distance
		var desired := target.global_position + back + Vector3.UP * height
		global_position = global_position.lerp(desired, clamp(delta * 4.5, 0.0, 1.0))
		look_at(target.global_position + Vector3.UP * 1.2, Vector3.UP)
