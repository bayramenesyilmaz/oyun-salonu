class_name Oyun extends Node3D
const ESYA := {"dal": ["Dal"], "tas": ["Taş"], "yaprak": ["Yaprak"], "odun": ["Odun"], "halat": ["Halat"], "kumas": ["Kumaş"], "hurda": ["Hurda"], "hindistan": ["H. cevizi"], "muz": ["Muz"], "balik": ["Çiğ balık"], "pbalik": ["Balık"], "bitki": ["Mavi çiçek"], "sargi": ["Sargı"], "matara": ["Matara"], "balta": ["Balta"], "mizrak": ["Mızrak"], "mesale": ["Meşale"], "pil": ["Akü"]}
const TEK := ["balta", "mizrak", "matara", "pil"]
const TARIF := {
	"halat": {"ad": "Halat", "m": {"yaprak": 3}}, "ates": {"ad": "Kamp ateşi", "m": {"dal": 4, "tas": 4}, "ik": "atesYeri", "yer": "kamp"}, "balta": {"ad": "Taş balta", "m": {"dal": 2, "tas": 2, "halat": 1}},
	"mesale": {"ad": "Meşale", "m": {"dal": 1, "yaprak": 2}}, "mizrak": {"ad": "Mızrak", "m": {"dal": 2, "tas": 1, "halat": 1}}, "matara": {"ad": "Matara (4 içimlik)", "m": {"hindistan": 1, "halat": 1}}, "barinak": {"ad": "Barınak", "m": {"odun": 3, "yaprak": 8, "halat": 2}, "yer": "kamp"},
	"sargi": {"ad": "Şifalı sargı", "m": {"bitki": 2, "kumas": 1}}, "sal1": {"ad": "Sal: kütük gövde", "m": {"odun": 8, "halat": 3}, "yer": "sal"}, "sal2": {"ad": "Sal: güverte", "m": {"odun": 5, "halat": 2}, "yer": "sal"}, "sal3": {"ad": "Sal: direk", "m": {"odun": 3, "halat": 2, "hurda": 1}, "yer": "sal"}, "sal4": {"ad": "Sal: yelken", "m": {"kumas": 5, "halat": 2}, "yer": "sal"}, "sal5": {"ad": "Sal: dümen", "m": {"odun": 2, "hurda": 2, "halat": 1}, "yer": "sal"}}
const NOT := {
	"liman": ["Tahliye kartı", "UMUT gemisi · 7 numaralı sandal\n\nDeniz, seni ayrı sandala yazdılar, itiraz edecek zaman yok. Ela 12 numarada, annem 3 numarada. Liman düşmeden hepimiz denizde olacağız.\n\nKural basit: Nereye çıkarsan çık, ateşini yanık tut. Onlar ışığa yaklaşmıyor.\n\nBirbirimizi bulacağız.   — Baba"],
	"kaptan": ["Kaptanın son sayfası", "9. gün. Ambardaki yolculardan üçü ateşlendi. Gözleri karanlıkta parlıyor. Işığı açınca köşeye kaçıyorlar.\n\n11. gün. Dümen gitti, akıntı bizi adaya sürüklüyor. 12 numaralı sandal dün gece yanımızdan geçti. İçinde bir kız çocuğu el salladı. Feneri gösterip bağırıyordu: “Işığa gidiyoruz!”\n\nAkü hâlâ dolu. Kim bulursa: kuzeydeki kulübede bir telsiz var."],
	"selin": ["Dr. Selin Aras'ın notları", "“Kızıl Uyku” gözden başlıyor. Üçüncü gün ışığa dayanamıyorlar, beşinci gün bizi tanımıyorlar. Ama ölmüyorlar. Uyuyorlar, gözleri açık.\n\nBu adadaki mavi çiçek ateşi düşürüyor. Yavru bir maymunda belirtiler tamamen geriledi! Tek başına yetmiyor. Eksik parça şehirde, Liman Hastanesi'nin alt katındaki soğuk odada.\n\nTelsizin aküsü bitti, fırtına zirvedeki anteni devirdi. Yardım çağıramıyorum. Yarın sandalla şehre gideceğim."],
	"zirve": ["Zirvedeki kutunun içinden", "Bakım notu: Hava açıkken güneydoğuda deniz feneri görünür. Jeneratör elle doldurulur. Işık yanıyorsa orada biri var demektir."],
	"ela": ["Ela'nın defteri", "Abla ya da abi fark etmez, sen hep Deniz'sin.\n\nSesini duydum! Gerçekten sendin! Seni bekleyecektik ama gece kapıyı zorladılar. Jeneratör bitince herkes sandala bindi. On dört kişiyiz, hepimiz iyiyiz.\n\nBir doktor var burada, adı Selin. İlacın yarısını bulmuş. Öteki yarısı için şehre gidiyoruz, Liman Hastanesi'ne.\n\nAtkımı kapıya bağladım. Rüzgâr nereye eserse biz oradayız.   — Ela"]}
var D: Dunya; var oy: Oyuncu; var ar: Arayuz; var se: Ses; var S := {}; var oynuyor := false; var serbest := true; var salda := false; var ara := false; var t := 0.0; var vurus := 0.0; var ayar := {"gor": 0, "ses": 1., "hassas": 1., "zor": 1.}; var yakin = null; var YER := []; var KUC := []; var dus := []; var agacId := {}; var ates: Node3D; var atesL := OmniLight3D.new(); var atesA: Node3D; var salD: Node3D; var bar: Node3D; var bot_: Node3D; var bal := []; var yeniYapilir := false; var kt := 0.0; var gt := 0.0; var D2; var mk: Camera3D; var ipT := 0.0; var mesL := OmniLight3D.new(); var duz := 2; var bocek: CPUParticles3D; var kele: CPUParticles3D; var marti := []; var test := false; var enk: Node3D; var olu := false; var pilM: MeshInstance3D; var kelL := 0.0
const KAMP := Vector3(6, 0, 62); const BARP := Vector3(1.2, 0, 57.4); const SALP := Vector3(21, 0, 80.4); const BOTP := Vector3(9.5, 0, 77.2)
func _ready():
	randomize(); D = Dunya.new(); add_child(D); se = Ses.new(self); add_child(se); ayarOku(); ar = Arayuz.new(self); add_child(ar); oy = Oyuncu.new(self); add_child(oy); mk = Camera3D.new(); mk.fov = 55; mk.far = 1700; add_child(mk); kur(); ayarla(); ekranHizi(); await isit(); anaEkran()
