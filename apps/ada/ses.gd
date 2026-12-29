class_name Ses extends Node
# Efektler havuzdan çalar; ortam ve müzik yumuşak geçer
var O; var H := []; var no := 0; var B := {}; var ort := {}; var muz := {}; var simdi := ""; var teh := 0.0; var H3 := []; var son := {}
const CES := {"adim_kum": 3, "adim_ot": 3, "kes": 2, "hirilti": 3}
func _init(o): O = o; process_mode = Node.PROCESS_MODE_ALWAYS
func _ready():
	for i in 12: var a := AudioStreamPlayer.new(); add_child(a); H.append(a)
	for i in 5: var a := AudioStreamPlayer3D.new(); a.unit_size = 5; a.max_distance = 40; a.attenuation_filter_cutoff_hz = 20500; add_child(a); H3.append(a)
	for ad in ["dalga", "kus", "gece", "atesc", "ruzgar", "selale", "yagmur"]: ort[ad] = dongu(ad)
	for ad in ["ana", "ada", "gerilim", "umut", "deniz"]: muz[ad] = dongu("m_" + ad)
func al(ad: String) -> AudioStream:
	if not B.has(ad): var y := "res://ses/%s.ogg" % ad; B[ad] = load(y) if ResourceLoader.exists(y) else null
	return B[ad]
func dongu(ad: String) -> AudioStreamPlayer:
	var a := AudioStreamPlayer.new(); a.stream = al(ad); a.volume_db = -60; add_child(a); if a.stream: a.stream.loop = true
	return a
func sec(ad: String) -> String: return ad + str(randi() % CES[ad]) if CES.has(ad) else ad
func cal(ad: String, g := 1.0):
	var s := al(sec(ad)); if not s: return
	var z := Time.get_ticks_msec(); if z - son.get(ad, -999) < 40: return
	son[ad] = z; var a: AudioStreamPlayer = H[no]; no = (no + 1) % H.size(); a.stream = s; a.volume_db = linear_to_db(g); a.pitch_scale = randf_range(.94, 1.06); a.play()
func cal3(ad: String, p: Vector3):
	var s := al(sec(ad)); if not s: return
	for a in H3: if not a.playing: a.stream = s; a.global_position = p; a.pitch_scale = randf_range(.85, 1.1); a.play(); return
func muzik(ad: String): simdi = ad
func tehlike(x: float): teh = x
var atesY := 0.0
func ates_(y: bool, u: float): atesY = clampf(1. - u / 13., 0, 1) if y else 0.
func git(a: AudioStreamPlayer, g: float, dt: float, h := .7):
	if not a.stream: return
	var e := move_toward(db_to_linear(a.volume_db), g, dt * h); a.volume_db = linear_to_db(maxf(e, .0008))
	if g > .002 and not a.playing: a.play()
	elif e <= .002 and a.playing: a.stop()
func _process(dt):
	var c := get_viewport().get_camera_3d(); if not c or not O.D: return
	var p := c.global_position; var h: float = O.D.A.y(p.x, p.z); var g: float = O.D.gece; var kiy := clampf(1. - (h - .5) / 6., .10, 1); if O.salda: kiy = 1.
	git(ort.dalga, kiy * .75, dt); git(ort.kus, (1. - g) * clampf((h - 1.5) / 3., .15, 1) * .55 if not O.salda else 0., dt, .3); git(ort.gece, g * clampf((h + 1) / 3., 0, 1) * .5 if not O.salda else 0., dt, .3); git(ort.atesc, atesY * .8, dt); git(ort.ruzgar, clampf((p.y - 14) / 26., 0, .8) + (.45 if O.salda else 0.), dt); git(ort.selale, clampf(1. - Vector3(-16, 9, -3).distance_to(p) / 30., 0, 1) * .8, dt); git(ort.yagmur, .7 if O.salda and O.D2 and O.D2.yag.emitting else 0., dt)
	for ad in muz:
		var v := .55 if ad == simdi else 0.; if ad == "ada": v *= .75 * (1. - minf(1, teh * 2.2))
		if ad == "gerilim" and simdi == "ada" and O.oynuyor: v = clampf(teh * 1.5, 0, .75)
		git(muz[ad], v, dt, .25)
