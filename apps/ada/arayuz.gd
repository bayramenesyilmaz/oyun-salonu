class_name Arayuz extends CanvasLayer
# Bütün ekran düğmeleri çoklu dokunuşla çalışır: her parmak ayrı izlenir.
var O; var hud := Hud.new(); var panel: Control; var yazi: Font; var kalin: Font; var baslikF: Font; var kon := {}; var perde := ColorRect.new(); var S := 1.0; var konusma: Control; var kSira := []; var kBitti: Callable; var kYazi: Label; var kAd: Label; var kT := 0.0; var bilgiler: VBoxContainer
const KOYU := Color(.045, .085, .11, .80); const ALTIN := Color("ffc66b"); const ACIK := Color("f4ecd9"); const MAVI := Color("6fc3d4")
func _init(o):
	O = o; layer = 5; process_mode = Node.PROCESS_MODE_ALWAYS; yazi = font(430); kalin = font(680); baslikF = font(800, 3); hud.A = self; hud.set_anchors_preset(Control.PRESET_FULL_RECT); hud.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(hud)
	bilgiler = VBoxContainer.new(); bilgiler.set_anchors_preset(Control.PRESET_CENTER_TOP); bilgiler.grow_horizontal = Control.GROW_DIRECTION_BOTH; bilgiler.position.y = 96; bilgiler.alignment = BoxContainer.ALIGNMENT_BEGIN; bilgiler.mouse_filter = Control.MOUSE_FILTER_IGNORE; bilgiler.add_theme_constant_override("separation", 5); add_child(bilgiler)
	perde.color = Color(0, 0, 0, 1); perde.set_anchors_preset(Control.PRESET_FULL_RECT); perde.mouse_filter = Control.MOUSE_FILTER_IGNORE
static func font(ag: int, ara := 0) -> FontVariation:
	var a := FontVariation.new(); a.base_font = load("res://f/outfit.woff2"); var b := FontVariation.new(); b.base_font = load("res://f/outfit-ext.woff2")
	var w := TextServerManager.get_primary_interface().name_to_tag("weight"); b.variation_opentype = {w: ag}; a.variation_opentype = {w: ag}; a.fallbacks = [b]; a.spacing_glyph = ara; b.spacing_glyph = ara; return a
func _ready(): add_child(perde)
func karart(k: float, sure := .6) -> Signal: var t := create_tween(); t.tween_property(perde, "color:a", k, sure); return t.finished
func kutu(c := KOYU, r := 18, ic := 16, kenar := Color(1, .93, .8, .14)) -> StyleBoxFlat:
	var s := StyleBoxFlat.new(); s.bg_color = c; s.set_corner_radius_all(r); s.set_content_margin_all(ic); s.set_border_width_all(1 if kenar.a > 0 else 0); s.border_color = kenar; s.anti_aliasing = true; return s
func etiket(m: String, b := 20, c := ACIK, f: Font = null) -> Label:
	var l := Label.new(); l.text = m; l.add_theme_font_override("font", f if f else yazi); l.add_theme_font_size_override("font_size", b); l.add_theme_color_override("font_color", c); l.mouse_filter = Control.MOUSE_FILTER_IGNORE; return l
func dugme(m: String, is_: Callable, b := 22, ana := false, simge := "") -> Button:
	var d := Button.new(); d.text = m; d.focus_mode = Control.FOCUS_NONE; d.add_theme_font_override("font", kalin); d.add_theme_font_size_override("font_size", b); var z := ALTIN if ana else Color(1, .95, .85, .11)
	for q in ["normal", "hover", "pressed", "disabled"]: var s := kutu(z, 16, 14, Color(1, .95, .85, .0 if ana else .18)); s.content_margin_left = 24; s.content_margin_right = 24; s.bg_color = z.darkened(.18) if q == "pressed" else (Color(1, 1, 1, .04) if q == "disabled" else z); d.add_theme_stylebox_override(q, s)
	for q in ["font_color", "font_hover_color", "font_pressed_color"]: d.add_theme_color_override(q, Color("2a1c08") if ana else ACIK)
	d.add_theme_color_override("font_disabled_color", Color(1, 1, 1, .3))
	if simge != "": d.icon = simgeAl(simge); d.expand_icon = true; d.add_theme_constant_override("icon_max_width", 30); d.add_theme_color_override("icon_normal_color", Color("2a1c08") if ana else ACIK)
	d.pressed.connect(func(): O.ses("tik"); is_.call()); return d
