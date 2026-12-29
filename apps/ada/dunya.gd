class_name Dunya extends Node3D
const FENER := Vector3(150, 0, 478)
var zt := 0.0; var dg := 1.0
var A := Arazi.new(); var T := {}; var env := Environment.new(); var gunes := DirectionalLight3D.new(); var gm: ShaderMaterial; var sm: ShaderMaterial; var dm: ShaderMaterial; var su: MeshInstance3D; var saat := 9.0; var gece := 0.0;
# saat, tepe, ufuk, güneş rengi, bulut, bulut gölgesi, güneş gücü, ortam rengi, ortam gücü, gece
const GUN := [[0, "071226", "1b3050", "9db8ff", "33456a", "101c34", .5, "6888c8", .86, 1.], [4.6, "0b1a34", "2b4364", "9db8ff", "3a4c70", "152440", .48, "6888c8", .82, 1.], [5.9, "3b5f9e", "f3a27a", "ff9a5c", "ffc9a4", "8a7698", .85, "b59ab0", .62, .22], [7.4, "3c86d2", "f2d5b4", "ffd09a", "fff3e2", "b4bccb", 1.25, "b8c4d8", .62, 0.], [10, "2a7bd6", "b5dff2", "fff0d2", "ffffff", "b9cbdc", 1.38, "b4cdea", .66, 0.], [15.5, "2c7cd4", "bfe0ee", "ffecc8", "ffffff", "b7c8d8", 1.38, "b4cbe6", .66, 0.], [17.9, "4a76b8", "ffcf94", "ffbe74", "ffe6bf", "b58f8c", 1.35, "c3aeb4", .62, 0.], [19.2, "3a4a8c", "ff8f5a", "ff7d42", "ffab7c", "6e5478", .95, "a0849e", .58, .15], [20.3, "142348", "6a5478", "a78bd0", "5a4a74", "1f2444", .4, "7480b4", .74, .8], [21.2, "071226", "1b3050", "9db8ff", "33456a", "101c34", .5, "6888c8", .86, 1.], [24, "071226", "1b3050", "9db8ff", "33456a", "101c34", .5, "6888c8", .86, 1.]]
func _ready():
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	var f := FileAccess.open("res://pisen/yukseklik.bin", FileAccess.READ); A.H = f.get_buffer(f.get_length()).to_float32_array(); f = FileAccess.open("res://pisen/yerler.bin", FileAccess.READ); T = f.get_var()
	var we := WorldEnvironment.new(); we.environment = env; add_child(we); env.background_mode = Environment.BG_SKY; env.sky = Sky.new(); env.sky.radiance_size = Sky.RADIANCE_SIZE_32; env.sky.process_mode = Sky.PROCESS_MODE_INCREMENTAL; gm = ShaderMaterial.new(); gm.shader = load("res://s/gok.gdshader"); gm.set_shader_parameter("gur", load("res://d/zemin.png")); env.sky.sky_material = gm
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED; env.tonemap_mode = Environment.TONE_MAPPER_FILMIC; env.tonemap_white = 1.6; env.tonemap_exposure = 1.0; env.glow_enabled = true; env.glow_intensity = .55; env.glow_bloom = .02; env.glow_hdr_threshold = 1.0; env.fog_enabled = true; env.fog_density = .0017; env.fog_sky_affect = 0.; env.fog_sun_scatter = .12; env.fog_aerial_perspective = 0.
	gunes.shadow_enabled = true; gunes.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; gunes.directional_shadow_max_distance = 58; gunes.directional_shadow_split_1 = .28; gunes.shadow_bias = .06; gunes.shadow_normal_bias = 1.4; gunes.shadow_blur = 1.3; gunes.shadow_opacity = .92; add_child(gunes)
	for ij in 81:
		var yol := "res://pisen/arazi_%d_%d.res" % [ij % 9, ij / 9]
		if ResourceLoader.exists(yol):
			var m := MeshInstance3D.new(); m.mesh = load(yol); m.cast_shadow = 0; add_child(m)
	var hs := HeightMapShape3D.new(); hs.map_width = A.N; hs.map_depth = A.N; hs.map_data = A.H; var sb := StaticBody3D.new(); var cs := CollisionShape3D.new(); cs.shape = hs; sb.add_child(cs); add_child(sb); sb.collision_layer = 1
	bitkiler(); deniz(); otlar(); zaman(0)
