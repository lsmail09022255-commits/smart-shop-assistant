extends Area3D
## Parking mission: score by position accuracy, angle and time.

signal mission_completed(score: int)

@export var time_limit := 90.0
var elapsed := 0.0
var active := false
var car: Node3D

func start_mission(player_car: Node3D) -> void:
	car = player_car
	elapsed = 0.0
	active = true

func _process(delta: float) -> void:
	if not active or car == null:
		return
	elapsed += delta
	var dist := global_position.distance_to(car.global_position)
	var angle := absf(angle_difference(global_rotation.y, car.global_rotation.y))
	var speed := 0.0
	if car is RigidBody3D:
		speed = (car as RigidBody3D).linear_velocity.length()
	if dist < 1.1 and angle < 0.18 and speed < 0.35:
		var accuracy := clamp(100.0 - dist * 45.0 - angle * 160.0, 0.0, 100.0)
		var time_bonus := clamp((time_limit - elapsed) * 4.0, 0.0, 300.0)
		active = false
		mission_completed.emit(int(accuracy * 10.0 + time_bonus))
	elif elapsed > time_limit:
		active = false
		mission_completed.emit(0)