func simgeAl(ad: String) -> Texture2D:
	var y := "res://ik/%s.png" % ad; return load(y) if ResourceLoader.exists(y) else load("res://ik/s_el.png")
func resim(ad: String, b := 56) -> TextureRect:
	var t := TextureRect.new(); t.texture = simgeAl(ad); t.custom_minimum_size = Vector2(b, b); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; t.mouse_filter = Control.MOUSE_FILTER_IGNORE; return t
func bilgi(m: String, simge := "", c := ACIK): # yukarıda kısa süre görünen haber
	for q in bilgiler.get_children(): if q.get_meta("m", "") == m and not q.is_queued_for_deletion(): return
	if bilgiler.get_child_count() > 3: bilgiler.get_child(0).queue_free()
	var p := PanelContainer.new(); p.set_meta("m", m); var s := kutu(KOYU, 22, 7); s.content_margin_left = 16; s.content_margin_right = 20; p.add_theme_stylebox_override("panel", s); p.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; p.mouse_filter = Control.MOUSE_FILTER_IGNORE; var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 9); h.mouse_filter = Control.MOUSE_FILTER_IGNORE; p.add_child(h)
	if simge != "": h.add_child(resim(simge, 34))
	h.add_child(etiket(m, 20, c, kalin)); bilgiler.add_child(p); p.modulate.a = 0; var t := p.create_tween(); t.tween_property(p, "modulate:a", 1., .15); t.tween_interval(1.4 + m.length() * .045); t.tween_property(p, "modulate:a", 0., .5); t.tween_callback(p.queue_free)
# ---- paneller
func kapat():
	if panel: panel.queue_free(); panel = null; O.dur(false); O.ses("tik")
func ac(baslik: String, gen := 900.0, kap := true) -> VBoxContainer:
	if panel: panel.queue_free()
	O.dur(true); hud.birak(); panel = Control.new(); panel.set_anchors_preset(Control.PRESET_FULL_RECT); add_child(panel); move_child(perde, -1); var z := ColorRect.new(); z.color = Color(.01, .03, .05, .55); z.set_anchors_preset(Control.PRESET_FULL_RECT); panel.add_child(z)
	var p := PanelContainer.new(); p.add_theme_stylebox_override("panel", kutu(Color(.055, .10, .125, .96), 26, 22)); p.set_anchors_preset(Control.PRESET_CENTER); p.grow_horizontal = Control.GROW_DIRECTION_BOTH; p.grow_vertical = Control.GROW_DIRECTION_BOTH; p.custom_minimum_size.x = gen; panel.add_child(p); var v := VBoxContainer.new(); v.add_theme_constant_override("separation", 14); p.add_child(v)
	if baslik != "":
		var h := HBoxContainer.new(); var l := etiket(baslik, 30, ALTIN, kalin); l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(l); v.add_child(h)
		if kap: h.add_child(dugme("Kapat", kapat, 20, false, "s_kapat"))
	p.pivot_offset = p.size / 2; panel.modulate.a = 0; create_tween().tween_property(panel, "modulate:a", 1., .14); return v
func canta():
	var v := ac("Çanta", 1120); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 20); v.add_child(h)
	var sol := VBoxContainer.new(); sol.custom_minimum_size.x = 420; h.add_child(sol); sol.add_child(etiket("Dokun: ye, iç, kullan", 17, Color(1, 1, 1, .6))); var g := GridContainer.new(); g.columns = 5; g.add_theme_constant_override("h_separation", 8); g.add_theme_constant_override("v_separation", 8); sol.add_child(g); var n := 0
	for ad in O.ESYA:
		if O.S.c.get(ad, 0) <= 0: continue
		g.add_child(goz(ad, str(O.S.c[ad]), func(): O.kullan(ad); canta())); n += 1
	if n == 0: sol.add_child(etiket("Çantan boş. Sahilden dal ve taş topla.", 19, Color(1, 1, 1, .7)))
	var sc := ScrollContainer.new(); sc.custom_minimum_size = Vector2(640, 400); sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; h.add_child(sc); var sag := VBoxContainer.new(); sag.size_flags_horizontal = Control.SIZE_EXPAND_FILL; sag.add_theme_constant_override("separation", 8); sc.add_child(sag); sol.size_flags_vertical = Control.SIZE_FILL
	for ad in O.TARIF: if O.tarifAcik(ad): sag.add_child(tarif(ad))
	sc.set_meta("kay", 1)
