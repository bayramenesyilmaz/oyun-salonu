// Halı Saha: tepeden görünen top oyununun fiziği ve bilgisayar oyuncuları. Ekrandan ve ağdan bağımsızdır, tek başına denenir.
// Takım 0 sağdaki (+x) kaleye, takım 1 soldaki kaleye vurur. Ölçüler metre, süre saniye.
export const DT = 1 / 120, R = 1.05, B = 0.62, DER = 2.7, DIS = 2.1, PR = 0.3, GOL = 7, UZ = 0.38, HM = 13, TM = 36; // HM ve TM: oyuncu ve top hız sınırı
export const BOY = { 1: { X: 17.5, Y: 10.2, G: 3 }, 2: { X: 22, Y: 12.8, G: 4.1 }, 3: { X: 26, Y: 14.2, G: 4.3 } };
// zemin: iv ivme, sur oyuncu sürtünmesi, top topun yavaşlaması
export const ZEMIN = [{ iv: 46, sur: 4, top: 0.56 }, { iv: 40, sur: 4, top: 0.85 }, { iv: 18, sur: 1.45, top: 0.28 }, { iv: 47, sur: 4, top: 0.42 }];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const bos = () => ({ x: 0, y: 0, v: 0, n: 0 });
export function kur(n, { sure = 180, zemin = 0, basla = 0 } = {}) {
  const S = { n, ...BOY[n], z: ZEMIN[zemin], zn: zemin, sure, t: sure, sc: [0, 0], altin: 0, bit: 0, dur: 2.4, bas: basla, bt: 0, p: Array.from({ length: n * 2 }, (_, i) => ({ i, k: i % 2, x: 0, y: 0, vx: 0, vy: 0, gn: 0, ch: 0, vz: 0, h: 1, s: 1, gs: 0 })), top: { x: 0, y: 0, vx: 0, vy: 0, son: -1, on: -1 }, ev: [] };
  diz(S, basla); return S;
}
const YER = { 1: [[0.5, 0]], 2: [[0.3, -0.28], [0.68, 0.24]], 3: [[0.26, 0], [0.55, -0.5], [0.72, 0.42]] };
export function diz(S, k) { S.bas = k; S.bt = 0; S.top = { x: 0, y: 0, vx: 0, vy: 0, son: -1, on: -1 }; S.p.forEach((p) => { const [a, b] = YER[S.n][p.i >> 1], s = p.k ? 1 : -1; p.x = s * a * S.X; p.y = b * S.Y * -s; p.vx = p.vy = 0; p.ch = 0; }); }
const sert = (p, v, k) => { p.vx += v[0] * k; p.vy += v[1] * k; };
// top bir oyuncudan çıktı: son dokunan ve ondan önceki saklanır (golü kimin attığı için)
const dok = (T, i) => { if (T.son !== i) { T.on = T.son; T.son = i; } };
export function vurus(S, p, guc) { const T = S.top; let dx = T.x - p.x, dy = T.y - p.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const h = (19 + 10 * guc) * p.s; T.vx = T.vx * 0.45 + dx * h + p.vx * 0.35; T.vy = T.vy * 0.45 + dy * h + p.vy * 0.35; dok(T, p.i); T.sv = p.i; T.st = 2.5; p.vz = 1; p.ch = 0; S.bas = -1; S.ev.push({ t: 'vur', i: p.i, x: T.x, y: T.y, g: guc }); }
// G: oyuncu girişleri {x,y,v,n}. o.uzak(i): bu oyuncunun vuruşunu kendi telefonu bildirir. o.golsuz: golü yalnız hakem sayar.
export function adim(S, G, o = {}) {
  if (S.bit) return; if (S.dur > 0) { S.dur -= DT; for (const p of S.p) { p.gn = G[p.i].n; p.vz = Math.max(0, p.vz - DT * 4); } return; }
  const T = S.top, Z = S.z;
  if (S.bas >= 0) { S.bt += DT; if (S.bt > 6) S.bas = -1; } else if (!o.golsuz && !S.altin) { const e = S.t; S.t = Math.max(0, S.t - DT); if (Math.ceil(e) !== Math.ceil(S.t) && S.t < 5) S.ev.push({ t: 'tik' }); if (S.t <= 0) { if (S.sc[0] !== S.sc[1]) { S.bit = S.sc[0] > S.sc[1] ? 1 : 2; S.ev.push({ t: 'bitti' }); return; } S.altin = 1; S.ev.push({ t: 'altin' }); } }
  for (const p of S.p) {
    const q = G[p.i], m = Math.hypot(q.x, q.y), u = m > 1 ? 1 / m : 1; p.vz = Math.max(0, p.vz - DT * 4);
    if (q.v) p.ch = Math.min(1, p.ch + DT / 0.75); // basılı tutmak şutu güçlendirir ama yavaşlatır
    const a = Z.iv * p.h * (q.v ? 0.76 : 1); p.vx += q.x * u * a * DT; p.vy += q.y * u * a * DT; const f = Math.exp(-Z.sur * DT); p.vx *= f; p.vy *= f; { const V = Math.hypot(p.vx, p.vy); if (V > HM) { p.vx *= HM / V; p.vy *= HM / V; } } p.x += p.vx * DT; p.y += p.vy * DT;
    p.x = clamp(p.x, -S.X - DIS, S.X + DIS); p.y = clamp(p.y, -S.Y - DIS + 0.4, S.Y + DIS - 0.4);
    if (S.bas >= 0) { const s = p.k ? 1 : -1; if (p.x * s < R * 0.4 && !(p.k === S.bas && Math.hypot(p.x, p.y) < 3)) { p.x = s * R * 0.4; if (p.vx * s < 0) p.vx = 0; } if (p.k !== S.bas) { const d = Math.hypot(p.x, p.y), L = 3 + R; if (d < L) { const c = d || 1; p.x = (p.x / c) * L; p.y = (p.y / c) * L; } } }
  }
  for (let i = 0; i < S.p.length; i++) for (let j = i + 1; j < S.p.length; j++) { const a = S.p[i], b = S.p[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= R * 2 || d === 0) continue; const n = [dx / d, dy / d], c = (R * 2 - d) / 2; a.x -= n[0] * c; a.y -= n[1] * c; b.x += n[0] * c; b.y += n[1] * c; const v = (b.vx - a.vx) * n[0] + (b.vy - a.vy) * n[1]; if (v < 0) { sert(a, n, v * 0.72); sert(b, n, -v * 0.72); } }
  if (T.st > 0) T.st -= DT; const f = Math.exp(-Z.top * DT); T.vx *= f; T.vy *= f; T.x += T.vx * DT; T.y += T.vy * DT;
  for (const p of S.p) {
    const q = G[p.i]; let dx = T.x - p.x, dy = T.y - p.y, d = Math.hypot(dx, dy); if (d < 0.001) { dx = p.k ? -1 : 1; dy = 0; d = 1; }
    if (d < R + B) { const n = [dx / d, dy / d]; T.x = p.x + n[0] * (R + B); T.y = p.y + n[1] * (R + B); const v = (T.vx - p.vx) * n[0] + (T.vy - p.vy) * n[1]; if (v < 0) { sert(T, n, -v * 1.22); sert(p, n, v * 0.16); if (v < -5) S.ev.push({ t: 'dok', x: T.x, y: T.y, g: Math.min(1, -v / 18) }); } dok(T, p.i); S.bas = -1; d = R + B; }
    // bastığın an top yakındaysa vurursun; basılı tutuyorsan topa değdiğin an
    const bastı = q.n !== p.gn; if (!(o.uzak && o.uzak(p.i)) && (q.v || bastı) && !p.yor && d < R + B + UZ) { vurus(S, p, p.ch); p.yor = 1; }
    if (!q.v) { p.yor = 0; p.ch = 0; } p.gn = q.n;
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * S.X, y = sy * S.G; for (const [c, r, e] of [[T, B, 1.5], ...S.p.map((p) => [p, R, 1.1])]) { const dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy); if (d >= r + PR || d === 0) continue; const n = [dx / d, dy / d]; c.x = x + n[0] * (r + PR); c.y = y + n[1] * (r + PR); const v = c.vx * n[0] + c.vy * n[1]; if (v < 0) { sert(c, n, -v * e); if (c === T && v < -2) S.ev.push({ t: 'direk', x, y, g: Math.min(1, -v / 15) }); } } }
  const ic = Math.abs(T.x) > S.X && Math.abs(T.y) < S.G, duv = (g) => g > 2.5 && S.ev.push({ t: 'duvar', x: T.x, y: T.y, g: Math.min(1, g / 18) });
  if (ic || (Math.abs(T.x) > S.X - B && Math.abs(T.y) < S.G - 0.05)) { const L = S.X + DER - B, s = Math.sign(T.x); if (Math.abs(T.x) > S.X) { const h = S.G - B; if (Math.abs(T.y) > h) { T.y = Math.sign(T.y) * h; T.vy *= -0.3; } } if (Math.abs(T.x) > L) { T.x = s * L; T.vx *= -0.2; T.vy *= 0.5; } }
  else { if (Math.abs(T.x) > S.X - B) { duv(Math.abs(T.vx)); T.x = Math.sign(T.x) * (S.X - B); if (T.vx * T.x > 0) T.vx *= -0.74; } }
  if (Math.abs(T.y) > S.Y - B) { duv(Math.abs(T.vy)); T.y = Math.sign(T.y) * (S.Y - B); if (T.vy * T.y > 0) T.vy *= -0.74; }
  const V = Math.hypot(T.vx, T.vy); if (V > TM) { T.vx *= TM / V; T.vy *= TM / V; }
  if (!o.golsuz && Math.abs(T.x) > S.X + B * 0.9) { const w = T.x > 0 ? 0 : 1; S.sc = [...S.sc]; S.sc[w]++; let a = T.son, kendi = 0; if (a >= 0 && a % 2 !== w) { if (T.st > 0 && T.sv % 2 === w) a = T.sv; else if (T.on >= 0 && T.on % 2 === w) a = T.on; else kendi = 1; } if (a >= 0 && !kendi) S.p[a].gs++; S.sg = { w, i: a, kendi }; S.ev.push({ t: 'gol', w, i: a, kendi, x: T.x, y: T.y }); if (S.altin || S.sc[w] >= GOL) { S.bit = w + 1; S.ev.push({ t: 'bitti' }); } else { S.golT = 1.5; S.dur = 0; } S.tut = { x: T.x, y: T.y }; }
}
// bilgisayar: topa en yakın takım arkadaşı oynar, öteki boşa çıkar ya da kaleye döner. z: 0 kolay, 1 usta
export function bot(S, p, q, z, dt, H) {
  const h = (H[p.i] ||= { t: 0, x: 0, y: 0, n: 0, g: 0 }); h.t -= dt; if (h.t > 0) return; h.t = 0.2 - z * 0.15 + Math.random() * 0.04; if (S.dur > 0) { q.x = q.y = q.v = 0; return; }
  const T = S.top, s = p.k ? -1 : 1, tk = S.p.filter((a) => a.k === p.k), rk = S.p.filter((a) => a.k !== p.k), ong = 0.1 + z * 0.22, bx = clamp(T.x + T.vx * ong, -S.X, S.X), by = clamp(T.y + T.vy * ong, -S.Y + B, S.Y - B), uz = (a) => Math.hypot(a.x - bx, a.y - by) + (a.x * s > bx * s ? 2.2 : 0), sira = [...tk].sort((a, b) => uz(a) - uz(b)), ben = sira.indexOf(p);
  let hx, hy, vur = 0; const kx = s * S.X;
  if (S.bas >= 0 && S.bas !== p.k) { hx = -s * S.X * (ben ? 0.62 : 0.34); hy = ben === 2 ? S.Y * 0.4 : ben ? -S.Y * 0.25 : 0; }
  else if (ben === 0) {
    // nişan: kalenin en boş yeri; uzaktayken boştaki arkadaş
    h.g -= 0.1; if (h.g <= 0) { h.g = 0.5; let en = -9; for (const y of [-0.62, 0, 0.62]) { let e = Math.random() * (1.2 - z); for (const r of rk) { const t = clamp(((r.x - bx) * (kx - bx) + (r.y - by) * (y * S.G - by)) / ((kx - bx) ** 2 + (y * S.G - by) ** 2 || 1), 0, 1), d = Math.hypot(bx + (kx - bx) * t - r.x, by + (y * S.G - by) * t - r.y); e += Math.min(d, 3) * 0.6; } if (e > en) { en = e; h.y = y * S.G; } } h.a = null; if (S.n > 1 && Math.abs(kx - bx) > S.X * 0.9 && Math.random() < z * 0.7) { const a = tk.find((c) => c !== p && c.x * s > bx * s + 3 && rk.every((r) => Math.hypot(r.x - c.x, r.y - c.y) > 3.4)); if (a) h.a = a; } }
    const ax = h.a ? h.a.x + s * 2 : kx, ay = h.a ? h.a.y : h.y || 0; let dx = ax - bx, dy = ay - by; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const g = R + B - 0.15; hx = bx - dx * g; hy = by - dy * g; const rx = T.x - p.x, ry = T.y - p.y, rd = Math.hypot(rx, ry) || 1, al = (rx * dx + ry * dy) / rd;
    if (al < 0.35 && rd < 5) { const y = ry * dx - rx * dy >= 0 ? -1 : 1; const by2 = Math.abs(by - y * dx * 2.6) > S.Y + 0.6 ? -y : y; hx = bx - dx * 1.9 - dy * by2 * 2.3; hy = by - dy * 1.9 + dx * by2 * 2.3; }
    const yakın = rd < R + B + UZ + 0.05, tehl = bx * s < -S.X * 0.45, rak = rk.some((r) => Math.hypot(r.x - T.x, r.y - T.y) < 2.6), men = Math.abs(ax - bx) < S.X * (0.75 + z * 0.3);
    if (yakın && (al > 0.9 - (1 - z) * 0.14 ? h.a || men || tehl || rak : tehl && rx * s > 0.3)) vur = 1; else if (rd < 4 && al > 0.93 && men && z > 0.35 && !h.a) vur = 2; if (S.bas === p.k && Math.random() > 0.2) vur = yakın ? 1 : 0;
  } else if (ben === tk.length - 1 && tk.length > 1) {
    // son adam: top bizdeyken ve ilerideyken boşa kaçar, değilse topla kale arasında durur
    const bizde = T.son >= 0 && T.son % 2 === p.k && bx * s > -S.X * 0.15; if ((bizde && S.n === 2) || S.altin) { hx = clamp(bx + s * (bx * s > S.X * 0.4 ? -3.5 : 5), -S.X * 0.7, S.X * 0.72); hy = by > 0 ? by - S.Y * 0.75 : by + S.Y * 0.75; }
    else { const k = 0.5 + (bx * s > 0 ? 0.14 : 0); hx = -kx + (bx + kx) * k; hy = by * k; }
  }
  else { hx = clamp(bx + s * S.X * 0.42, -S.X * 0.8, S.X * 0.8); hy = by > 0 ? -S.Y * 0.45 : S.Y * 0.45; }
  if (S.n === 1 && T.vx * s < -7 && T.x * s < 2) { const t = clamp((-kx + s * 2 - T.x) / T.vx, 0, 1.5); hx = -kx + s * 2.2; hy = clamp(T.y + T.vy * t, -S.G, S.G); vur = Math.hypot(T.x - p.x, T.y - p.y) < R + B + UZ ? 1 : 0; }
  let x = hx - p.x - p.vx * 0.1, y = hy - p.y - p.vy * 0.1; const d = Math.hypot(x, y); if (d < 0.25) x = y = 0; else { const g = d > 0.9 ? 1 : d / 0.9; x = (x / d) * g; y = (y / d) * g; } const yv = 0.8 + z * 0.2; q.x = x * yv; q.y = y * yv; if (vur && !q.v) q.n++; q.v = vur ? 1 : 0; if (vur === 1 && p.yor) q.v = 0;
}
