extends SceneTree
# Adayı ve bitkileri bir kez üretip pisen/ klasörüne yazar: godot --headless -s pisir.gd
var A := Arazi.new(); var R := RandomNumberGenerator.new()
func mat(sh, o := {}) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://s/" + sh + ".gdshader")
	for k in o: m.set_shader_parameter(k, o[k])
	return m
func kaydet(r, ad): ResourceSaver.save(r, "res://pisen/" + ad + ".res", ResourceSaver.FLAG_COMPRESS)
func _init():
	R.seed = 9; var ze = load("res://d/zemin.png"); var kb = load("res://d/kabuk.png"); var t0 := Time.get_ticks_msec()
	A.pisir(); yukseklikDoku(); var f := FileAccess.open("res://pisen/yukseklik.bin", FileAccess.WRITE); f.store_buffer(A.H.to_byte_array()); f.close()
	var am := mat("arazi", {"zem": ze}); kaydet(am, "m_arazi"); am = load("res://pisen/m_arazi.res"); parca(am)
	var kabuk := mat("kabuk", {"dok": kb}); kaydet(kabuk, "m_kabuk"); kabuk = load("res://pisen/m_kabuk.res"); var ahs := mat("kabuk", {"dok": kb, "ahsap": 1.0, "guc": .6}); kaydet(ahs, "m_ahsap"); kaydet(mat("kabuk", {"dok": ze, "ahsap": 1.0, "guc": .0}), "m_duz")
	var BM := {}
	for q in [["yaprak", .035, .36, 2.2], ["palmiye", .05, .55, 2.5], ["muz", .12, .6, 0.], ["egrelti", .16, .5, 0.], ["cicek", .1, .4, 0.]]: kaydet(mat("bitki", {"res": load("res://d/%s.png" % q[0]), "sal": q[1], "isik": q[2], "dip": q[3], "kab": kb}), "m_" + q[0]); BM[q[0]] = load("res://pisen/m_%s.res" % q[0])
	for i in 3: kaydet(palmiye([6.4, 7.8, 5.2][i], [.55, .32, .8][i], [kabuk, BM.palmiye]), "palmiye%d" % i)
	for i in 2: kaydet(agac([6.2, 7.6][i], [kabuk, BM.yaprak]), "agac%d" % i)
	for i in 3: kaydet(palmiyeU([6.4, 7.8, 5.2][i], [.55, .32, .8][i], BM.palmiye), "palmiye%d_u" % i)
	for i in 2: kaydet(agacU([6.2, 7.6][i], BM.yaprak), "agac%d_u" % i)
	sular()
	kaydet(cali([null, BM.yaprak], .9), "cali0"); kaydet(cali([null, BM.cicek], .62), "cali1"); kaydet(muz([null, BM.muz]), "muz"); kaydet(egrelti([null, BM.egrelti]), "egrelti")
	var tm := mat("kabuk", {"dok": ze, "ahsap": 1.0, "guc": .55, "olc": .8}); kaydet(tm, "m_tas"); tm = load("res://pisen/m_tas.res"); for i in 4: kaydet(kaya(i, tm), "kaya%d" % i)
	yerlestir()
	print("pişti ", Time.get_ticks_msec() - t0, " ms  en yüksek ", Array(A.H).max()); quit()
