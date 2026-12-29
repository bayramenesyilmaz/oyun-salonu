class_name Esya
# Adadaki bütün eşyaların biçimi (hepsi köşe renkli, az çizimli gövdeler)
static var B := {}
static func M(ad: String) -> Material:
	if not B.has(ad): B[ad] = load("res://pisen/m_%s.res" % ad)
	return B[ad]
static func kumas(dal := 0.0) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://s/kumas.gdshader"); m.set_shader_parameter("dal", dal); return m
static func isikli(c, g := 1.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color(c) * g; return m
static func dugum(m: Mesh, ust: Node3D, p := Vector3.ZERO, r := Vector3.ZERO) -> MeshInstance3D:
	var n := MeshInstance3D.new(); n.mesh = m; n.position = p; n.rotation = r; ust.add_child(n); return n
static func model(ad: String, ust: Node3D, p: Vector3, s := 1.0, ry := 0.0, rx := 0.0) -> Node3D:
	var n: Node3D = load("res://m/%s.glb" % ad).instantiate(); ust.add_child(n); n.position = p; n.scale = Vector3.ONE * s; n.rotation = Vector3(rx, ry, 0)
	for m: MeshInstance3D in n.find_children("*", "MeshInstance3D", true, false): m.material_override = ahsapM()
	return n
static func ahsapM() -> StandardMaterial3D:
	if not B.has("ahsapM"):
		var m := StandardMaterial3D.new(); m.albedo_texture = load("res://m/ahsap.png"); m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR; m.roughness = .9; B["ahsapM"] = m
	return B["ahsapM"]
static func kutle(ust: Node3D, p: Vector3, b: Vector3, r := Vector3.ZERO, kat := 1) -> StaticBody3D:
	var s := StaticBody3D.new(); var c := CollisionShape3D.new(); var k := BoxShape3D.new(); k.size = b; c.shape = k; s.add_child(c); s.position = p; s.rotation = r; s.collision_layer = kat; ust.add_child(s); return s
static func ip(y: Yap, a: Vector3, b: Vector3, r := .025, c = "b89f70", sark := .0):
	var P := []; var K := []
	for i in 6: var t := i / 5.; P.append(a.lerp(b, t) - Vector3(0, sin(t * PI) * sark, 0)); K.append(r)
	y.boru(P, K, 5, c, c)
static func kalas(y: Yap, a: Vector3, b: Vector3, en: float, kal: float, c, yan := Vector3.UP):
	var d := (b - a); var L := d.length(); d /= L; var x := yan.cross(d).normalized(); var u := d.cross(x); y.e(Yap.kut(en, kal, L), c, Transform3D(Basis(x, u, d), (a + b) * .5), Color(c).darkened(.12), 2)
static func kutuk(y: Yap, a: Vector3, b: Vector3, r: float, c, k := 9): # iki ucu kesik kütük
	y.boru([a, a.lerp(b, .5), b], [r * 1.04, r, r * .97], k, c, c); var d := (b - a).normalized(); var q := Quaternion(Vector3.UP, d)
	for t in [[a, -1.], [b, 1.]]: y.e(Yap.sil(r * .99, r * .99, .012, k), "c9a878", Transform3D(Basis(q), t[0]), "d8ba8a", 1); y.e(Yap.sil(r * .55, r * .55, .016, k), "a98355", Transform3D(Basis(q), t[0]), "a98355", 1)
# Tekne gövdesi: kesitler boyunca örülür. delik(f, g) doğruysa o kalas yoktur
static func govde(y: Yap, L: float, W: float, H: float, dis, serit, ic, delik := Callable()):
	var n := 18; var m := 7; var P := []
	for i in n + 1:
		var t := i / float(n); var sat := []; var g := pow(sin(clampf(t * .86 + .14, 0, 1) * PI), .55); var bas := pow(absf(t - .42) / .58, 2.4) * H * .42
		for j in m + 1: var a := j / float(m); var q := a * PI * .5; sat.append(Vector3(cos(q) * W * .5 * g * (1. - .10 * a), H * (1. - pow(a, 1.35)) + bas * (1. - a * .4), (t - .5) * L + (1. - a) * (t - .5) * L * .10))
		P.append(sat)
	for s in [1., -1.]:
		for i in n: for j in m:
			var f := (i + .5) / n; var h := (j + .5) / m
			if delik.is_valid() and delik.call(f, h, s): continue
			var v := []
			for q in [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]: v.append(P[q[0]][q[1]] * Vector3(s, 1, 1))
			var nn: Vector3 = (v[1] - v[0]).cross(v[3] - v[0]).normalized() * s; var c := Color(serit if j == 0 or j == 1 else dis); c = c.darkened(.10 * (j % 2) + .12 * h); var ci := Color(ic).darkened(.08 * (i % 2)); var o := nn * .035
			var D := [v[0], v[1], v[2], v[3]] if s < 0 else [v[0], v[3], v[2], v[1]]; var UU := [Vector2(f, h), Vector2(f + .1, h), Vector2(f + .1, h + .1), Vector2(f, h + .1)]; if (v[1] - v[0]).cross(v[3] - v[0]).dot(nn) * s < 0: pass
			y.dort([D[0], D[1], D[2], D[3]], UU, [nn, nn, nn, nn], [c, c, c, c], 2); y.dort([D[3] - o, D[2] - o, D[1] - o, D[0] - o], UU, [-nn, -nn, -nn, -nn], [ci, ci, ci, ci], 2)
		var R := []; var K := []
		for i in n + 1: R.append(P[i][0] * Vector3(s, 1, 1) + Vector3(0, .02, 0)); K.append(.055 * (W / 1.5) ** .5)
		y.boru(R, K, 6, "7a5636", "6a4a2e", 2)
	var om := []; var ok := []
	for i in n + 1: om.append(P[i][m] + Vector3(0, -.02, 0)); ok.append(.05 * W * .5)
	y.boru(om, ok, 6, "5e4029", "5e4029", 2); return P
static func bot(kirik := false, no := "7") -> Node3D: # kurtarma sandalı
	var g := Node3D.new(); var y := Yap.new()
	govde(y, 4.0, 1.7, .75, "e8e2d2", "d9632c", "a9835a", (func(f, h, s): return s > 0 and f > .52 and f < .72 and h > .3 and h < .85) if kirik else Callable())
	for z in [-1.0, .1, 1.1]: kalas(y, Vector3(-.72 if z < 1 else -.6, .5, z), Vector3(.72 if z < 1 else .6, .5, z), .3, .05, "b58a5a")
	for k in 7: kalas(y, Vector3(-.45, .12, -1.3 + k * .42), Vector3(.45, .12, -1.3 + k * .42), .3, .03, "9c764c")
	dugum(y.ag([M("kabuk"), M("duz"), M("ahsap")]), g); var t := Label3D.new(); t.text = "UMUT · %s" % no; t.font_size = 64; t.pixel_size = .003; t.modulate = Color("20364a"); t.outline_size = 0; t.position = Vector3(.80, .56, -.7); t.rotation = Vector3(.12, PI / 2 + .06, 0); t.shaded = true; g.add_child(t); return g
static func enkaz() -> Node3D:
	var g := Node3D.new(); var y := Yap.new(); var P = govde(y, 17, 5.2, 3.1, "3f5a68", "d8d2c2", "6d5a45", func(f, h, s): return (s > 0 and f > .55 and f < .74 and h > .2) or (s < 0 and f > .3 and f < .38 and h > .4) or (s > 0 and f > .2 and f < .27 and h > .55))
	for k in 24:
		if k in [9, 10, 15, 16, 17]: continue
		var z := -6.6 + k * .56; var w := 2.45 * pow(sin(clampf((z / 17 + .5) * .86 + .14, 0, 1) * PI), .55); kalas(y, Vector3(-w, 2.55, z), Vector3(w * (.45 if k in [8, 18, 14] else 1.), 2.55, z), .5, .07, ["8c6e4c", "7d6243", "967855"][k % 3])
	for k in 7:
		# kaburgalar
		var z := -.6 + k * .62; ip(y, Vector3(2.35, 2.5, z), Vector3(.8, .35, z), .07, "4e3b28", .25)
	# kaptan köşkü
	for q in [[-1.5, -5.6, -1.5, -2.6], [1.5, -5.6, 1.5, -2.6], [-1.5, -5.6, 1.5, -5.6]]: for h in 5: if not (h in [2, 3] and absf(q[0]) > 1 and q[2] == q[0]): kalas(y, Vector3(q[0], 2.8 + h * .42, q[1]), Vector3(q[2], 2.8 + h * .42, q[3]), .07, .40, ["dcd6c6", "cfc8b6"][h % 2], Vector3.UP)
	for q in [[-1.5, -5.6], [1.5, -5.6], [-1.5, -2.6], [1.5, -2.6], [-1.5, -4.1], [1.5, -4.1]]: kalas(y, Vector3(q[0], 2.55, q[1]), Vector3(q[0], 4.75, q[1]), .14, .14, "5b6d74", Vector3.RIGHT)
	kalas(y, Vector3(0, 4.82, -6.0), Vector3(0, 4.82, -2.2), 3.5, .1, "9c3f2c"); kalas(y, Vector3(0, 4.9, -5.8), Vector3(0, 4.9, -2.5), 2.7, .1, "b04a34")
	y.boru([Vector3(0, 2.5, .9), Vector3(.1, 5.2, 1.0), Vector3(.5, 7.6, 1.5)], [.17, .14, .1], 9, "8a6844", "6f5236", 2); y.boru([Vector3(.5, 7.5, 1.5), Vector3(2.4, 6.1, 2.2), Vector3(3.6, 4.2, 2.8)], [.09, .08, .06], 7, "6f5236", "5c442c", 2)
	for q in [[Vector3(.45, 7.3, 1.45), Vector3(-2.2, 2.8, 5.0)], [Vector3(.45, 7.3, 1.45), Vector3(-2.1, 2.8, -1.6)], [Vector3(3.5, 4.3, 2.75), Vector3(2.4, 2.7, 4.4)]]: ip(y, q[0], q[1], .03, "9a8256", .35)
	for k in 6: ip(y, Vector3(-1.6 + k * .64, 3.35, 7.7 - absf(k - 2.5) * .5), Vector3(-1.6 + k * .64, 2.7, 7.4 - absf(k - 2.5) * .5), .04, "9aa4a6")
	dugum(y.ag([M("kabuk"), M("duz"), M("ahsap")]), g); var kum := Yap.new(); perde(kum, Vector3(.55, 7.2, 1.5), Vector3(3.3, 4.6, 2.7), Vector3(1.2, 2.9, 2.6), "cfc3a4"); dugum(kum.ag([null, kumas(.12)]), g).mesh.surface_set_material(0, kumas(.12))
	var t := Label3D.new(); t.text = "UMUT"; t.font_size = 160; t.pixel_size = .005; t.modulate = Color("e9e2cf"); t.outline_size = 0; t.position = Vector3(1.86, 2.75, 6.1); t.rotation = Vector3(.05, 1.14, 0); t.shaded = true; g.add_child(t); return g
static func perde(y: Yap, a: Vector3, b: Vector3, c: Vector3, renk): # yırtık üçgen bez
	var n := 6; var k := Color(renk); var no := (b - a).cross(c - a).normalized()
	for i in n: for j in n - i:
		var p := func(u, v): var r: float = 1. - u - v; return a * r + b * u + c * v + no * sin(u * PI) * sin(v * PI) * .5
		if (i * 7 + j * 3) % 11 == 4: continue
		var u := i / float(n); var v := j / float(n); var d := 1. / n; var q := [p.call(u, v), p.call(u + d, v), p.call(u + d, v + d) if i + j < n - 1 else p.call(u, v + d), p.call(u, v + d)]; y.dort(q, [Vector2(u, v), Vector2(u + d, v), Vector2(u + d, v + d), Vector2(u, v + d)], [no, no, no, no], [k, k, k.darkened(.1), k], 1)
static func kulube() -> Node3D:
	var g := Node3D.new(); var y := Yap.new(); var D := ["a68458", "967549", "b08e62", "8a6b43"]
	for k in 14: kalas(y, Vector3(-3.3, .42, -2.6 + k * .5), Vector3(3.3, .42, -2.6 + k * .5), .48, .08, D[(k * 5) % 4])
	for x in [-3.1, 0, 3.1]: for z in [-2.5, 0, 2.5, 3.8]: kutuk(y, Vector3(x, -.9, z), Vector3(x, .4, z), .13, "6b5036", 7)
	for h in 7:
		# duvarlar: kuzey, doğu, batı, güney (kapı ve pencere boşluklu)
		var yy := .64 + h * .36; var c: String = D[(h * 3 + 1) % 4]; var pen := h in [3, 4]; kalas(y, Vector3(-3.05, yy, -2.5), Vector3(3.05, yy, -2.5), .07, .34, c)
		for x in [-3.05, 3.05]:
			if pen: kalas(y, Vector3(x, yy, -2.5), Vector3(x, yy, -.8), .07, .34, c); kalas(y, Vector3(x, yy, .7), Vector3(x, yy, 2.5), .07, .34, c)
			else: kalas(y, Vector3(x, yy, -2.5), Vector3(x, yy, 2.5), .07, .34, c)
		kalas(y, Vector3(-3.05, yy, 2.5), Vector3(-.75, yy, 2.5), .07, .34, c); if h > 5: kalas(y, Vector3(-.75, yy, 2.5), Vector3(.75, yy, 2.5), .07, .34, c)
		if pen: kalas(y, Vector3(.75, yy, 2.5), Vector3(1.2, yy, 2.5), .07, .34, c); kalas(y, Vector3(2.5, yy, 2.5), Vector3(3.05, yy, 2.5), .07, .34, c)
		else: kalas(y, Vector3(.75, yy, 2.5), Vector3(3.05, yy, 2.5), .07, .34, c)
	for x in [-3.05, 3.05]: for z in [-2.5, 2.5]: kutuk(y, Vector3(x, .4, z), Vector3(x, 3.1, z), .12, "6b5036", 7)
	for x in [-3.0, -.9, .9, 3.0]: kutuk(y, Vector3(x, .4, 4.15), Vector3(x, 2.65, 4.15), .08, "6b5036", 7)
	for x in [-.8, .8]: kalas(y, Vector3(x, .46, 2.5), Vector3(x, 2.7, 2.5), .12, .14, "5e452c", Vector3.RIGHT)
	for q in [[-3.0, -.9], [.9, 3.0]]: kalas(y, Vector3(q[0], 1.25, 4.15), Vector3(q[1], 1.25, 4.15), .07, .1, "8a6b43"); kalas(y, Vector3(q[0], .85, 4.15), Vector3(q[1], .85, 4.15), .05, .08, "8a6b43")
	for k in 3: kalas(y, Vector3(-.8, .3 - k * .2, 4.6 + k * .32), Vector3(.8, .3 - k * .2, 4.6 + k * .32), .32, .07, "967549")
	for k in 15:
		# paslı oluklu çatı
		var x := -3.5 + k * .5; var c := Color("8f5a40").lerp(Color("6f7d80"), [0., .2, .85, .5, .1][k % 5]); kalas(y, Vector3(x, 4.0, -.1), Vector3(x, 2.62 + (k % 3) * .02, -3.2), .5, .05, c, Vector3.UP)
		if k != 11: kalas(y, Vector3(x, 4.02, -.2), Vector3(x, 2.55 + (k % 2) * .03, 4.7), .5, .05, c.darkened(.06), Vector3.UP)
	for x in [-3.05, 3.05]: for h in 3: kalas(y, Vector3(x, 3.1 + h * .28, -2.2 + h * .75), Vector3(x, 3.1 + h * .28, 2.3 - h * .8), .07, .28, D[h])
	# içerisi: harita panosu, masa üstü, telsiz
	kalas(y, Vector3(-1.4, 2.0, -2.42), Vector3(.6, 2.0, -2.42), .03, 1.2, "b99a6a", Vector3.UP); for q in [[-1.0, 2.2, "efe6cf"], [-.3, 1.85, "dfe8ea"], [.2, 2.25, "efe0c0"], [-.9, 1.72, "e8d8d0"]]: kalas(y, Vector3(q[0] - .18, q[1], -2.39), Vector3(q[0] + .2, q[1], -2.39), .01, .42, q[2], Vector3.UP)
	kalas(y, Vector3(-1.5, 1.22, -1.8), Vector3(.9, 1.22, -1.8), .95, .07, "8a6b43"); for x in [-1.4, .8]: for z in [-2.2, -1.4]: kalas(y, Vector3(x, .45, z), Vector3(x, 1.2, z), .08, .08, "6b5036", Vector3.RIGHT)
	dugum(y.ag([M("kabuk"), M("duz"), M("ahsap")]), g); var te := telsiz(); te.position = Vector3(.3, 1.26, -1.85); g.add_child(te)
	model("bed_frame", g, Vector3(2.3, .46, -1.2), .62, 0); model("shelf_small", g, Vector3(-2.95, 1.7, -.9 + .9), .7, PI / 2); model("chair", g, Vector3(-.4, .46, -.75), .62, PI + .5); model("box_small", g, Vector3(-2.5, .46, 1.7), .55, .3); model("crates_stacked", g, Vector3(2.45, .46, 1.7), .5, .2); model("barrel_large", g, Vector3(3.9, -.35, 1.6), .55); model("barrel_small", g, Vector3(3.95, -.35, 2.6), .7, .6); model("bottle_A_green", g, Vector3(-1.1, 1.26, -1.7), .6); model("bottle_B_brown", g, Vector3(-1.3, 1.26, -1.95), .6)
	for q in [[Vector3(0, 1.75, -2.5), Vector3(6.1, 2.8, .1), 0.], [Vector3(-3.05, 1.75, 0), Vector3(.12, 2.8, 5), 0.], [Vector3(3.05, 1.75, 0), Vector3(.12, 2.8, 5), 0.], [Vector3(-1.9, 1.75, 2.5), Vector3(2.3, 2.8, .1), 0.], [Vector3(1.9, 1.75, 2.5), Vector3(2.3, 2.8, .1), 0.], [Vector3(-.3, .85, -1.8), Vector3(2.4, .8, .95), 0.], [Vector3(0, .2, .8), Vector3(6.6, .5, 7.1), 0.], [Vector3(2.3, .8, -1.2), Vector3(1.2, .7, 2.3), 0.], [Vector3(-2, .9, 4.2), Vector3(2.1, .9, .15), 0.], [Vector3(2, .9, 4.2), Vector3(2.1, .9, .15), 0.]]: kutle(g, q[0], q[1])
	kutle(g, Vector3(0, .02, 5.05), Vector3(1.8, .1, 1.5), Vector3(.52, 0, 0)); return g
static func telsiz() -> Node3D:
	var g := Node3D.new(); var y := Yap.new(); y.e(Yap.kut(.62, .36, .3), "4c5a48", Yap.don(Vector3(0, .18, 0)), "5d6c56", 1); y.e(Yap.kut(.56, .3, .02), "2f3830", Yap.don(Vector3(0, .18, .155)), "394439", 1)
	for x in [-.18, 0, .18]: y.e(Yap.sil(.035, .04, .04, 10), "c9bfa2", Yap.don(Vector3(x, .1, .18), Vector3(PI / 2, 0, 0)), "a99f84", 1)
	y.e(Yap.kut(.24, .1, .02), "e9c46a", Yap.don(Vector3(-.12, .25, .165)), "f3d98c", 1); y.e(Yap.sil(.007, .01, .8, 6), "b9c0c0", Yap.don(Vector3(.27, .75, -.05), Vector3(0, 0, -.18)), "d9dede", 1); y.e(Yap.kut(.1, .16, .07), "2a2f2a", Yap.don(Vector3(.46, .08, .1), Vector3(0, .4, 0)), "3a413a", 1); dugum(y.ag().duplicate(), g).mesh.surface_set_material(0, M("duz")); return g
static func direk() -> Node3D: # zirvedeki anten ve işaret noktası
	var g := Node3D.new(); var y := Yap.new()
	for k in 3: var a := k * TAU / 3; y.boru([Vector3(cos(a) * 1.1, -.4, sin(a) * 1.1), Vector3(cos(a) * .5, 4.0, sin(a) * .5), Vector3(cos(a) * .12, 8.6, sin(a) * .12)], [.05, .045, .035], 6, "9a5b45", "c8ccc8", 0)
	for h in 8:
		var t := h / 8.; var r := lerpf(1.02, .16, t); var yy := .3 + h * 1.05
		for k in 3: var a := k * TAU / 3; var b := (k + 1) * TAU / 3; ip(y, Vector3(cos(a) * r, yy, sin(a) * r), Vector3(cos(b) * r * .88, yy + .95, sin(b) * r * .88), .022, "a8a49a"); ip(y, Vector3(cos(a) * r, yy, sin(a) * r), Vector3(cos(b) * r, yy, sin(b) * r), .022, "a8a49a")
	for k in 5: ip(y, Vector3(-.7 + k * .08, 7.0 + k * .4, 0), Vector3(.7 - k * .08, 7.0 + k * .4, 0), .02, "d0d4d0")
	y.e(Yap.kut(.7, .9, .45), "55675a", Yap.don(Vector3(1.6, .45, .2), Vector3(0, .4, 0)), "6c8070", 1); y.e(Yap.kut(.5, .5, .03), "d8c27a", Yap.don(Vector3(1.69, .55, .42), Vector3(0, .4, 0)), "e6d596", 1); ip(y, Vector3(1.5, .8, .1), Vector3(.5, 2.2, .1), .025, "2b2b2b", .5)
	dugum(y.ag([M("duz"), M("duz")]), g); kutle(g, Vector3(0, 2, 0), Vector3(1.7, 5, 1.7)); return g
static func alev(ust: Node3D, p: Vector3, s := 1.0, n := 3) -> Node3D:
	var g := Node3D.new(); g.position = p; ust.add_child(g); var q := QuadMesh.new(); q.size = Vector2(1.0, 1.35); q.center_offset = Vector3(0, .62, 0)
	for k in n:
		var m := ShaderMaterial.new(); m.shader = load("res://s/alev.gdshader"); m.set_shader_parameter("gur", load("res://d/zemin.png")); m.set_shader_parameter("fz", k * 3.7); var d := dugum(q, g, Vector3(cos(k * 2.1) * .10 * s * (n - 1), 0, sin(k * 2.1) * .10 * s * (n - 1))); d.scale = Vector3.ONE * s * (1. - k * .13); d.material_override = m; d.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; d.extra_cull_margin = 2
	return g
static func toz(ust: Node3D, p: Vector3, o := {}) -> CPUParticles3D: # genel parçacık
	var c := CPUParticles3D.new(); c.amount = o.get("n", 12); c.lifetime = o.get("t", 1.5); c.position = p; c.direction = o.get("d", Vector3.UP); c.spread = o.get("yay", 25.); c.initial_velocity_min = o.get("h", 1.) * .6; c.initial_velocity_max = o.get("h", 1.); c.gravity = o.get("g", Vector3.ZERO); c.scale_amount_min = o.get("b", .1) * .6; c.scale_amount_max = o.get("b", .1); c.one_shot = o.get("tek", false); c.explosiveness = o.get("pat", 0.)
	if o.has("r"): c.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE; c.emission_sphere_radius = o.r
	var q := QuadMesh.new(); var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.billboard_keep_scale = true; m.texture_repeat = false; m.vertex_color_use_as_albedo = true; m.albedo_texture = load("res://d/parca.png"); if o.get("ek", false): m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	q.material = m; c.mesh = q; var gr := Gradient.new(); var k := Color(o.get("c", "ffffff")); var k2 := Color(o.get("c2", k)); gr.offsets = [0., .2, 1.]; gr.colors = [Color(k, 0), k, Color(k2, 0)]; c.color_ramp = gr; var cu := Curve.new(); cu.add_point(Vector2(0, o.get("s0", 1.))); cu.max_value = 4.; cu.add_point(Vector2(1, o.get("s1", 1.))); c.scale_amount_curve = cu; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; ust.add_child(c); return c
static func atesYeri() -> Node3D:
	var g := Node3D.new(); var y := Yap.new()
	for k in 9: var a := k * TAU / 9; y.e(Yap.kure(.19, 8), ["8a857c", "9c968a", "77726a"][k % 3], Yap.don(Vector3(cos(a) * .62, .06, sin(a) * .62), Vector3(k, k * 2., 0), Vector3(1.1, .8, .9)), "a8a294", 1)
	for k in 5: var a := k * TAU / 5 + .3; kutuk(y, Vector3(cos(a) * .5, .05, sin(a) * .5), Vector3(cos(a) * -.06, .42, sin(a) * -.06), .07, "5b4029", 7)
	y.e(Yap.sil(.5, .55, .05, 12), "2c2723", Yap.don(Vector3(0, .02, 0)), "3a332d", 1); dugum(y.ag([M("kabuk"), M("duz")]), g); return g
static func barinak(n := 9) -> Node3D: # palmiye dallarından sığınak
	var g := Node3D.new(); var y := Yap.new()
	for x in [-1.5, 1.5]: kutuk(y, Vector3(x, -.3, .9), Vector3(x, 2.05, .9), .08, "7d6146", 7); kutuk(y, Vector3(x, 2.0, 1.0), Vector3(x * 1.05, .02, -1.6), .06, "7d6146", 7)
	kutuk(y, Vector3(-1.8, 2.05, .9), Vector3(1.8, 2.05, .9), .07, "8a6c4c", 7); for k in 3: kutuk(y, Vector3(-1.6, 1.5 - k * .62, .28 - k * .82), Vector3(1.6, 1.5 - k * .62, .28 - k * .82), .04, "8a6c4c", 6)
	for x in [-1.5, 1.5]: for q in [[.0, .06], [.0, -.06]]: y.e(Yap.sil(.11, .11, .1, 8), "c2a672", Yap.don(Vector3(x, 1.93 + q[1], .9)), "b0945f", 1)
	for r in 3:
		for k in n:
			var x := -1.75 + k * 3.5 / (n - 1); var Q := []; var G := []; var z0 := 1.25 - r * .85; var y0 := 2.28 - r * .62
			for i in 6: var t := i / 5.; Q.append(Vector3(x + sin(k * 3.1) * .12 * t, y0 - t * 1.05 - t * t * .10 + (k % 2) * .03, z0 - t * 1.42)); G.append(.36 * sin(minf(1, t + .22) * PI * .8) + .05)
			var kk := .8 + ((k * 7 + r * 3) % 5) * .07; y.serit(Q, G, Vector3.RIGHT, Color(kk, kk * .92, kk * .6), Color(kk * 1.1, kk, kk * .62), 3, .1)
	for k in 6:
		var Q := []; var G := []; for i in 4: Q.append(Vector3(-1.1 + k * .42, .06 + (k % 2) * .02, .7 - i * .62)); G.append(.3)
		y.serit(Q, G, Vector3.RIGHT, Color(.75, .72, .5), Color(.85, .8, .5), 3, .05)
	dugum(y.ag([M("kabuk"), M("duz")]), g); var m: ArrayMesh = g.get_child(0).mesh; for i in m.get_surface_count(): m.surface_set_material(i, [M("kabuk"), M("duz"), M("palmiye")][i])
	return g
static func sal(a: int) -> Node3D: # aşama 1 gövde, 2 güverte, 3 direk, 4 yelken, 5 dümen ve erzak
	var g := Node3D.new(); var y := Yap.new(); var R := ["8e6d4a", "7f5f3f", "9a7853"]
	if a < 1: return g
	for i in 8: var x := -1.58 + i * .45; var L: float = 2.35 + [.1, .28, .4, .5, .46, .38, .22, .05][i]; kutuk(y, Vector3(x, .0, -L), Vector3(x + sin(i * 4.) * .03, .0, 2.35 + (i % 3) * .1), .225, R[i % 3], 10)
	for z in [-1.7, 0., 1.7]: kutuk(y, Vector3(-1.95, .27, z), Vector3(1.95, .27, z), .095, "6e5238", 8); for i in 8: y.e(Yap.sil(.25, .25, .09, 10), "c4a874", Yap.don(Vector3(-1.58 + i * .45, .02, z), Vector3(PI / 2, 0, 0)), "ab8f5c", 1)
	if a > 1: for i in 11: kalas(y, Vector3(-1.72 + (i % 3) * .04, .40, -1.95 + i * .385), Vector3(1.72 - (i % 2) * .06, .40, -1.95 + i * .385), .36, .06, ["b58f62", "a68155", "c09a6c"][i % 3])
	if a > 2:
		kutuk(y, Vector3(0, .2, -.75), Vector3(.03, 5.0, -.75), .1, "7d6044", 9); kutuk(y, Vector3(-1.65, 4.45, -.62), Vector3(1.65, 4.45, -.62), .06, "7d6044", 7); kutuk(y, Vector3(-1.45, 1.35, -.62), Vector3(1.45, 1.35, -.62), .05, "7d6044", 7); y.e(Yap.sil(.2, .24, .3, 10), "6e5238", Yap.don(Vector3(0, .5, -.75)), "7d6044", 1)
		for q in [[Vector3(0, 4.8, -.75), Vector3(-1.7, .4, 1.6)], [Vector3(0, 4.8, -.75), Vector3(1.7, .4, 1.6)], [Vector3(0, 4.8, -.75), Vector3(0, .35, -2.5)]]: ip(y, q[0], q[1], .02, "c4a874", .12)
	if a > 4:
		kutuk(y, Vector3(.1, .95, 1.5), Vector3(.0, .1, 3.1), .05, "8a6c4c", 7); kalas(y, Vector3(.0, .25, 2.75), Vector3(-.05, -.55, 3.35), .4, .05, "a68155", Vector3.RIGHT); for x in [-.2, .2]: kutuk(y, Vector3(x, .4, 2.05), Vector3(x, .95, 2.05), .045, "6e5238", 6)
	dugum(y.ag([M("kabuk"), M("duz"), M("ahsap")]), g)
	var ms: ArrayMesh = g.get_child(0).mesh
	if ms.get_surface_count() > 2: ms.surface_set_material(2, M("ahsap"))
	if a > 3: g.add_child(yelken())
	if a > 4: model("barrel_small", g, Vector3(-1.3, .43, 1.3), .55, .4); model("crates_stacked", g, Vector3(1.2, .43, 1.35), .36, .3)
	return g
static func yelken() -> MeshInstance3D: # yamalı yelken; rüzgârla şişer
	var y := Yap.new(); var n := 12; var K := ["d9cba6", "cbb98f", "e2d6b6", "b9825a"]
	var p := func(i, j): var u: float = i / 12.; var v: float = j / 12.; return Vector3((u - .5) * lerpf(3.1, 2.7, v), 4.42 - v * 3.05, -.62 - sin(u * PI) * sin((v * .9 + .05) * PI) * .72)
	for i in n: for j in n:
		var no: Vector3 = (p.call(i, j + 1) - p.call(i, j)).cross(p.call(i + 1, j) - p.call(i, j)).normalized(); var yama: int = 0 if j < 5 else 1; if i > 6 and j > 6: yama = 3
		if i < 4 and j < 4: yama = 2
		var c := Color(K[yama]); y.dort([p.call(i, j), p.call(i + 1, j), p.call(i + 1, j + 1), p.call(i, j + 1)], [Vector2(i, j) / 12., Vector2(i + 1, j) / 12., Vector2(i + 1, j + 1) / 12., Vector2(i, j + 1) / 12.], [no, no, no, no], [c, c, c, c], 1)
	var m := y.ag(); m.surface_set_material(0, kumas(.07)); var d := MeshInstance3D.new(); d.mesh = m; d.name = "Yelken"; return d
static func alet(ad: String) -> Node3D: # elde tutulanlar (sap y ekseninde)
	var g := Node3D.new(); var y := Yap.new()
	if ad == "balta":
		y.boru([Vector3(0, -.28, 0), Vector3(.01, .2, 0), Vector3(-.01, .62, 0)], [.03, .026, .03], 7, "7d5f3f", "93734e"); y.e(Yap.kure(.15, 7), "6f7274", Yap.don(Vector3(0, .54, .13), Vector3(.1, 0, 0), Vector3(.34, .85, 1.25)), "9a9da0", 1); for k in 4: y.e(Yap.sil(.045, .045, .03, 7), "c9ad78", Yap.don(Vector3(0, .45 + k * .055, 0), Vector3(.25 * (k % 2), 0, 0)), "b59a66", 1)
	elif ad == "mizrak":
		y.boru([Vector3(0, -.75, 0), Vector3(0, .4, 0), Vector3(0, 1.15, 0)], [.024, .024, .02], 7, "86684a", "a08058"); y.e(Yap.sil(.0, .055, .3, 5), "6c7073", Yap.don(Vector3(0, 1.27, 0), Vector3.ZERO, Vector3(1, 1, .5)), "b9bcbe", 1); for k in 4: y.e(Yap.sil(.034, .034, .03, 7), "c9ad78", Yap.don(Vector3(0, 1.0 + k * .035, 0)), "b59a66", 1)
	elif ad == "mesale":
		y.boru([Vector3(0, -.3, 0), Vector3(0, .1, 0), Vector3(0, .45, 0)], [.028, .028, .034], 7, "7d5f3f", "5b4029"); y.e(Yap.sil(.07, .05, .2, 8), "3b2d24", Yap.don(Vector3(0, .5, 0)), "6b4a33", 1)
	dugum(y.ag([M("kabuk"), M("duz")]), g); if ad == "mesale": alev(g, Vector3(0, .52, 0), .42, 2)
	return g
static func yerdeki(ad: String) -> ArrayMesh: # toplanan küçük şeyler
	if B.has("y_" + ad): return B["y_" + ad]
	var y := Yap.new()
	match ad:
		"dal": y.boru([Vector3(-.5, .05, .04), Vector3(0, .07, -.03), Vector3(.5, .05, .05)], [.03, .035, .02], 6, "7d6146", "94775a"); y.boru([Vector3(.05, .07, -.02), Vector3(.25, .12, -.22)], [.02, .012], 5, "7d6146", "94775a"); y.boru([Vector3(-.4, .04, -.2), Vector3(.3, .05, .22)], [.024, .018], 5, "6e553c", "85694c")
		"tas": for q in [[0, 0, .15, "8f8a80"], [.2, .08, .1, "a39d91"], [-.13, .15, .09, "7b766d"]]: y.e(Yap.kure(q[2], 7), q[3], Yap.don(Vector3(q[0], q[2] * .5, q[1]), Vector3(q[0] * 9, 1, 0), Vector3(1.15, .75, .95)), Color(q[3]).lightened(.15), 1)
		"odun": kutuk(y, Vector3(-.75, .16, 0), Vector3(.75, .16, 0), .16, "80633f", 9)
		"yaprak":
			for k in 3:
				var Q := []; var G := []; var a := k * .5 - .5; for i in 5: var t := i / 4.; Q.append(Vector3(cos(a) * t * 1.3, .05 + sin(t * PI) * .14, sin(a) * t * 1.3)); G.append(.22)
				y.serit(Q, G, Vector3(-sin(a), 0, cos(a)), Color(.95, .95, .7), Color(1.1, 1.05, .7), 1, .15)
		"hindistan": for q in [[0, 0], [.2, .13]]: y.e(Yap.kure(.13, 9), "5f3f22", Yap.don(Vector3(q[0], .11, q[1])), "8a6238", 1)
		"muz": for k in 5: y.boru([Vector3(-.12, .06 + k * .015, -.08 + k * .05), Vector3(0, .13 + k * .01, -.08 + k * .05), Vector3(.14, .07 + k * .012, -.08 + k * .05)], [.02, .034, .014], 6, "e6c23a", "f2d75a", 1)
		"kumas": y.e(Yap.kut(.5, .07, .36), "cdbd96", Yap.don(Vector3(0, .04, 0)), "e0d3b2", 1); y.e(Yap.kut(.44, .06, .3), "b9825a", Yap.don(Vector3(.02, .1, .01), Vector3(0, .2, 0)), "cd9a70", 1)
		"hurda": y.e(Yap.kut(.4, .03, .26), "8a5a42", Yap.don(Vector3(0, .05, 0), Vector3(.1, .4, .1)), "a87a5c", 1); y.e(Yap.sil(.05, .05, .4, 8), "7f8a8c", Yap.don(Vector3(.05, .1, .05), Vector3(1.4, .6, 0)), "a4adae", 1); y.e(Yap.sil(.1, .1, .04, 9), "9a6246", Yap.don(Vector3(-.12, .09, .1), Vector3(.3, 0, .2)), "b58060", 1)
		"bitki":
			for k in 7:
				var a := k * .9; var h := .22 + (k % 3) * .07; var u := Vector3(cos(a) * .13, h, sin(a) * .13); y.boru([Vector3(cos(a) * .03, 0, sin(a) * .03), u], [.012, .007], 4, "4d7a3a", "6b9a4a"); for s in 5: var b := s * TAU / 5; y.e(Yap.kure(.03, 5), "6f8cff", Yap.don(u + Vector3(cos(b) * .035, .01, sin(b) * .035), Vector3.ZERO, Vector3(1, .5, 1)), "b7c4ff", 2)
				y.e(Yap.kure(.018, 5), "ffe48a", Yap.don(u + Vector3(0, .02, 0)), "ffe48a", 2)
		"balik": y.e(Yap.kure(.15, 9), "5f8ea6", Yap.don(Vector3(0, .06, 0), Vector3.ZERO, Vector3(1.4, .5, .55)), "b9d3dc", 1); y.e(Yap.sil(.0, .1, .14, 4), "4f7c94", Yap.don(Vector3(-.26, .06, 0), Vector3(0, 0, -PI / 2), Vector3(1, 1, .25)), "6f9cb4", 1)
		"kasa": y.e(Yap.kut(.62, .42, .42), "9a7448", Yap.don(Vector3(0, .21, 0)), "b58c5c", 1); for x in [-.24, .24]: y.e(Yap.kut(.07, .45, .45), "6e5134", Yap.don(Vector3(x, .215, 0)), "7f6040", 1)
		"bavul": y.e(Yap.kut(.7, .2, .48), "7a3f33", Yap.don(Vector3(0, .1, 0)), "8f4c3d", 1); y.e(Yap.kut(.72, .03, .5), "c9a24e", Yap.don(Vector3(0, .12, 0)), "c9a24e", 1); y.e(Yap.kut(.2, .05, .06), "4d2a22", Yap.don(Vector3(0, .12, .27)), "4d2a22", 1); for x in [-.2, .2]: y.e(Yap.kut(.05, .21, .49), "5c2f27", Yap.don(Vector3(x, .1, 0)), "5c2f27", 1)
		"kagit": y.e(Yap.kut(.26, .012, .34), "f1e7cc", Yap.don(Vector3(0, .02, 0), Vector3(.03, .3, .04)), "fff8e4", 1); for k in 6: y.e(Yap.kut(.18, .004, .012), "6a5a48", Yap.don(Vector3(0, .029, -.1 + k * .04).rotated(Vector3.UP, .3), Vector3(.03, .3, .04)), "6a5a48", 1)
		"pil": y.e(Yap.kut(.34, .24, .2), "2f3a3d", Yap.don(Vector3(0, .12, 0)), "465458", 1); y.e(Yap.kut(.35, .07, .21), "e0b23c", Yap.don(Vector3(0, .15, 0)), "e0b23c", 1); for x in [-.1, .1]: y.e(Yap.sil(.025, .025, .06, 7), "c8ccc8", Yap.don(Vector3(x, .27, 0)), "e8ece8", 1)
	var m := y.ag(); var K := y.L.keys(); K.sort()
	for i in K.size(): m.surface_set_material(i, M("kabuk") if K[i] == 0 else (M("palmiye") if ad == "yaprak" else M("duz")))
	if ad == "bitki": m.surface_set_material(m.get_surface_count() - 1, isikliRenk())
	B["y_" + ad] = m; return m
static func isikliRenk() -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.vertex_color_use_as_albedo = true; m.vertex_color_is_srgb = true; m.emission_enabled = true; m.emission = Color("5f78ff"); m.emission_energy_multiplier = .55; return m
static func fener() -> Node3D: # deniz feneri adacığı
	var g := Node3D.new(); var y := Yap.new(); var tm = M("tas")
	for k in 26: var a := k * 2.399; var r := sqrt(k / 26.) * 15.; var n := dugum(load("res://pisen/kaya%d.res" % (k % 4)), g, Vector3(cos(a) * r, -1.6 + (1. - r / 15.) * 2.4, sin(a) * r)); var s := lerpf(6.4, 3.0, r / 15.); n.scale = Vector3(s, s * .55, s); n.rotation.y = k * 1.7
	y.e(Yap.sil(9, 11.5, 3.4, 22), "a39c8c", Yap.don(Vector3(0, .6, 0)), "b8b09e", 1); y.e(Yap.sil(8.7, 9, .3, 22), "8c9a5a", Yap.don(Vector3(0, 2.35, 0)), "9aa866", 1)
	var F := [Vector3(0, 2.4, 0), Vector3(0, 8, 0), Vector3(0, 15, 0), Vector3(0, 21, 0)]; y.boru(F, [3.1, 2.75, 2.35, 2.05], 20, "e6ded0", "f0e9dc", 1)
	for k in 3: y.e(Yap.sil(2.93 - k * .42, 3.02 - k * .42, 2.3, 20), "b5442f", Yap.don(Vector3(0, 6 + k * 6., 0)), "c2523a", 1)
	y.e(Yap.sil(2.9, 2.4, .5, 20), "7b7468", Yap.don(Vector3(0, 21.1, 0)), "8f887a", 1); for k in 14: var a := k * TAU / 14; ip(y, Vector3(cos(a) * 2.75, 21.3, sin(a) * 2.75), Vector3(cos(a) * 2.75, 22.3, sin(a) * 2.75), .03, "3d4a50"); ip(y, Vector3(cos(a) * 2.75, 22.3, sin(a) * 2.75), Vector3(cos(a + TAU / 14) * 2.75, 22.3, sin(a + TAU / 14) * 2.75), .03, "3d4a50"); if k % 2: ip(y, Vector3(cos(a) * 1.5, 21.3, sin(a) * 1.5), Vector3(cos(a) * 1.5, 24.0, sin(a) * 1.5), .05, "3d4a50")
	y.e(Yap.sil(.1, 2.0, 1.7, 16), "8e3524", Yap.don(Vector3(0, 24.8, 0)), "a5432f", 1); y.e(Yap.kut(1.4, 2.4, .3), "5a4330", Yap.don(Vector3(0, 3.6, 3.0)), "6d533c", 1); y.e(Yap.kut(1.8, .25, .6), "8f887a", Yap.don(Vector3(0, 4.95, 3.05)), "8f887a", 1); for k in 4: y.e(Yap.kut(.6, .9, .3), "2f3b42", Yap.don(Vector3(0, 9 + k * 3.6, 2.68 - k * .22)), "3f4e56", 1)
	y.e(Yap.kut(5, 2.6, 4), "ddd4c4", Yap.don(Vector3(-5.2, 3.7, -1)), "e8e0d2", 1); y.e(Yap.sil(.1, 3.7, 1.6, 4), "9c3f2c", Yap.don(Vector3(-5.2, 5.8, -1), Vector3(0, PI / 4, 0), Vector3(1, 1, .82)), "b04a34", 1)
	for k in 9: kalas(y, Vector3(-1.2, .75, 11. + k * .62), Vector3(1.2, .75, 11. + k * .62), .54, .09, ["8c6e4c", "7d6243", "967855"][k % 3]); for x in [-1.1, 1.1]: for z in [11.5, 13.6, 15.8]: kutuk(y, Vector3(x, -3, z), Vector3(x, 1.3, z), .13, "5b4430", 7)
	for k in 5: kalas(y, Vector3(-1.1, 2.2 - k * .32, 8.6 + k * .5), Vector3(1.1, 2.2 - k * .32, 8.6 + k * .5), .5, .1, "a39c8c")
	dugum(y.ag([M("kabuk"), M("duz"), M("ahsap")]), g); var is_ := dugum(Yap.sil(1.05, 1.05, 2.2, 16), g, Vector3(0, 22.6, 0)); is_.material_override = isikli("fff0b8", 1.6); is_.name = "Isik"
	var hz := Node3D.new(); hz.name = "Huzme"; hz.position = Vector3(0, 22.6, 0); g.add_child(hz); var hm := ShaderMaterial.new(); hm.shader = load("res://s/huzme.gdshader")
	for t in [0., PI]: for r in [3.5, 6., 10.]: var h := dugum(Yap.sil(.7, r, 190, 28), hz, Vector3(cos(t) * 95, 0, sin(t) * 95), Vector3(0, 0, PI / 2 if t < 1 else -PI / 2)); h.material_override = hm; h.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return g
