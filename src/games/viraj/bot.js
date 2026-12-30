// Bilgisayar sürücüsü: ilerideki noktaya bakar, viraja göre hızını ayarlar, savrulur, nitrosunu düzlükte kullanır.
import { nokta, kis, sar, AD, trafYer } from './yol.js';
import { tutus, yanal } from './fizik.js';
export const botKur = (i, us, R) => ({ us, sr: (R() * 2 - 1) * 0.5, sT: 2 + R() * 4, R, nt: 0, g: { y: 0, fren: 0, nitro: 0, gaz: 1 } });
export function botla(P, c, b, L, TR, t, dt) {
  const g = b.g, v = Math.max(6, c.hiz), w = P.w[c.j] - 1.7; b.sT -= dt; if (b.sT < 0) { b.sT = 2 + b.R() * 4; b.sr = (b.R() * 2 - 1) * 0.6; }
  const il = 9 + v * 0.42; let k1 = 0; for (let q = 4; q < 22; q++) { const i = Math.min(P.N - 1, c.j + q * 2); k1 += P.k[i]; } const ic = kis(-k1 * 1.6, -0.8, 0.8); let hd = kis(ic * 0.75 + b.sr * (1 - Math.abs(ic)), -0.85, 0.85) * w;
  for (const o of L) { if (o === c) continue; const f = o.s - c.s; if (f > 1 && f < 16 && Math.abs(o.d - c.d) < 2.6 && o.hiz < c.hiz + 2) hd = o.d + (o.d > 0 ? -3.1 : 3.1); } for (const o of TR || []) { const f = trafYer(o, t) - c.s, yk = v - o.k * o.v; if (f > 2 && f < yk * 1.7 && Math.abs(o.d - hd) < 2.9) hd = o.d > 0 ? o.d - 4.4 : o.d + 4.4; }
  hd = kis(hd, -w, w); const n = nokta(P, c.s + il, hd), a = Math.atan2(n.x - c.x, n.z - c.z), fk = sar(a - c.yaw), tg = tutus(c, P); g.y = kis(-fk * (2.4 + 20 / v), -1, 1); let vm = 99; for (let q = 0; q < 34; q++) { const i = Math.min(P.N - 1, c.j + q * 2), kk = Math.abs(P.k[i]); if (kk < 0.004) continue; const u = q * 2 * AD, vk = Math.sqrt((yanal(tg) * (0.72 + b.us * 0.11)) / kk), br = 5 + 13 * tg; vm = Math.min(vm, Math.sqrt(vk * vk + 2 * br * Math.max(0, u - 6))); } g.fren = v > vm + 1.2 ? 1 : 0; if (g.fren && Math.abs(g.y) > 0.36) g.y = Math.sign(g.y) * 0.36; g.gaz = 1; const duz = Math.abs(k1) < 0.05 && Math.abs(fk) < 0.12; if (b.nt > 0) { b.nt -= dt; g.nitro = c.ni > 0.02 && vm > v + 3 ? 1 : 0; if (!g.nitro) b.nt = 0; } else { g.nitro = 0; if (duz && c.ni > 0.45 && vm > v + 12 && b.R() < dt * (0.5 + b.us)) b.nt = 1.2 + b.R(); } return g;
}