func parca(am):
	var ce := Node3D.new()
	for cj in 9: for ci in 9:
		var P := PackedVector3Array(); var Nn := PackedVector3Array(); var C := PackedColorArray(); var I := PackedInt32Array(); var en := -99.0
		for j in 33: for i in 33:
			var a: int = ci * 32 + i; var b: int = cj * 32 + j; var x := a - A.Y; var z := b - A.Y; var h := A.H[b * A.N + a]; en = maxf(en, h); P.append(Vector3(x, h, z)); var n := A.nor(x, z); Nn.append(n); var e := 1. - n.y
			var g := A.yum(1.7, 3.1, h + A.g2.get_noise_2d(x * 2., z * 2.) * 1.3); var pt: float = A.patika(x, z); var de: float = A.hat(A.DERE, x, z)[0]; var t := A.yum(2.6, 1., pt + A.g2.get_noise_2d(x * 3., z * 3.) * 1.6) * A.yum(1.2, 2.4, h); t = maxf(t, A.yum(2.8, 1.4, de) * A.yum(.8, 1.8, h)); t = maxf(t, A.yum(8, 5.5, Vector2(x - A.GOLET.x, z - A.GOLET.z).length())); t = maxf(t, .8 * A.yum(7, 3, Vector2(x - A.KAMP.x, z - A.KAMP.z).length()))
			var k := A.yum(.17, .32, e) * A.yum(1.5, 3.5, h); var or_ := (A.y(x - 4, z) + A.y(x + 4, z) + A.y(x, z - 4) + A.y(x, z + 4)) * .25; C.append(Color(g, t, k, clampf(1. - (or_ - h) * .22, .35, 1)))
		if en < -5.9: continue
		for j in 32: for i in 32: var a: int = j * 33 + i; for q in ([a, a + 1, a + 33, a + 1, a + 34, a + 33] if (i + j) % 2 else [a, a + 1, a + 34, a, a + 34, a + 33]): I.append(q)
		var ar := []; ar.resize(13); ar[0] = P; ar[1] = Nn; ar[3] = C; ar[12] = I; var im := ImporterMesh.new(); im.add_surface(Mesh.PRIMITIVE_TRIANGLES, ar, [], {}, am); im.generate_lods(40, 60, []); var m := im.get_mesh(); kaydet(m, "arazi_%d_%d" % [ci, cj])
func palmiye(b: float, eg: float, M) -> ArrayMesh:
	var y := Yap.new(); var P := []; var K := []; var u := Vector3(0, -.3, 0); var n := 12
	for i in n + 1: var t := i / float(n); P.append(u); K.append(lerpf(.27, .13, pow(t, .6)) * (1.55 if i == 0 else (1.2 if i == 1 else 1.)) * (1.06 if i % 2 else .97)); var a := eg * (.25 + t * 1.1); u += Vector3(sin(a), cos(a), 0) * (b + .3) / n
	y.boru(P, K, 10, "a88b68", "8d7350"); u = P[-1]
	for k in 5: y.e(Yap.kure(.15, 6), "5a3a1e", Yap.don(u + Vector3(cos(k * 1.3) * .21, -.17 - (k % 2) * .08, sin(k * 1.3) * .21), Vector3.ZERO, Vector3(1, 1.15, 1)), "7d9a3a")
	for k in 19:
		var kat := k / 19.; var a := k * 2.39996 + R.randf() * .3; var d := Vector3(cos(a), 0, sin(a)); var bas := lerpf(1.25, -.35, pow(kat, .85)); var L := R.randf_range(3.0, 3.6) * (1. - absf(kat - .5) * .25); var Q := []; var G := []; var p := u + Vector3(0, .05, 0)
		for i in 8: var t := i / 7.; Q.append(p); G.append(.62 * sin(minf(1., (t + .18) * 1.1) * PI * .7) + .1); var q := bas - t * t * 1.55 - t * .35; p += (d * cos(q) + Vector3.UP * sin(q)) * L / 7.
		var tn := lerpf(1.16, .72, kat); y.serit(Q, G, d.cross(Vector3.UP).normalized(), Color(tn * .95, tn, tn * .85), Color(tn * 1.12, tn * 1.12, tn * .8), 1, .42)
	y.birles(); return y.ag(M)
func kartlar(y: Yap, m: Vector3, r: Vector3, n: int, b: float, mer: Vector3, al := .55):
	for i in n:
		var t := (i + .5) / n; var fi := acos(1. - 1.75 * t); var te := i * 2.39996; var d := Vector3(sin(fi) * cos(te), cos(fi), sin(fi) * sin(te)); var p := m + d * r * R.randf_range(.72, .98); var no := (d + Vector3(R.randf_range(-.5, .5), R.randf_range(-.2, .5), R.randf_range(-.5, .5))).normalized(); var s := no.cross(Vector3.UP).normalized(); if s.length() < .1: s = Vector3.RIGHT
		var v := no.cross(s).normalized(); var ac := R.randf() * TAU; var S := (s * cos(ac) + v * sin(ac)) * b * R.randf_range(.8, 1.2); var W := (v * cos(ac) - s * sin(ac)) * b * R.randf_range(.8, 1.2); var pp := [p - S - W, p + S - W, p + S + W, p - S + W]; var nn := []; var cc := []
		for q in pp: var h := clampf(((q.y - m.y) / r.y + 1.) * .5, 0, 1); var k := lerpf(al, 1.18, h); nn.append(((q - mer) * Vector3(1, 1.25, 1)).normalized()); cc.append(Color(k * lerpf(.86, 1.1, h), k, k * .82))
		y.dort(pp, [Vector2(0, 1), Vector2(1, 1), Vector2(1, 0), Vector2(0, 0)], nn, cc)
