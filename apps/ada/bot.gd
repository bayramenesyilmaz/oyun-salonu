extends Node
# Deneme oyuncusu: komutları gerçek dokunuş olaylarıyla yürütür
var O: Oyun; var K := []; var yol := "/tmp/gd/b"; var n := 0; var ciz := true
func _init(o, a): O = o; K = Array(String(a.bot).split(";")); process_mode = Node.PROCESS_MODE_ALWAYS
func _ready(): O.test = true; kos()
func bek(s: float): await get_tree().create_timer(s, true).timeout
func dok(p: Vector2, s := .08):
	var x := get_viewport().get_screen_transform(); var e := InputEventScreenTouch.new(); e.index = 0; e.position = x * p; e.pressed = true; Input.parse_input_event(e); await bek(s); e = InputEventScreenTouch.new(); e.index = 0; e.position = x * p; e.pressed = false; Input.parse_input_event(e); await bek(.05)
func bul(ad: String):
	for b: Button in O.ar.find_children("*", "Button", true, false): if b.is_visible_in_tree() and (b.text == ad or b.tooltip_text == ad): return b
	return null
func ustu(ad: String) -> Button: # tarif satırındaki düğme
	for l: Label in O.ar.find_children("*", "Label", true, false):
		if l.text == ad and l.is_visible_in_tree(): var r = l.get_parent().get_parent().find_children("*", "Button", false, false); if r.size(): return r[0]
	return null
func git(x: float, z: float, yak := 1.2):
	var t := 0.0; var ep := O.oy.global_position; var yn := 0.0; var st := 0.0
	while t < 90:
		if O.ar.konusma: await konusGec()
		var d := Vector3(x, 0, z) - O.oy.global_position; d.y = 0; if d.length() < yak or not O.oynuyor or O.olu: break
		var v := Vector2(d.x, d.z).normalized().rotated(O.oy.bak + yn); O.oy.yon = v; await get_tree().physics_frame; t += 1. / 60; st += 1. / 60
		if st > .6: yn = (1.1 if randf() < .5 else -1.1) if O.oy.global_position.distance_to(ep) < .5 else 0.; ep = O.oy.global_position; st = 0
	O.oy.yon = Vector2.ZERO; if t >= 90: print("VARAMADI ", x, ",", z, " şurada ", O.oy.global_position)
func kos():
	RenderingServer.render_loop_enabled = false; await bek(.5)
	for s: String in K:
		var q := s.split(":", true, 1); var a := q[1] if q.size() > 1 else ""; var v := a.split_floats(",")
		match q[0]:
			"w": await bek(float(a))
			"f": await foto(a)
			"t": await dok(Vector2(v[0], v[1]))
			"d": await dok(O.ar.hud.yer(a))
			"m": await bas(bul(a), a)
			"y": await bas(ustu(a), a)
			"k": await konusGec()
			"g": await git(v[0], v[1], v[2] if v.size() > 2 else 1.2)
			"p": O.oy.isinla(O.yk(Vector3(v[0], 0, v[1])) + Vector3(0, .2, 0), v[2] if v.size() > 2 else 0.); await bek(.3)
			"b": O.oy.bak = v[0]; O.oy.egim = v[1]; await bek(.5)
			"h": O.D.saat = float(a); O.D.zaman(0)
			"s": var r := a.split("="); O.S[r[0]] = str_to_var(r[1])
			"c": var r := a.split("="); O.S.c[r[0]] = int(r[1])
			"kk": O.S.k[a] = true
			"seyir": await seyir(float(a))
			"parmak": await parmak()
			"agac": await agacKes()
			"dus": dusKoy()
			"dy": print("  düşman ", O.dus.map(func(d): return [snappedf(d.can, .1), snappedf(d.global_position.distance_to(O.oy.global_position), .1)]), " can ", int(O.S.can))
			"el": await eller()
			"sim": O.D2.t = 50.; await bek(float(a))
			"cizim": await cizim()
			"olc": await olc(a)
			"kos": await kosuOlc(a)
			"yap": O.yapilar()
			"yaz": print("  g=", O.S.g, " can=", int(O.S.can), " tok=", int(O.S.tok), " su=", int(O.S.su), " saat=%.1f" % O.D.saat, " çanta=", O.S.c, " yer=", O.oy.global_position.snapped(Vector3.ONE * .1), " yakın=", O.yakin.ad if O.yakin else "-", " düşman=", O.dus.size())
			"x": var e := Expression.new(); e.parse(a, ["O"]); e.execute([O], self)
	print("BİTTİ"); get_tree().quit()
