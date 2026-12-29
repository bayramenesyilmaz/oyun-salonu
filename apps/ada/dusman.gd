class_name Dusman extends CharacterBody3D
var O; var k: Kisi; var can := 3.0; var sabit := false; var bitti := false; var sal_ := 0.0; var it := Vector3.ZERO; var sap := 0.0; var sapT := 0.0; var bak := 0.0; var ez := Vector3.ZERO; var cesur := 0.0; var gor := false; var t := randf() * 9; var ev = null
func _init(o):
	O = o; collision_layer = 0; collision_mask = 1; floor_max_angle = deg_to_rad(55); floor_snap_length = .5; var c := CollisionShape3D.new(); var s := CapsuleShape3D.new(); s.radius = .3; s.height = 1.6; c.shape = s; c.position.y = .8; add_child(c)
	var i := randi() % 3; k = Kisi.new(["Rogue", "Barbarian", "Mage"][i], "hasta%d" % i, randf_range(.72, .82)); k.gozler("c8ff5a" if randf() < .75 else "ff6a4a"); add_child(k); bak = randf() * TAU; cesur = randf_range(4, 9)
func _physics_process(dt):
	if O.S.is_empty() or O.ar.konusma: return
	if can <= 0: return
	t += dt; if ev == null: ev = global_position
	var p := global_position; var h: Vector3 = O.oy.global_position - p; h.y = 0; var u := h.length(); var is_: Array = O.isikta(p); var hd := 0.0; var y := Vector3.ZERO; sal_ -= dt; sapT -= dt
	if not sabit and O.D.gece < .35: # gün doğdu: kaçar
		hd = 3.4; y = -h.normalized(); if u > 24 or t > 200: bitti = true
	elif not is_.is_empty(): hd = 3.; y = (p - is_[0]) * Vector3(1, 0, 1); y = y.normalized()
	elif O.olu or O.ara: hd = 0
	elif sabit and not gor: hd = 0; gor = u < 11
	elif u < (30. if not sabit else 26.):
		var hp: Array = O.isikta(O.oy.global_position); var kenar := false; if not hp.is_empty(): kenar = p.distance_to(hp[0]) < hp[1] + 1.8
		if kenar: # ışığın sınırında dolanır, bazen dalar
			y = Vector3(-h.z, 0, h.x).normalized() * (1 if int(t / 6.) % 2 else -1); hd = 1.1; bak = lerp_angle(bak, atan2(h.x, h.z), dt * 5)
		elif u > 1.35:
			hd = 3.1 if u < 13 else 1.7; y = h.normalized().rotated(Vector3.UP, sin(t * .7) * .5 if u > 13 else 0.)
		elif sal_ <= 0: saldir(); hd = 0
	else: y = (ev - p) * Vector3(1, 0, 1); hd = 1.1 if y.length() > 2 else 0.; y = y.normalized()
	if k.kilit > 0: hd = 0
	if sapT > 0: y = y.rotated(Vector3.UP, sap)
	if O.D.A.y(p.x + y.x, p.z + y.z) < -.5: hd = 0
	it = it.move_toward(Vector3.ZERO, dt * 18); velocity = Vector3(y.x * hd + it.x, velocity.y - 20 * dt, y.z * hd + it.z); var ep := p; move_and_slide()
	if hd > 1 and sapT < 0 and (global_position - ep).length() < hd * dt * .3: sap = 1.3 * (1 if randf() < .5 else -1); sapT = .9
	if hd > .3 and hd != 1.1 or hd == 1.1 and u > 14: bak = lerp_angle(bak, atan2(y.x, y.z), dt * 7)
	k.rotation.y = bak; k.oyna("Walking_C" if hd > .3 else "Idle", hd / 1.5 if hd > .3 else .7)
	if randf() < dt * .09 and u < 22: O.se.cal3("hirilti", p)
func saldir():
	sal_ = 1.9; bak = atan2(O.oy.global_position.x - global_position.x, O.oy.global_position.z - global_position.z); k.yap("Unarmed_Melee_Attack_Punch_A", .85); O.se.cal3("hirilti", global_position); await get_tree().create_timer(.55, false).timeout
	if can > 0 and not O.ar.konusma and is_instance_valid(O.oy) and global_position.distance_to(O.oy.global_position) < 1.9 and k.su.begins_with("Unarmed"): O.oy.it = (O.oy.global_position - global_position).normalized() * 6 * Vector3(1, 0, 1); O.hasar(13, "Hastalar beni buldu")
func vurul(n: float, p: Vector3):
	if can <= 0: return
	can -= n; gor = true; it = (global_position - p).normalized() * Vector3(1, 0, 1) * 7.5; sal_ = 1.1; k.kilit = 0; O.se.cal3("inilti", global_position)
	if can <= 0: k.yap("Death_B", 1.1, 99.); collision_mask = 0; await get_tree().create_timer(4., false).timeout; bitti = true
	else: k.yap("Hit_A", 1.3)