# Bitkiler: uzaktakiler sade gövdeyle parça parça durur; ayrıntılısı yalnız oyuncunun çevresindedir ve ilerledikçe yer değiştirir.
const KOVA := 14.
const GIZ := Transform3D(Basis(Vector3(.0001, 0, 0), Vector3(0, .0001, 0), Vector3(0, 0, .0001)), Vector3(0, -40, 0))
var BT := {}; var yakR := 28.; var kucR := 32.; var golR := 30.; var ySon := Vector3(999, 0, 0); var yYon := Vector3.ZERO; var kesik := {}; var yT := 0.; var ot: MultiMeshInstance3D
func cokla(me: Mesh, n: int) -> MultiMesh:
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = me; mm.instance_count = n; return mm
func koyMM(mm: MultiMesh, golge: int, mat: Material = null) -> MultiMeshInstance3D:
	var mi := MultiMeshInstance3D.new(); mi.multimesh = mm; mi.cast_shadow = golge; mi.material_override = mat; add_child(mi); return mi
func bitkiler():
	for ad: String in T:
		var tur := ad.rstrip("0123456789"); var agacMi := tur in ["palmiye", "agac"]; var me: Mesh = load("res://pisen/" + ad + ".res"); var L: Array = T[ad]
		if agacMi or tur == "kaya": # sabit parçalar
			var H := {}; var U := []; U.resize(L.size()); var hc := 50. if agacMi else 120.
			for i in L.size():
				var k := Vector2i(floori(L[i].origin.x / hc), floori(L[i].origin.z / hc))
				if not H.has(k): H[k] = []
				H[k].append(i)
			for k in H:
				var mm := cokla(load("res://pisen/" + ad + "_u.res") if agacMi else me, H[k].size()); var mer := Vector3.ZERO
				for i in H[k]: mer += L[i].origin / H[k].size()
				for n in H[k].size(): var t: Transform3D = L[H[k][n]]; t.origin -= mer; mm.set_instance_transform(n, t); U[H[k][n]] = [mm, n, t]
				koyMM(mm, 0 if agacMi else 1).position = mer
			if not agacMi: continue
			BT[ad] = {"L": L, "U": U, "agac": true}
		else: BT[ad] = {"L": L, "agac": false}
		var b: Dictionary = BT[ad]; var K := {}
		for i in L.size():
			var k := Vector2i(floori(L[i].origin.x / KOVA), floori(L[i].origin.z / KOVA))
			if not K.has(k): K[k] = PackedInt32Array()
			K[k].append(i)
		b.K = K; b.ic = {}; b.mm = cokla(me, 90 if agacMi else 260); b.mm.visible_instance_count = 0; var mt: ShaderMaterial = null
		if not agacMi: mt = me.surface_get_material(0).duplicate(); mt.set_shader_parameter("menzil", kucR); b.mt = mt
		var mi := koyMM(b.mm, 1 if tur in ["cali", "muz"] else 0, mt); mi.custom_aabb = AABB(Vector3(-200, -10, -200), Vector3(400, 120, 400))
		if agacMi: b.gm = cokla(load("res://pisen/" + ad + "_u.res"), 90); b.gm.visible_instance_count = 0; b.gn = koyMM(b.gm, GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY); b.gn.custom_aabb = mi.custom_aabb
func agacGizle(ad: String, i: int, v: bool): # kesilen / yeniden büyüyen ağaç
	if v: kesik[ad + str(i)] = true
	else: kesik.erase(ad + str(i))
	var u = BT[ad].U[i]; u[0].set_instance_transform(u[1], GIZ if v or BT[ad].ic.has(i) else u[2]); ySon = Vector3(999, 0, 0)
