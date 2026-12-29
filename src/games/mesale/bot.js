// Bilgisayar oyuncular. us: ustalık (0..1); düşük olan geç tepki verir, engele erken girer, nişanı kaçırır.
import { kis } from './fizik.js';
const yon = (g, p, x, z, k = 1) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; g.x = (dx / d) * k; g.z = (dz / d) * k; return d; };
export function botKur(i, us, R) { return { i, us, R, no: 0, n: 0, yl: null, bk: 0, sap: 0, st: 0, sonZ: -99, tk: 0, yan: 0, g: { x: 0, z: 0, zip: 0, atil: 0 } }; }
const bas = (b, k, s = 0.1) => { b[k + 'S'] = s; };
const kolYakin = (t, kol, x, z, on) => { const [zo, w, n] = kol, a = Math.atan2(-(z - zo), x), u = (Math.PI * 2) / n; for (const d of [0, on]) { let f = (a - (t + d) * w) % u; if (f < 0) f += u; const s = w > 0 ? f : u - f; /* kolun oyuncuya varmasına kalan açı */ if (s / Math.abs(w) < 0.23) return 1; } return 0; };
export function botAdim(P, D, p, b, t, dt, H) {
  const g = b.g; for (const k of ['zip', 'atil']) { b[k + 'S'] = (b[k + 'S'] || 0) - dt; g[k] = b[k + 'S'] > 0 ? 1 : 0; } g.x = g.z = 0; if (p.dis > 0) { b.yl = null; b.bk = 0; return g; } if (p.ser > 0 || p.olu || p.bit) return g; b.tk -= dt;
  if (P.tur === 'parkur') {
    if (p.z >= P.bitZ - 1.2 && p.y > P.atisY - 1) { yon(g, p, P.serit(p.i), P.atisZ + 0.4); return g; }
    // hangi parçadayım
    const sec = (j) => { b.pj = j; const n = P.yollar[j]; b.n = 0; b.bk = 0; b.acele = undefined; b.nk0 = p.nk; b.sap = (b.R() - 0.5) * (1 - b.us) * 0.55; b.hv = b.R(); b.son = t; b.yl = n ? n.L[Math.floor(b.R() * n.L.length)] : []; };
    if (!b.yl) sec(p.nk); while (b.yl[b.n] && p.yer && p.z > b.yl[b.n].z + 1.3) b.n++; if (!b.yl[b.n] && P.yollar[b.pj]) sec(b.pj + 1);
    const q = b.yl[b.n]; if (!q) { yon(g, p, P.serit(p.i), P.bitZ + 1); return g; }
    const x = (q.xf ? q.xf(t) : q.x) + b.sap * (q.zip || q.xf ? 0.3 : 1), dz = q.z - p.z; g.x = kis((x - p.x) * 2.6, -1, 1); g.z = 1; if (dz > 0 && Math.abs(x - p.x) > dz * 1.4 + 0.15) g.z = 0.25;
    if (q.fic) for (const [fx, zf] of q.fic) { const fz = zf(t) - p.z; if (Math.abs(fx - p.x) < 0.95 && fz > 1 && fz < 2.7 + b.us * 0.9 && p.yer && b.hv < 0.55 + b.us * 0.45) bas(b, 'zip', 0.25); }
    if (q.atlaKol && p.yer && kolYakin(t, q.atlaKol, p.x, p.z, 0.05) && (b.kolA === undefined || t - b.kolA > 0.5)) { b.kolA = t; if (b.R() < 0.62 + b.us * 0.38) bas(b, 'zip', 0.3); }
    if (dz < 0.12) { // düğüme varıldı
      if (q.bek && b.bk < 3.2 && !(b.gec > 0) && !q.bek(t)) { if (b.acele === undefined) b.acele = b.R() > 0.55 + b.us * 0.45; if (!b.acele) { b.bk += dt; g.z = dz < -0.25 ? -0.6 : 0; if (Math.hypot(p.vz) > 2) g.z = -0.35; return g; } }
      if (q.zip && !p.yer && !(p.zip) && p.z < q.z + 0.5 && !p.agda) return g; if (q.zip) { bas(b, 'zip', q.kisa ? 0.05 : 0.34); if (q.nis) b.nis = q.nis; } if (q.atil && p.atB <= 0) bas(b, 'atil', 0.08); b.n++; b.bk = 0; b.acele = undefined; b.son = t; b.hv = b.R(); }
    if (p.agda || p.y < 0) g.z = 1; if (t - b.son > 6) { b.yl = null; bas(b, 'zip', 0.3); b.son = t; } // takıldı
    if (!p.yer && p.yer !== undefined && p.vy < 0 && dz < 0 && q.zip) g.z = 1; if (b.us > 0.35 && p.atB <= 0 && p.yer && dz > 4.5 && !q.bek && !q.xf && b.R() < 0.012 * b.us && !q.fic) bas(b, 'atil', 0.08);
    return g;
  }
  if (P.tur === 'ayakta') {
    // sağlam bir karo seç, kollar gelince zıpla ya da eğil
    if (b.tk <= 0 || !b.hed || b.hed.T - t < 1.2) { let e = 1e9, h = null; for (const k of P.K) { if (k.T - t < 2.2 + b.us * 1.6) continue; const c = Math.hypot(k.x - p.x, k.z - p.z), m = Math.hypot(k.x, k.z), s = c + Math.abs(m - 3.8) * 0.9 + b.R() * 2.5; if (m > 1 && s < e) { e = s; h = k; } } b.hed = h || P.K.find((k) => k.T > 1e8); b.tk = 1 + b.R() * 1.6; }
    const d = Math.hypot(b.hed.x - p.x, b.hed.z - p.z); if (d > 0.45) yon(g, p, b.hed.x, b.hed.z, d > 1 ? 1 : 0.6); const r = Math.hypot(p.x, p.z), a = Math.atan2(-p.z, p.x);
    for (const [i, k] of P.kollar.entries()) { const s = Math.max(0, t), A = k.f + k.w0 * s + k.iv * s * s, w = k.w0 + 2 * k.iv * s; let f = (a - A) % Math.PI; if (f < 0) f += Math.PI; const q = (w > 0 ? f : Math.PI - f) / Math.abs(w); if (q < 0.2 + (i ? 0.05 : 0) && r > 0.7) { const an = 'k' + i; if (t - (b[an] ?? -9) > 0.6) { b[an] = t; const h = b.R() < 0.72 + b.us * 0.265 - Math.max(0, t - 25) * 0.003 * (1.4 - b.us); if (h) { if (i === 0) bas(b, 'zip', 0.3); else if (p.yer) bas(b, 'atil', 0.08); } } } } return g;
  }
  if (P.tur === 'tirman') {
    // bir üst kattaki en uygun rafa
    let k = Math.max(0, Math.floor((p.y - P.y + 0.35) / P.dy)); if (p.y >= P.tepe - 0.3) return g; const q = P.yol[Math.min(k, P.yol.length - 1)]; if (b.kt !== k) { b.kt = k; b.gec = (1 - b.us) * b.R() * 0.9; b.rf = null; } if (!b.rf) { const L = [...q.L].sort((m, n) => Math.abs(m[0] - p.x) - Math.abs(n[0] - p.x)); b.rf = L[b.R() < 0.3 ? Math.min(1, L.length - 1) : 0]; b.son = t; } if (b.gec > 0) { b.gec -= dt; return g; } const r = b.rf, x = r[2] ? r[2](t + 0.2) : r[0], tek = q.L.length === 1, hx = tek ? p.x : x + (p.x > x ? 1 : -1) * 1.8; // rafın önünden zıpla, kenara tutun
    if (p.yer) { const oz = k === 0 ? 1.1 : 2.6; const d = Math.abs(hx - p.x); g.x = kis((hx - p.x) * 2, -1, 1); g.z = kis((oz - p.z) * 2, -1, 1); if (d < 0.45) { g.x = kis((x - p.x) * 2, -1, 1); if (k === 0) g.z = 1; bas(b, 'zip', 0.4); } } else { g.x = kis((x - p.x) * 2.2, -1, 1); g.z = kis((2.6 - p.z) * 2, -0.3, 1); if (p.vy < 2 && p.atB <= 0 && Math.abs(x - p.x) > 1.6) bas(b, 'atil', 0.08); } if (t - b.son > 3.5) { b.rf = q.L[Math.floor(b.R() * q.L.length)]; b.son = t; } return g;
  }
  // kapma: H.V cevizler, H.el[i] taşınan sayı
  const el = H.el[p.i], [sx, sz] = P.sep[p.i]; let hx, hz; if (el >= 3 || (el > 0 && (H.kal < 6 || Math.hypot(sx - p.x, sz - p.z) < 4))) { hx = sx; hz = sz; } else { if (b.tk <= 0 || !b.cv || H.dur[b.cv.no] !== 1) { let e = 1e9; b.cv = null; H.V.forEach((v, n) => { if (H.dur[n] !== 1) return; const s = Math.hypot(v.x - p.x, v.z - p.z) * (v.alt ? 0.55 : 1) + b.R() * 3 * (1.2 - b.us); if (s < e) { e = s; b.cv = { ...H.yer[n], no: n }; } }); b.tk = 0.7 + b.R(); } if (b.cv) { hx = b.cv.x; hz = b.cv.z; } else { hx = Math.sin(t * 0.5 + p.i) * 5; hz = Math.cos(t * 0.4 + p.i) * 4; } }
  const d = yon(g, p, hx, hz); for (const [cx, cz, cr] of [[0, 0, 4.4], [-5, 0, 1.5], [5, 0, 1.5], [0, 5, 1.5], [0, -5, 1.5]]) { const dx = p.x - cx, dz = p.z - cz, m = Math.hypot(dx, dz); if (m < cr + 0.5 && m > 0.01 && Math.hypot(hx - cx, hz - cz) > 0.6) { const k = (cr + 0.5 - m) * 0.9; g.x += (dx / m) * k - (dz / m) * k * (b.i % 2 ? 1 : -1); g.z += (dz / m) * k + (dx / m) * k * (b.i % 2 ? 1 : -1); } } const m = Math.hypot(g.x, g.z); if (m > 1) { g.x /= m; g.z /= m; }
  if (p.atB <= 0 && b.R() < 0.05) for (const o of H.P) { if (o === p || o.ser > 0 || o.dis > 0) continue; const q = Math.hypot(o.x - p.x, o.z - p.z); if (q < 2.4 && q > 0.8 && H.el[o.i] > 0 && b.R() < 0.25 + b.us * 0.5) { yon(g, p, o.x, o.z); bas(b, 'atil', 0.06); } } void d; return g;
}
