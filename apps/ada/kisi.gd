class_name Kisi extends Node3D
# Hazır iskeletli karakter: canlandırma, elde alet, renk
const GIZLI := ["Knife_Offhand", "1H_Crossbow", "2H_Crossbow", "Knife", "Throwable", "Rogue_Cape", "1H_Axe_Offhand", "Barbarian_Round_Shield", "1H_Axe", "2H_Axe", "Mug", "Barbarian_Hat", "Barbarian_Cape", "Spellbook", "Spellbook_open", "1H_Wand", "2H_Staff", "Mage_Hat", "Mage_Cape"]
var ap: AnimationPlayer; var sk: Skeleton3D; var el: BoneAttachment3D; var alet: Node3D; var su := ""; var kilit := 0.0; var bas: BoneAttachment3D; var gogus: BoneAttachment3D
func _init(ad: String, doku := "", boy := .72):
	var n: Node3D = load("res://m/%s.glb" % ad).instantiate(); add_child(n); n.scale = Vector3.ONE * boy
	for g in GIZLI:
		var q = n.find_child(g, true, false)
		if q: q.visible = false
	ap = n.find_children("*", "AnimationPlayer", true, false)[0]; sk = n.find_children("*", "Skeleton3D", true, false)[0]
	for a in ["Idle", "Walking_A", "Walking_C", "Running_A", "Sit_Floor_Idle", "Lie_Idle", "Jump_Idle", "Unarmed_Idle", "Blocking"]: ap.get_animation(a).loop_mode = Animation.LOOP_LINEAR
	el = ek("handslot.r"); bas = ek("head"); gogus = ek("chest")
	for q: MeshInstance3D in n.find_children("*", "MeshInstance3D", true, false):
		if not q.visible: continue
		var m: StandardMaterial3D = q.get_active_material(0).duplicate(); m.metallic = 0; m.roughness = .9
		if doku != "": m.albedo_texture = load("res://m/%s.png" % doku)
		m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR
		q.material_override = m
func ek(k: String) -> BoneAttachment3D:
	var b := BoneAttachment3D.new(); b.bone_name = k; sk.add_child(b); return b
func yelek(): # can yeleği
	var y := Yap.new(); var c := "e8641e"; var c2 := "f07a30"
	for x in [-.23, .23]: y.e(Yap.kut(.30, .62, .22), c, Yap.don(Vector3(x, .28, .30), Vector3(-.08, x * .9, 0)), c2, 0)
	y.e(Yap.kut(.78, .64, .18), c, Yap.don(Vector3(0, .28, -.33)), c2, 0)
	for x in [-.44, .44]: y.e(Yap.kut(.12, .34, .52), c, Yap.don(Vector3(x, .14, 0)), c2, 0)
	for h in [.12, .40]: y.e(Yap.kut(.80, .055, .03), "2a3238", Yap.don(Vector3(0, h, .425)), "2a3238", 0); y.e(Yap.kut(.11, .09, .05), "d9dde0", Yap.don(Vector3(0, h, .435)), "ffffff", 0)
	for x in [-.23, .23]: y.e(Yap.kut(.20, .05, .02), "e8eef0", Yap.don(Vector3(x, .52, .40), Vector3(-.08, x * .9, 0)), "ffffff", 0)
	y.e(Yap.kut(.40, .15, .02), "f1e9d6", Yap.don(Vector3(0, .36, -.425)), "f1e9d6", 0); Esya.dugum(y.ag([Esya.M("duz")]), gogus, Vector3(0, -.24, 0))
func gozler(c := "c8ff5a"): # hastaların parlayan gözleri
	for t in [-1, 1]: var d := Esya.dugum(Yap.kure(.075, 8), bas, Vector3(t * .21, .5, .55)); d.material_override = Esya.isikli(c, 1.6); d.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
func tut(ad: String):
	if alet: alet.queue_free(); alet = null
	if ad != "": alet = Esya.alet(ad); alet.scale = Vector3.ONE * 1.35; el.add_child(alet)
func oyna(a: String, hiz := 1.0, gec := .18):
	if kilit > 0: return
	if su == a and ap.is_playing():
		ap.speed_scale = hiz; return
	su = a; ap.play(a, gec); ap.speed_scale = hiz
func yap(a: String, hiz := 1.0, sure := -1.0) -> float: # bir kez oynayan hareket
	su = a; ap.play(a, .1); ap.seek(0, true); ap.speed_scale = hiz; kilit = sure if sure > 0 else ap.get_animation(a).length / hiz; return kilit
func _process(dt):
	kilit = maxf(0, kilit - dt)
