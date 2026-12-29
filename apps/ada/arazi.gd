class_name Arazi
# Adanın biçimi. Yükseklikler bir kez pişirilir, oyunda dosyadan okunur. Doğu +x, güney +z.
const N := 289; const Y := 144.0
var H := PackedFloat32Array(); var g1 := FastNoiseLite.new(); var g2 := FastNoiseLite.new()
const KAMP := Vector3(6, 0, 62); const GOLET := Vector3(-16, 0, 4); const ENKAZ := Vector3(105, 0, 38); const KULUBE := Vector3(44, 0, -58); const ZIRVE := Vector3(-34, 0, -34); const SAL := Vector3(22, 0, 82)
const DERE := [[-16, 4, 7.2], [-20, 16, 6.7], [-32, 27, 5.8], [-36, 40, 4.6], [-46, 52, 3.2], [-48, 64, 1.7], [-56, 74, .5], [-62, 84, -.8]]
const PATIKA := [[[14, 84], [8, 70], [6, 60], [-2, 44], [-6, 28], [-12, 14]], [[6, 60], [28, 52], [50, 44], [72, 38], [86, 34], [97, 37]], [[-2, 44], [16, 26], [28, 4], [34, -22], [42, -48], [44, -58]], [[28, 4], [10, -14], [-4, -30], [-10, -48], [-26, -54], [-42, -48], [-44, -36], [-34, -34]]]
func _init():
	g1.seed = 11; g1.frequency = .018; g1.fractal_octaves = 4; g2.seed = 5; g2.frequency = .055; g2.fractal_octaves = 3
static func yum(a, b, x) -> float: return smoothstep(a, b, x)
func hat(L, x, z) -> Array:
	var d := 1e9; var y := 0.0
	for i in L.size() - 1: var a := Vector2(L[i][0], L[i][1]); var b := Vector2(L[i + 1][0], L[i + 1][1]); var k := b - a; var t := clampf((Vector2(x, z) - a).dot(k) / k.length_squared(), 0, 1); var q := Vector2(x, z).distance_to(a + k * t); if q < d: d = q; if L[i].size() > 2: y = lerpf(L[i][2], L[i + 1][2], t)
	return [d, y]
func patika(x, z) -> float:
	var d := 1e9
	for L in PATIKA: d = minf(d, hat(L, x, z)[0])
	return d
func hesap(x: float, z: float) -> float:
	var a := atan2(z, x); var r := Vector2(x * .95, z).length(); var R := 100.0 + sin(a * 2 + .6) * 7 + sin(a * 3 - 1.) * 6 + g1.get_noise_2d(cos(a) * 60, sin(a) * 60) * 26
	R -= 27 * exp(-pow((a - 1.42) / .30, 2)) # koy
	var i := R - r; var h := -7.0 + 7.6 * yum(-26, 2, i) + 1.9 * yum(0, 15, i) + yum(12, 34, i) * (3.2 + g1.get_noise_2d(x, z) * 4.2) + g2.get_noise_2d(x, z) * .7 * yum(8, 24, i)
	var dz := Vector2(x - ZIRVE.x, (z - ZIRVE.z) * 1.12).length() + g2.get_noise_2d(x * 1.3, z * 1.3) * 7; h += 34 * yum(38, 7, dz) + 9 * yum(23, 17, dz) + 5 * yum(13, 10, dz); h = lerpf(h, 47 + g2.get_noise_2d(x, z), yum(9.5, 6, Vector2(x - ZIRVE.x, z - ZIRVE.z).length()))
	h += 15 * exp(-(pow(x - 62, 2) + pow(z + 14, 2)) / 420.) + 9 * exp(-(pow(x + 70, 2) + pow(z + 8, 2)) / 300.)
	for q in [[KAMP, 12, 7, 4.2], [KULUBE, 13, 8, 6.4], [GOLET, 14, 10, 7.75]]: h = lerpf(h, q[3], yum(q[1] + 5, q[2], Vector2(x - q[0].x, z - q[0].z).length()))
	var uc := Vector2((x + 15) * .72, z + 13).length() + g2.get_noise_2d(x * 2.4, z * 2.4) * 2.2; h = lerpf(h, 14.6 + g2.get_noise_2d(x * 2, z * 2) * 1.4, yum(10.2, 7.6, uc)); h -= 1.0 * yum(1.6, .6, absf(x + 16)) * yum(-16, -13, z) * yum(9.5, 7.5, uc)
	var gd := Vector2(x - GOLET.x, z - GOLET.z).length() + g2.get_noise_2d(x * 2, z * 2) * 1.5; h = lerpf(h, 5.4, yum(8, 4.2, gd))
	# patika: yükseklik yumuşar
	var de := hat(DERE, x, z); if gd > 6: h = lerpf(h, minf(h, de[1] - .55 * yum(2.2, .8, de[0])), yum(8.5, 2., de[0])); h = lerpf(h, de[1] + .45, yum(6.5, 2.6, de[0]) * yum(1.7, 2.6, de[0]) * .8)
	return h
func pisir():
	H.resize(N * N); for j in N: for i in N: H[j * N + i] = hesap(i - Y, j - Y)
	# zirve patikasını yürünür kıl: patika boyunca ortalama yükseklik
	for tur in 26:
		var K := H.duplicate()
		for j in range(1, N - 1): for i in range(1, N - 1): var x := i - Y; var z := j - Y; if tur < 1: pass
		for L in PATIKA: for s in L.size() - 1:
			var a := Vector2(L[s][0], L[s][1]); var b := Vector2(L[s + 1][0], L[s + 1][1]); var n := int(a.distance_to(b))
			for t in n + 1: var p := a.lerp(b, t / float(n)); for dj in range(-3, 4): for di in range(-3, 4): var i := int(round(p.x + Y)) + di; var j := int(round(p.y + Y)) + dj; var w := yum(3.6, 1., Vector2(di, dj).length()); if w > 0: K[j * N + i] = lerpf(H[j * N + i], (H[j * N + i - 3] + H[j * N + i + 3] + H[(j - 3) * N + i] + H[(j + 3) * N + i]) * .25, .75 * w)
		H = K
func y(x: float, z: float) -> float:
	var a := clampf(x + Y, 0, N - 1.001); var b := clampf(z + Y, 0, N - 1.001); var i := int(a); var j := int(b); var u := a - i; var v := b - j; var k := j * N + i
	return lerpf(lerpf(H[k], H[k + 1], u), lerpf(H[k + N], H[k + N + 1], u), v)
func nor(x: float, z: float) -> Vector3: return Vector3(y(x - 1, z) - y(x + 1, z), 2, y(x, z - 1) - y(x, z + 1)).normalized()
func egim(x, z) -> float: return 1.0 - nor(x, z).y
