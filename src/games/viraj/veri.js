// Kariyer, garaj ve kayıt.
import { kayit } from '../aksiyon/kabuk.jsx';
import { YER } from './yol.js';
export const Kay = kayit('viraj');
export const RENK = ['#d8232a', '#1f6fd6', '#f2b90f', '#1fa05a', '#eceff3', '#15181e', '#7a35d0', '#ff6a1f', '#17b3b8', '#e0418f'], VURGU = ['#ffffff', '#ffd21f', '#ff5a2b', '#35d6ff', '#15181e'];
export const ARABA = [{ ad: 'Lodos', a: 'Dengeli, her yola gelir', st: { hiz: 5, ivme: 5, tutus: 5, nitro: 5 }, y: 0 }, { ad: 'Toros', a: 'Toprakta ve karda evinde', st: { hiz: 4, ivme: 6, tutus: 7.5, nitro: 4 }, y: 10 }, { ad: 'Poyraz', a: 'Düz yolda tutulmaz', st: { hiz: 7.5, ivme: 5.5, tutus: 4, nitro: 6.5 }, y: 26 }];
export const STAT = [['hiz', 'Son hız'], ['ivme', 'Kalkış'], ['tutus', 'Yol tutuş'], ['nitro', 'Nitro']], SEV = 6, ucret = (s) => 250 + s * 220;
const E = (t, tohum, boy, us, h) => ({ t, tohum, boy, us, h });
// her yer bir kupa: dört etap. h: kayma puanı eşikleri
export const KUPA = [
  { yer: 0, y: 0, L: [E('yaris', 5, 2400, 0.05), E('yaris', 8, 2700, 0.18), E('kayma', 11, 2200, 0, [1200, 2600, 4600]), E('eleme', 17, 3400, 0.22)] },
  { yer: 2, y: 5, L: [E('ralli', 9, 2400, 0.12), E('yaris', 3, 2600, 0.3), E('ralli', 14, 3000, 0.3), E('eleme', 21, 3400, 0.36)] },
  { yer: 1, y: 13, L: [E('yaris', 5, 2700, 0.4), E('kayma', 9, 2400, 0, [2200, 4600, 8000]), E('eleme', 12, 3500, 0.46), E('yaris', 19, 3200, 0.52)] },
  { yer: 4, y: 23, L: [E('ralli', 6, 2800, 0.5), E('yaris', 13, 3000, 0.58), E('kayma', 4, 2600, 0, [2600, 5200, 9000]), E('yaris', 22, 3400, 0.66)] },
  { yer: 3, y: 34, L: [E('ralli', 4, 2800, 0.62), E('eleme', 10, 3500, 0.7), E('ralli', 16, 3300, 0.78), E('yaris', 25, 3600, 0.88)] },
];
export const RAKIP = ['Demir', 'Selin', 'Tuna', 'Mert', 'Yaprak', 'Alaz', 'Nehir', 'Koray', 'Beste', 'Kutay'];
const v0 = { nakit: 300, y: {}, ar: 0, r: 0, v: 1, sv: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], snd: 1, kum: 'kay', oda: { n: 3, z: 0.4 } };
export const oku = () => { const k = Kay.oku() || {}; return { ...structuredClone(v0), ...k }; }, yaz = (v) => Kay.yaz(v);
export const yildiz = (v) => Object.values(v.y).reduce((a, b) => a + b, 0);
export const st = (v, i = v.ar) => { const o = {}; STAT.forEach(([k], j) => (o[k] = ARABA[i].st[k] + v.sv[i][j] * 0.7)); return o; };
export const tip = (v, i = v.ar) => ({ kasa: i, r: RENK[v.r], r2: v.r === 5 ? '#3a3f49' : '#15171c', vurgu: VURGU[v.v], jant: v.r === 5 ? '#e0a83a' : '#c9ced6' });
export const botTip = (i, b = 0) => ({ kasa: (i * 2 + b) % 3, r: RENK[(i * 3 + b + 1) % 10], vurgu: VURGU[i % 5] });
export const rakipler = (n, us, tohum, benR) => { const A = []; for (let i = 0; i < n; i++) { let j = (i * 3 + tohum) % 10; const t = botTip(i, tohum % 7); while (t.r === RENK[benR] || A.some((q) => q.tip.r === t.r)) t.r = RENK[(j = (j + 1) % 10)]; A.push({ ad: RAKIP[(tohum + i * 3) % 10], tip: t, bot: 1, us: Math.min(1, Math.max(0, us + (i - (n - 1) / 2) * 0.09)), st: { hiz: 5 + us * 3.4, ivme: 5 + us * 3, tutus: 5 + us * 3, nitro: 5 + us * 2 } }); } return A; };
export const yerAd = (i) => YER[i].ad;