func foto(a):
	RenderingServer.render_loop_enabled = true
	for i in 5: await get_tree().process_frame
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png("%s%02d.png" % [yol, n]); print("foto ", n, " ", a, " çizim ", Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), " üçgen ", Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)); n += 1; RenderingServer.render_loop_enabled = false
func bas(b, a):
	if b == null: print("DÜĞME YOK ", a); return
	var sc = b
	while sc and not (sc is ScrollContainer): sc = sc.get_parent()
	if sc: sc.ensure_control_visible(b); await bek(.1)
	if b.disabled: print("DÜĞME KAPALI ", a)
	await dok(b.get_global_rect().get_center()); await bek(.1)
func konusGec():
	var t := 0
	while (O.ar.konusma or O.ara) and t < 400:
		t += 1
		if O.ar.konusma: await dok(Vector2(640, 500))
		await bek(.3)
	if t >= 400: print("KONUŞMA TAKILDI")
func agacKes():
	var en = ""; var eu := 1e9
	for id in O.agacId: var a = O.agacId[id]; var u: float = a.t.origin.distance_to(O.oy.global_position); if a.get("var_", true) and u < eu: eu = u; en = id
	var o: Vector3 = O.agacId[en].t.origin; await git(o.x, o.z, 1.15); O.yuz(o); await bek(.3); print("  ağaç ", en, " yakın=", O.yakin.ad if O.yakin else "-")
	for i in 6: await dok(O.ar.hud.yer("is")); await bek(1.3)
	await foto("devril"); await bek(2.5)
func eller():
	O.D2.elT = 0; await bek(3.2); print("  eller ", O.D2.EL.size(), " ", O.D2.EL[0].n.global_position - O.D2.sal.position if O.D2.EL.size() else "", " ", O.D2.EL)
func dusKoy(): var d := Dusman.new(O); O.add_child(d); d.global_position = O.oy.global_position + O.oy.ileri() * 6; O.dus.append(d)
func seyir(sure: float): # salı kayaların arasından geçirir
	var t := 0.0
	while t < sure and O.D2 and not O.D2.bitti:
		var y: Yolculuk = O.D2; var p := y.sal.position; var h := (Dunya.FENER - p); h.y = 0; h = h.normalized(); var v := h
		for q in y.KA:
			var d: Vector3 = p - q[0]; d.y = 0; var u: float = d.length() - q[1] - 1.7
			if u < 11 and -d.normalized().dot(h) > -.2: var yn := Vector3(-h.z, 0, h.x); v += (yn * signf(d.dot(yn)) * 1.1 + d.normalized() * .5) * (1. - u / 11.)
		var il := Vector3(-sin(y.yon), 0, -cos(y.yon)); var c := il.cross(v.normalized()).y; O.oy.yon = Vector2(clampf(-c * 3, -1, 1), -.8)
		if y.yakinda(): await dok(O.ar.hud.yer("is"))
		await get_tree().physics_frame; t += 1. / 60
	O.oy.yon = Vector2.ZERO; print("  seyir ", snappedf(t, .1), " sn, kalan ", O.D2.kalan() if O.D2 else -1, " sal ", O.D2.can if O.D2 else -1)
func say(ad):
	for i in 3: await get_tree().process_frame
	await RenderingServer.frame_post_draw; print("  ", ad, ": çizim ", Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), " üçgen ", Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME))
func cizim():
	RenderingServer.render_loop_enabled = true; await say("hepsi"); O.ar.visible = false; await say("arayüz yok"); for q in O.KUC: q.n.visible = false
	await say("yerdekiler yok"); O.D.gunes.shadow_enabled = false; await say("gölge yok"); for m in O.D.find_children("*", "MultiMeshInstance3D", true, false): m.visible = false
	await say("bitki yok"); RenderingServer.render_loop_enabled = false
func par(i: int, p: Vector2, b): # b: true basış, false kalkış, Vector2 sürükleme
	var x := get_viewport().get_screen_transform(); var e
	if b is bool: e = InputEventScreenTouch.new(); e.pressed = b
	else: e = InputEventScreenDrag.new(); e.relative = b
	e.index = i; e.position = x * p; Input.parse_input_event(e); await get_tree().process_frame
func parmak(): # iki parmak birden: yürü, bak, zıpla
	O.test = false; var p0 := O.oy.global_position; var b0 := O.oy.bak; await par(0, Vector2(140, 460), true); await par(0, Vector2(140, 380), Vector2(0, -80)); await bek(1.); print("  yürüdü ", snappedf(p0.distance_to(O.oy.global_position), .1), " m"); await par(1, Vector2(800, 250), true)
	for i in 10: await par(1, Vector2(800 + i * 12, 250), Vector2(12, 0))
	print("  baktı ", snappedf(O.oy.bak - b0, .01)); await par(1, Vector2(920, 250), false); await par(1, O.ar.hud.yer("zipla"), true); await bek(.25); print("  zıpladı ", O.oy.velocity.y != 0, " yön hâlâ ", O.oy.yon); await par(1, O.ar.hud.yer("zipla"), false); await par(0, Vector2(140, 380), false); await bek(.3); print("  durdu ", O.oy.yon, " hız ", O.oy.hiz); O.test = true

