// Araba fiziği: hızlı, akıcı, savrulmalı. 1/60 saniyelik sabit adım.
import { bul, yer, kis, ara, sar, ZEMIN, AD } from './yol.js';
export const DT = 1 / 60, YC = 23;
export const yeniAraba = (i, x, z, yaw, st) => ({ i, x, y: 0, z, vx: 0, vz: 0, vy: 0, yaw, dir: 0, j: 0, s: 0, d: 0, hiz: 0, yer: 1, hava: 0, kay: 0, kayT: 0, puan: 0, seri: 0, ni: 0.35, ate: 0, dev: 0, sok: 0, ruz: 0, iv: 0, pit: 0, rol: 0, ev: [], vit: 1, bit: 0, bt: 0, st: { hiz: 5, ivme: 5, tutus: 5, nitro: 5, ...st }, guc: 1, temas: 0, ters: 0 });
export const enHiz = (c) => 54 + c.st.hiz * 1.15, tutus = (c, P) => (ZEMIN[P.Y.z].g * (0.9 + c.st.tutus * 0.022));
// girdi: { y: -1..1 (sağ artı), fren, nitro, gaz }
export function adimla(P, c, g, dt = DT) {
  const Z = ZEMIN[P.Y.z], tg = tutus(c, P), f = [Math.sin(c.yaw), Math.cos(c.yaw)], sg = [-f[1], f[0]]; let vf = c.vx * f[0] + c.vz * f[1], vl = c.vx * sg[0] + c.vz * sg[1]; const q = bul(P, c.x, c.z, c.j); c.j = q.j; c.s = q.s; c.d = q.d; const w = P.w[q.j], W = P.duvar(q.j) - 0.95, dis = Math.abs(c.d) > w ? 1 : 0, bitti = c.bit;
  c.dir += (kis(g.y, -1, 1) - c.dir) * Math.min(1, dt * (Math.abs(g.y) < 0.05 ? 13 : 10)); if (c.sok > 0) c.sok -= dt;
  // nitro
  c.ate = g.nitro && c.ni > 0.01 && !bitti && c.sok <= 0 ? 1 : 0; if (c.ate) c.ni = Math.max(0, c.ni - dt * (0.36 - c.st.nitro * 0.012)); const vm = enHiz(c) * c.guc * (c.ate ? 1.24 + c.st.nitro * 0.006 : 1) * (1 + c.ruz * 0.07) * Z.h * (dis ? 0.72 : 1);
  if (c.yer) {
    // gaz ve fren
    const gz = g.gaz === undefined ? 1 : g.gaz; let a = 0; const A = (15 + c.st.ivme * 0.95) * (0.62 + 0.38 * tg) * c.guc * (c.ate ? 1.75 : 1); if (c.sok <= 0 && !bitti) a = gz * A * Math.max(-0.5, 1 - (Math.max(0, vf) / vm) ** 2.2); if (vf > vm) a = -(vf - vm) * 0.9; if (g.fren) a = vf > 0.5 ? -(c.kay ? 7 : 25 * (0.45 + 0.55 * tg)) : gz ? A * 0.1 : -6; if (bitti) a = -vf * 0.55; c.iv = a; vf += a * dt; vf -= vf * 0.02 * dt;
    // savrulma: hızlıyken direksiyon + fren, kaygan zeminde sert direksiyon da yeter
    const sert = Math.abs(c.dir); if (!c.kay && vf > 15 && sert > 0.4 && (g.fren || (tg < 0.8 && sert > 0.9 && vf > 22))) { c.kay = Math.sign(c.dir); c.kayT = 0; } const aci = Math.atan2(vl, Math.max(4, vf)); if (c.kay) { c.kayT += dt; if (vf < 11 || (c.kayT > 0.35 && Math.abs(aci) < 0.09 && !g.fren)) { c.kay = 0; } }
    const yl = 30 * tg + 5, lim = Math.min(2.25, yl / Math.max(8, vf)), kat = c.kay ? (Math.sign(c.dir) === c.kay ? 1.42 : 1.15) : 1; let om = -c.dir * lim * kat * kis(vf / 9, -0.6, 1);
    // yola uyum: direksiyon boşken yol yönüne yumuşakça döner, virajın bir kısmını kendi alır
    const fk = sar(P.th[q.j] - c.yaw), y = 1 - Math.min(1, sert * 1.1); om += (P.k[q.j] * vf * 0.42 + kis(fk, -0.8, 0.8) * 1.15) * (c.kay ? 0.35 : 0.35 + 0.65 * y) * kis(vf / 12, 0, 1); if (Math.abs(fk) > 1.15) { om += Math.sign(fk) * 2.6; c.ters += dt; } else c.ters = 0; c.yaw = sar(c.yaw + om * dt); c.om = om;
    const n = [Math.sin(c.yaw), Math.cos(c.yaw)], m = [-n[1], n[0]], vx = f[0] * vf + sg[0] * vl, vz = f[1] * vf + sg[1] * vl; vf = vx * n[0] + vz * n[1]; vl = vx * m[0] + vz * m[1]; const h0 = Math.hypot(vf, vl), kl = c.kay ? 1.55 + tg * 0.9 : 3.2 + 7.5 * tg; vl *= Math.exp(-kl * dt); const h1 = Math.hypot(vf, vl), geri = c.kay ? 0.9 : 0.8; if (vf > 3) vf += (h0 - h1) * geri; if (dis) vf -= vf * 0.12 * dt; c.vx = n[0] * vf + m[0] * vl; c.vz = n[1] * vf + m[1] * vl; c.aci = Math.atan2(vl, Math.max(4, vf));
    if (c.kay && Math.abs(c.aci) > 0.14 && !bitti) { const p = Math.abs(c.aci) * vf * dt * 6; c.puan += p; c.ni = Math.min(1, c.ni + Math.min(0.5, Math.abs(c.aci)) * vf * dt * 0.0105); } else if (!c.kay && c.puan > 0) { if (c.puan > 25) c.ev.push(['kay', Math.round(c.puan)]); c.puan = 0; }
  } else { c.kay = 0; c.yaw = sar(c.yaw - c.dir * 0.5 * dt); c.hava += dt; c.iv = 0; }
  c.x += c.vx * dt; c.z += c.vz * dt; c.hiz = Math.hypot(c.vx, c.vz);
  // duvar
  const r = bul(P, c.x, c.z, c.j); c.temas = 0; if (Math.abs(r.d) > W) { const t = P.th[r.j], nx = -Math.cos(t) * Math.sign(r.d), nz = Math.sin(t) * Math.sign(r.d), fz = Math.abs(r.d) - W; c.x -= nx * fz; c.z -= nz * fz; const vn = c.vx * nx + c.vz * nz; if (vn > 0) { c.vx -= nx * vn * 1.25; c.vz -= nz * vn * 1.25; const kay = vn < 3 ? 1 - vn * 0.005 : kis(1 - vn * 0.014, 0.45, 0.98); c.vx *= kay; c.vz *= kay; c.yaw = sar(c.yaw + sar(t - c.yaw) * Math.min(1, 0.09 + vn * 0.03)); if (vn > 3) c.ev.push(['duvar', vn, Math.sign(r.d)]); c.temas = Math.sign(r.d); c.seri = 0; } r.d = Math.sign(r.d) * W; }
  c.j = r.j; c.s = r.s; c.d = r.d;
  // yükseklik ve uçuş
  const yg = yer(P, r.s, r.d), y0 = c.y; if (c.yer) { const s = c.y + c.vy * dt - YC * dt * dt; if (s > yg + 0.012 && c.vy > 1.2) { c.yer = 0; c.hava = 0; c.y = s; c.vy -= YC * dt; } else { c.y = yg; c.vy = kis((yg - y0) / dt, -14, 14); } } else { c.vy -= YC * dt; c.y += c.vy * dt; if (c.y <= yg) { const sr = -c.vy; c.y = yg; c.yer = 1; const e = (yer(P, r.s + 2, r.d) - yg) / 2; c.vy = e * c.hiz; if (c.hava > 0.35) { c.ev.push(['hava', c.hava, sr]); if (!bitti) c.ni = Math.min(1, c.ni + c.hava * 0.12); } else c.ev.push(['in', sr]); } }
  // gövde eğilmesi
  const eg = c.yer ? (yer(P, Math.min(P.boy - 6, r.s + 1.6), r.d) - yer(P, Math.max(0, r.s - 1.6), r.d)) / 3.2 : kis(c.vy / Math.max(14, c.hiz), -0.45, 0.4), cs = Math.cos(sar(c.yaw - P.th[r.j])); c.pit = ara(c.pit, Math.atan(eg) * cs, c.yer ? 0.35 : 0.05); c.rol = ara(c.rol, P.bk[r.j] * cs, 0.2); c.dev = ara(c.dev, c.yer ? (c.om || 0) * c.hiz * 0.0042 : 0, 0.14);
  // vites: ses ve gösterge için
  const vh = c.hiz / (enHiz(c) * 1.2), vt = vh < 0.13 ? 1 : vh < 0.27 ? 2 : vh < 0.43 ? 3 : vh < 0.61 ? 4 : vh < 0.8 ? 5 : 6, B = [0, 0, 0.1, 0.22, 0.37, 0.54, 0.72], T = [0, 0.15, 0.29, 0.45, 0.63, 0.82, 1.05]; if (vt > c.vit && vh > T[c.vit]) { c.vit = vt; c.ev.push(['vites']); } else if (vt < c.vit) c.vit = vt; c.dvr = kis((vh - B[c.vit]) / (T[c.vit] - B[c.vit]), 0, 1); void AD;
}
// iki araba çarpışması: her arabada iki daire
export function carpis(a, b, ka = 0.5) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 30 || Math.abs(a.y - b.y) > 1.7) return 0; let g = 0; const fa = [Math.sin(a.yaw), Math.cos(a.yaw)], fb = [Math.sin(b.yaw), Math.cos(b.yaw)]; for (const p of [1.15, -1.15]) for (const q of [1.15, -1.15]) { const ux = b.x + fb[0] * q - a.x - fa[0] * p, uz = b.z + fb[1] * q - a.z - fa[1] * p, u = Math.hypot(ux, uz) || 0.01, R = 2.02; if (u >= R) continue; const nx = ux / u, nz = uz / u, k = R - u; a.x -= nx * k * ka; a.z -= nz * k * ka; b.x += nx * k * (1 - ka); b.z += nz * k * (1 - ka); const rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (rv > 0) { const im = rv * 1.15; a.vx -= nx * im * ka; a.vz -= nz * im * ka; b.vx += nx * im * (1 - ka); b.vz += nz * im * (1 - ka); g = Math.max(g, rv); } } return g; }
