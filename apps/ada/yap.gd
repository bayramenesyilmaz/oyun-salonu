class_name Yap
# Küçük parçaları köşe renkli tek gövdede birleştirir. u: malzeme yuvası
var L := {}
static func don(p := Vector3.ZERO, r := Vector3.ZERO, s := Vector3.ONE) -> Transform3D:
	return Transform3D(Basis.from_euler(r).scaled_local(s), p)
func yuva(u):
	if not L.has(u): L[u] = {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray(), "t": PackedVector2Array(), "i": PackedInt32Array()}
	return L[u]
func e(m: Mesh, c0, t := Transform3D.IDENTITY, c1 = null, u := 0) -> Yap:
	var a = m.surface_get_arrays(0); var q = yuva(u); var b: int = q.v.size(); var V: PackedVector3Array = a[0]; var N: PackedVector3Array = a[1]; var ab = m.get_aabb(); var nb = t.basis.inverse().transposed(); var A := Color(c0); var B := Color(c1) if c1 != null else A
	for k in V.size(): q.v.append(t * V[k]); q.n.append((nb * N[k]).normalized()); q.c.append(A.lerp(B, (V[k].y - ab.position.y) / maxf(ab.size.y, .001))); q.t.append(a[4][k] if a[4] else Vector2.ZERO)
	for k in a[12]: q.i.append(b + k)
	return self
func dort(p: Array, uv: Array, n: Array, c: Array, u := 1):
	var q = yuva(u); var b: int = q.v.size()
	for k in 4: q.v.append(p[k]); q.t.append(uv[k]); q.n.append(n[k]); q.c.append(c[k])
	for k in [0, 1, 2, 0, 2, 3]: q.i.append(b + k)
# şerit: noktalar boyunca genişleyen kart (palmiye dalı, muz yaprağı)
func serit(P: Array, G: Array, yan: Vector3, c0: Color, c1: Color, u := 1, kat := 0.0, no = null):
	var q = yuva(u); var b: int = q.v.size(); var n := P.size()
	for k in n:
		var il: Vector3 = (P[min(k + 1, n - 1)] - P[max(k - 1, 0)]).normalized(); var ust := yan.cross(il).normalized(); if ust.y < 0: ust = -ust
		var f := k / float(n - 1); for s in [-1, 0, 1]: q.v.append(P[k] + yan * G[k] * s - ust * absf(s) * G[k] * kat); q.t.append(Vector2(f, .5 + s * .5)); q.n.append(((ust * .8 + yan * s * .45) if no == null else (P[k] - no).normalized()).normalized()); q.c.append(c0.lerp(c1, f))
	for k in n - 1: for s in 2: var a: int = b + k * 3 + s; for z in [a, a + 3, a + 1, a + 1, a + 3, a + 4]: q.i.append(z)
func boru(P: Array, R: Array, k: int, c0, c1, u := 0):
	var q = yuva(u); var b: int = q.v.size(); var n := P.size(); var A := Color(c0); var B := Color(c1); var x := Vector3.RIGHT; var uz := 0.0
	for i in n:
		var d: Vector3 = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized(); x = (x - d * x.dot(d)).normalized(); if x.length() < .5: x = d.cross(Vector3.FORWARD).normalized()
		var y := d.cross(x); if i: uz += (P[i] - P[i - 1]).length()
		for j in k + 1: var a := j * TAU / k; var w := x * cos(a) + y * sin(a); q.v.append(P[i] + w * R[i]); q.n.append(w); q.c.append(A.lerp(B, i / float(n - 1))); q.t.append(Vector2(j / float(k), uz * .35))
	for i in n - 1: for j in k: var a: int = b + i * (k + 1) + j; for z in [a, a + k + 1, a + 1, a + 1, a + k + 1, a + k + 2]: q.i.append(z)
# gövdeyi yaprak yüzeyine katar: tek çizimde biter (saydamlık 0 = kabuk)
func birles():
	var a = L[0]; var b = yuva(1); var o: int = b.v.size()
	for i in a.v.size():
		var c: Color = a.c[i]; b.v.append(a.v[i]); b.n.append(a.n[i]); b.t.append(a.t[i]); b.c.append(Color(c.r * c.r, c.g * c.g, c.b * c.b, 0))
	for i in a.i: b.i.append(o + i)
	L.erase(0)
func ag(M: Array = []) -> ArrayMesh:
	var m := ArrayMesh.new(); var K = L.keys(); K.sort()
	for u in K: var q = L[u]; var a := []; a.resize(13); a[0] = q.v; a[1] = q.n; a[3] = q.c; a[4] = q.t; a[12] = q.i; m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); if u < M.size(): m.surface_set_material(m.get_surface_count() - 1, M[u])
	return m
static func kut(x, y, z) -> BoxMesh: var c := BoxMesh.new(); c.size = Vector3(x, y, z); return c
static func sil(r1, r2, h, k := 12) -> CylinderMesh: var c := CylinderMesh.new(); c.top_radius = r1; c.bottom_radius = r2; c.height = h; c.radial_segments = k; c.rings = 1; return c
static func kure(r, k := 14) -> SphereMesh: var c := SphereMesh.new(); c.radius = r; c.height = r * 2; c.radial_segments = k; c.rings = int(k * .5); return c
