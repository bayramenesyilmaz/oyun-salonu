class_name Hud extends Control
var A: Arayuz; var sol := 0.0; var sag := 0.0; var P := {}; var cubuk := Vector2.ZERO; var cubukM := Vector2.ZERO; var T := {}; var bas := {}; var goster := false; var hedefY := 0.0
# düğme: ad -> [sağdan x, alttan y, yarıçap]
const D := {"is": [120, 118, 68], "zipla": [258, 72, 42], "alet": [252, 178, 42], "canta": [66, 262, 40]}
func yer(ad: String) -> Vector2:
	if ad == "dur": return Vector2(size.x - sag - 46, 44)
	return Vector2(size.x - sag - D[ad][0], size.y - D[ad][1])
func yari(ad: String) -> float: return 30. if ad == "dur" else float(D[ad][2])
func gorunen() -> Array:
	var O = A.O; if O.salda: return ["is", "dur"]
	return ["is", "zipla", "alet", "canta", "dur"]
func _ready():
	ust.set_anchors_preset(Control.PRESET_FULL_RECT); ust.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(ust); ust.draw.connect(ustCiz); kenar(); get_viewport().size_changed.connect(kenar)
func kenar():
	if OS.has_feature("mobile"):
		var r := DisplayServer.get_display_safe_area(); var w := DisplayServer.window_get_size(); var o := get_viewport_rect().size.x / maxf(1, w.x); sol = r.position.x * o; sag = maxf(0, w.x - r.end.x) * o
func birak(): P.clear(); cubuk = Vector2.ZERO; bas.clear(); if A.O.oy: A.O.oy.yon = Vector2.ZERO
func dokun(i: int, p: Vector2, acik: bool) -> bool:
	if not acik:
		if P.has(i):
			if P[i] == "yon": cubuk = Vector2.ZERO; A.O.oy.yon = Vector2.ZERO
			elif P[i] != "bak": bas.erase(P[i])
			P.erase(i)
		return true
	var en := ""; var eu := 1e9
	for ad in gorunen(): var u := p.distance_to(yer(ad)) - yari(ad); if u < 14 and u < eu: eu = u; en = ad
	if en != "": P[i] = en; bas[en] = true; A.O.dugme(en); return true
	if p.x < size.x * .42 and not P.values().has("yon"): P[i] = "yon"; cubukM = Vector2(clampf(p.x, sol + 95, size.x * .42), clampf(p.y, 120, size.y - 95)); surukle(i, p, Vector2.ZERO)
	else: P[i] = "bak"
	return true
func surukle(i: int, p: Vector2, r: Vector2):
	if not P.has(i): return
	if P[i] == "yon": cubuk = ((p - cubukM) / 78.).limit_length(1); A.O.oy.yon = cubuk
	elif P[i] == "bak" or P[i] == "is": A.O.bakCevir(r)
static var DK: Texture2D
static func dokuYap() -> Texture2D: # yan yana: dolu daire, ince halka, kalın halka
	if DK: return DK
	var im := Image.create(384, 128, false, Image.FORMAT_LA8)
	for j in 128: for i in 128:
		var u := Vector2(i - 63.5, j - 63.5).length(); var dis := clampf(62.5 - u, 0, 1)
		im.set_pixel(i, j, Color(1, 1, 1, dis)); im.set_pixel(i + 128, j, Color(1, 1, 1, dis * clampf(u - 58.8, 0, 1))); im.set_pixel(i + 256, j, Color(1, 1, 1, dis * clampf(u - 51., 0, 1)))
	im.generate_mipmaps(); DK = ImageTexture.create_from_image(im); return DK