func goz(ad: String, m: String, is_: Callable) -> Button:
	var d := Button.new(); d.custom_minimum_size = Vector2(78, 92); d.focus_mode = Control.FOCUS_NONE; d.tooltip_text = O.ESYA[ad][0]
	for q in ["normal", "hover", "pressed"]: d.add_theme_stylebox_override(q, kutu(Color(1, .95, .85, .16 if q == "pressed" else .07), 14, 4))
	var r := resim(ad, 58); r.position = Vector2(10, 4); r.size = Vector2(58, 58); d.add_child(r); var l := etiket(m, 19, ALTIN, kalin); l.position = Vector2(52, 2); d.add_child(l); var a := etiket(O.ESYA[ad][0], 13); a.position = Vector2(0, 66); a.size = Vector2(78, 20); a.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; a.clip_text = true; d.add_child(a); d.pressed.connect(is_); return d
func tarif(ad: String) -> PanelContainer:
	var t = O.TARIF[ad]; var p := PanelContainer.new(); var ol: bool = O.yapilir(ad); p.add_theme_stylebox_override("panel", kutu(Color(1, .95, .85, .09 if ol else .04), 16, 10)); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 12); p.add_child(h); h.add_child(resim(t.get("ik", ad), 62)); var v := VBoxContainer.new(); v.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(v); v.add_child(etiket(t.ad, 21, ACIK, kalin)); v.add_child(maliyet(t.m)); var son: String = "Yap" if not t.has("yer") else "Kur"
	var d := dugme(son, func(): O.uret(ad), 20, ol); d.disabled = not ol; d.size_flags_vertical = Control.SIZE_SHRINK_CENTER; h.add_child(d); return p
func maliyet(m: Dictionary) -> HBoxContainer:
	var k := HBoxContainer.new(); k.add_theme_constant_override("separation", 5)
	for q in m: var var_: int = O.S.c.get(q, 0); k.add_child(resim(q, 28)); k.add_child(etiket("%d/%d " % [mini(var_, m[q]), m[q]], 18, Color("9be08a") if var_ >= m[q] else Color("ff9d85"), kalin))
	return k
func kagit(baslik: String, metin: String, bit := Callable()): # okunan not
	O.ses("kagit"); var v := ac("", 760); var p: PanelContainer = v.get_parent(); var s := kutu(Color("efe3c6"), 8, 30, Color("cdb98d")); s.shadow_color = Color(0, 0, 0, .5); s.shadow_size = 18; p.add_theme_stylebox_override("panel", s); v.add_child(etiket(baslik, 27, Color("7a3a22"), kalin)); var l := etiket(metin, 21, Color("3a2c1e")); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = 700; l.add_theme_constant_override("line_spacing", 5); v.add_child(l)
	var d := dugme("Tamam", func(): kapat(); if bit.is_valid(): bit.call(), 22, true); d.size_flags_horizontal = Control.SIZE_SHRINK_END; v.add_child(d)
func duraklat():
	var v := ac("Mola", 560); v.add_child(dugme("Devam et", kapat, 24, true)); v.add_child(dugme("Günlük", gunluk, 22, false, "s_kagit")); v.add_child(dugme("Ayarlar", ayarlar.bind(false), 22)); v.add_child(dugme("Kaydet ve ana ekrana dön", func(): O.kaydet(); O.anaEkran(), 22))