# ---- dünya eşyaları
func yk(p: Vector3) -> Vector3: return Vector3(p.x, D.A.y(p.x, p.z), p.z)
func kur():
	bot_ = Esya.bot(true); add_child(bot_); bot_.position = yk(BOTP) + Vector3(0, .02, 0); bot_.rotation = Vector3(.04, .7, .16); Esya.kutle(bot_, Vector3(0, .35, 0), Vector3(1.5, .8, 3.8))
	enk = Esya.enkaz(); add_child(enk); enk.position = yk(Arazi.ENKAZ) + Vector3(0, -.75, 0); enk.rotation = Vector3(.05, -.62, .22)
	for q in [[Vector3(2.35, 1.9, -3.6), Vector3(.25, 2.2, 7.6), .05], [Vector3(-2.35, 1.9, -5.0), Vector3(.25, 2.2, 5.0), -.05], [Vector3(-2.4, 1.9, 2.4), Vector3(.25, 2.2, 6.4), .1], [Vector3(1.6, 1.9, 6.0), Vector3(.25, 2.2, 4.4), -.42], [Vector3(-1.2, 1.9, 7.0), Vector3(.25, 2.2, 3.2), .5], [Vector3(0, 1.2, -7.4), Vector3(3.4, 2.4, .3), 0.], [Vector3(0, 2.52, -4.4), Vector3(4.6, .12, 4.6), 0.], [Vector3(0, 3.6, -5.6), Vector3(3.2, 2, .15), 0.], [Vector3(-1.5, 3.6, -4.1), Vector3(.15, 2, 3), 0.], [Vector3(1.5, 3.6, -4.1), Vector3(.15, 2, 3), 0.], [Vector3(0, .5, 0), Vector3(2.6, .3, 13), 0.]]: Esya.kutle(enk, q[0], q[1], Vector3(0, q[2], 0))
	var dk := Esya.dugum(Esya.yerdeki("kasa"), self, enkY(Vector3(4.3, 0, 1.4))); dk.scale = Vector3.ONE * 1.2; Esya.dugum(Esya.yerdeki("kagit"), dk, Vector3(0, .43, 0)); pilM = Esya.dugum(Esya.yerdeki("pil"), self, enkY(Vector3(.7, 0, 2.2)) + Vector3(0, .05, 0)); pilM.scale = Vector3.ONE * 1.5
	var ku := Esya.kulube(); add_child(ku); ku.position = yk(Arazi.KULUBE); ku.rotation.y = -.35; var di := Esya.direk(); add_child(di); di.position = yk(Arazi.ZIRVE)
	agaclar(); toplanacak(); baliklar(); gokyuzu()
	atesL.light_color = Color("ff9a45"); atesL.omni_range = 13; atesL.omni_attenuation = 1.1; atesL.shadow_enabled = false; atesL.visible = false; add_child(atesL); mesL.light_color = Color("ff9440"); mesL.omni_range = 11; mesL.visible = false; add_child(mesL)
	var gx := ku.global_transform; var pl := func(v: Vector3): return gx * v
	yer(func(): return bot_.position, 3.3, "Sandalı ara", "s_el", sandal, func(): return not k("sandal"))
	yer(func(): return Vector3(-16, 7.1, 4), 9.6, "Su iç", "s_ic", suIc, func(): return true, func(): return Vector3(-16, 0, 4), .5)
	for q in Arazi.DERE.slice(2, 6): yer(func(): return yk(Vector3(q[0], 0, q[1])), 4.2, "Su iç", "s_ic", suIc)
	yer(func(): return yk(KAMP), 2.7, func(): return atesAd()[0], func(): return atesAd()[1], atesIs, func(): return S.ates, null, .9)
	yer(func(): return yk(BARP), 2.9, "Uyu", "s_uyku", uyu, func(): return S.barinak and (D.saat > 18.8 or D.saat < 5), null, 1.6)
	yer(func(): return enkY(Vector3(4.3, 0, 1.4)), 2.8, "Kaptanın defteri", "s_kagit", func(): notBul("kaptan"), func(): return not S.notlar.has("kaptan"), null, 1.)
	yer(func(): return enkY(Vector3(.7, 0, 2.2)), 3.2, "Aküyü al", "s_el", func(): isaretle("pil"); ekle("pil", 1); pilM.visible = false, func(): return S.notlar.has("kaptan") and not k("pil"))
	yer(func(): return pl.call(Vector3(-.4, 1.6, -1.4)), 2.7, "Duvardaki notları oku", "s_kagit", func(): notBul("selin"), func(): return not S.notlar.has("selin"), null, .9)
	yer(func(): return pl.call(Vector3(.3, 1.3, -1.6)), 2.7, func(): return "Aküyü tak" if not k("aku") else "Telsizi dinle", "s_telsiz", telsiz, func(): return S.notlar.has("selin") and (not k("aku") or k("anten") and not k("ela")), null, .8)
	yer(func(): return yk(Arazi.ZIRVE + Vector3(1.6, 0, .2)), 2.8, "Anteni onar", "s_tamir", anten, func(): return k("aku") and not k("anten"), null, 1.2)
	yer(func(): return yk(SALP), 4.4, "Denize açıl", "s_yelken", acil, func(): return S.sal >= 5, null, 1.4)
func enkY(v: Vector3) -> Vector3: return yk(enk.position + v.rotated(Vector3.UP, -.62))
func yer(p: Callable, r: float, ad, ik, is_: Callable, ks := Callable(), _m = null, h := .7): YER.append({"pf": p, "r": r, "adf": ad, "ikf": ik, "is": is_, "ks": ks, "h": h})
func k(a: String) -> bool: return S.k.has(a)
func isaretle(a: String): S.k[a] = true
func agaclar():
	for ad: String in D.T:
		var kay: bool = ad.begins_with("kaya"); var ag: bool = ad.begins_with("agac") or ad.begins_with("palm")
		if not kay and not ag: continue
		for i in D.T[ad].size():
			var tr: Transform3D = D.T[ad][i]; var s := tr.basis.get_scale().y; if kay and s < .55: continue
			var b := StaticBody3D.new(); var c := CollisionShape3D.new(); b.collision_layer = 1 if kay else 1 | 4; b.add_child(c); D.add_child(b); b.position = tr.origin
			if kay: var q := SphereShape3D.new(); q.radius = s * .88; c.shape = q
			else:
				var q := CylinderShape3D.new(); q.radius = .30 * s; q.height = 5; c.shape = q; c.position.y = 2; var id: String = ad + str(i); b.set_meta("id", id); agacId[id] = {"b": b, "t": tr, "ad": ad, "no": i, "can": 4, "var_": true}
func toplanacak(): # yerdeki malzemeler; aynı tohumla hep aynı yerde
	var R := RandomNumberGenerator.new(); R.seed = 77; var say := {"dal": 95, "tas": 75, "yaprak": 70, "hindistan": 34, "muz": 26, "bitki": 26, "kumas": 9, "hurda": 5}
	for ad in say:
		var n := 0; var dn := 0
		while n < say[ad] and dn < 6000:
			dn += 1; var x := R.randf_range(-106, 112); var z := R.randf_range(-106, 100); if dn % 2 and ad in ["dal", "tas", "yaprak"]: x = 8 + R.randf_range(-34, 34); z = 62 + R.randf_range(-30, 22)
			var h := D.A.y(x, z); var e := D.A.egim(x, z); if h < .35 or e > .2 or h > 26: continue
			var ol := true
			match ad:
				"hindistan", "yaprak": ol = h > .9 and h < 5.5
				"tas": ol = h < 3.0 or R.randf() < .4
				"dal": ol = h > 1.2
				"muz": ol = h > 3.4 and D.A.patika(x, z) < 14
				"bitki": ol = h > 5.5 and D.A.patika(x, z) > 5
				"kumas": ol = h < 1.3
				"hurda": ol = h < 1.6
			if not ol or Vector2(x - 6, z - 62).length() < 3.2 or D.A.hat(D.A.DERE, x, z)[0] < 2.6 or Vector2(x + 16, z - 4).length() < 9: continue
			koy(ad, Vector3(x, h, z), R.randf() * TAU, KUC.size()); n += 1
	for q in [["kumas", -2.6, 1.], ["kumas", 3.6, 6.5], ["hurda", -4.2, 3.4], ["hurda", 3.8, -2.], ["hurda", -3.8, -4.5], ["kumas", 4.6, 1.], ["hurda", 1.8, 9.4], ["kasa", -5, 7]]: var p := enk.position + Vector3(q[1], 0, q[2]).rotated(Vector3.UP, -.62); koy(q[0], yk(p), q[1], KUC.size())
	for q in [["hurda", 2.6, 4.2], ["bitki", -5, 2], ["hurda", -4.6, -2], ["kumas", 5, -1]]: koy(q[0], yk(Arazi.KULUBE + Vector3(q[1], 0, q[2] + 2)), q[1], KUC.size())
func koy(ad: String, p: Vector3, a: float, no: int) -> Dictionary:
	var m := MeshInstance3D.new(); m.mesh = Esya.yerdeki(ad); m.position = p + Vector3(0, .02, 0); m.rotation.y = a; m.visibility_range_end = 20; m.cast_shadow = 1 if ad == "kasa" else 0; m.scale = Vector3.ONE * 1.12; add_child(m)
	var q := {"ad": ad, "p": p, "n": m, "no": no, "var": true}; KUC.append(q); return q
