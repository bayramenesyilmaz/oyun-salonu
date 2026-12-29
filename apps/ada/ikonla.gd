extends SceneTree
# Eşya simgelerini 3B modellerden çizer: xvfb-run godot -s ikonla.gd
const L := {"dal": .9, "tas": .55, "odun": 1.35, "yaprak": 1.3, "hindistan": .55, "muz": .4, "kumas": .62, "hurda": .55, "bitki": .55, "balik": .62, "pil": .5, "kagit": .5, "bavul": .85, "balta": 1.25, "mizrak": 2.3, "mesale": 1.35, "pbalik": .62, "halat": .6, "matara": .55, "sargi": .5, "barinak": 4.2, "atesYeri": 1.6, "sal1": 5.6, "sal2": 5.6, "sal3": 6.6, "sal4": 6.6, "sal5": 6.6}
func _initialize(): cek()
func cek():
	for i in 3: await process_frame
	RenderingServer.global_shader_parameter_set("ruzgar", 0.)
	var v := SubViewport.new(); v.size = Vector2i(160, 160); v.transparent_bg = true; v.own_world_3d = true; v.msaa_3d = Viewport.MSAA_4X; v.render_target_update_mode = SubViewport.UPDATE_ALWAYS; root.add_child(v)
	var we := WorldEnvironment.new(); var e := Environment.new(); e.background_mode = Environment.BG_COLOR; e.background_color = Color(0, 0, 0, 0); e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color("dfe8f5"); e.ambient_light_energy = .75; we.environment = e; v.add_child(we)
	var g := DirectionalLight3D.new(); g.rotation = Vector3(-.8, .7, 0); g.light_energy = 1.7; v.add_child(g); var c := Camera3D.new(); c.projection = Camera3D.PROJECTION_ORTHOGONAL; v.add_child(c); c.make_current()
	for ad: String in L:
		var n := Node3D.new(); var rot := Vector3(0, .5, 0)
		if ad in ["balta", "mizrak", "mesale"]: n = Esya.alet(ad); rot = Vector3(0, .9 if ad == "balta" else 0., -.65)
		elif ad == "barinak": n = Esya.barinak()
		elif ad == "atesYeri": n = Esya.atesYeri(); Esya.alev(n, Vector3(0, .1, 0), 1.0)
		elif ad.begins_with("sal") and ad != "sargi": n = Esya.sal(int(ad.substr(3)))
		elif ad in ["halat", "matara", "sargi", "pbalik"]: n = ozel(ad)
		else: Esya.dugum(Esya.yerdeki(ad), n)
		var ust := Node3D.new(); ust.add_child(n); v.add_child(ust); ust.rotation = rot; await process_frame
		for m: MeshInstance3D in n.find_children("*", "MeshInstance3D", true, false):
			if m.mesh is QuadMesh and m.material_override is ShaderMaterial:
				var mm: ShaderMaterial = m.material_override.duplicate(); var sh := Shader.new(); sh.code = mm.shader.code.replace("blend_add", "blend_mix").replace("ALBEDO=c*a*guc*1.35;", "ALBEDO=c; ALPHA=a;"); mm.shader = sh; m.material_override = mm
		var kutu := AABB(); var ilk := true
		for m: Node in n.find_children("*", "VisualInstance3D", true, false):
			if m is MeshInstance3D and not (m.material_override is ShaderMaterial and m.mesh is QuadMesh): var b: AABB = m.global_transform * m.get_aabb(); kutu = b if ilk else kutu.merge(b); ilk = false
		var mer := kutu.get_center(); c.size = L[ad] * 1.08; c.position = mer + Vector3(0, .75, 1).normalized() * 12; c.look_at(mer)
		for i in 3: await process_frame
		await RenderingServer.frame_post_draw
		var im := v.get_texture().get_image(); im.save_png("res://ik/%s.png" % ad); ust.queue_free()
	print("simgeler tamam"); quit()
func ozel(ad) -> Node3D:
	var g := Node3D.new(); var y := Yap.new()
	if ad == "halat":
		for h in 4:
			var P := []; var K := []
			for i in 17: var a := i * TAU / 16; P.append(Vector3(cos(a) * (.2 - (h % 2) * .02), .05 + h * .06, sin(a) * .2)); K.append(.036)
			y.boru(P, K, 6, ["c9ac74", "b8995f"][h % 2], ["d9bd86", "c4a56b"][h % 2], 1)
	elif ad == "matara": y.e(Yap.kure(.2, 12), "5f3f22", Yap.don(Vector3(0, .2, 0)), "93683e", 1); y.e(Yap.sil(.04, .05, .1, 8), "d9bd86", Yap.don(Vector3(0, .42, 0)), "ead3a4", 1); Esya.ip(y, Vector3(-.18, .3, 0), Vector3(.18, .3, 0), .015, "d9bd86", -.28)
	elif ad == "sargi": y.e(Yap.sil(.16, .16, .22, 14), "efe8d8", Yap.don(Vector3(0, .16, 0), Vector3(PI / 2, 0, 0)), "ffffff", 1); y.e(Yap.kut(.07, .2, .235), "4f74e0", Yap.don(Vector3(0, .16, 0)), "7d9bff", 1); y.e(Yap.kut(.2, .07, .235), "4f74e0", Yap.don(Vector3(0, .16, 0)), "7d9bff", 1)
	elif ad == "pbalik": y.e(Yap.kure(.15, 9), "8a5226", Yap.don(Vector3(0, .06, 0), Vector3.ZERO, Vector3(1.4, .5, .55)), "d9984e", 1); y.e(Yap.sil(.0, .1, .14, 4), "6e3f1c", Yap.don(Vector3(-.26, .06, 0), Vector3(0, 0, -PI / 2), Vector3(1, 1, .25)), "a5642e", 1); y.e(Yap.sil(.012, .012, .7, 6), "7d6146", Yap.don(Vector3(0, .06, 0), Vector3(0, 0, PI / 2)), "94775a", 1)
	Esya.dugum(y.ag([Esya.M("duz"), Esya.M("duz")]), g).mesh.surface_set_material(0, Esya.M("duz")); return g