func parca(m: Vector2, r: float, c: Color, k: int): var q := r * 64. / 62.; draw_texture_rect_region(dokuYap(), Rect2(m - Vector2(q, q), Vector2(q, q) * 2), Rect2(k * 128, 0, 128, 128), c)
func daire(m: Vector2, r: float, c: Color): parca(m, r, c, 0)
var sm := []; var ust := Control.new(); var ac := 0.0; var am := Vector2.ZERO
func simge(t: Texture2D, m: Vector2, b: float, c := Color.WHITE): sm.append([t, m, b, c, ac, am]) # simgeler üst katmanda çizilir
func ustCiz():
	for q in sm:
		ust.draw_set_transform(q[5], q[4], Vector2.ONE); ust.draw_texture_rect(q[0], Rect2(q[1] - Vector2(q[2], q[2]) * .5, Vector2(q[2], q[2])), false, q[3])
func metin(p: Vector2, m: String, b: int, c: Color, f: Font = null, hiza := HORIZONTAL_ALIGNMENT_LEFT, w := -1.): f = f if f else A.kalin; draw_string_outline(f, p, m, hiza, w, b, 5, Color(0, 0, 0, .38)); draw_string(f, p, m, hiza, w, b, c)
func _draw():
	sm.clear(); ust.queue_redraw()
	var O = A.O; if not goster or A.panel or not O.oynuyor or O.ara: return
	var S = O.S; var x0 := 26. + sol
	# ihtiyaçlar
	if not O.salda:
		var i := 0
		for q in [["can", "ff6b5e"], ["tok", "f5b04c"], ["su", "5fc0ea"], ["guc", "9adf72"]]:
			var m := Vector2(x0 + 30 + i * 70, 46); var d: float = clampf(S[q[0]] / 100., 0, 1); var c := Color(q[1]); daire(m, 29, A.KOYU); parca(m, 28, Color(1, 1, 1, .10), 2)
			if d > .01: draw_arc(m, 25.5, -PI / 2, -PI / 2 + TAU * d, 48, c, 5, true)
			var az := d < .25; var at := 1. + (.14 * sin(O.t * 7) if az else 0.); simge(A.simgeAl("s_" + q[0]), m, 27 * at, c if az else Color.WHITE); i += 1
	else: metin(Vector2(x0, 48), "Sal", 20, A.ACIK); draw_rect(Rect2(x0 + 44, 32, 190, 16), A.KOYU); draw_rect(Rect2(x0 + 46, 34, 186 * clampf(O.D2.can / 100., 0, 1), 12), Color("f5b04c"))
	# saat
	var sx := size.x - sag - 118; var gun: bool = O.D.gece < .5; daire(Vector2(sx, 44), 27, A.KOYU); draw_arc(Vector2(sx, 44), 24, -PI / 2, -PI / 2 + TAU * O.D.saat / 24., 40, A.ALTIN if gun else A.MAVI, 4, true); simge(A.simgeAl("s_gunes" if gun else "s_ay"), Vector2(sx, 44), 27); metin(Vector2(sx - 128, 40), "%d. gün" % S.gun, 18, A.ACIK, A.kalin, HORIZONTAL_ALIGNMENT_RIGHT, 92); metin(Vector2(sx - 128, 60), "%02d:%02d" % [int(O.D.saat), int(fmod(O.D.saat, 1.) * 6) * 10], 16, Color(1, 1, 1, .75), A.yazi, HORIZONTAL_ALIGNMENT_RIGHT, 92)
	# hedef
	var h: String = O.hedefYazi()
	if h != "":
		var w := A.kalin.get_string_size(h, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x; var y := 88. if not O.salda else 66.; draw_style_box(A.kutu(A.KOYU, 14, 0, Color(1, .8, .45, .22)), Rect2(x0, y, w + 52, 38)); simge(A.simgeAl("s_isaret"), Vector2(x0 + 22, y + 19), 22, A.ALTIN); draw_string(A.kalin, Vector2(x0 + 40, y + 26), h, HORIZONTAL_ALIGNMENT_LEFT, -1, 20, A.ACIK)
	isaret()
	# yakın iş işareti
	var y = O.yakin
	if y and O.serbest:
		var c: Camera3D = O.kam(); var w3: Vector3 = y.p + Vector3(0, y.get("h", .7), 0)
		if not c.is_position_behind(w3): var e := c.unproject_position(w3); var z := sin(O.t * 4) * 3; daire(e + Vector2(0, z), 9, Color(1, 1, 1, .25)); daire(e + Vector2(0, z), 5, Color.WHITE); metin(e + Vector2(-150, -16 + z), y.ad, 18, Color.WHITE, A.kalin, HORIZONTAL_ALIGNMENT_CENTER, 300)
	# çubuk
	var cm := cubukM if P.values().has("yon") else Vector2(sol + 132, size.y - 128); var ca := 1. if P.values().has("yon") else .55
	daire(cm, 78, Color(.03, .07, .09, .30 * ca)); parca(cm, 79, Color(1, .95, .85, .45 * ca), 1); daire(cm + cubuk * 60, 34, Color(1, .95, .85, .62 * ca))
	for ad in gorunen(): dugme(ad)
	if O.vurus > 0: draw_rect(Rect2(Vector2.ZERO, size), Color(.75, .05, .02, O.vurus * .42))
	if S.can < 30 and not O.salda: draw_rect(Rect2(Vector2.ZERO, size), Color(.6, .02, .02, .06 + .05 * sin(O.t * 4)))
func dugme(ad: String):
	var O = A.O; var m := yer(ad); var r := yari(ad) * (.92 if bas.has(ad) else 1.); var s := ""; var m2 := ""; var parlak := false
	match ad:
		"dur": s = "s_dur"
		"zipla": s = "s_zipla"
		"canta": s = "s_canta"; parlak = O.yeniYapilir
		"alet": s = O.S.alet if O.S.alet != "" else "s_vur"; m2 = O.aletSure()
		"is": var q = O.isDugme(); s = q[0]; m2 = q[1]; parlak = q[2]
	daire(m, r, Color(A.ALTIN, .92) if parlak else A.KOYU); parca(m, r, Color(1, .95, .85, .5 if ad == "is" else .3), 1); simge(A.simgeAl(s), m - Vector2(0, 8 if m2 != "" and ad == "is" else 0), r * (1.0 if s.begins_with("s_") else 1.45), Color("2a1c08") if parlak and s.begins_with("s_") else Color.WHITE)
	if m2 != "": var b := 19 if ad == "is" else 15; draw_string(A.kalin, m + Vector2(-r, r * .66 if ad == "is" else r + 16.), m2, HORIZONTAL_ALIGNMENT_CENTER, r * 2, b, Color("2a1c08") if parlak else A.ACIK)
func isaret(): # hedefin yönü ve uzaklığı
	var O = A.O; var h = O.hedefYeri(); if h == null: return
	var c: Camera3D = O.kam(); var u := Vector2(h.x - O.oy.global_position.x, h.z - O.oy.global_position.z).length(); if u < 5: return
	var w3: Vector3 = h + Vector3(0, 2.2, 0); var ek := size; var p: Vector2; var arka := c.is_position_behind(w3); p = c.unproject_position(w3); if arka: p = Vector2(ek.x - p.x, ek.y)
	var ic := Rect2(150 + sol, 150, ek.x - 300 - sol - sag, ek.y - 400); var dis := arka or not ic.has_point(p); var q := Vector2(clampf(p.x, ic.position.x, ic.end.x), clampf(p.y, ic.position.y, ic.end.y))
	if dis:
		var a := (p - ek / 2).angle(); ac = a + PI / 2; am = q; simge(A.simgeAl("s_ok"), Vector2(0, -24), 20, A.ALTIN); ac = 0; am = Vector2.ZERO
	simge(A.simgeAl("s_isaret"), q, 28, Color(A.ALTIN, .95)); metin(q + Vector2(-40, 32), "%d m" % u, 16, A.ACIK, A.kalin, HORIZONTAL_ALIGNMENT_CENTER, 80)
