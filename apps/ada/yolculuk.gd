class_name Yolculuk extends Node3D
# Gece denizi: rüzgârı arkana al, kayalardan kaç, sala tutunanları düşür
var O; var sal: Node3D; var k: Kisi; var cam := Camera3D.new(); var can := 100.0; var yon := 0.0; var hiz := 0.0; var bakA := 0.0; var bakE := -.20; var ruz := .6; var KA := []; var EL := []; var KU := []; var t := 0.0; var fen: Node3D; var elT := 9.0; var bitti := false; var dum := 0.0; var fenL := OmniLight3D.new(); var iz: CPUParticles3D; var yag: CPUParticles3D; var sim := 0.0; var baslar := true; var son := false; var ok_: Node3D
func _init(o): O = o
func _ready():
	O.D.saat = 21.4; O.D.zaman(0); sal = Esya.sal(5); add_child(sal); k = Kisi.new("Rogue", "deniz"); k.yelek(); sal.add_child(k); k.position = Vector3(.45, .43, 1.75); k.rotation.y = PI; k.oyna("Idle"); O.oy.visible = false; cam.fov = 64; cam.far = 1800; add_child(cam); sal.position = Vector3(20, 0, 112); yon = atan2(-(Dunya.FENER.x - 20), -(Dunya.FENER.z - 112)) + .5
	var l := OmniLight3D.new(); l.light_color = Color("ffb45e"); l.omni_range = 9; l.light_energy = 2.3; l.position = Vector3(-1.2, 1.9, 1.); sal.add_child(l); var ml := Esya.alet("mesale"); sal.add_child(ml); ml.position = Vector3(-1.55, .95, .9); ml.scale = Vector3.ONE * 1.5
	fen = Esya.fener(); add_child(fen); fen.position = Dunya.FENER; fen.rotation.y = -2.45; fenL.light_color = Color("ffe9a8"); fenL.light_energy = 6; fenL.omni_range = 60; fenL.position = Dunya.FENER + Vector3(0, 25, 0); add_child(fenL)
	iz = Esya.toz(sal, Vector3(0, .0, 3.0), {"n": 34, "t": 2.6, "r": 1.1, "h": .5, "yay": 60., "b": .8, "c": "dcecf480", "s0": .5, "s1": 1.8}); iz.local_coords = false
	yag = Esya.toz(self, Vector3.ZERO, {"n": 260, "t": .7, "r": 8., "h": 16., "yay": 3., "d": Vector3(.25, -1, .1), "b": .16, "c": "bcd4e890"}); yag.emitting = false
	var R := RandomNumberGenerator.new(); R.seed = 12; var a := Vector3(20, 0, 112); var b := Dunya.FENER; var d := (b - a).normalized(); var yan := Vector3(-d.z, 0, d.x); var L := a.distance_to(b)
	for i in 46:
		# kayalıklar: üç dar geçit ve serpiştirilmiş kayalar
		var u := R.randf_range(50, L - 45); var y := R.randf_range(-62, 62); if i < 24: var g := i % 3; u = [105., 205., 300.][g] + R.randf_range(-7, 7); y = [-16., 20., -6.][g] + (8.5 + (i / 6) * 9.5 + R.randf() * 4) * (1 if (i / 3) % 2 else -1)
		var s := R.randf_range(1.8, 4.2); var p := a + d * u + yan * y; var m := Esya.dugum(load("res://pisen/kaya%d.res" % (i % 4)), self, p + Vector3(0, -.25 * s, 0)); m.scale = Vector3(s, s * R.randf_range(.8, 1.5), s); m.rotation.y = R.randf() * TAU; KA.append([p, s * 1.12])
	for i in 9: var m := Esya.dugum(Esya.yerdeki("kasa"), self, a + d * (55 + i * 34) + yan * R.randf_range(-20, 20)); m.scale = Vector3.ONE * 1.5; KU.append(m)
	ok_ = Node3D.new(); add_child(ok_); O.ar.bilgi("Çubukla dümeni çevir. İleri itince yelken dolar.", "s_yelken"); O.oy.position = sal.position; kamera(1.)
func kalan() -> int: return int(maxf(0, Vector2(sal.position.x - Dunya.FENER.x, sal.position.z - Dunya.FENER.z).length() - 14))
func cevir(d: Vector2): bakA -= d.x * .0045 * O.ayar.hassas; bakE = clampf(bakE - d.y * .003, -.8, .25); dum = 3.
func yakinda() -> bool:
	for e in EL: if e.d == 1: return true
	return false
