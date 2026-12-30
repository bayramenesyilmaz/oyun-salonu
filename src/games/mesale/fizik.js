// Meşale'nin hareket motoru. Çizimden ayrıdır; hem oyunda hem ekransız denemede aynı kod çalışır.
// Hareketli engeller yalnız ortak saate bağlıdır, bu yüzden bütün telefonlarda aynı anda aynı yerdedir.
export const DT = 1 / 60, R = 0.36, BOY = 1.35, KISA = 0.62, YER = 23, HIZ = 7.4, ZIP = 9, ATIL = 12.5;
export const kis = (v, a, b) => (v < a ? a : v > b ? b : v), ara = (a, b, k) => a + (b - a) * k;
export const rasgele = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Katı türleri. kut: yönlü kutu, sil: dik silindir, kur: küre (yalnız çarpar), egik: rampa (yerel z boyunca y0 → y1)
// o: { h(t, b) hareket, vur: savurma gücü, kay: kaygan, seri: sıçratma, ag: tırmanılan ağ, alcak: altından sürünülen, dus: basınca düşen }
export class Dunya {
  constructor() { this.K = []; this.H = []; this.kova = new Map(); this.zip = []; this.su = 0; this.t = 0; this.nokta = [[0, 2, 0]]; this.dus = []; }
  ekle(b) { b.id = this.K.length; b.ry ||= 0; b.c = Math.cos(b.ry); b.s = Math.sin(b.ry); b.vx = b.vy = b.vz = b.vr = 0; this.K.push(b); if (b.h) { b.h(0, b); this.H.push(b); b.gen = b.gen || 8; } if (b.dus) { b.d = 0; b.y0_ = b.y; this.dus.push(b); } const u = (b.T === 'kut' || b.T === 'egik' ? Math.hypot(b.hx, b.hz) : b.r) + (b.h ? b.gen : 0.6), z0 = b.oz ?? b.z; for (let k = Math.floor((z0 - u) / 6); k <= Math.floor((z0 + u) / 6); k++) { if (!this.kova.has(k)) this.kova.set(k, []); this.kova.get(k).push(b); } return b; }
  kut(x, y, z, hx, hy, hz, o = {}) { return this.ekle({ T: 'kut', x, y, z, hx, hy, hz, ...o }); }
  sil(x, y, z, r, hy, o = {}) { return this.ekle({ T: 'sil', x, y, z, r, hy, ...o }); }
  kur(x, y, z, r, o = {}) { return this.ekle({ T: 'kur', x, y, z, r, ...o }); }
  egik(x, z, hx, hz, y0, y1, o = {}) { return this.ekle({ T: 'egik', x, y: (y0 + y1) / 2, z, hx, hz, y0, y1, hy: Math.abs(y1 - y0) / 2 + 0.4, ...o }); }
  // engelleri t anına getirir ve hızlarını bulur
  zaman(t) {
    const dt = Math.max(1e-3, t - this.t); this.t = t;
    for (const b of this.H) { const x = b.x, y = b.y, z = b.z, r = b.ry; b.h(t, b); if (b.ry !== r) { b.c = Math.cos(b.ry); b.s = Math.sin(b.ry); } if (dt < 0.2) { b.vx = (b.x - x) / dt; b.vy = (b.y - y) / dt; b.vz = (b.z - z) / dt; b.vr = (b.ry - r) / dt; } }
    for (const b of this.dus) if (b.d > 0) { b.d += dt; b.y = b.d < b.dus ? b.y0_ : b.d < b.dus + 3.2 ? b.y0_ - Math.min(30, (b.d - b.dus) ** 2 * 14) : b.y0_; if (b.d > b.dus + 3.2) b.d = 0; }
  }
  yakin(z) { return this.kova.get(Math.floor(z / 6)) || []; }
  // (x,z) noktasında y'nin altındaki en yüksek zemin
  zemin(x, z, y) { let e = -99; for (const b of this.yakin(z)) { if (b.T === 'kur' || b.alcak) continue; const T = tepe(b, x, z, 0.1); if (T !== null && T <= y + 0.4 && T > e) e = T; } return e; }
}
const Y = [0, 0];
const yerel = (b, x, z) => { const dx = x - b.x, dz = z - b.z; Y[0] = dx * b.c - dz * b.s; Y[1] = dx * b.s + dz * b.c; };
const tepe = (b, x, z, pay) => { yerel(b, x, z); if (b.T === 'sil') return Math.hypot(Y[0], Y[1]) < b.r + pay ? b.y + b.hy : null; if (Math.abs(Y[0]) > b.hx + pay || Math.abs(Y[1]) > b.hz + pay) return null; return b.T === 'egik' ? ara(b.y0, b.y1, kis((Y[1] + b.hz) / (2 * b.hz), 0, 1)) : b.y + b.hy; };
export const yeni = (i, x, y, z) => ({ i, x, y, z, vx: 0, vy: 0, vz: 0, yon: 0, yer: 0, kat: null, cy: 0, zb: 0, at: 0, atB: 0, ser: 0, kor: 0, tir: 0, ty: 0, zip: null, dis: 0, nk: 0, al: 0, hizk: 1, zipk: 1, guck: 1, hk: 0, olu: 0, bit: 0, ev: [], ip: 0, bz: 0, ay: 0, sur: 0 });
// g: { x, z (−1..1), zip, atil } — düğmeler basılı mı; basış anları içeride bulunur
export function adim(D, p, g) {
  const dt = DT, ev = p.ev; if (p.olu || p.bit) return;
  if (p.dis > 0) { p.dis -= dt; if (p.dis <= 0) dog(D, p); return; }
  if (p.kor > 0) p.kor -= dt; if (p.atB > 0) p.atB -= dt; if (p.hk > 0) p.hk -= dt; if (p.bz > 0) p.bz -= dt; if (p.sur > 0) p.sur -= dt;
  const zb = g.zip && !p.gz, ab = g.atil && !p.ga; p.gz = g.zip; p.ga = g.atil; if (zb) p.zb = 0.13; else if (p.zb > 0) p.zb -= dt;
  // halat: iki uç arasında kayar
  // maymun barı: ellerle ilerler, durursan parmakların yorulur
  if (p.zip?.may) { const L = p.zip, gz = Math.max(-0.4, g.z); p.zu = Math.max(0, p.zu + (4.7 * p.hizk * gz * dt) / L.L); p.tt = (p.tt ?? 0) + dt * (gz > 0.3 ? 0.55 : 1.5); p.sal = (p.sal || 0) + dt * gz * 7; p.x = ara(L.a[0], L.b[0], p.zu); p.y = L.a[1] - BOY - 0.34 + Math.abs(Math.sin(p.sal)) * 0.07; p.z = ara(L.a[2], L.b[2], p.zu); p.yon = 0; p.vx = 0; p.vz = 4.7 * gz; p.vy = 0; p.yer = 0; if (p.zu >= 1 || p.zb > 0 && p.zu > 0.05 || p.tt > 4.2) { const b = p.zu >= 0.86; p.zip = null; p.zk = 0.6; p.vz = b ? 7 : 3; p.vy = b ? 4 : p.zb > 0 ? 3 : 0; p.zb = 0; p.tt = 0; } return; }
  if (p.zip) { const L = p.zip; p.zu += (11.5 * p.hizk * dt) / L.L; p.x = ara(L.a[0], L.b[0], p.zu); p.y = ara(L.a[1], L.b[1], p.zu) - BOY - 0.25; p.z = ara(L.a[2], L.b[2], p.zu); p.yon = Math.atan2(L.b[0] - L.a[0], L.b[2] - L.a[2]); if (p.zu >= 1 || (p.zb > 0 && p.zu > 0.15)) { p.zip = null; p.zk = 0.5; p.vx = 0; p.vz = 9; p.vy = p.zb > 0 ? 5 : 2; p.zb = 0; } p.yer = 0; return; }
  if (p.zk > 0) p.zk -= dt;
  // duvarın üstüne çıkış
  if (p.tir > 0) { p.tir -= dt; const k = 1 - p.tir / 0.26; p.y = ara(p.ty0, p.ty, Math.min(1, k * 1.25)); if (k > 0.45) { p.x += p.tx * 3.4 * dt; p.z += p.tz * 3.4 * dt; } if (p.tir <= 0) { p.y = Math.max(p.y, p.ty); p.vy = 0; p.vx = p.tx * 4; p.vz = p.tz * 4; p.yer = 1; } return; }
  let gx = g.x, gz = g.z; const m = Math.hypot(gx, gz); if (m > 1) { gx /= m; gz /= m; } const sers = p.ser > 0; if (sers) { p.ser -= dt; gx = gz = 0; if (p.ser <= 0) p.kor = Math.max(p.kor, 0.6); }
  const kay = p.yer && p.kat?.kay, hz = HIZ * p.hizk * (p.hk > 0 ? 1.38 : 1) * (p.yat ? (p.at > 0 ? 1 : 0.62) : 1) * (p.kat?.cam && p.yer ? 0.55 : 1) * (p.kat?.yav && p.yer ? p.kat.yav : 1) * (p.yuk || 1);
  if (p.at > 0) p.at -= dt; else if (!sers) { const iv = (p.yer ? (p.bz > 0 || p.kat?.buz ? 9 : 62) : 24) * dt, hx = gx * hz, hzz = gz * hz, dx = hx - p.vx, dz = hzz - p.vz, d = Math.hypot(dx, dz), s = kay ? iv * 0.35 : iv; if (!kay || Math.abs(gx) > 0.1) { if (kay) p.vx += kis(dx, -s, s); else if (d > s) { p.vx += (dx / d) * s; p.vz += (dz / d) * s; } else { p.vx = hx; p.vz = hzz; } } } else if (p.yer) { const f = Math.exp(-3 * dt); p.vx *= f; p.vz *= f; }
  if (kay) { p.vz = Math.min(15 * p.hizk, p.vz + 16 * dt); }
  if (m > 0.15 && !sers && p.at <= 0) { const h = Math.atan2(gx, gz); let d = h - p.yon; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yon += d * Math.min(1, dt * 16); }
  // atılma
  if (ab && p.atB <= 0 && !sers) { const h = m > 0.15 ? Math.atan2(gx, gz) : p.yon; p.yon = h; p.at = 0.32; p.atB = 0.95; p.sur = 0.42; const v = ATIL * (0.9 + p.hizk * 0.1); p.vx = Math.sin(h) * v; p.vz = Math.cos(h) * v; if (!p.yer) p.vy = Math.max(p.vy, 2.4); ev.push('atil'); p.av = {}; }
  if (p.zb > 0 && (p.yer || p.cy > 0) && !sers && !p.tavan) { p.vy = ZIP * p.zipk; p.yer = 0; p.cy = 0; p.zb = 0; p.zt = 1; if (p.kat) { p.vx += p.kat.vx * 0.6; p.vz += p.kat.vz * 0.6; } ev.push('zipla'); if (p.at > 0) p.at = Math.min(p.at, 0.12); }
  if (p.zt && !g.zip && p.vy > 4.5) { p.vy = 4.5; p.zt = 0; }
  p.vy -= YER * (p.vy < 0 ? 1.12 : 1) * dt; if (p.vy < -26) p.vy = -26; p.cy -= dt; if (p.yer) p.cy = 0.1;
  const once = p.yer, kat = p.kat; if (once && kat) { if (kat.h) { p.x += kat.vx * dt; p.z += kat.vz * dt; p.y += kat.vy * dt; if (kat.vr && !kat.vur) { const dx = p.x - kat.x, dz = p.z - kat.z, a = kat.vr * dt; p.x += dz * a; p.z -= dx * a; } } }
  p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; p.yer = 0; p.kat = null; p.tavan = 0; p.agda = 0;
  const yatik = p.sur > 0 || p.yat, boy = yatik ? KISA : BOY; let yt = 0;
  for (const b of D.yakin(p.z)) {
    if (b.T === 'kur') { const cy = kis(b.y, p.y + R, p.y + boy - R * 0.5), dx = p.x - b.x, dy = cy - b.y, dz = p.z - b.z, d = Math.hypot(dx, dy, dz), q = b.r + R; if (d < q && d > 1e-4) { const e = Math.hypot(dx, dz) || 1; p.x += (dx / e) * (q - d); p.z += (dz / e) * (q - d); if (b.vur && p.kor <= 0 && p.ser <= 0) savur(p, b.vx * 0.55 + (dx / e) * b.vur, b.vz * 0.5 + (dz / e) * b.vur * 0.6, 4.6, 0.75); } continue; }
    yerel(b, p.x, p.z); const lx = Y[0], lz = Y[1]; let ex, ez, d, ust; if (b.T === 'sil') { d = Math.hypot(lx, lz); if (d > b.r + R) continue; ex = d ? lx / d : 1; ez = d ? lz / d : 0; d -= b.r; ust = b.y + b.hy; } else { const qx = kis(lx, -b.hx, b.hx), qz = kis(lz, -b.hz, b.hz); ex = lx - qx; ez = lz - qz; d = Math.hypot(ex, ez); if (d > R) continue; if (d > 1e-5) { ex /= d; ez /= d; } else { const ax = b.hx - Math.abs(lx), az = b.hz - Math.abs(lz); if (ax < az) { ex = Math.sign(lx) || 1; ez = 0; d = -ax; } else { ex = 0; ez = Math.sign(lz) || 1; d = -az; } } ust = b.T === 'egik' ? ara(b.y0, b.y1, kis((lz + b.hz) / (2 * b.hz), 0, 1)) : b.y + b.hy; }
    const alt = b.T === 'egik' ? Math.min(b.y0, b.y1) - 0.6 : b.y - b.hy; if (p.y > ust + 0.02 + (once && p.vy <= 0 && b.T === 'egik' ? 0.22 : 0) || p.y + boy < alt) { if (b.alcak && p.y < alt && p.y + BOY > alt && d < R * 0.4) yt = 1; continue; }
    if (b.alcak) { if (p.y < alt && (yatik || -(gx * (ex * b.c + ez * b.s) + gz * (-ex * b.s + ez * b.c)) > 0.2 || d < 0)) { yt = 1; continue; } }
    const adimY = b.vur ? 0.12 : 0.42; if (ust - p.y < adimY + Math.max(0, -p.vy * dt * 1.5) && p.vy <= 0.5 && d < R * 0.62) { // üstünde
      if (b.seri) { p.y = ust; p.vy = b.seri; p.zt = 0; p.vz = Math.max(p.vz, 5.5); ev.push('seri'); b.ses = D.t; continue; }
      p.y = ust; p.vy = b.T === 'egik' ? -2 : 0; p.yer = 1; p.kat = b; if (b.dus && !b.d) b.d = 0.001; continue; }
    if (!b.vur && ust - p.y < adimY && d > 0) continue; // kenara yakın, üstüne basmak üzere
    if (p.y + boy - alt < 0.35 && p.vy > 0 && d < 0) { p.y = alt - boy; p.vy = 0; continue; }
    // yandan
    const wx = ex * b.c + ez * b.s, wz = -ex * b.s + ez * b.c, it = R - d; if (it <= 0) continue; p.x += wx * it; p.z += wz * it; const vn = p.vx * wx + p.vz * wz; if (vn < 0) { p.vx -= wx * vn; p.vz -= wz * vn; }
    if (b.vur && p.kor <= 0 && p.ser <= 0) { const ax = p.x - b.x, az = p.z - b.z, hx = b.vx + az * b.vr, hzz = b.vz - ax * b.vr, h = Math.hypot(hx, hzz) || 1; savur(p, (hx / h) * b.vur, (hzz / h) * b.vur, 5, 0.75); continue; }
    const it2 = -(gx * wx + gz * wz); if (it2 > 0.35 && !sers && !b.vur && !b.alcak) { if (b.ag && p.y < ust - 0.1) { p.agda = 1; p.vy = Math.max(p.vy, 4.1 * (0.85 + 0.15 * p.guck)); } const fr = ust - p.y; if (fr > 0.3 && fr < (b.ag ? 0.75 : 1.32) && (!once || b.ag) && p.vy < 6 && !b.duz) { p.tir = 0.26; p.ty0 = p.y; p.ty = ust + 0.01; p.tx = -wx; p.tz = -wz; p.vx = p.vz = 0; p.vy = 0; ev.push('tirman'); p.yat = 0; return; } }
  }
  p.yat = yt; if (yt) p.tavan = 1; if (!once && p.yer) { ev.push('kon'); p.zt = 0; } if (p.at > 0 && p.agda) p.at = 0;
  if (!p.yer && !(p.zk > 0) && p.vy < 7) for (const L of D.zip) { const dz = p.z - L.a[2]; if (dz > -0.8 && dz < 1.6 && Math.abs(p.x - L.a[0]) < 0.9 && Math.abs(p.y + BOY - L.a[1]) < 1) { p.zip = L; p.zu = kis(dz / (L.b[2] - L.a[2]), 0, 1); p.tt = 0; p.vy = 0; p.at = 0; ev.push('zip'); break; } }
  while (p.nk < D.nokta.length - 1 && p.z > D.nokta[p.nk + 1][2] && p.yer) { p.nk++; ev.push('nokta'); }
  if (p.y < D.su - 0.7) { ev.push('su'); if (D.dususSon) { p.olu = 1; p.olT = D.t; } else p.dis = 0.9; }
}
export function savur(p, vx, vz, vy, t) { const k = 1.15 - 0.15 * p.guck; p.vx = vx * k; p.vz = vz * k; p.vy = vy; p.ser = t; p.yer = 0; p.at = 0; p.tir = 0; p.zip = null; p.ev.push('savrul'); }
export function dog(D, p) { const n = D.nokta[p.nk]; Object.assign(p, { x: n[0] + ((p.i % 6) - 2.5) * 0.9, y: n[1] + 0.6, z: n[2] + 0.6, vx: 0, vy: 0, vz: 0, yon: 0, dis: 0, kor: 1.3, ser: 0, at: 0, zip: null, tir: 0, yat: 0, sur: 0 }); p.ev.push('dog'); }
// atılan oyuncunun önündekine çarpması: vurulanı savurur
export function carp(L, ben, vur) { for (const a of ben) { if (a.olu || a.bit || a.dis > 0) continue; for (const b of L) { if (a === b || b.olu || b.bit || b.dis > 0) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), dy = Math.abs(a.y - b.y); if (dy > 1 || d > 0.95 || d < 1e-4) continue; if (a.at > 0 && !a.av?.[b.i]) { a.av = { ...a.av, [b.i]: 1 }; const v = 8.5 * a.guck; vur(b, (Math.sin(a.yon) * 0.7 + (dx / d) * 0.3) * v, (Math.cos(a.yon) * 0.7 + (dz / d) * 0.3) * v, a); a.at = 0; a.vx *= 0.25; a.vz *= 0.25; } else if (d < 0.68) { const k = (0.68 - d) * 0.5; a.x -= (dx / d) * k; a.z -= (dz / d) * k; } } } }
