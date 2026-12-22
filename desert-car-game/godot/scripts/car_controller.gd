extends VehicleBody3D
## Realistic desert pickup controller: steering, gears, drift (hajwala).

@export var engine_power := 4200.0
@export var brake_power := 55.0
@export var max_steer := 0.55
@export var drift_grip := 0.55
@export var normal_grip := 1.0

var gear := 1 # 1 = D, -1 = R
var steering_input := 0.0
var throttle_input := 0.0
var brake_input := 0.0
var handbrake := false

@onready var wheel_fl: VehicleWheel3D = $WheelFL
@onready var wheel_fr: VehicleWheel3D = $WheelFR
@onready var wheel_rl: VehicleWheel3D = $WheelRL
@onready var wheel_rr: VehicleWheel3D = $WheelRR

func _physics_process(delta: float) -> void:
	steering_input = Input.get_axis("steer_right", "steer_left")
	throttle_input = Input.get_action_strength("accelerate")
	brake_input = Input.get_action_strength("brake")
	handbrake = Input.is_action_pressed("drift")

	var speed := linear_velocity.length()
	var steer_limit := max_steer * clamp(1.15 - speed / 55.0, 0.32, 1.0)
	steering = move_toward(steering, steering_input * steer_limit, delta * 2.6)

	engine_force = throttle_input * engine_power * gear
	brake = brake_input * brake_power

	# Hajwala / drift: rear wheels lose grip, front keeps steering authority.
	var rear_grip := drift_grip if handbrake and speed > 6.0 else normal_grip
	wheel_rl.wheel_friction_slip = rear_grip
	wheel_rr.wheel_friction_slip = rear_grip
	wheel_fl.wheel_friction_slip = normal_grip
	wheel_fr.wheel_friction_slip = normal_grip
	if handbrake:
		brake = max(brake, 18.0)
		apply_torque(Vector3.UP * steering_input * speed * 14.0)

	if Input.is_action_just_pressed("gear_toggle"):
		gear = -gear