func agac(b: float, M) -> ArrayMesh:
	var y := Yap.new(); var P := []; var K := []
	for i in 7: var t := i / 6.; P.append(Vector3(sin(t * 3.) * .35, -.3 + t * b * .68, cos(t * 2.4) * .3 - .3)); K.append(lerpf(.36, .17, t) * (1.6 if i == 0 else 1.))
	y.boru(P, K, 9, "7c6146", "93775a"); var u: Vector3 = P[-1]
	for k in 5: var a := k * TAU / 5 + .4; y.boru([P[1] + Vector3(0, -.2, 0), P[0] + Vector3(cos(a) * .55, .22, sin(a) * .55), P[0] + Vector3(cos(a) * 1.15, -.05, sin(a) * 1.15)], [.2, .13, .04], 5, "6e553c", "7c6146")
	for k in 4: var a := k * TAU / 4 + .7; var d := Vector3(cos(a), .75, sin(a)); y.boru([P[4], P[4] + d * .9, P[4] + d * 1.9], [.14, .1, .05], 6, "7c6146", "93775a")
	var m := u + Vector3(0, .5, 0); kartlar(y, m + Vector3(0, .5, 0), Vector3(2.1, 1.35, 2.1), 30, .82, m - Vector3(0, 1.2, 0)); for k in 4: var a := k * TAU / 4 + .7; kartlar(y, P[4] + Vector3(cos(a) * 1.95, 1.5 + (k % 2) * .4, sin(a) * 1.95), Vector3(1.35, .95, 1.35), 13, .7, m - Vector3(0, 1.4, 0), .5)
	y.birles(); return y.ag(M)
func cali(M, b: float) -> ArrayMesh: var y := Yap.new(); kartlar(y, Vector3(0, b * .55, 0), Vector3(b, b * .75, b), 13, b * .62, Vector3(0, -b * .5, 0), .5); return tek(y, M)
func tek(y: Yap, M) -> ArrayMesh: var m := y.ag(); m.surface_set_material(0, M[1]); return m
func muz(M) -> ArrayMesh:
	var y := Yap.new()
	for k in 8:
		var a := k * 2.4 + R.randf() * .4; var d := Vector3(cos(a), 0, sin(a)); var bas := 1.42 - k * .1; var L := 1.9 + R.randf() * .7; var Q := []; var G := []; var p := Vector3(0, -.1, 0)
		for i in 7: var t := i / 6.; Q.append(p); G.append(.36 * sin(clampf(t * 1.05 - .04, 0, 1) * PI) + .02); var q := bas - t * t * 1.5; p += (d * cos(q) + Vector3.UP * sin(q)) * L / 6.
		y.serit(Q, G, d.cross(Vector3.UP).normalized(), Color(.62, .7, .55), Color(1.05, 1.08, .8), 1, -.3)
	return tek(y, M)
func egrelti(M) -> ArrayMesh:
	var y := Yap.new()
	for k in 9:
		var a := k * TAU / 9 + R.randf() * .4; var d := Vector3(cos(a), 0, sin(a)); var L := R.randf_range(.75, 1.05); var Q := []; var G := []; var p := Vector3.ZERO
		for i in 5: var t := i / 4.; Q.append(p); G.append(.2); var q := 1.1 - t * 1.6; p += (d * cos(q) + Vector3.UP * sin(q)) * L / 4.
		y.serit(Q, G, d.cross(Vector3.UP).normalized(), Color(.5, .58, .45), Color(1.1, 1.12, .85), 1, .1)
	return tek(y, M)