func baliklar():
	for q in [[2, 81.5], [30, 78], [36, 74], [-6, 80], [14, 84], [-14, 80]]:
		var b := Node3D.new(); add_child(b); b.position = Vector3(q[0], -.45, q[1]); var L := []
		for i in 4: var m := Esya.dugum(Esya.yerdeki("balik"), b); m.scale = Vector3.ONE * 1.15; L.append(m)
		bal.append({"n": b, "L": L, "kac": 0.0, "m": b.position, "say": 4})
func gokyuzu():
	kele = Esya.toz(self, Vector3.ZERO, {"n": 16, "t": 7., "r": 9., "h": .5, "yay": 180., "b": .13, "c": "ffd36b", "c2": "ff9ad0"}); bocek = Esya.toz(self, Vector3.ZERO, {"n": 34, "t": 5., "r": 13., "h": .35, "yay": 180., "b": .11, "c": "d8ff7a", "ek": true})
	for i in 6:
		var m := Node3D.new(); add_child(m); var y := Yap.new()
		for s in [-1., 1.]: y.dort([Vector3(0, 0, -.16), Vector3(.75 * s, .22, -.1), Vector3(.75 * s, .22, .08), Vector3(0, 0, .2)], [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO], [Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP], [Color("f4f6f8"), Color("5b6670"), Color("5b6670"), Color("f4f6f8")], 1)
		var me := y.ag(); me.surface_set_material(0, Esya.kumas()); Esya.dugum(me, m).cast_shadow = 0; marti.append(m)
# ---- akış
func kam() -> Camera3D: return get_viewport().get_camera_3d()
func dur(d: bool): get_tree().paused = d
func anaEkran():
	dur(false); oynuyor = false; serbest = true; salda = false; ar.hud.goster = false; if D2: D2.queue_free(); D2 = null
	S = {}; mk.make_current(); D.saat = 17.7; D.zaman(0); for d in dus: d.queue_free()
	dus.clear(); oy.visible = false; ar.perde.color.a = 1; ar.menu(); ar.karart(0., 1.4); se.muzik("ana"); D.dalga(1.)
func kayitVar() -> bool: return FileAccess.file_exists("user://kayit.dat")
func kaydet():
	if S.is_empty() or salda or olu: return
	S.p = oy.global_position; S.saat = D.saat; var f := FileAccess.open("user://kayit.dat", FileAccess.WRITE); if f: f.store_var(S)
func yeniOyun():
	S = {"can": 100., "tok": 68., "su": 46., "guc": 100., "c": {}, "k": {}, "notlar": [], "g": 0, "gun": 1, "alet": "", "ates": false, "yakit": 0., "barinak": false, "sal": 0, "mat": 0, "mesT": 0., "al": {}, "kes": {}, "saat": 8.2, "p": yk(BOTP + Vector3(-2.6, 0, -2.4)), "surum": 1}; basla(); giris()
func yukleBasla():
	var f := FileAccess.open("user://kayit.dat", FileAccess.READ); var v = f.get_var() if f else null
	if not (v is Dictionary) or not v.has("surum"): yeniOyun(); return
	S = v; basla(); ar.perde.color.a = 1; ar.karart(0, .8)
func basla():
	if ar.panel: ar.panel.queue_free(); ar.panel = null
	dur(false); olu = false; ara = false; D.saat = S.saat; oynuyor = true; serbest = true; salda = false; ar.hud.goster = true; ar.hud.birak(); oy.visible = true; oy.isinla(S.p, 2.6); oy.bak = 2.6 + PI; oy.egim = -.14; oy.cam.make_current(); oy.k.kilit = 0; oy.k.tut(S.alet)
	for q in KUC.duplicate():
		if q.no < 0: q.n.queue_free(); KUC.erase(q); continue
		q["var"] = not S.al.has(q.no); q.n.visible = q["var"]
	pilM.visible = not k("pil")
	for id in agacId: agacGoster(id, not S.kes.has(id))
	for d in dus: d.queue_free()
	dus.clear(); yapilar(); se.muzik("ada")
func giris(): # uyanış
	ara = true; serbest = false; ar.perde.color.a = 1; oy.k.yap("Lie_Idle", 1., 999.); oy.aci = 2.2; oy.k.rotation.y = 2.2; mk.make_current(); var p := oy.global_position; mk.position = p + Vector3(2.4, .75, 2.6); mk.look_at(p + Vector3(0, .25, 0)); ar.karart(0, 2.6); await bekle(1.4)
	ar.konus([["Deniz", "…Neredeyim? Başım… Sandal parçalanmış."], ["Deniz", "Ela! Anne! …Kimse yok. Sadece deniz."]], func():
		oy.k.kilit = 0; serbest = false; oy.k.yap("Lie_StandUp", 1.2); var tw := create_tween(); tw.tween_property(mk, "position", p + Vector3(-.2, 2.2, 4.6), 2.).set_trans(Tween.TRANS_SINE); await bekle(1.7); oy.k.kilit = 0; oy.bak = 0; oy.cam.make_current(); ara = false; serbest = true
		if not k("ogret"): isaretle("ogret"); ar.bilgi("Sol tarafla yürü, sağ tarafla etrafına bak", "s_isaret")
		kaydet())
func bekle(s: float): await get_tree().create_timer(s, false).timeout
func gorev() -> Array:
	var c = S.c; var n := func(a, b): return "%s %d/%d" % [ESYA[a][0], mini(c.get(a, 0), b), b]
	match int(S.g):
		0: return ["Sandalını ara", BOTP, k("sandal")]
		1: return ["Sahilden topla: " + n.call("dal", 4) + ", " + n.call("tas", 4), null, c.get("dal", 0) >= 4 and c.get("tas", 0) >= 4 or S.ates]
		2: return ["Çantadan kamp ateşi kur", KAMP, S.ates]
		3: return ["Patikayı izle, temiz su bul", Vector3(-11, 0, 11), k("su")]
		4: return ["Halat ör, sonra taş balta yap" + ("" if c.get("halat", 0) else " (" + n.call("yaprak", 3) + ")"), null, c.get("balta", 0) > 0]
		5: return ["Ağaç kes, kampta barınak kur", KAMP, S.barinak]
		6: return ["Karanlık çökünce ateşi yak, barınakta uyu", BARP, k("gece1")]
		7: return ["Doğu kıyısındaki enkazı araştır", Arazi.ENKAZ, k("pil")]
		8: return ["Kuzeydeki kulübeyi bul", Arazi.KULUBE, S.notlar.has("selin")]
		9: return ["Aküyü telsize tak", Arazi.KULUBE, k("aku")]
		10: return ["Zirveye tırman, anteni onar: " + n.call("hurda", 2) + ", " + n.call("halat", 1), Arazi.ZIRVE, k("anten")]
		11: return ["Kulübeye dön, telsizi dinle", Arazi.KULUBE, k("ela")]
		12: return ["Sahilde sal yap (%d/5)" % S.sal, SALP, S.sal >= 5]
		13: return ["Yol için hazırlan: %s, matara %d/4" % [n.call("pbalik", 2), S.mat], KAMP, c.get("pbalik", 0) >= 2 and S.mat >= 4]
		14: return ["Sala bin, fenerin ışığını izle", SALP, false]
	return ["", null, false]