# ---- hız ölçümü: her parça kapatılıp kare süresi karşılaştırılır
func sure(n := 6) -> Array:
	for i in 3: await RenderingServer.frame_post_draw
	var t0 := Time.get_ticks_usec()
	for i in n: await RenderingServer.frame_post_draw
	return [(Time.get_ticks_usec() - t0) / 1000. / n, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)]
func olc(ad: String):
	RenderingServer.render_loop_enabled = true; var v := get_viewport(); var D = O.D; var h: Array = await sure(); print("== ", ad, " hepsi %.0f ms çizim %d üçgen %d" % h)
	var mm: Array = D.find_children("*", "MultiMeshInstance3D", true, false).filter(func(m): return m != D.ot)
	var ar_ := D.get_children().filter(func(m): return m is MeshInstance3D and m != D.su)
	var L := {"deniz": [func(): D.su.visible = false, func(): D.su.visible = true], "çim": [func(): D.ot.visible = false, func(): D.ot.visible = true], "bitki": [func(): for m in mm: m.visible = false, func(): for m in mm: m.visible = true], "arazi": [func(): for m in ar_: m.visible = false, func(): for m in ar_: m.visible = true], "gölge": [func(): D.gunes.shadow_enabled = false, func(): D.gunes.shadow_enabled = true], "parlama": [func(): D.env.glow_enabled = false, func(): D.env.glow_enabled = true], "kenar(msaa)": [func(): v.msaa_3d = 0, func(): pass], "gök": [func(): D.env.background_mode = Environment.BG_COLOR, func(): D.env.background_mode = Environment.BG_SKY], "arayüz": [func(): O.ar.visible = false, func(): O.ar.visible = true], "eşya": [func(): for q in O.KUC: q.n.visible = false, func(): for q in O.KUC: q.n.visible = q["var"]]}
	for k in L: L[k][0].call(); var r: Array = await sure(); L[k][1].call(); print("   %s: kazanç %.0f ms  çizim -%d  üçgen -%d" % [k, h[0] - r[0], h[1] - r[1], h[2] - r[2]])
	RenderingServer.render_loop_enabled = false
func kosuOlc(a: String): # yürürken takılan kareler; çok küçük çözünürlükte ekran kartı yükü elenir
	if a.begins_with("0"): a = a.substr(1)
	RenderingServer.render_loop_enabled = true; var v := get_viewport(); v.scaling_3d_scale = .1; for i in 10: await get_tree().process_frame
	var L := []; var q := a.split_floats(","); var i := 0; var son := Time.get_ticks_usec(); var p0 := []; var ps := 0.; var fz := 0.
	while i < q.size():
		var h := Vector3(q[i], 0, q[i + 1]); i += 2; var t := 0.
		while t < 1.6:
			var d: Vector3 = h - O.oy.global_position; d.y = 0; if d.length() < 1.5: break
			O.oy.global_position = O.yk(O.oy.global_position + d.normalized() * .5) + Vector3(0, .1, 0); O.oy.bak = lerp_angle(O.oy.bak, atan2(-d.x, -d.z), .05); O.S.guc = 100; O.S.can = 100; await get_tree().process_frame
			var s := Time.get_ticks_usec(); var ms := (s - son) / 1000.; son = s; ps += Performance.get_monitor(Performance.TIME_PROCESS); fz += Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS); L.append(ms); p0.append(O.oy.global_position); t += 1. / 60
			if O.ar.konusma: await konusGec(); son = Time.get_ticks_usec()
	print("   betik %.2f ms  fizik %.2f ms" % [ps / L.size() * 1000, fz / L.size() * 1000])
	O.oy.yon = Vector2.ZERO; var S := L.duplicate(); S.sort(); print("kare ", S.size(), " orta %.1f ms  %%95 %.1f  %%99 %.1f  en uzun %s" % [S[S.size() / 2], S[int(S.size() * .95)], S[int(S.size() * .99)], S.slice(-8).map(func(x): return int(x))])
	for j in L.size(): if L[j] > S[S.size() / 2] * 2.5: print("   takılma %d ms kare %d yer %s" % [L[j], j, p0[j].snapped(Vector3.ONE)])
	RenderingServer.render_loop_enabled = false