func kaya(i: int, tm) -> ArrayMesh:
	var k := FastNoiseLite.new(); k.seed = 20 + i; k.frequency = .55; k.fractal_octaves = 3; var s := SphereMesh.new(); s.radial_segments = 14; s.rings = 8; s.radius = 1; s.height = 2; var a := s.surface_get_arrays(0); var V: PackedVector3Array = a[0]; var sc: Vector3 = [Vector3(1.2, .8, 1), Vector3(.9, 1.25, .8), Vector3(1.5, .6, 1.1), Vector3(1, .95, 1.1)][i]
	for q in V.size():
		var v := V[q]; var h := 1. + k.get_noise_3dv(v * 1.6) * .75; var e := v * h
		for ek in [Vector3(1, .3, .2), Vector3(-.6, .2, .8), Vector3(.1, 1, -.1), Vector3(-.3, .4, -.9)]: var n: Vector3 = (ek as Vector3).normalized(); var d := e.dot(n); if d > .78: e -= n * (d - .78) * .85
		V[q] = e * sc
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); st.set_smooth_group(0); for q in V.size(): var c := Color("8d877e").lerp(Color("a89f90"), k.get_noise_3dv(V[q] * 3.) * .5 + .5); st.set_uv(a[4][q]); st.set_color(c); st.add_vertex(V[q])
	for q in a[12]: st.add_index(q)
	st.generate_normals(); var m := st.commit(); var b := m.surface_get_arrays(0); var C: PackedColorArray = b[3]; for q in C.size(): var n: Vector3 = b[1][q]; C[q] = C[q].lerp(Color("6f8a3c"), smoothstep(.55, .95, n.y) * .75).darkened(clampf(-n.y * .3, 0, .3))
	b[3] = C; b[7] = null; b[8] = null; var o := ArrayMesh.new(); o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, b); o.surface_set_material(0, tm); return o

func yukseklikDoku():
	var im := Image.create(A.N, A.N, false, Image.FORMAT_RGH)
	for j in A.N: for i in A.N: var x := i - A.Y; var z := j - A.Y; var h := A.H[j * A.N + i]; im.set_pixel(i, j, Color(h, cimen(x, z, h), 0))
	kaydet(ImageTexture.create_from_image(im), "yukseklik")
func uzak(x, z) -> float: # açık kalması gereken yerlere uzaklık
	var d := minf(A.patika(x, z) - 1.6, A.hat(A.DERE, x, z)[0] - 2.2)
	for q in [[A.KAMP, 8.5], [A.GOLET, 8], [A.KULUBE, 8.5], [A.ENKAZ, 12], [A.SAL, 9], [A.ZIRVE, 5]]: d = minf(d, Vector2(x - q[0].x, z - q[0].z).length() - q[1])
	return d