func gunluk():
	var v := ac("Günlük", 860); var sc := ScrollContainer.new(); sc.custom_minimum_size = Vector2(800, 400); sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; v.add_child(sc); var l := VBoxContainer.new(); l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; l.add_theme_constant_override("separation", 12); sc.add_child(l)
	if O.S.notlar.is_empty(): l.add_child(etiket("Henüz bir şey bulmadın.", 21))
	for q in O.S.notlar: var n = O.NOT[q]; l.add_child(etiket(n[0], 22, ALTIN, kalin)); var m := etiket(n[1], 19); m.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; m.custom_minimum_size.x = 780; l.add_child(m)
func ayarlar(ana := false):
	var v := ac("Ayarlar", 720, false); var A = O.ayar
	v.add_child(secim("Görüntü", [["Otomatik", 0], ["Hızlı", 1], ["Dengeli", 2], ["En iyi", 3]], A.gor, func(x): A.gor = x; O.ayarla(); ayarlar(ana)))
	v.add_child(secim("Hız göstergesi", [["Kapalı", 0], ["Açık", 1]], A.get("hiz", 0), func(x): A.hiz = x; O.ayarla(); ayarlar(ana)))
	v.add_child(secim("Ses", [["Kapalı", 0.], ["Kısık", .45], ["Açık", 1.]], A.ses, func(x): A.ses = x; O.ayarla(); ayarlar(ana)))
	v.add_child(secim("Kamera hızı", [["Yavaş", .65], ["Orta", 1.], ["Hızlı", 1.5]], A.hassas, func(x): A.hassas = x; O.ayarla(); ayarlar(ana)))
	v.add_child(secim("Zorluk", [["Hikâye", .6], ["Normal", 1.], ["Zor", 1.45]], A.zor, func(x): A.zor = x; O.ayarla(); ayarlar(ana)))
	v.add_child(dugme("Tamam", func(): kapat(); if ana: menu(), 22, true))
func secim(ad: String, L: Array, su, is_: Callable) -> HBoxContainer:
	var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 8); var l := etiket(ad, 21); l.custom_minimum_size.x = 150; h.add_child(l)
	for q in L: var d := dugme(q[0], is_.bind(q[1]), 18, is_equal_approx(float(q[1]), float(su))); d.size_flags_horizontal = Control.SIZE_EXPAND_FILL; h.add_child(d)
	return h
func menu():
	if panel: panel.queue_free()
	panel = Control.new(); panel.set_anchors_preset(Control.PRESET_FULL_RECT); add_child(panel); move_child(perde, -1); var g := TextureRect.new(); var gt := GradientTexture2D.new(); gt.gradient = Gradient.new(); gt.gradient.colors = [Color(.02, .06, .09, .78), Color(.02, .06, .09, 0)]; gt.fill_to = Vector2(.62, 0); g.texture = gt; g.set_anchors_preset(Control.PRESET_FULL_RECT); panel.add_child(g)
	var v := VBoxContainer.new(); v.set_anchors_preset(Control.PRESET_CENTER_LEFT); v.position.x = 90 + hud.sol; v.grow_vertical = Control.GROW_DIRECTION_BOTH; v.add_theme_constant_override("separation", 14); panel.add_child(v); var t := etiket("SON KIYI", 88, ACIK, baslikF); t.add_theme_constant_override("shadow_offset_y", 5); t.add_theme_color_override("font_shadow_color", Color(0, 0, 0, .45)); v.add_child(t); v.add_child(etiket("1. Bölüm · Kıyıdaki Ses", 24, ALTIN, kalin)); var b := Control.new(); b.custom_minimum_size.y = 14; v.add_child(b)
	if O.kayitVar(): v.add_child(gen(dugme("Devam et", O.yukleBasla, 27, true))); v.add_child(gen(dugme("Baştan başla", yeniSor, 22)))
	else: v.add_child(gen(dugme("Oyna", O.yeniOyun, 27, true)))
	v.add_child(gen(dugme("Ayarlar", ayarlar.bind(true), 22)))
func gen(d: Button) -> Button: d.custom_minimum_size.x = 340; d.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN; return d
func yeniSor():
	var v := ac("Baştan başlansın mı?", 640, false); v.add_child(etiket("Şimdiki kaydın silinir.", 21)); var h := HBoxContainer.new(); h.add_theme_constant_override("separation", 12); h.add_child(dugme("Vazgeç", func(): kapat(); menu(), 22, true)); h.add_child(dugme("Evet, baştan başla", O.yeniOyun, 22)); v.add_child(h)