func hedefYazi() -> String: return "" if S.is_empty() else ("Fenere ulaş: %d m" % D2.kalan() if salda and D2 else gorev()[0])
func hedefYeri(): return null if S.is_empty() or ara else (Dunya.FENER if salda else gorev()[1])
const ARA := {1: [["Deniz", "Babamın yazısı… Ateşi yanık tut, diyor. O zaman önce dal ve taş."]], 3: [["Deniz", "Yandı! Ama boğazım kupkuru. Şu patika içeri gidiyor, su olmalı."]], 5: [["Deniz", "İşe yarar bir balta. Bununla ağaç kesebilirim. Gece olmadan başımı sokacak bir yer lazım."]], 6: [["Deniz", "Barınak tamam. Gece ateş sönmesin, yanına bol dal alayım."]], 7: [["Deniz", "O gözler… Babam haklıymış. Işıktan kaçıyorlar."], ["Deniz", "Doğuda bir gemi direği gördüm. Umut'a benziyor!"]], 8: [["Deniz", "Ela yaşıyor! Işığa gidiyoruz, demiş. Önce şu kulübedeki telsizi bulmalıyım."]], 9: [["Deniz", "Kızıl Uyku… Demek mavi çiçek bir umut. Telsizi çalıştırabilirsem belki Ela'yı bulurum."]], 10: [["Telsiz", "Kşşş… kşşş…"], ["Deniz", "Çalışıyor ama ses yok. Anten zirvedeydi. İki hurda ve bir halatla bağlarım."]], 11: [["Deniz", "Oldu! Ve şurada, güneydoğuda bir ışık var. Deniz feneri! Hemen telsize."]], 13: [["Deniz", "Denize çıkacak kadar sağlam. Yola balık ve su almadan olmaz."]], 14: [["Deniz", "Her şey hazır. Geliyorum Ela."]]}
func gorevBak():
	var g := gorev(); if not g[2]: return
	S.g += 1; ses("gorev"); ar.bilgi("Tamamlandı", "s_tik", Color("ffd98a")); kaydet()
	if ARA.has(int(S.g)) and not ar.konusma: ar.konus(ARA[int(S.g)])
# ---- çanta ve üretim
func toplam() -> int: return 24
func ekle(ad: String, n: int, sessiz := false) -> bool:
	var v: int = S.c.get(ad, 0); var ust := 1 if ad in TEK else 20
	if v >= ust: ipucu("Çantada yer kalmadı: " + ESYA[ad][0]); return false
	S.c[ad] = mini(ust, v + n); if not sessiz: ar.bilgi("+%d %s" % [n, ESYA[ad][0]], ad); ses("al")
	yapBak(); return true
func ipucu(m: String): if ipT <= 0: ipT = 2.5; ar.bilgi(m); ses("yok")
func tarifAcik(ad: String) -> bool:
	if ad in ["balta", "mizrak"] and S.c.get(ad, 0) > 0 or ad == "matara" and S.c.get("matara", 0) > 0: return false
	if ad == "ates": return not S.ates
	if ad == "barinak": return S.ates and not S.barinak
	if ad == "sargi": return S.c.get("bitki", 0) > 0 or S.g > 8
	if ad.begins_with("sal"): return S.g >= 12 and S.sal == int(ad.substr(3)) - 1
	return true
func yeter(ad: String) -> bool:
	for q in TARIF[ad].m: if S.c.get(q, 0) < TARIF[ad].m[q]: return false
	return true
func yapilir(ad: String) -> bool: return yeter(ad) and S.c.get(ad, 0) < (1 if ad in TEK else 20)
func yapBak():
	yeniYapilir = false
	for ad in TARIF: if ad != "halat" and ad != "mesale" and ad != "sargi" and tarifAcik(ad) and yeter(ad): yeniYapilir = true
func uret(ad: String):
	if not yapilir(ad): return
	var T = TARIF[ad]
	if T.has("yer"):
		var h: Vector3 = KAMP if T.yer == "kamp" else SALP
		if Vector2(oy.position.x - h.x, oy.position.z - h.z).length() > (11. if T.yer == "kamp" else 9.): ar.kapat(); ar.bilgi("Bunu " + ("kamp alanında" if T.yer == "kamp" else "sal yerinde, kıyıda") + " kurabilirsin. İşareti izle.", "s_isaret"); return
	for q in T.m: S.c[q] -= T.m[q]
	if T.has("yer"): ar.kapat(); kurul(ad); return
	S.c[ad] = S.c.get(ad, 0) + 1; ses("yap"); ar.bilgi(T.ad + " hazır", ad)
	if ad in ["balta", "mizrak", "mesale"]: kusan(ad)
	if ad == "matara": S.mat = 0; ar.bilgi("Matarayı su kenarında doldur", "matara")
	yapBak(); ar.canta()
func kurul(ad: String):
	serbest = false; oy.k.yap("Interact", 1.); ses("cekic"); var p := KAMP if ad == "ates" else (BARP if ad == "barinak" else SALP); oy.aci = atan2(p.x - oy.position.x, p.z - oy.position.z); await bekle(.7); ses("cekic"); if oynuyor: oy.k.yap("Use_Item", 1.); await bekle(.7)
	if not oynuyor: return
	if ad == "ates": S.ates = true; S.yakit = 420.; ses("tutus")
	elif ad == "barinak": S.barinak = true
	else: S.sal = int(ad.substr(3))
	yapilar(); Esya.toz(self, yk(p) + Vector3(0, .4, 0), {"n": 22, "t": 1., "r": 1.3, "h": 2., "yay": 70., "b": .5, "c": "d9c7a0", "tek": true, "pat": .9, "g": Vector3(0, -2, 0)}).finished.connect(func(): pass); ses("kur"); oy.sars = .4; serbest = true; ar.bilgi(TARIF[ad].ad + " kuruldu", TARIF[ad].get("ik", ad)); yapBak(); kaydet()
func yapilar():
	for n in [ates, bar, salD]: if n: n.queue_free()
	ates = null; bar = null; salD = null; atesA = null
	if S.ates: ates = Esya.atesYeri(); add_child(ates); ates.position = yk(KAMP); atesA = Esya.alev(ates, Vector3(0, .12, 0), 1.15); Esya.toz(atesA, Vector3(0, .6, 0), {"n": 14, "t": 2.2, "r": .2, "h": 1.6, "yay": 16., "b": .05, "c": "ffb24d", "ek": true}); Esya.toz(atesA, Vector3(0, 1.2, 0), {"n": 9, "t": 3.4, "r": .2, "h": 1.1, "yay": 12., "b": .9, "c": "38383840", "s0": .5, "s1": 2.}); atesL.position = ates.position + Vector3(0, 1.1, 0); Esya.kutle(ates, Vector3(0, .2, 0), Vector3(.9, .5, .9))
	if S.barinak: bar = Esya.barinak(); add_child(bar); bar.position = yk(BARP); bar.rotation.y = .75; for x in [-1.5, 1.5]: Esya.kutle(bar, Vector3(x, 1, .9), Vector3(.2, 2, .2))
	if S.sal > 0: salD = Esya.sal(S.sal); add_child(salD); salD.position = yk(SALP) + Vector3(0, .28, 0); salD.rotation = Vector3(.06, PI, 0); Esya.kutle(salD, Vector3(0, .1, 0), Vector3(3.9, .7, 4.9))
func kullan(ad: String):
	match ad:
		"hindistan": S.c[ad] -= 1; besle(9, 15); ses("ye")
		"muz": S.c[ad] -= 1; besle(15, 3); ses("ye")
		"pbalik": S.c[ad] -= 1; besle(42, 0); S.can = minf(100, S.can + 8); ses("ye")
		"balik": ar.bilgi("Çiğ yenmez. Ateşte pişir.", "s_ates")
		"sargi": if S.can > 98: ar.bilgi("Yaran yok") 
		"matara":
			if S.mat > 0: S.mat -= 1; besle(0, 34); ses("ic"); ar.bilgi("Matarada %d içim kaldı" % S.mat, "matara")
			else: ar.bilgi("Matara boş. Su kenarında doldur.", "matara")
		"balta", "mizrak", "mesale": kusan(ad); ar.bilgi(ESYA[ad][0] + " elinde", ad)
		_: ar.bilgi(ESYA[ad][0] + ": bir şey yapmak için gerekli", ad)
	if ad == "sargi" and S.can <= 98: S.c[ad] -= 1; S.can = minf(100, S.can + 45); ses("yap"); ar.bilgi("Yaran sarıldı", ad)
func besle(a: float, b: float): S.tok = minf(100, S.tok + a); S.su = minf(100, S.su + b)
func kusan(ad: String):
	S.alet = ad; oy.k.tut(ad); if ad == "mesale" and S.mesT <= 0: S.mesT = 170.; ses("tutus")
