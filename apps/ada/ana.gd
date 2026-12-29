extends Node3D
var D: Dunya
func _ready():
	var a := {}
	for q in OS.get_cmdline_user_args():
		var p := q.split("=", true, 1)
		if p.size() > 1: a[p[0]] = p[1]
	if not a.has("foto"):
		var o := Oyun.new(); add_child(o)
		if a.has("bot"): add_child(load("res://bot.gd").new(o, a))
		return
	D = Dunya.new(); add_child(D)
	if a.has("v"): vitrin(a.v)
	if a.has("foto"): foto(a)
func foto(a): # foto=yol k="x,z,yaw,pitch,uzak,yuk,saat;..."
	var cam := Camera3D.new(); add_child(cam); cam.fov = 58; cam.far = 1600; cam.make_current(); var n := 0
	for s: String in String(a.k).split(";"):
		var v := s.split_floats(","); var h := maxf(D.A.y(v[0], v[1]), 0.); var p := Vector3(v[0], h + v[5], v[1]); var d := Vector3(sin(v[2]) * cos(v[3]), sin(v[3]), cos(v[2]) * cos(v[3])); cam.position = p + d * v[4]; cam.position.y = maxf(cam.position.y, maxf(D.A.y(cam.position.x, cam.position.z), 0) + .5); cam.look_at(p); D.saat = v[6]; D.zaman(0); D.su.position = Vector3(cam.position.x, 0, cam.position.z).snapped(Vector3.ONE); RenderingServer.global_shader_parameter_set("oyuncu", p - Vector3(0, v[5], 0))
		for i in 4: await get_tree().process_frame
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png("%s%d.png" % [a.foto, n]); print("foto ", n, " çizim ", Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME), " üçgen ", Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)); n += 1
	get_tree().quit()
func vitrin(ad: String): # eşya önizleme
	for q in ad.split(";"):
		var v := q.split(","); var n: Node3D
		if v[0].begins_with("y_"): n = Node3D.new(); Esya.dugum(Esya.yerdeki(v[0].substr(2)), n)
		elif v[0].begins_with("sal"): n = Esya.sal(int(v[0].substr(3)))
		elif v[0] in ["balta", "mizrak", "mesale"]: n = Esya.alet(v[0])
		else: n = Callable(Esya, v[0]).call()
		add_child(n); var x := float(v[1]); var z := float(v[2]); n.position = Vector3(x, D.A.y(x, z) + float(v[3]), z); n.rotation = Vector3(0, float(v[4]), float(v[5]) if v.size() > 5 else 0.)