func son(L: Array): # bölüm sonu
	var v := ac("", 860, false); for q in L: var l := etiket(q[0], q[1], q[2], kalin if q[1] > 24 else yazi); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = 810; l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(l)
	var d := dugme("Ana ekran", O.anaEkran, 24, true); d.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; v.add_child(d)
# ---- konuşma
func konus(L: Array, bit := Callable()): # [["Deniz","..."], ...]
	kSira = L.duplicate(); kBitti = bit; hud.birak(); O.serbest = false
	if not konusma:
		konusma = PanelContainer.new(); var s := kutu(Color(.04, .08, .105, .90), 22, 18); s.content_margin_left = 28; s.content_margin_right = 28; konusma.add_theme_stylebox_override("panel", s); konusma.set_anchors_preset(Control.PRESET_CENTER_BOTTOM); konusma.grow_horizontal = Control.GROW_DIRECTION_BOTH; konusma.grow_vertical = Control.GROW_DIRECTION_BEGIN; konusma.position.y = -22; konusma.custom_minimum_size = Vector2(860, 126); konusma.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(konusma); move_child(perde, -1); var v := VBoxContainer.new(); v.mouse_filter = Control.MOUSE_FILTER_IGNORE; konusma.add_child(v); kAd = etiket("", 19, ALTIN, kalin); v.add_child(kAd); kYazi = etiket("", 23); kYazi.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; kYazi.custom_minimum_size.x = 800; v.add_child(kYazi); var d := etiket("Devam etmek için dokun", 15, Color(1, 1, 1, .45)); d.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; v.add_child(d)
	siradaki()
func siradaki():
	if kSira.is_empty():
		if konusma: konusma.queue_free(); konusma = null
		O.serbest = true; var b := kBitti; kBitti = Callable(); if b.is_valid(): b.call()
		return
	var q = kSira.pop_front(); kAd.text = q[0]; kAd.visible = q[0] != ""; kAd.add_theme_color_override("font_color", {"Ela": Color("ff9fb0"), "Telsiz": MAVI, "Dr. Selin": Color("a7e0a0")}.get(q[0], ALTIN)); kYazi.text = q[1]; kYazi.visible_characters = 0; kT = 0; O.ses("telsiz" if q[0] in ["Ela", "Telsiz"] else "soz")
func dokunKonus():
	if kYazi.visible_characters >= 0 and kYazi.visible_characters < kYazi.text.length(): kYazi.visible_characters = -1
	elif kT > .25: siradaki()
func _process(dt):
	if konusma:
		kT += dt; if kYazi.visible_characters >= 0: kYazi.visible_characters = int(kT * 46); if kYazi.visible_characters >= kYazi.text.length(): kYazi.visible_characters = -1; kT = .3
	hc -= dt; hizYaz(dt)
	if hc <= 0: hc = .03; hud.queue_redraw()
var hc := 0.0; var hzL: Label; var hzN := 0; var hzE := 0.; var hzU := 0.
func hizYaz(dt): # kare hızı, en uzun kare ve görüntü kademesi
	var ac_: bool = O.ayar.get("hiz", 0) == 1; if hzL: hzL.visible = ac_
	if not ac_: return
	if not hzL: hzL = etiket("", 16, Color(1, 1, 1, .85), kalin); add_child(hzL); hzL.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE); hzL.offset_top = 6; hzL.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hzL.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hzN += 1; hzE += dt; hzU = maxf(hzU, dt); if hzE >= .5: hzL.text = "%d kare  en uzun %d ms  kademe %d" % [roundi(hzN / hzE), int(hzU * 1000), O.duz]; hzN = 0; hzE = 0; hzU = 0
func _input(e):
	if konusma and not panel:
		if e is InputEventScreenTouch and e.pressed or e is InputEventKey and e.pressed and not e.echo: dokunKonus()
		get_viewport().set_input_as_handled(); return
	if panel or not O.oynuyor: return
	if e is InputEventScreenTouch: if hud.dokun(e.index, e.position, e.pressed): get_viewport().set_input_as_handled()
	if e is InputEventScreenDrag: hud.surukle(e.index, e.position, e.relative)