func cimen(x, z, h) -> float: return A.yum(1.9, 3.0, h) * A.yum(.24, .12, A.egim(x, z)) * A.yum(.2, 1.6, A.patika(x, z) - 1.2) * A.yum(0, 1.5, A.hat(A.DERE, x, z)[0] - 1.8) * A.yum(5.5, 8, Vector2(x - A.GOLET.x, z - A.GOLET.z).length()) * clampf(.62 + A.g2.get_noise_2d(x * 1.4, z * 1.4) * 1.5, 0, 1) * (.35 + .65 * A.yum(3, 8, Vector2(x - A.KAMP.x, z - A.KAMP.z).length()))
func yerlestir():
	var T := {}; var dolu := []
	var ek := func(ad, x, z, s, bat := 0.0, eg := .0):
		if not T.has(ad): T[ad] = []
		var b := Basis(Vector3.UP, R.randf() * TAU); if eg > 0: b = Basis(Quaternion(Vector3.UP, Vector3.UP.lerp(A.nor(x, z), eg).normalized())) * b
		T[ad].append(Transform3D(b.scaled(Vector3.ONE * s), Vector3(x, A.y(x, z) - bat, z)))
	var bos := func(x, z, r):
		for q in dolu: if absf(q.x - x) < r and Vector2(q.x - x, q.y - z).length() < r: return false
		return true
	for k in 5200:
		var x := R.randf_range(-112, 112); var z := R.randf_range(-112, 112); var h := A.y(x, z); var e := A.egim(x, z); var u := uzak(x, z); if h < 1.35 or u < .6: continue
		if h < 3.5 and e < .16 and R.randf() < .5 and bos.call(x, z, 3.1): ek.call("palmiye%d" % (R.randi() % 3), x, z, R.randf_range(.85, 1.2)); dolu.append(Vector2(x, z))
		elif h > 3.4 and h < 30 and e < .24 and bos.call(x, z, 4.1 if A.g1.get_noise_2d(x * 1.5, z * 1.5) > -.12 else 7.5): ek.call("agac%d" % (R.randi() % 2) if R.randf() < .8 else "palmiye%d" % (R.randi() % 2), x, z, R.randf_range(.85, 1.35)); dolu.append(Vector2(x, z))
	for k in 5200:
		var x := R.randf_range(-108, 108); var z := R.randf_range(-108, 108); var h := A.y(x, z); var e := A.egim(x, z); if h < 2.3 or h > 40 or e > .3 or uzak(x, z) < .2: continue
		var r := R.randf(); if r < .16: ek.call("cali0", x, z, R.randf_range(.7, 1.5), .1) 
		elif r < .24: ek.call("cali1", x, z, R.randf_range(.7, 1.2), .05)
		elif r < .31 and h > 3: ek.call("muz", x, z, R.randf_range(.7, 1.25))
		elif r < .72 and h > 2.8: ek.call("egrelti", x, z, R.randf_range(.7, 1.5), 0., .8)
	for k in 2600:
		var x := R.randf_range(-122, 122); var z := R.randf_range(-122, 122); var h := A.y(x, z); var e := A.egim(x, z); var de: float = A.hat(A.DERE, x, z)[0]; var gd := Vector2(x - A.GOLET.x, z - A.GOLET.z).length()
		if A.patika(x, z) < 2.2 or Vector2(x - A.KAMP.x, z - A.KAMP.z).length() < 8 or Vector2(x - A.SAL.x, z - A.SAL.z).length() < 11 or Vector2(x - A.ENKAZ.x, z - A.ENKAZ.z).length() < 8 or Vector2(x - A.KULUBE.x, z - A.KULUBE.z).length() < 8: continue
		if (absf(de - 2.3) < .7 and h < 7.5 and R.randf() < .7) or (absf(gd - 7.4) < .9 and R.randf() < .8): ek.call("kaya%d" % (R.randi() % 4), x, z, R.randf_range(.25, .75), .1)
		elif h > -2.6 and h < 1.2 and A.g1.get_noise_2d(x * 1.7, z * 1.7) > .1 and R.randf() < .28: ek.call("kaya%d" % (R.randi() % 4), x, z, R.randf_range(.6, 2.6) * R.randf_range(.6, 1), .3)
		elif h > 6 and e > .3 and R.randf() < .12: ek.call("kaya%d" % (R.randi() % 4), x, z, R.randf_range(1, 2.8), .5, .5)
		elif h > 2.5 and e < .25 and R.randf() < .035: ek.call("kaya%d" % (R.randi() % 4), x, z, R.randf_range(.5, 1.6), .2)
	var f := FileAccess.open("res://pisen/yerler.bin", FileAccess.WRITE); f.store_var(T); f.close(); for k in T: print("  ", k, " ", T[k].size())

# uzaktan görünen sade ağaçlar: tek yüzey, gövde rengi saydamlığı 0 ile işaretli
func palmiyeU(b: float, eg: float, M) -> ArrayMesh:
	var y := Yap.new(); var P := []; var K := []; var u := Vector3(0, -.3, 0); var n := 12
	for i in n + 1:
		var t := i / float(n)
		if i % 4 == 0: P.append(u); K.append(lerpf(.3, .14, t))
		var a := eg * (.25 + t * 1.1); u += Vector3(sin(a), cos(a), 0) * (b + .3) / n
	y.boru(P, K, 4, Color(.42, .31, .2, 0), Color(.36, .27, .17, 0), 0); u = P[-1]
	for k in 12:
		var kat := k / 12.; var a := k * 2.39996; var d := Vector3(cos(a), 0, sin(a)); var yan := Vector3(-d.z, 0, d.x) * .62; var bas := lerpf(1.1, -.25, kat); var L := 3.2; var p0 := u; var p1 := u + (d * cos(bas - .35) + Vector3.UP * sin(bas - .35)) * L * .5; var p2 := p1 + (d * cos(bas - 1.35) + Vector3.UP * sin(bas - 1.35)) * L * .5; var tn := lerpf(1.16, .72, kat); var c := Color(tn, tn, tn * .82); var no := (Vector3.UP + d * .4).normalized()
		y.dort([p0 - yan, p1 - yan, p1 + yan, p0 + yan], [Vector2(0, 0), Vector2(.5, 0), Vector2(.5, 1), Vector2(0, 1)], [no, no, no, no], [c, c, c, c], 0); y.dort([p1 - yan, p2 - yan * .8, p2 + yan * .8, p1 + yan], [Vector2(.5, 0), Vector2(1, 0), Vector2(1, 1), Vector2(.5, 1)], [no, d, d, no], [c, c, c, c], 0)
	return y.ag([M])