func aletSure() -> String: return "%d sn" % int(S.mesT) if S.alet == "mesale" else ""
# ---- işler
func atesAd() -> Array:
	if S.yakit <= 0: return ["Ateşi yak (1 dal)", "s_ates"]
	if S.c.get("balik", 0) > 0: return ["Balığı pişir", "balik"]
	return ["Dal at (%d dk)" % ceili(S.yakit / 60.) if S.c.get("dal", 0) or not S.c.get("odun", 0) else "Odun at", "s_ates"]
func atesIs():
	if S.yakit > 0 and S.c.get("balik", 0) > 0:
		var n: int = mini(S.c.balik, 20 - S.c.get("pbalik", 0)); if n <= 0: return
		S.c.balik -= n; ses("cizir"); is_("Interact", .8, func(): ekle("pbalik", n)); return
	var y := "dal" if S.c.get("dal", 0) > 0 else ("odun" if S.c.get("odun", 0) > 0 else ""); if y == "": ipucu("Yakacak dal gerek"); return
	if S.yakit > 780: ipucu("Ateş zaten harlı"); return
	S.c[y] -= 1; var ilk: bool = S.yakit <= 0; S.yakit += 75. if y == "dal" else 190.; ses("tutus" if ilk else "at"); is_("Interact", 1.4)
func is_(a: String, h: float, son := Callable()): var u := oy.k.yap(a, h); if son.is_valid(): await bekle(u * .55); if oynuyor: son.call()
func suIc():
	if S.c.get("matara", 0) > 0 and S.mat < 4: S.mat = 4; ar.bilgi("Matara doldu", "matara")
	elif S.su > 96: ipucu("Susuz değilsin")
	S.su = 100.; isaretle("su"); ses("ic"); is_("Interact", 1.2)
func sandal():
	is_("Interact", 1.1); isaretle("sandal"); ekle("kumas", 1); ekle("hindistan", 1, true); notBul("liman")
func notBul(ad: String): if not S.notlar.has(ad): S.notlar.append(ad); is_("Interact", 1.2); ar.kagit(NOT[ad][0], NOT[ad][1]); kaydet()
func telsiz():
	is_("Interact", 1.)
	if not k("aku"):
		if S.c.get("pil", 0) < 1: ipucu("Telsizin aküsü boş. Enkazda dolu bir akü olmalı."); return
		S.c.pil = 0; isaretle("aku"); ses("telsiz"); return
	isaretle("ela"); se.muzik("umut"); ar.konus([["Telsiz", "Kşşş… Burası… deniz feneri… Duyan var mı?"], ["Deniz", "Buradayım! Beni duyuyor musun?"], ["Ela", "…Deniz? Deniz, sen misin?!"], ["Deniz", "Ela! İyi misin? Neredesin?"], ["Ela", "Fenerdeyiz! On dört kişiyiz. Selin Abla da burada, doktor. Ama jeneratör bitiyor, ışık sönünce kapıya geliyorlar…"], ["Deniz", "Dayan. Bir sal yapıp geliyorum. Işığı yanık tut!"], ["Ela", "Atkımı hatırlıyor musun? Kırmızı olan. Onu bul, beni bul— kşşşş…"], ["Deniz", "Ela? Ela! …Sal. Hemen."]], func(): se.muzik("ada"))
func anten():
	if S.c.get("hurda", 0) < 2 or S.c.get("halat", 0) < 1: ipucu("Gerekli: 2 hurda, 1 halat"); return
	S.c.hurda -= 2; S.c.halat -= 1; ses("cekic"); is_("Use_Item", .8, func(): isaretle("anten"); ses("kur"); notBul("zirve"))
func uyu():
	if S.yakit < 60: ar.bilgi("Ateş sönmek üzere. Önce ateşi besle, yoksa gelirler.", "s_ates"); return
	for d in dus: if d.global_position.distance_to(oy.global_position) < 9: ar.bilgi("Çok yakındalar, uyuyamazsın!", "s_uyku"); return
	ara = true; serbest = false; oy.k.yap("Sit_Floor_Down", 1.); await ar.karart(1., 1.1); await bekle(.5); if S.is_empty(): return
	var sa: float = 6.2 - D.saat if D.saat < 6.2 else 30.2 - D.saat; if D.saat > 6.2: yeniGun()
	D.saat = 6.2; S.yakit = maxf(30, S.yakit - sa * 26); S.tok = maxf(8, S.tok - sa * 2.4); S.su = maxf(8, S.su - sa * 2.9); S.guc = 100; S.can = minf(100, S.can + 45); for d in dus: d.queue_free()
	dus.clear(); isaretle("gece1"); oy.k.kilit = 0; D.zaman(0); ara = false; serbest = true; await ar.karart(0., 1.2); ar.bilgi("%d. gün" % S.gun, "s_gunes"); kaydet()
func yeniGun():
	S.gun += 1; for q in S.al.keys(): if randf() < .55 and KUC[q].ad not in ["kasa"]: S.al.erase(q); KUC[q]["var"] = true; KUC[q].n.visible = true
	for id in S.kes.keys(): if S.gun - S.kes[id] >= 3: S.kes.erase(id); agacGoster(id, true)
	for b in bal: b.say = 4
func dugme(ad: String):
	if not serbest or ara: return
	match ad:
		"dur": ar.duraklat()
		"canta": ses("tik"); yapBak(); ar.canta()
		"zipla": oy.zip = 1
		"alet":
			var L := [""]; for q in ["balta", "mizrak", "mesale"]: if S.c.get(q, 0) > 0: L.append(q)
			kusan(L[(L.find(S.alet) + 1) % L.size()]); ses("tik"); if L.size() < 2: ar.bilgi("Çantadan bir alet yap", "s_canta")
		"is": isYap()
func isYap():
	if salda: D2.vur(); return
	if oy.k.kilit > .12: return
	if yakin and not tehlike(): yuz(yakin.p); yakin.is.call(); return
	vur()
func yuz(p: Vector3): oy.aci = atan2(p.x - oy.position.x, p.z - oy.position.z)
func tehlike() -> bool:
	for d in dus: if d.can > 0 and d.global_position.distance_to(oy.global_position) < 3.2: return true
	return false
func isDugme() -> Array:
	if salda: return ["s_vur", "Vur", D2.yakinda()]
	if yakin and not tehlike(): return [yakin.ik, "", true]
	return [S.alet if S.alet != "" else "s_vur", "Vur", tehlike()]
func vur():
	if S.guc < 3: ipucu("Çok yoruldun, biraz dinlen"); return
	S.guc -= 3.2; var a: String = S.alet; var en = null; var eu := 3.6
	for d in dus: var u: float = d.global_position.distance_to(oy.global_position); if d.can > 0 and u < eu: eu = u; en = d
	if en: yuz(en.global_position)
	oy.k.yap({"balta": "1H_Melee_Attack_Chop", "mizrak": "1H_Melee_Attack_Stab", "mesale": "1H_Melee_Attack_Slice_Horizontal"}.get(a, "Unarmed_Melee_Attack_Punch_A"), 1.5); ses("savur"); await bekle(.26); if not oynuyor or S.is_empty(): return
	for d in dus:
		var f: Vector3 = d.global_position - oy.global_position; var m: float = 2.7 if a == "mizrak" else 1.95; if f.length() < m and f.normalized().dot(oy.ileri()) > .35: d.vurul({"mizrak": 1.6, "balta": 1.25, "mesale": .9}.get(a, .5), oy.global_position); oy.sars = .5; ses("carp")
func agacGoster(id: String, v: bool):
	var a = agacId[id]; a.can = 4; if a.var_ == v: return
	a.b.process_mode = Node.PROCESS_MODE_INHERIT if v else Node.PROCESS_MODE_DISABLED; D.agacGizle(a.ad, a.no, not v); a.var_ = v