func vur():
	if k.kilit > .2: return
	k.yap("1H_Melee_Attack_Slice_Horizontal", 1.8); O.ses("savur")
	for e in EL:
		if e.d == 1: e.d = 2; e.t = 0; O.ses("carp"); O.ses("su"); O.oy.sars = .5; Esya.toz(self, e.n.global_position + Vector3(0, .5, 0), {"n": 16, "t": .8, "h": 4., "yay": 45., "b": .16, "c": "e6f6ff", "tek": true, "pat": 1., "g": Vector3(0, -9, 0)}); return
func hasarla(n: float):
	can -= n * O.ayar.zor; O.vurus = 1; O.ses("tahta"); sim = 1.; if can <= 0 and not bitti: bitti = true; O.batti()
func _process(dt):
	t += dt; if son: sonDon(dt); return
	var c: Vector2 = O.oy.yon
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_S): c = Vector2(int(Input.is_key_pressed(KEY_D)) - int(Input.is_key_pressed(KEY_A)), int(Input.is_key_pressed(KEY_S)) - int(Input.is_key_pressed(KEY_W)))
	if bitti or O.ara: c = Vector2.ZERO
	var fi := 1. - smoothstep(0., 14., t - 26) * smoothstep(0., 14., 84 - t) # fırtına ortada
	var fir := 1. - fi; O.D.gm.set_shader_parameter("ortu", .5 + fir * .42); O.D.dalga(1.5 + fir * 2.6); yag.emitting = fir > .3; yag.position = cam.position + Vector3(0, 7, 0) - cam.global_transform.basis.z * 5; if fir > .5 and randf() < dt * .12: simsek()
	ruz = .7 + .3 * sin(t * .13) + fir * .35; var gaz := clampf(-c.y, -.4, 1); hiz = move_toward(hiz, (1.5 + maxf(gaz, 0) * 4.2 * ruz) if gaz > -.1 else .5, dt * 1.3); yon -= c.x * dt * (.55 + hiz * .05); yon += sin(t * .5) * dt * .05 * (1 + fir * 2)
	var il := Vector3(-sin(yon), 0, -cos(yon)); sal.position += il * hiz * dt; var p := sal.position; var A := func(x, z): return O.dalgaY(x, z)
	var yy: float = A.call(p.x, p.z); var on: float = A.call(p.x + il.x * 2.2, p.z + il.z * 2.2); var ar_: float = A.call(p.x - il.x * 2.2, p.z - il.z * 2.2); var sg: float = A.call(p.x - il.z * 1.7, p.z + il.x * 1.7); var sl: float = A.call(p.x + il.z * 1.7, p.z - il.x * 1.7); sal.position.y = lerpf(p.y, yy + .16, minf(1, dt * 6)); sal.rotation = Vector3(lerpf(sal.rotation.x, atan2(on - ar_, 4.4), dt * 4), yon, lerpf(sal.rotation.z, atan2(sg - sl, 3.4) * -1. - c.x * .08, dt * 4))
	var lp := sal.global_transform * Vector3(-1.55, 1.9, .9); O.D.sm.set_shader_parameter("lamba", Vector4(lp.x, lp.y, lp.z, 1.)); O.oy.global_position = sal.position; if k.kilit <= 0: k.oyna("Idle"); k.rotation.y = PI + c.x * .5
	for q in KA:
		var f: Vector3 = p - q[0]; f.y = 0; var u := f.length(); if u < q[1] + 1.7: sal.position += f.normalized() * (q[1] + 1.7 - u); if hiz > 1.2: hasarla(9 + hiz * 5); hiz = -1.2
	for m in KU.duplicate():
		m.position.y = O.dalgaY(m.position.x, m.position.z) - .1; m.rotation.y += dt * .3
		if m.position.distance_to(p) < 3.2: KU.erase(m); m.queue_free(); can = minf(100, can + 14); O.ses("al"); O.ar.bilgi("Sandık: sal onarıldı", "s_tamir")
	eller(dt); O.vurus = maxf(0, O.vurus); if yan_uzak() > 95: yon = lerp_angle(yon, atan2(p.x - Dunya.FENER.x, p.z - Dunya.FENER.z), dt * .8); O.ipucu("Akıntı seni geri çeviriyor")
	var hz := fen.get_node("Huzme"); hz.rotation.y = t * .55; fenL.light_energy = 5 + 2 * sin(t * 1.1); kamera(dt)
	if kalan() <= 1 and not bitti: bitti = true; O.D.dalga(1.); O.bitis()