func agacU(b: float, M) -> ArrayMesh:
	var y := Yap.new(); var yy := Yap.new(); var P := []; var K := []
	for i in 7:
		var t := i / 6.
		if i % 2 == 0: P.append(Vector3(sin(t * 3.) * .35, -.3 + t * b * .68, cos(t * 2.4) * .3 - .3)); K.append(lerpf(.42, .2, t))
	y.boru(P, K, 4, Color(.22, .14, .08, 0), Color(.3, .2, .12, 0), 0); var u: Vector3 = P[-1]; var m := u + Vector3(0, .5, 0)
	kartlar(yy, m + Vector3(0, .35, 0), Vector3(2.7, 1.45, 2.7), 21, 1.22, m - Vector3(0, 1.2, 0)); var q = yy.L[1]; var w = y.L[0]; var o: int = w.v.size()
	for i in q.v.size(): w.v.append(q.v[i]); w.n.append(q.n[i]); w.c.append(q.c[i]); w.t.append(q.t[i])
	for i in q.i: w.i.append(o + i)
	return y.ag([M])
func seritSu(L: Array, gen: float) -> ArrayMesh: # L: [Vector3...] akış yolu
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var uz := 0.
	for i in L.size():
		var il: Vector3 = L[min(i + 1, L.size() - 1)] - L[max(i - 1, 0)]; var yan := Vector3(-il.z, 0, il.x).normalized()
		if i: uz += L[i].distance_to(L[i - 1])
		var dik := clampf(-il.normalized().y * 2.2, 0, 1)
		for s in 5: var f := s / 4.; st.set_normal((yan.cross(il) * -1.).normalized() if yan.cross(il).y < 0 else yan.cross(il).normalized()); st.set_uv(Vector2(f, uz)); st.set_color(Color(dik, 1. if i > 0 and i < L.size() - 1 else 0., 0)); st.add_vertex(L[i] + yan * gen * (f * 2. - 1.))
	for i in L.size() - 1: for s in 4: var a := i * 5 + s; for q in [a, a + 5, a + 1, a + 1, a + 5, a + 6]: st.add_index(q)
	return st.commit()
func sular():
	var L := []; var D := Arazi.DERE
	for i in D.size() - 1:
		var a := Vector3(D[i][0], D[i][2], D[i][1]); var b := Vector3(D[i + 1][0], D[i + 1][2], D[i + 1][1]); var n := int(a.distance_to(b) / 1.1)
		for k in n: L.append(a.lerp(b, k / float(n)))
	for tur in 4: for i in range(1, L.size() - 1): L[i] = (L[i - 1] + L[i] * 2. + L[i + 1]) * .25
	for i in L.size(): L[i].y -= .12
	kaydet(seritSu(L.slice(3), 2.1), "su_dere")
	var U := []; var once := 99.
	for k in 60:
		var zz := -17.5 + k * .3; var yy := maxf(maxf(A.y(-16, zz), A.y(-16, zz + .35)) + .3, 6.95); yy = minf(yy, once); once = yy; U.append(Vector3(-16 + sin(zz * .7) * .15, yy, zz))
		if yy < 7: break
	for tur in 2: for i in range(1, U.size() - 1): U[i] = (U[i - 1] + U[i] * 2. + U[i + 1]) * .25
	kaydet(seritSu(U, 1.35), "su_selale")
	var g := PlaneMesh.new(); g.size = Vector2(22, 22); g.subdivide_depth = 0; kaydet(g, "su_golet")
