class_name Oyuncu extends CharacterBody3D
var O; var k: Kisi; var yon := Vector2.ZERO; var bak := 0.0; var egim := -.16; var ay := SpringArm3D.new(); var cam := Camera3D.new(); var kafa := Node3D.new(); var aci := 0.0; var suda := false; var zip := 0.0; var yerde := true; var don := 0.0; var sars := 0.0; var adim := 0.0; var it := Vector3.ZERO; var uzak := 4.3; var hiz := 0.0; var dus := 0.0
func _init(o):
	O = o; collision_layer = 2; collision_mask = 1; floor_max_angle = deg_to_rad(52); floor_snap_length = .45; wall_min_slide_angle = .1
	var c := CollisionShape3D.new(); var s := CapsuleShape3D.new(); s.radius = .3; s.height = 1.6; c.shape = s; c.position.y = .8; add_child(c)
	k = Kisi.new("Rogue", "deniz"); k.yelek(); add_child(k); kafa.top_level = true; add_child(kafa); kafa.add_child(ay); ay.spring_length = uzak; ay.collision_mask = 1; ay.margin = .25; var ks := SphereShape3D.new(); ks.radius = .22; ay.shape = ks; ay.add_child(cam); ay.add_excluded_object(get_rid())
	cam.fov = 62; cam.far = 1700; cam.near = .08; kafa.physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF; cam.position.x = .35
func isinla(p: Vector3, a := 0.0): dus = 0; hiz = 0; global_position = p; velocity = Vector3.ZERO; it = Vector3.ZERO; aci = a; k.rotation.y = a; reset_physics_interpolation(); kafa.global_position = p + Vector3(0, 1.45, 0)
func ileri() -> Vector3: return Vector3(sin(aci), 0, cos(aci))
func _physics_process(dt):
	if not O.oynuyor or O.salda or O.ara: velocity = Vector3.ZERO; dus = 0; return
	var h: float = O.D.A.y(position.x, position.z); suda = h < -.95 and position.y < -.6 and not O.salda
	var g := yon if k.kilit <= 0 and O.serbest else Vector2.ZERO; var m := minf(g.length(), 1.); var d := Vector3(g.x, 0, g.y).rotated(Vector3.UP, bak); var hd := 0.0
	if m > .08: hd = lerpf(1.6, 5.1 if O.S.guc > 4 else 3.0, smoothstep(.3, .95, m)); if suda: hd = minf(hd, 2.3)
	if h < -.25 and not suda: hd *= .72
	hiz = move_toward(hiz, hd, dt * (16 if hd > hiz else 22)); if m > .08: aci = lerp_angle(aci, atan2(d.x, d.z), 1. - exp(-dt * 11))
	var v := ileri() * hiz; it = it.move_toward(Vector3.ZERO, dt * 16); velocity.x = v.x + it.x; velocity.z = v.z + it.z
	var r := Vector2(position.x, position.z).length()
	if r > 132 and not O.salda: velocity += Vector3(-position.x, 0, -position.z).normalized() * (r - 132) * 1.2; O.ipucu("Akıntı çok güçlü, yüzerek geçemezsin.")
	if suda: velocity.y = (-1.02 + O.dalgaY(position.x, position.z) * .6 - position.y) * 6.; O.S.guc = maxf(0, O.S.guc - dt * 1.1)
	else: velocity.y -= 21 * dt
	if zip > 0 and (is_on_floor() or suda): velocity.y = 7.2 if not suda else 3.; O.ses("zipla"); O.S.guc = maxf(0, O.S.guc - 2)
	zip = 0; dus = minf(dus, velocity.y); move_and_slide()
	if is_on_floor():
		if dus < -13: O.hasar((-dus - 12) * 5., "Yüksekten düştüm")
		if dus < -5: O.ses("inis")
		dus = 0
	if position.y < h - 1.5: position.y = h + .2
	k.rotation.y = lerp_angle(k.rotation.y, aci, 1. - exp(-dt * 16)); k.rotation.x = lerpf(k.rotation.x, .75 if suda and hiz > .5 else 0., dt * 6); RenderingServer.global_shader_parameter_set("oyuncu", global_position)
	if suda: k.oyna("Walking_A" if hiz > .4 else "Idle", 1.3)
	elif not is_on_floor() and absf(velocity.y) > 2.5: k.oyna("Jump_Idle")
	elif hiz > 3.2: k.oyna("Running_A", hiz / 4.6)
	elif hiz > .25: k.oyna("Walking_A", hiz / 1.7)
	else: k.oyna("Idle")
	if hiz > .5 and (is_on_floor() or suda):
		adim += hiz * dt; if adim > (1.55 if hiz > 3.2 else .85): adim = 0; O.adimSesi(h, suda)
	if hiz > 4 and O.salda == false: O.S.guc = maxf(0, O.S.guc - dt * .55)
func _process(dt):
	if not O.oynuyor: return
	var p := get_global_transform_interpolated().origin + Vector3(0, 1.5 if not suda else 1.75, 0); kafa.global_position = kafa.global_position.lerp(p, 1. - exp(-dt * 18)); kafa.rotation = Vector3(egim, bak, 0); ay.spring_length = lerpf(ay.spring_length, uzak * (1. - .28 * maxf(0, egim)), dt * 5)
	k.visible = ay.get_hit_length() > .95 or O.ara
	sars = maxf(0, sars - dt * 2.4); cam.h_offset = randf_range(-1, 1) * sars * .12; cam.v_offset = randf_range(-1, 1) * sars * .12; cam.fov = lerpf(cam.fov, 62 + smoothstep(3.5, 5.5, hiz) * 5, dt * 4)
func cevir(d: Vector2): bak -= d.x * .0052 * O.ayar.hassas; egim = clampf(egim - d.y * .0042 * O.ayar.hassas, -1.15, .62)