func kes(id: String):
	if S.guc < 4: ipucu("Çok yoruldun, biraz dinlen"); return
	var a = agacId[id]; S.guc -= 3.4; oy.k.yap("1H_Melee_Attack_Chop", 1.35); await bekle(.36); if not oynuyor or S.is_empty() or not a.var_: return
	a.can -= 1; oy.sars = .35; ses("kes"); var p: Vector3 = a.t.origin + (oy.global_position - a.t.origin).normalized() * .35 + Vector3(0, 1.1, 0); Esya.toz(self, p, {"n": 10, "t": .7, "h": 3.2, "yay": 60., "b": .11, "c": "d9b27a", "tek": true, "pat": 1., "g": Vector3(0, -9, 0)}).finished.connect(func(): pass)
	if a.can > 0: return
	S.kes[id] = S.gun; agacGoster(id, false); ses("devril"); var pal: bool = a.ad.begins_with("palm"); var g := RigidBody3D.new(); g.mass = 60; g.collision_layer = 0; g.collision_mask = 1; var c := CollisionShape3D.new(); var cs := CylinderShape3D.new(); var s: float = a.t.basis.get_scale().y; cs.radius = .28 * s; cs.height = 5. * s; c.shape = cs; c.position.y = 2.6 * s; g.add_child(c); var c3 := CollisionShape3D.new(); var ks := SphereShape3D.new(); ks.radius = 1.0; c3.shape = ks; c3.position.y = 5.6 * s; g.add_child(c3); var m := Esya.dugum(load("res://pisen/%s.res" % a.ad), g); m.transform = Transform3D(a.t.basis, Vector3.ZERO); add_child(g); g.global_position = a.t.origin + Vector3(0, .12, 0)
	var yn = (a.t.origin - oy.global_position) * Vector3(1, 0, 1); yn = yn.normalized().rotated(Vector3.UP, randf_range(-.4, .4)); g.angular_damp = .35; g.apply_impulse(yn * 95, Vector3(0, 5. * s, 0)); await bekle(2.7); if not is_instance_valid(g): return
	var u := g.global_transform.basis.y; var o := g.global_position; ses("dus"); g.queue_free(); if S.is_empty() or not oynuyor: return
	oy.sars = maxf(oy.sars, .5); Esya.toz(self, o + u * 3, {"n": 20, "t": 1.1, "r": 1.6, "h": 1.6, "yay": 80., "b": .7, "c": "8fae5a", "tek": true, "pat": .9}); var L := [["odun", 1.3], ["odun", 2.7], ["odun", 4.1]]; L.append_array([["yaprak", 5.4], ["yaprak", 6.1], ["hindistan", 5.0]] if pal else [["dal", 5.2], ["dal", 3.4]])
	for q in L: var pp := yk(o + u * q[1] + Vector3(randf_range(-.6, .6), 0, randf_range(-.6, .6))); koy(q[0], pp, atan2(-u.z, u.x) + randf_range(-.3, .3), -1)
func balikVur(b): # mızrakla balık
	oy.k.yap("1H_Melee_Attack_Stab", 1.5); ses("savur"); await bekle(.3); if not oynuyor: return
	ses("su"); Esya.toz(self, b.n.position + Vector3(0, .5, 0), {"n": 16, "t": .7, "h": 3., "yay": 40., "b": .14, "c": "e6f6ff", "tek": true, "pat": 1., "g": Vector3(0, -9, 0)})
	if randf() < .62: b.say -= 1; ekle("balik", 1); b.kac = 2.5
	else: ar.bilgi("Kaçtı!", "s_balik"); b.kac = 5.
func enYakin():
	var p := oy.global_position; var f := oy.ileri(); var en = null; var eu := 1e9; var puan := func(q: Vector3, r: float) -> float:
		var d := q - p; var y := absf(d.y); d.y = 0; var u := d.length(); if u > r or y > 3.2: return 1e9
		return u / r - (d.normalized().dot(f) * .35 if u > .2 else .3)
	for q in KUC:
		if q["var"] and S.c.get(q.ad, 0) < 20 and absf(q.p.x - p.x) < 2.2 and absf(q.p.z - p.z) < 2.2: var s: float = puan.call(q.p, 1.95) - .06; if s < eu and s < 1e8: eu = s; en = {"p": q.p, "ad": ESYA[q.ad][0] if q.ad != "kasa" else "Sandığı aç", "ik": "s_el", "is": al.bind(q), "h": .55}
	for q in YER:
		if q.ks.is_valid() and not q.ks.call(): continue
		var y: Vector3 = q.pf.call(); var s: float = puan.call(y, q.r) - .3; if s < eu and s < 1e8: eu = s; en = {"p": y, "ad": q.adf.call() if q.adf is Callable else q.adf, "ik": q.ikf.call() if q.ikf is Callable else q.ikf, "is": q.is, "h": q.h}
	if S.alet == "mizrak": for b in bal: if b.say > 0 and b.kac <= 0 and Vector2(b.n.position.x - p.x, b.n.position.z - p.z).length() < 2.6: en = {"p": b.n.position + Vector3(0, .4, 0), "ad": "Balık avla", "ik": "s_balik", "is": balikVur.bind(b), "h": .5}; eu = -1
	if en == null or eu > .55:
		for id in agacId:
			var a = agacId[id]; var o: Vector3 = a.t.origin; if absf(o.x - p.x) > 2 or absf(o.z - p.z) > 2 or not a.get("var_", true): continue
			var s: float = puan.call(o, 1.9); if s < eu and s < .75: eu = s; en = {"p": o, "ad": "Ağacı kes" if S.c.get("balta", 0) else "Balta gerekli", "ik": "balta" if S.c.get("balta", 0) else "s_kilit", "is": agacIs.bind(id), "h": 1.6}
	yakin = en
func agacIs(id):
	if not S.c.get("balta", 0): ipucu("Ağaç kesmek için balta yap"); return
	if S.alet != "balta": kusan("balta")
	kes(id)
func al(q):
	if q.ad != "kasa" and S.c.get(q.ad, 0) >= 20: ipucu("Çantada yer kalmadı: " + ESYA[q.ad][0]); return
	oy.k.yap("PickUp", 2.3, .34); q["var"] = false; q.n.visible = false; if q.no >= 0: S.al[q.no] = true
	if q.ad == "kasa": ekle("kumas", 2); ekle("hurda", 1); ekle("halat", 2)
	else: ekle(q.ad, 2 if q.ad in ["dal", "yaprak"] else 1)
	if q.no < 0: KUC.erase(q); q.n.queue_free()
func hasar(n: float, neden := ""):
	if olu or ara or test and n < 0: return
	S.can -= n * ayar.zor; vurus = 1; oy.sars = 1; ses("ah"); if S.can <= 0: oldu(neden)
func oldu(neden: String):
	if olu: return
	olu = true; serbest = false; ara = true; oy.k.kilit = 0; oy.k.yap("Death_A", 1., 99.); ses("oldu"); await bekle(1.6); await ar.karart(1., 1.2); if S.is_empty(): return
	for q in S.c.keys(): if q not in ["balta", "mizrak", "matara", "pil", "mesale"]: S.c[q] = int(S.c[q] * .6)
	for d in dus: d.queue_free()
	dus.clear(); if D.saat > 6.2: yeniGun()
	D.saat = 7.; S.can = 55.; S.tok = maxf(S.tok, 40); S.su = maxf(S.su, 45); S.guc = 70; oy.isinla(yk(KAMP + Vector3(2, 0, 2)) + Vector3(0, .1, 0), 3.); oy.k.kilit = 0; olu = false; ara = false; serbest = true; await ar.karart(0, 1.); ar.konus([["Deniz", ("Bayılmışım… %s. Çantamdan bazı şeyler gitmiş." % neden) if neden else "Bayılmışım. Çantamdan bazı şeyler gitmiş."]]); kaydet()
# ---- deniz yolculuğu
func acil():
	if S.g < 14: ipucu("Önce yolculuğa hazırlan: 2 pişmiş balık ve dolu matara"); return
	kaydet(); ara = true; serbest = false; await ar.karart(1., .9); for d in dus: d.queue_free()
	dus.clear(); if salD: salD.visible = false
	D2 = Yolculuk.new(self); add_child(D2); ara = false; salda = true; serbest = true; se.muzik("deniz"); ar.karart(0, 1.2)