func yan_uzak() -> float: var a := Vector2(20, 112); var b := Vector2(Dunya.FENER.x, Dunya.FENER.z); var d := (b - a).normalized(); var f := Vector2(sal.position.x, sal.position.z) - a; return absf(f.x * d.y - f.y * d.x)
func kamera(dt):
	dum -= dt; if dum < 0: bakA = lerpf(bakA, 0, dt * 1.2); bakE = lerpf(bakE, -.2, dt)
	sim = maxf(0, sim - dt * 2); var a := yon + bakA; var p := sal.position + Vector3(0, 2.2, 0); var h := p + Vector3(sin(a) * cos(bakE), -sin(bakE) * 1.1, cos(a) * cos(bakE)) * 9.6 + Vector3(randf_range(-1, 1), randf_range(-1, 1), 0) * sim * .25; cam.position = h if baslar else cam.position.lerp(h, 1. - exp(-dt * 6)); baslar = false; cam.position.y = maxf(cam.position.y, O.dalgaY(cam.position.x, cam.position.z) + .8); cam.look_at(p + Vector3(0, .9, 0)); if not cam.current: cam.make_current()
func eller(dt): # sudan çıkan hastalar
	elT -= dt; if elT < 0 and kalan() > 60 and EL.size() < 3:
		elT = randf_range(7, 13) / O.ayar.zor; var n := Kisi.new("Barbarian", "hasta1", .72); n.gozler(); add_child(n); var yn := 1 if randf() < .5 else -1; EL.append({"n": n, "d": 0, "t": 0., "y": yn, "z": randf_range(-1.2, 1.), "v": 0.}); n.oyna("Spellcasting", .8) if false else n.oyna("Blocking", 1.); O.se.cal("hirilti")
	for e in EL.duplicate():
		e.t += dt; var h: Vector3 = sal.global_transform * Vector3(e.y * (2.45 if e.d == 1 else 2.45 + maxf(0, 7. - e.t * 2.6)), -.95, e.z); var n: Kisi = e.n
		if e.d == 2:
			n.position += Vector3(0, -dt * 1.6, 0) + sal.global_transform.basis.x * e.y * dt * 2
			if e.t > 1.5: EL.erase(e); n.queue_free()
		else:
			n.position = h if e.t > .1 else h; n.position.y += sin(t * 2 + e.z) * .07; n.rotation.y = yon - PI / 2 * e.y + PI * 0
			if e.d == 0 and e.t > 2.7: e.d = 1; O.ses("tahta"); O.ar.bilgi("Sala tutundu! Vur!", "s_vur", Color("ffb09a"))
			if e.d == 1: e.v += dt; hiz = minf(hiz, 2.8); if e.v > 1.6: e.v = 0; hasarla(5)
func simsek():
	var c: Color = O.D.env.ambient_light_color; O.D.gm.set_shader_parameter("simsek", 1.); O.D.env.ambient_light_energy = 2.4; O.ses("gok"); await get_tree().create_timer(.09).timeout; O.D.env.ambient_light_energy = .8; await get_tree().create_timer(.07).timeout; O.D.env.ambient_light_energy = 2.; await get_tree().create_timer(.08).timeout; O.D.zaman(0); c = c
func _exit_tree(): O.D.gm.set_shader_parameter("ortu", .5); O.D.sm.set_shader_parameter("lamba", Vector4.ZERO)
func sonKare(): # şafakta fener
	O.D.sm.set_shader_parameter("lamba", Vector4.ZERO)
	son = true; t = 0; O.D.saat = 6.15; O.D.zaman(0); yag.emitting = false; for e in EL: e.n.queue_free()
	EL.clear(); sal.position = Dunya.FENER + Vector3(0, 0, 17.5).rotated(Vector3.UP, fen.rotation.y) + Vector3(3.6, .1, 0).rotated(Vector3.UP, fen.rotation.y); sal.rotation = Vector3(0, fen.rotation.y + PI * .0, 0); k.reparent(fen); k.position = Vector3(0, 2.62, 5.6); k.rotation = Vector3(0, PI, 0); k.scale = Vector3.ONE; k.oyna("Idle"); fen.get_node("Huzme").visible = false; fenL.visible = false
	var y := Yap.new(); var Q := []; var G := []
	for i in 7: Q.append(Vector3(0, -i * .16, sin(i * .9) * .05)); G.append(.13)
	y.serit(Q, G, Vector3.RIGHT, Color("c2322e"), Color("d9483c"), 1); var m := y.ag(); m.surface_set_material(0, Esya.kumas(.12)); Esya.dugum(m, fen, Vector3(.55, 4.4, 3.22)); sonDon(0.)
func sonDon(_dt):
	var a := fen.rotation.y + .55 + t * .035; var r := 15. + t * 1.1; cam.position = Dunya.FENER + Vector3(sin(a) * r, 5.2 + t * .35, cos(a) * r); cam.look_at(Dunya.FENER + Vector3(0, 5.5 + t * .25, 0)); O.D.dalga(1.)