func yakinla(c: Camera3D, dt: float):
	yT -= dt; if yT > 0 or not c: return
	yT = .12; var p := c.global_position; var y := -c.global_basis.z; y.y = 0; y = y.normalized(); if p.distance_to(ySon) < 1. and y.dot(yYon) > .985: return
	ySon = p; yYon = y; var p2 := Vector2(p.x, p.z); var y2 := Vector2(y.x, y.z)
	for ad in BT:
		var b: Dictionary = BT[ad]; var ag: bool = b.agac; var r: float = yakR if ag else kucR; var yeni := {}; var g := []; var R: float = maxf(r, golR) if ag else r; var L: Array = b.L; var a0 := Vector2i(floori((p.x - R) / KOVA), floori((p.z - R) / KOVA)); var a1 := Vector2i(floori((p.x + R) / KOVA), floori((p.z + R) / KOVA))
		for kx in range(a0.x, a1.x + 1): for kz in range(a0.y, a1.y + 1):
			var k := Vector2i(kx, kz); if not b.K.has(k): continue
			for i in b.K[k]:
				var o: Vector3 = L[i].origin; var d := Vector2(o.x, o.z) - p2; var u := d.length(); if u > R or ag and kesik.has(ad + str(i)): continue
				if ag and u < golR: g.append(i)
				if u < r and (u < 7. or d.dot(y2) > u * .34): yeni[i] = true
		var ic: Dictionary = b.ic; var fark: bool = yeni.size() != ic.size()
		if not fark: for i in yeni: if not ic.has(i): fark = true; break
		if fark:
			if ag:
				for i in ic: if not yeni.has(i) and not kesik.has(ad + str(i)): b.U[i][0].set_instance_transform(b.U[i][1], b.U[i][2])
				for i in yeni: if not ic.has(i): b.U[i][0].set_instance_transform(b.U[i][1], GIZ)
			b.ic = yeni; var n := 0; for i in yeni: if n < b.mm.instance_count: b.mm.set_instance_transform(n, L[i]); n += 1
			b.mm.visible_instance_count = n
		if ag and b.gn.visible: for n in mini(g.size(), b.gm.instance_count): b.gm.set_instance_transform(n, L[g[n]])
		if ag: b.gm.visible_instance_count = mini(g.size(), b.gm.instance_count)
	RenderingServer.global_shader_parameter_set("bakis", p + y * 13.)
func menzil(n: int): # görüntü ayarına göre
	yakR = [15., 20., 26., 36.][n]; kucR = [18., 24., 30., 40.][n]; golR = [0., 24., 32., 46.][n]
	for ad in BT:
		if BT[ad].agac: BT[ad].gn.visible = n > 0
		else: BT[ad].mt.set_shader_parameter("menzil", kucR)
	ySon = Vector3(999, 0, 0)
func deniz():
	sm = ShaderMaterial.new(); sm.shader = load("res://s/su.gdshader"); sm.set_shader_parameter("yk", load("res://pisen/yukseklik.res")); sm.set_shader_parameter("gur", load("res://d/zemin.png"))
	# merkezde sık, uzakta seyrek halka ağ
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var R := [0.]; var r := 1.2
	while r < 1500: R.append(r); r = r + maxf(1.4, r * .045)
	var K := 72
	for i in R.size(): for k in K: var a := k * TAU / K; st.set_normal(Vector3.UP); st.add_vertex(Vector3(cos(a) * R[i], 0, sin(a) * R[i]))
	for i in R.size() - 1: for k in K: var a := i * K + k; var b := i * K + (k + 1) % K; for q in [a, b, a + K, b, b + K, a + K]: st.add_index(q)
	su = MeshInstance3D.new(); su.mesh = st.commit(); su.material_override = sm; su.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; su.extra_cull_margin = 1000; add_child(su)
	dm = ShaderMaterial.new(); dm.shader = load("res://s/dere.gdshader"); dm.set_shader_parameter("gur", load("res://d/zemin.png")); dm.set_shader_parameter("yk", load("res://pisen/yukseklik.res"))
	for ad in ["dere", "selale", "golet"]:
		var m := MeshInstance3D.new(); m.mesh = load("res://pisen/su_%s.res" % ad); m.material_override = dm; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(m)
		if ad == "golet": m.position = Vector3(-16, 7.02, 3)