func batti():
	ara = true; serbest = false; ses("oldu"); await ar.karart(1., 1.); D2.queue_free(); D2 = Yolculuk.new(self); add_child(D2); ara = false; serbest = true; await ar.karart(0, .8); ar.bilgi("Kayalardan uzak dur, sala tutunanlara vur", "s_yelken")
func bitis():
	ara = true; await ar.karart(1., 1.4); D2.sonKare(); se.muzik("umut"); await ar.karart(0., 2.); await bekle(1.5); S.notlar.append("ela"); S.k["bitti"] = true; ar.konus([["Deniz", "Ela! Geldim! …Kapı açık. İçeride kimse yok."], ["Deniz", "Kapıda kırmızı bir atkı var. Ve bir defter."]], func():
		ar.kagit(NOT.ela[0], NOT.ela[1], func():
			var gg: int = S.gun; await bekle(4.5); if not D2: return
			S.g = 14; salda = false; var f := FileAccess.open("user://bitti", FileAccess.WRITE); if f: f.store_8(1)
			ar.son([["1. BÖLÜM BİTTİ", 40, Color("ffc66b")], ["Adada %d gün dayandın." % gg, 24, Color("f4ecd9")], ["Ela yaşıyor. İlacın yarısı ellerinde, öteki yarısı şehirde.", 22, Color("f4ecd9")], ["Devamı: 2. Bölüm · Sessiz Şehir", 24, Color("6fc3d4")]])))
# ---- döngü
func dalgaY(x: float, z: float) -> float:
	var z0 := D.zt; return (sin(x * .11 + z * .05 + z0 * .9) * .5 + sin(z * .17 - x * .07 + z0 * 1.15) * .32 + sin(x * .31 + z * .27 + z0 * 1.8) * .14) * .34 * D.dg
func bakCevir(d: Vector2): if serbest and not ara: (D2 if salda else oy).cevir(d)
func _unhandled_input(e): if e is InputEventMouseMotion and e.button_mask & 2 and oynuyor: bakCevir(e.relative)
func _process(dt):
	t += dt; D.ilerle(dt); vurus = maxf(0, vurus - dt * 2); ipT -= dt; hizOlc(dt); var c := kam(); var cp: Vector3 = c.global_position if c else Vector3.ZERO; D.su.position = Vector3(snappedf(cp.x, 1.), 0, snappedf(cp.z, 1.)); D.yakinla(c, dt)
	for i in marti.size(): var a := t * (.13 + i * .012) + i * 1.3; var r := 34. + i * 9; marti[i].position = Vector3(20 + cos(a) * r, 19 + i * 2.1 + sin(t * .4 + i) * 2, 76 + sin(a) * r * .6); marti[i].rotation = Vector3(0, -a, .35); marti[i].scale.y = 1 + sin(t * 5 + i * 2) * 1.6 * maxf(0, sin(t * .5 + i)); marti[i].visible = D.gece < .4
	if not oynuyor:
		var a := sin(t * .05) * .22 - .5; mk.position = Vector3(13 + sin(a) * 17, 2.7, 80 + cos(a) * 15); mk.look_at(Vector3(4, 4.2, 58)); RenderingServer.global_shader_parameter_set("oyuncu", Vector3(4, 4, 66)); return
	if S.is_empty(): return
	if salda: return
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_D): oy.yon = Vector2(int(Input.is_key_pressed(KEY_D)) - int(Input.is_key_pressed(KEY_A)), int(Input.is_key_pressed(KEY_S)) - int(Input.is_key_pressed(KEY_W))).normalized()
	elif oy.yon != Vector2.ZERO and ar.hud.cubuk == Vector2.ZERO and not test: oy.yon = Vector2.ZERO
	if ar.konusma or ara: return
	ihtiyac(dt); gece_(dt); isiklar(dt); balikYuz(dt); kt -= dt; if kt < 0: kt = .1; enYakin()
	gt -= dt; if gt < 0: gt = .4; gorevBak(); if fmod(t, 40) < .4: kaydet()
func ihtiyac(dt):
	var once := D.saat; D.saat += dt / (34. if D.gece < .5 else 25.); if once < 24 and D.saat >= 24: D.saat -= 24; yeniGun(); isaretle("gece_yari")
	if once < 6.2 and D.saat >= 6.2 and D.saat < 7 and S.gun > 1: isaretle("gece1"); ar.bilgi("%d. gün" % S.gun, "s_gunes")
	S.tok = maxf(0, S.tok - dt * .115 * ayar.zor); S.su = maxf(0, S.su - dt * .165 * ayar.zor); S.guc = minf(100, S.guc + dt * (5.5 if oy.hiz < .3 else (2.2 if oy.hiz < 3.4 else 0.)) * (1. if S.tok > 15 and S.su > 15 else .4))
	if S.tok <= 0 or S.su <= 0:
		S.can -= dt * .8
		if S.can <= 0: oldu("Açlık ve susuzluk")
	elif S.tok > 45 and S.su > 45: S.can = minf(100, S.can + dt * .35)
	for q in [["su", 24, "Susadın. Dere ya da göletten iç.", "s_su"], ["tok", 22, "Acıktın. Muz, hindistan cevizi ya da balık ye.", "s_tok"]]:
		if S[q[0]] < q[1] and not k("u_" + q[0]): isaretle("u_" + q[0]); ar.bilgi(q[2], q[3])
		elif S[q[0]] > 60: S.k.erase("u_" + q[0])
	if S.yakit > 0: S.yakit = maxf(0, S.yakit - dt); if S.yakit <= 0: ar.bilgi("Kamp ateşi söndü!", "s_ates")
	if S.alet == "mesale": S.mesT -= dt; if S.mesT <= 0: S.c.mesale -= 1; S.mesT = 0.; kusan("mesale" if S.c.mesale > 0 else ""); ar.bilgi("Meşale söndü", "mesale")
func isiklar(dt):
	var y: bool = S.ates and S.yakit > 0; atesL.visible = y; if atesA: atesA.visible = y; atesA.scale = Vector3.ONE * lerpf(.6, 1.1, clampf(S.yakit / 300., 0, 1))
	atesL.light_energy = (1.4 + D.gece * 4.4) * (.88 + .08 * sin(t * 11) + .06 * sin(t * 17.3)) * clampf(S.yakit / 120., .45, 1); se.ates_(y, oy.global_position.distance_to(yk(KAMP)))
	mesL.visible = S.alet == "mesale"; if mesL.visible: mesL.position = oy.global_position + Vector3(0, 2.1, 0) + oy.ileri() * .5; mesL.light_energy = (.8 + D.gece * 3.6) * (.9 + .1 * sin(t * 13))
	kele.position = oy.global_position + Vector3(0, 1.4, 0); kele.emitting = D.gece < .3 and D.A.y(oy.position.x, oy.position.z) > 2.6; bocek.position = kele.position; bocek.emitting = D.gece > .6 and D.A.y(oy.position.x, oy.position.z) > 2.
func isikta(p: Vector3) -> Array: # [ışık kaynağı, güvenli yarıçap] ya da boş
	if S.ates and S.yakit > 0 and p.distance_to(yk(KAMP)) < 8.2: return [yk(KAMP), 8.2]
	if S.alet == "mesale" and p.distance_to(oy.global_position) < 4.4: return [oy.global_position, 4.4]
	return []
func gece_(dt):
	kelL -= dt; var hedef := 0; if D.gece > .75: hedef = mini(6, 2 + int(S.gun * .7)) if S.g > 2 else 1
	if ayar.zor < .9: hedef = mini(hedef, 3)
	var gece_s := 0; for d in dus: if not d.sabit: gece_s += 1
	if gece_s < hedef and kelL < 0:
		kelL = 7.; var a := randf() * TAU
		for dn in 8:
			var p := yk(oy.global_position + Vector3(cos(a + dn), 0, sin(a + dn)) * randf_range(20, 27)); if p.y > .4 and D.A.egim(p.x, p.z) < .25 and isikta(p).is_empty(): var d := Dusman.new(self); add_child(d); d.global_position = p + Vector3(0, .1, 0); dus.append(d); break
		if not k("ilkgece"): isaretle("ilkgece"); ses("uzak"); ar.konus([["Deniz", "Ağaçların arasında… gözler mi parlıyor?"], ["Deniz", "Ateşin ışığında kal. Işığa yaklaşmıyorlar."]])
	if S.g == 7 and not k("nobet") and oy.global_position.distance_to(enk.position) < 30: isaretle("nobet"); var d := Dusman.new(self); d.sabit = true; add_child(d); d.global_position = yk(enk.position + Vector3(-4.5, 0, 6)) + Vector3(0, .1, 0); dus.append(d); ar.konus([["Deniz", "Geminin gölgesinde biri duruyor… Hayır. O artık bizden değil."]])
	for d in dus.duplicate(): if d.bitti: dus.erase(d); d.queue_free()
	se.tehlike(tehlikeN())
