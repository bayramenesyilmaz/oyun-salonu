// Park Ustası'nın sürüş hesabı: iki dingilli araç modeli. Yavaşken teker izini birebir izler, hızlanınca lastik kayar.
// Birimler metre, saniye, radyan. İleri yön +z; yaw artınca araba +x'e döner.
export const DT = 1 / 120, kis = (v, a, b) => (v < a ? a : v > b ? b : v), ara = (a, b, k) => a + (b - a) * k;
export const ARAC = { a: 1.16, b: 1.26, en: 1.64, on: 2.06, ar: 2.12, iz: 1.36, m: 980, I: 1500, kir: 0.62, h: 0.52 };
export const DN = ARAC.a + ARAC.b;
export const yeni = (x, z, yaw) => ({ x, z, yaw, v: 0, u: 0, r: 0, del: 0, dir: 0, vit: 1, gaz: 0, fren: 0, el: 0, iv: 0, yiv: 0, don: 0, dev: 900, kay: 0, tem: 0 });
// c.dir: direksiyon (−1..1), gaz ve fren 0..1, vit: 1 ileri, 0 boş, −1 geri
export function adim(c, dt = DT) {
  const A = ARAC, hd = c.dir * A.kir, hz = 1.5 + 1.1 / (1 + Math.abs(c.v)); c.del += kis(hd - c.del, -hz * dt, hz * dt);
  // motor: otomatik vites gibi, gaza basmadan da ağır ağır yürür
  const vv = c.v * (c.vit || 1), son = c.vit < 0 ? 4.6 : 11.5, sur = c.vit && !c.el ? c.gaz * 3600 * kis(1 - vv / son, -0.25, 1) + (vv < 1.25 ? (1.25 - vv) * 620 * (1 - c.fren) : 0) - (vv > son * 0.4 && !c.gaz ? 420 : 0) : 0; let F = sur * (c.vit || 0);
  const fr = Math.max(c.fren * 7600, c.el ? 5200 : 0), sr = 95 + Math.abs(c.v) * 22, yon = Math.abs(c.v) > 0.02 ? Math.sign(c.v) : 0; const dur = (fr + sr) * dt / A.m; if (yon && Math.abs(c.v) < dur && Math.abs(F) < fr + sr) { c.v = 0; F = 0; } else if (yon) F -= yon * (fr + sr); else if (Math.abs(F) < fr + 40) F = 0;
  const a = F / A.m; c.v += a * dt; c.iv = ara(c.iv, a, 1 - Math.exp(-dt * 14));
  // yanal: düşük hızda kinematik, 4 m/s üstünde lastik kuvvetleri devreye girer
  const td = Math.tan(c.del), rk = (c.v * td) / DN, uk = rk * A.b, k = kis((Math.abs(c.v) - 3.4) / 2.4, 0, 1); if (k > 0) { const s = Math.sign(c.v) || 1, av = Math.abs(c.v), af = Math.atan2(c.u + c.r * A.a, av) - c.del * s, ar = Math.atan2(c.u - c.r * A.b, av), g = 9.81 * A.m, Nf = (g * A.b) / DN - c.iv * A.m * A.h / DN, Nr = (g * A.a) / DN + c.iv * A.m * A.h / DN, L = (al, N, mu) => -mu * N * Math.sin(1.35 * Math.atan(9 * al)), Ff = L(af, Nf, 0.92), Fr = L(ar, Nr, c.el ? 0.42 : 0.88); c.u += ((Ff * Math.cos(c.del) + Fr) / A.m - c.v * c.r) * dt; c.r += ((A.a * Ff * Math.cos(c.del) - A.b * Fr) / A.I) * dt; c.kay = Math.max(Math.abs(af), Math.abs(ar)) > 0.2 ? 1 : 0; } else c.kay = c.el && Math.abs(c.v) > 1.2 || c.fren > 0.9 && Math.abs(c.v) > 5 ? 1 : 0;
  const q = 1 - Math.exp(-dt * 30 * (1 - k)); c.u = ara(c.u, uk, q); c.r = ara(c.r, rk, q); c.yiv = ara(c.yiv, c.v * c.r, 1 - Math.exp(-dt * 12));
  const sn = Math.sin(c.yaw), cs = Math.cos(c.yaw); c.x += (sn * c.v + cs * c.u) * dt; c.z += (cs * c.v - sn * c.u) * dt; c.yaw += c.r * dt; c.don += (c.v * dt) / 0.3; c.dev = ara(c.dev, 850 + c.gaz * 1700 + Math.abs(c.v) * 240, 1 - Math.exp(-dt * 6));
}
// ---- çarpışma. kutu: { x, z, c, s, hx, hz, m (0: sabit), I }, daire: { x, z, r, m }
export const kutu = (x, z, hx, hz, yaw = 0, o = {}) => ({ T: 'k', x, z, hx, hz, yaw, c: Math.cos(yaw), s: Math.sin(yaw), vx: 0, vz: 0, w: 0, m: 0, ...o }), daire = (x, z, r, o = {}) => ({ T: 'd', x, z, r, vx: 0, vz: 0, w: 0, yaw: 0, m: 0, ...o });
export const govde = (c) => { const o = (ARAC.on - ARAC.ar) / 2, s = Math.sin(c.yaw), k = Math.cos(c.yaw); return { x: c.x + s * o, z: c.z + k * o, c: k, s, hx: ARAC.en / 2, hz: (ARAC.on + ARAC.ar) / 2 }; };
const yr = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return [dx * b.c - dz * b.s, dx * b.s + dz * b.c]; }, dn = (b, x, z) => [b.x + x * b.c + z * b.s, b.z - x * b.s + z * b.c];
const KS = [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1]];
// a ile b arasındaki en derin değme: { n: a'yı iten yön, d: derinlik, p: nokta }
export function degme(a, b) {
  if (b.T === 'd') { const [x, z] = yr(a, b.x, b.z), qx = kis(x, -a.hx, a.hx), qz = kis(z, -a.hz, a.hz); let ex = qx - x, ez = qz - z, d = Math.hypot(ex, ez); if (d > b.r) return null; let der = b.r - d; if (d < 1e-5) { const ax = a.hx - Math.abs(x), az = a.hz - Math.abs(z); if (ax < az) { ex = -Math.sign(x) || 1; ez = 0; der = b.r + ax; } else { ex = 0; ez = -Math.sign(z) || 1; der = b.r + az; } d = 1; } ex /= d; ez /= d; return { n: [ex * a.c + ez * a.s, -ex * a.s + ez * a.c], d: der, p: dn(a, qx, qz) }; }
  // ayıran eksen denemesi
  let mn = 1e9, n = null; const dx = a.x - b.x, dz = a.z - b.z; for (const [q, w] of [[a, b], [b, a]]) for (const e of [0, 1]) { const nx = e ? q.s : q.c, nz = e ? q.c : -q.s, ra = e ? q.hz : q.hx, c1 = Math.abs(nx * w.c - nz * w.s), c2 = Math.abs(nx * w.s + nz * w.c), rb = w.hx * c1 + w.hz * c2, m = dx * nx + dz * nz, o = ra + rb - Math.abs(m); if (o <= 0) return null; if (o < mn) { mn = o; n = m > 0 ? [nx, nz] : [-nx, -nz]; } }
  let sx = 0, sz = 0, k = 0; for (const [q, w] of [[a, b], [b, a]]) for (const [u, v] of KS) { const [x, z] = dn(q, u * q.hx, v * q.hz), [lx, lz] = yr(w, x, z); if (Math.abs(lx) < w.hx + 0.015 && Math.abs(lz) < w.hz + 0.015) { sx += x; sz += z; k++; } } return { n, d: mn, p: k ? [sx / k, sz / k] : [(a.x + b.x) / 2, (a.z + b.z) / 2] };
}
// oyuncu arabası c ile cisim b: iter ve sarsar, çarpma hızını döner
export function carp(c, b) {
  if (Math.hypot(c.x - b.x, c.z - b.z) > 2.6 + (b.T === 'd' ? b.r : Math.hypot(b.hx, b.hz))) return 0; const G = govde(c), t = degme(G, b); if (!t) return 0; const [nx, nz] = t.n, A = ARAC, im = 1 / A.m, bm = b.m ? 1 / b.m : 0, pay = im + bm; c.x += nx * t.d * (im / pay); c.z += nz * t.d * (im / pay); if (bm) { b.x -= nx * t.d * (bm / pay); b.z -= nz * t.d * (bm / pay); }
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw), wx = s * c.v + k * c.u, wz = k * c.v - s * c.u, rx = t.p[0] - c.x, rz = t.p[1] - c.z, px = wx + c.r * rz, pz = wz - c.r * rx, bx = t.p[0] - b.x, bz = t.p[1] - b.z, qx = b.vx + b.w * bz, qz = b.vz - b.w * bx, vn = (px - qx) * nx + (pz - qz) * nz; if (vn >= 0) return 0.001;
  const rn = rz * nx - rx * nz, bn = bz * nx - bx * nz, bI = b.m ? 1 / (b.I || b.m * 1.4) : 0, J = (-1.12 * vn) / (im + bm + (rn * rn) / A.I + bn * bn * bI), fx = px - qx - vn * nx, fz = pz - qz - vn * nz, fm = Math.hypot(fx, fz) || 1, Jt = Math.min(J * 0.3, fm / (im + bm)); const jx = nx * J - (fx / fm) * Jt, jz = nz * J - (fz / fm) * Jt; const nvx = wx + jx * im, nvz = wz + jz * im; c.v = nvx * s + nvz * k; c.u = nvx * k - nvz * s; c.r += ((rz * jx - rx * jz) / A.I) * 0.85; if (b.m) { b.vx -= jx * bm; b.vz -= jz * bm; b.w -= (bz * jx - bx * jz) * bI; b.uy = 0; } return -vn;
}
// itilen cisimler sürtünerek durur
export function cisim(b, dt) { if (!b.m || b.uy) return; const v = Math.hypot(b.vx, b.vz), f = (b.sur || 4.5) * dt; if (v < f && Math.abs(b.w) < 0.05) { b.vx = b.vz = b.w = 0; b.uy = 1; return; } if (v > 0) { const k = Math.max(0, v - f) / v; b.vx *= k; b.vz *= k; } b.w *= Math.exp(-dt * 4); b.x += b.vx * dt; b.z += b.vz * dt; b.yaw += b.w * dt; b.c = Math.cos(b.yaw); b.s = Math.sin(b.yaw); }
// park yeri: { x, z, yaw, w, l, yon: 0 her, 1 burun içeri, −1 kıç içeri }. Sonuç: içeride mi, düzgünlük 0..1
export function parkta(c, H) { const G = govde(c), k = Math.cos(H.yaw), s = Math.sin(H.yaw); let ic = 1, tas = 0; for (const [u, v] of KS.slice(0, 4)) { const [x, z] = dn(G, u * G.hx, v * G.hz), dx = x - H.x, dz = z - H.z, lx = Math.abs(dx * k - dz * s) - H.w / 2, lz = Math.abs(dx * s + dz * k) - H.l / 2, m = Math.max(lx, lz); if (m > 0.04) ic = 0; tas = Math.max(tas, m); } let a = c.yaw - H.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const ters = Math.abs(a) > Math.PI / 2, e = ters ? Math.PI - Math.abs(a) : Math.abs(a), yonOk = !H.yon || (H.yon > 0) === !ters, dx = G.x - H.x, dz = G.z - H.z, ox = Math.abs(dx * k - dz * s), oz = Math.abs(dx * s + dz * k); return { ic: ic && yonOk ? 1 : 0, ters: ic && !yonOk ? 1 : 0, tas, duz: kis(1 - ox / 0.55, 0, 1) * 0.45 + kis(1 - oz / 0.9, 0, 1) * 0.2 + kis(1 - e / 0.14, 0, 1) * 0.35, uz: Math.hypot(dx, dz), aci: e }; }