func otlar():
	var y := Yap.new(); var R := RandomNumberGenerator.new(); R.seed = 4; var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var b := 0
	for k in 6:
		var a := R.randf() * TAU; var o := Vector3(R.randf_range(-.2, .2), 0, R.randf_range(-.2, .2)); var h := R.randf_range(.26, .5); var w := R.randf_range(.022, .034); var d := Vector3(cos(a), 0, sin(a)); var n := Vector3(-d.z, 0, d.x); var eg := n * R.randf_range(-.1, .22)
		for q in [[-1, 0.], [1, 0.], [-.7, .5], [.7, .5], [0, 1.]]: st.set_normal(n); st.set_uv(Vector2(0, q[1])); st.add_vertex(o + d * w * q[0] + Vector3(0, h * q[1], 0) + eg * q[1] * q[1])
		for i in [0, 1, 2, 1, 3, 2, 2, 3, 4]: st.add_index(b + i)
		b += 5
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.use_custom_data = true; mm.mesh = st.commit(); mm.instance_count = 3600
	for i in mm.instance_count: mm.set_instance_transform(i, Transform3D.IDENTITY); mm.set_instance_custom_data(i, Color(R.randf(), R.randf(), R.randf(), R.randf()))
	var m := ShaderMaterial.new(); m.shader = load("res://s/ot.gdshader"); m.set_shader_parameter("yk", load("res://pisen/yukseklik.res")); m.set_shader_parameter("zem", load("res://d/zemin.png")); ot = MultiMeshInstance3D.new(); ot.multimesh = mm; ot.material_override = m; ot.custom_aabb = AABB(Vector3(-200, -10, -200), Vector3(400, 90, 400)); ot.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(ot)
func zaman(_dt: float):
	var i := 0
	while i < GUN.size() - 2 and GUN[i + 1][0] <= saat: i += 1
	var a = GUN[i]; var b = GUN[i + 1]; var t: float = clampf((saat - a[0]) / (b[0] - a[0]), 0, 1); var c := func(n): return Color(a[n]).lerp(Color(b[n]), t)
	var v := func(n): return lerpf(a[n], b[n], t)
	gece = v.call(9)
	var u := (saat - 5.6) / 14.2; var gy := Vector3(cos(u * PI) * .92, sin(u * PI), .50).normalized(); var ga := (fposmod(saat - 19.4, 24.)) / 10.6; var ay := Vector3(cos(ga * PI) * .75, sin(clampf(ga, 0, 1) * PI) * .8 + .12, -.52).normalized(); var isy := gy if gece < .5 else ay; isy.y = maxf(isy.y, .16); isy = isy.normalized()
	gunes.look_at_from_position(isy * 50, Vector3.ZERO); gunes.light_color = c.call(3); gunes.light_energy = v.call(6) * smoothstep(0., .12, absf(gece - .5)); env.ambient_light_color = c.call(7); env.ambient_light_energy = v.call(8); env.fog_light_color = (c.call(2) as Color).lerp(c.call(1), .22); env.fog_light_energy = 1.
	for q in [["ust", 1], ["alt", 2], ["gunr", 3], ["bul", 4], ["bulg", 5]]: gm.set_shader_parameter(q[0], c.call(q[1]))
	gm.set_shader_parameter("gece", gece); gm.set_shader_parameter("gy", gy); gm.set_shader_parameter("ay", ay); sm.set_shader_parameter("ust", c.call(1)); dm.set_shader_parameter("ust", c.call(1)); dm.set_shader_parameter("gunr", c.call(3)); sm.set_shader_parameter("gunr", c.call(3)); RenderingServer.global_shader_parameter_set("gece", gece); RenderingServer.global_shader_parameter_set("gunes_y", isy); RenderingServer.global_shader_parameter_set("ufuk", c.call(2))

func dalga(g: float):
	dg = lerpf(dg, g, .02) if absf(g - dg) < 5 and g != 1. else g; sm.set_shader_parameter("dalga", dg)
func ilerle(dt: float):
	zt += dt; sm.set_shader_parameter("zt", zt); sz -= dt
	if sz < 0: sz = .5; zaman(dt)
var sz := 0.0