func tehlikeN() -> float:
	var e := 0.0
	for d in dus: if d.can > 0: e = maxf(e, 1. - d.global_position.distance_to(oy.global_position) / 24.)
	return e
func balikYuz(dt):
	for b in bal:
		b.kac -= dt; if oy.hiz > 3.2 and Vector2(b.m.x - oy.position.x, b.m.z - oy.position.z).length() < 5 and b.kac <= 0: b.kac = 3.
		var r := 5.5 if b.kac > 0 else .75
		for i in 4: var m: MeshInstance3D = b.L[i]; var a := t * (1.1 + i * .13) + i * 1.57; var h := Vector3(cos(a) * r, -.12 * (i % 3), sin(a) * r); m.visible = i < b.say; m.position = m.position.lerp(h, minf(1, dt * 2.5)); m.rotation.y = -a - PI / 2 + PI
# ---- ayarlar ve hız
func ayarOku():
	var f := FileAccess.open("user://ayar.dat", FileAccess.READ); if f: var v = f.get_var(); if v is Dictionary: ayar.merge(v, true)
func ayarla():
	var f := FileAccess.open("user://ayar.dat", FileAccess.WRITE); if f: f.store_var(ayar)
	duz = ayar.gor if ayar.gor > 0 else int(ayar.get("oto", 2)); seviye(duz); AudioServer.set_bus_volume_db(0, linear_to_db(maxf(.0001, ayar.ses))); hzS.clear()
func seviye(n: int):
	duz = n; var v := get_viewport(); var h := float(maxi(1, mini(DisplayServer.window_get_size().x, DisplayServer.window_get_size().y))); v.scaling_3d_scale = clampf([460., 580., 720., 1000.][n] / h, .4, .98); v.msaa_3d = Viewport.MSAA_DISABLED if n < 3 else Viewport.MSAA_2X; v.mesh_lod_threshold = [5., 3.5, 2., 1.][n]; D.ot.multimesh.visible_instance_count = [700, 1300, 2300, 3600][n]
	D.gunes.directional_shadow_max_distance = [20, 24, 32, 50][n]; D.gunes.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL if n < 3 else DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS; D.gunes.shadow_enabled = n > 0; RenderingServer.directional_shadow_atlas_set_size([512, 1024, 1536, 2048][n], true); D.env.glow_enabled = n > 2; D.menzil(n); Engine.max_fps = 0
# otomatik ayar: son 2,5 saniyenin karelerine bakar. Kareler sık sık gecikiyorsa bir kademe hafifler ve telefonun kademesini hatırlar.
var hzS := PackedFloat32Array(); var hzT := 0.0; var iyi := 0; var tavan := 3
func hizOlc(dt):
	if ayar.gor > 0 or not oynuyor or ar.panel or ara or test: hzS.clear(); hzT = 0; return
	hzS.append(dt); hzT += dt; if hzT < 2.5: return
	var q := hzS.duplicate(); q.sort(); var orta := q[int(q.size() * .5)]; var kotu := q[int(q.size() * .9)]; hzS.clear(); hzT = 0
	if orta > .0185 or kotu > .026:
		iyi = 0; if duz > 0: tavan = duz - 1; seviye(duz - 1); ayar.oto = duz; ayarYaz()
		elif orta > .024: Engine.max_fps = 30 # çok zayıf telefonda dengesiz hız yerine sabit 30
	elif Engine.max_fps == 0 and duz < mini(tavan, 2): iyi += 1; if iyi > 12: iyi = 0; seviye(duz + 1); ayar.oto = duz; ayarYaz()
func ayarYaz(): var f := FileAccess.open("user://ayar.dat", FileAccess.WRITE); if f: f.store_var(ayar)
# 90-120 Hz ekranlarda 60 kare düzensiz aralıklarla gösterilir ve takılıyormuş gibi görünür; ekrandan 60 Hz istenir
func ekranHizi():
	if not OS.has_feature("android") or not Engine.has_singleton("AndroidRuntime"): return
	var rt = Engine.get_singleton("AndroidRuntime"); var akt = rt.getActivity(); if not akt: return
	akt.runOnUiThread(rt.createRunnableFromGodotCallable(func():
		var w = akt.getWindow(); var lp = w.getAttributes(); var f = lp.getClass().getField("preferredRefreshRate"); f.setFloat(lp, 60.); w.setAttributes(lp); print("ekran hızı istendi ", f.getFloat(w.getAttributes()), " şimdi ", DisplayServer.screen_get_refresh_rate())))
# ilk karşılaşmada donmasın diye bütün malzemeler perde kapalıyken bir kez çizilir
var isindi := false; var tut_ := []
func isit():
	isindi = true; ar.perde.color.a = 1; mk.position = Vector3(13, 2.7, 80); mk.look_at(Vector3(4, 4.2, 58)); D.yakinla(mk, 1.); var g := Node3D.new(); add_child(g); g.global_transform = mk.global_transform; var n := 0
	for q in [["Rogue", "hasta0"], ["Barbarian", "hasta1"], ["Mage", "hasta2"], ["Rogue", "deniz"]]: var k := Kisi.new(q[0], q[1]); k.gozler(); k.yelek(); g.add_child(k); k.position = Vector3(-3 + n * 2, -1, -7); n += 1; tut_.append(load("res://m/%s.glb" % q[0])); tut_.append(load("res://m/%s.png" % q[1]))
	n = 0
	for ad in ["dal", "tas", "yaprak", "hindistan", "muz", "bitki", "kumas", "hurda", "kasa", "kagit", "pil", "odun"]: Esya.dugum(Esya.yerdeki(ad), g, Vector3(-4 + n * .7, -1.6, -6)); n += 1
	for ad in ["balta", "mizrak", "mesale"]: var m := Esya.alet(ad); g.add_child(m); m.position = Vector3(-1 + n * .1, .5, -5); n += 1
	for q in [Esya.atesYeri(), Esya.barinak(), Esya.sal(5)]: g.add_child(q); q.position = Vector3(0, -1.5, -12)
	Esya.alev(g, Vector3(0, 0, -6)); Esya.toz(g, Vector3(0, 0, -5), {"n": 4, "t": 1., "b": .2}); var r := atesL.omni_range
	for is_ in 2:
		atesL.visible = is_ == 0; atesL.position = mk.position + Vector3(0, 0, -8); atesL.omni_range = 40; atesL.light_energy = 1; mesL.visible = atesL.visible; mesL.position = atesL.position
		for i in 3: await get_tree().process_frame
	atesL.omni_range = r; atesL.visible = false; mesL.visible = false; g.queue_free()
func ses(ad: String): se.cal(ad)
func adimSesi(h: float, su: bool): se.cal("su_adim" if su or h < .02 else ("adim_kum" if h < 2.2 else "adim_ot"), .5)
func _notification(w):
	if w == NOTIFICATION_APPLICATION_PAUSED and oynuyor: kaydet(); if not ar.panel and not ar.konusma and not ara: ar.duraklat()
	if w == NOTIFICATION_WM_GO_BACK_REQUEST and oynuyor and not ar.konusma and not ara:
		if ar.panel: ar.kapat()
		else: ar.duraklat()
func koyKit(x: float, z: float): oy.isinla(enkY(Vector3(x, 0, z)) + Vector3(0, .2, 0)) # deneme
