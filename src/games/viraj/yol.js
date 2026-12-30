// Son Viraj yolları: tohumdan etap üretir. Yol 2 metrede bir örneklenir; bütün hesap bu örnekler üstünden yapılır.
export const AD = 2, kis = (v, a, b) => (v < a ? a : v > b ? b : v), ara = (a, b, k) => a + (b - a) * k, sar = (a) => { while (a > Math.PI) a -= 6.283185; while (a < -Math.PI) a += 6.283185; return a; }, yum = (a, b, v) => { const t = kis((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const rasgele = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const gur = (x, z) => Math.sin(x * 0.021 + z * 0.013) * 0.5 + Math.sin(z * 0.031 - x * 0.017 + 1.3) * 0.3 + Math.sin(x * 0.053 + z * 0.047 + 4) * 0.2;
// zemin: tutuş, hız kaybı, iz ve toz türü
export const ZEMIN = { asfalt: { g: 1, h: 1, toz: 0 }, islak: { g: 0.86, h: 1, toz: 1 }, toprak: { g: 0.7, h: 0.95, toz: 2 }, kum: { g: 0.72, h: 0.94, toz: 3 }, kar: { g: 0.54, h: 0.92, toz: 4 } };
// her yerin yol karakteri: viraj açısı ve yarıçapı, düzlük, iniş çıkış, tümsek sayısı, yarı genişlik, duvar payı
export const YER = [
  { id: 'kiyi', ad: 'Gün Batımı Kıyısı', z: 'asfalt', aci: [25, 95], r: [60, 150], duz: [60, 190], egim: 0.05, tum: 2, w: 7.4, pay: 2.6, dal: 26, traf: 9 },
  { id: 'sehir', ad: 'Neon Şehir', z: 'islak', aci: [40, 92], r: [34, 70], duz: [110, 260], egim: 0, tum: 0, w: 8.4, pay: 1.8, dal: 0, traf: 11 },
  { id: 'orman', ad: 'Çam Geçidi', z: 'toprak', aci: [25, 120], r: [30, 85], duz: [30, 120], egim: 0.075, tum: 5, w: 5.6, pay: 2.6, dal: 34, traf: 0 },
  { id: 'kar', ad: 'Kar Zirvesi', z: 'kar', aci: [30, 150], r: [32, 90], duz: [40, 140], egim: 0.085, tum: 3, w: 6.2, pay: 2.6, dal: 50, traf: 0 },
  { id: 'col', ad: 'Kızıl Kanyon', z: 'kum', aci: [20, 90], r: [55, 140], duz: [70, 220], egim: 0.06, tum: 7, w: 7.2, pay: 3.6, dal: 34, traf: 0 },
];
const yumusat = (A, n) => { const N = A.length, B = new Float64Array(N); let t = 0, c = 0; for (let i = -n; i < N; i++) { if (i + n < N) { t += A[i + n]; c++; } if (i - n - 1 >= 0) { t -= A[i - n - 1]; c--; } if (i >= 0) B[i] = t / c; } return B; };
export function yol({ yer, tohum, boy = 3000 }) {
  const Y = YER[yer]; for (let dn = 0; dn < 60; dn++) { const P = uret(Y, tohum + dn * 7919, boy); if (P) { P.yer = yer; P.Y = Y; return P; } } throw new Error('yol');
}
function uret(Y, tohum, boy) {
  const R = rasgele(tohum), N = Math.round((boy + 260) / AD), k = new Float64Array(N), h = new Float64Array(N), V = []; let i = Math.round(90 / AD), yon = 0, son = R() < 0.5 ? 1 : -1; const bit = Math.round(boy / AD), rn = (a) => a[0] + R() * (a[1] - a[0]);
  while (i < bit - 70) { const ac = rn(Y.aci), r = rn(Y.r) * (ac > 100 ? 0.75 : 1), y = Math.abs(yon) > 60 ? -Math.sign(yon) : R() < 0.68 ? -son : son, L = Math.round(((ac * Math.PI) / 180) * r / AD); if (i + L > bit - 60) break; if (Math.abs(yon + y * ac) > 118) { son = -y; const y2 = -y; if (Math.abs(yon + y2 * ac) > 118) { i += 4; continue; } for (let j = 0; j < L; j++) k[i + j] = y2 / r; V.push({ a: i, b: i + L, y: y2, r, ac }); yon += y2 * ac; i += L; } else { for (let j = 0; j < L; j++) k[i + j] = y / r; V.push({ a: i, b: i + L, y, r, ac }); yon += y * ac; son = y; i += L; } i += Math.round((R() < 0.34 ? Y.duz[0] * 0.35 : rn(Y.duz)) / AD); }
  const K = yumusat(yumusat(k, 5), 4); let e = 0; for (let j = 0; j < N;) { const L = Math.round((60 + R() * 130) / AD), g = (R() * 2 - 1) * Y.egim * AD; for (let q = 0; q < L && j < N; q++, j++) { h[j] = e; e += j < 40 || j > bit - 30 ? 0 : g; } } let H = yumusat(yumusat(h, 16), 12);
  const T = [], x = new Float64Array(N), z = new Float64Array(N), th = new Float64Array(N); let t = 0; for (let j = 1; j < N; j++) { t += (K[j] + K[j - 1]) * 0.5 * AD; th[j] = t; const m = (th[j] + th[j - 1]) / 2; x[j] = x[j - 1] + Math.sin(m) * AD; z[j] = z[j - 1] + Math.cos(m) * AD; }
  // kendine yaklaşma denetimi
  for (let a = 0; a < N; a += 8) for (let b = a + 90; b < N; b += 8) if ((x[a] - x[b]) ** 2 + (z[a] - z[b]) ** 2 < 72 ** 2) return null;
  // tümsekler: düz yerlere rampa
  let dn = 0; while (T.length < Y.tum && dn++ < 300) { const j = 70 + Math.floor(R() * (bit - 160)); let u = 0; for (let q = -12; q < 34; q++) u = Math.max(u, Math.abs(K[j + q])); if (u > 0.006 || T.some((v) => Math.abs(v - j) < 60)) continue; T.push(j); } const TB = Y.id === 'col' ? 2.5 : 1.7; for (const j of T) for (let q = -14; q <= 11; q++) H[j + q] += TB * (q <= 0 ? yum(-14, 2.5, q) / yum(-14, 2.5, 0) : 1 - yum(0, 11, q)); 
  const w = new Float64Array(N).fill(Y.w), bk = new Float64Array(N); for (let j = 0; j < N; j++) bk[j] = kis(-K[j] * 7, -0.11, 0.11) * (Y.id === 'sehir' ? 0 : 1); let mn = 1e9; for (const v of H) mn = Math.min(mn, v); const alt = Y.id === 'kiyi' ? 5 - mn : -mn; for (let j = 0; j < N; j++) H[j] += alt;
  const P = { N, x, y: H, z, th, k: K, w, bk, bit: bit * AD, V: V.map((v) => ({ ...v, s: v.a * AD, e: v.b * AD, sert: v.ac > 105 ? 'firkete' : v.r < 42 ? 'keskin' : v.r < 75 ? 'orta' : 'hafif' })), T: T.map((j) => j * AD), tohum, boy: N * AD }; P.duvar = (j) => w[j] + Y.pay; P.not = [...P.V.map((v) => ({ s: v.s, t: v.sert, y: v.y, uzun: v.e - v.s > 95 })), ...P.T.map((s) => ({ s: s - 20, t: 'tumsek' }))].sort((a, b) => a.s - b.s); return P;
}
// en yakın yol noktası: c.j ipucundan arar. d sağa artı.
export function bul(P, x, z, j0) { let j = kis(j0 | 0, 1, P.N - 3), en = 1e18, b = j; for (let q = -10; q <= 14; q++) { const i = j + q; if (i < 0 || i >= P.N) continue; const d = (P.x[i] - x) ** 2 + (P.z[i] - z) ** 2; if (d < en) { en = d; b = i; } } j = kis(b, 0, P.N - 1); const s = Math.sin(P.th[j]), c = Math.cos(P.th[j]), dx = x - P.x[j], dz = z - P.z[j], il = dx * s + dz * c, i = kis(j + (il < 0 ? -1 : 0), 0, P.N - 2), u = kis(il / AD + (j - i), 0, 1); return { j, i, u, s: (i + u) * AD, d: -dx * c + dz * s }; }
const cr = (A, i, u, N) => { const a = A[Math.max(0, i - 1)], b = A[i], c = A[Math.min(N - 1, i + 1)], d = A[Math.min(N - 1, i + 2)]; return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a))); };
export function yer(P, s, d) { const f = kis(s / AD, 0, P.N - 2), i = f | 0, u = f - i, w = P.w[i], b = ara(P.bk[i], P.bk[i + 1], u), t = Math.abs(d) - w; return cr(P.y, i, u, P.N) + b * -d * 1 - (t > 0 ? Math.min(t, 6) * 0.06 : 0); }
export function nokta(P, s, d = 0) { const f = kis(s / AD, 0, P.N - 2), i = f | 0, u = f - i, t = ara(P.th[i], P.th[i + 1], u), x = ara(P.x[i], P.x[i + 1], u), z = ara(P.z[i], P.z[i + 1], u); return { x: x - Math.cos(t) * d, z: z + Math.sin(t) * d, y: yer(P, s, d), th: t, k: ara(P.k[i], P.k[i + 1], u), i }; }
// karşıdan gelen ve aynı yöne giden araçlar: yalnız ortak saate bağlıdır, herkes aynısını görür
export function trafik(P, n) { const R = rasgele(P.tohum + 5), L = P.bit - 60, A = []; for (let i = 0; i < n; i++) { const k = i % 2 ? -1 : 1; A.push({ k, v: k > 0 ? 17 + R() * 4 : 15 + R() * 5, s0: 200 + ((i + R() * 0.6) / n) * L, d: k * P.Y.w * 0.5, tip: R() < 0.3 ? 1 : 0, r: Math.floor(R() * 6), L }); } return A; }
export const trafYer = (A, t) => { const L = A.L; return 60 + ((((A.s0 - 60 + A.k * A.v * Math.max(0, t)) % L) + L) % L); };
