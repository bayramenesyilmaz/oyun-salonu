// Son Cevap kuralları: tur sırası, puan, bilgisayar oyuncular
import { KAT, SORU, TAHMIN } from './sorular.js';
export const TUR = 10, SURE = { kat: 7, soru: 14, tahmin: 20, cevap: 5 }, BOT = ['Nuri', 'Şaziye', 'Kâzım', 'Bedia', 'Cemil', 'Perran', 'Rıza', 'Hale'];
export const kari = (a, s) => { let x = (s * 2654435761) >>> 0 || 7; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 8) / 16777216, L = [...a]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const diz = (L, s) => (L.every((x) => /^\d+$/.test(x)) ? [...L].sort((a, b) => a - b) : kari(L, s));
export const tahminMi = (r) => r === 3 || r === 6 || r === 9, cift = (r) => r >= TUR - 1;
export const kur = (P, seed) => ({ n: 0, el: 0, seed, P, ph: 'hazir', r: 0, k: '', sec: 0, q: 0, no: 0, c: P.map(() => null), sc: P.map(() => 0), sr: P.map(() => 0), kz: P.map(() => 0), us: {}, dg: P.map(() => 0) });
export const adaylar = (s) => kari(KAT.map((k) => k[0]).filter((k) => k !== s.k), s.seed + s.r * 31 + s.el * 7).slice(0, 3);
export const soru = (s) => { if (tahminMi(s.r)) { const t = TAHMIN[s.q]; return { ...t, t: 1 }; } const L = SORU[s.k]?.[s.q]; return L ? { q: L[0], d: L[1], s: diz(L.slice(1), s.seed + s.no * 97 + s.q) } : null; };
const temiz = (s) => { s.c = s.P.map(() => null); s.kz = s.P.map(() => 0); s.no++; return s; }, sonuncu = (s) => { let b = 0; s.P.forEach((p, i) => { if (s.sc[i] < s.sc[b]) b = i; }); return b; };
// sıradaki tur
export function ilerle(s, gor = {}) { if (s.r + 1 > TUR) { s.ph = 'son'; return s; } s.r++; temiz(s); if (tahminMi(s.r)) { s.k = 'tahmin'; s.q = secim('tahmin', TAHMIN.length, s, gor); s.ph = 'soru'; } else { s.sec = sonuncu(s); s.ph = 'kat'; } return s; }
const secim = (k, n, s, gor) => { const g = new Set([...(s.us[k] || []), ...(gor[k] || [])]); let L = Array.from({ length: n }, (_, i) => i).filter((i) => !g.has(i)); if (!L.length) L = Array.from({ length: n }, (_, i) => i).filter((i) => !(s.us[k] || []).includes(i)); const q = L[Math.floor(Math.random() * L.length)]; (s.us[k] ||= []).push(q); return q; };
export function katSec(s, k, gor = {}) { if (s.ph !== 'kat' || !SORU[k]) return null; s.k = k; s.q = secim(k, SORU[k].length, s, gor); s.ph = 'soru'; return s; }
// c: {v: seçilen (metin ya da sayı), t: saniye, x: çift joker}
export function cevapla(s, i, no, v, t, x) { if (s.ph !== 'soru' || no !== s.no || s.c[i]) return null; s.c[i] = { v, t: Math.max(0, +t || 0), x: x ? 1 : 0 }; return s; }
export function ac(s) { if (s.ph !== 'soru') return null; const q = soru(s), kat = cift(s.r) ? 2 : 1; if (q.t) { const L = s.c.map((c, i) => (c ? [Math.abs(c.v - q.c), c.t, i] : null)).filter(Boolean).sort((a, b) => a[0] - b[0] || a[1] - b[1]); L.forEach(([d, , i], j) => { s.kz[i] = (([150, 90, 50][j] || 20) + (d === 0 ? 50 : 0)) * kat * (s.c[i].x ? 2 : 1); if (!j) s.dg[i]++; }); } else s.c.forEach((c, i) => { if (c && c.v === q.d) { s.sr[i]++; s.dg[i]++; s.kz[i] = (100 + Math.round(50 * Math.max(0, 1 - c.t / SURE.soru)) + Math.min(3, s.sr[i] - 1) * 10) * kat * (c.x ? 2 : 1); } else s.sr[i] = 0; }); s.sc = s.sc.map((a, i) => a + s.kz[i]); s.ph = 'cevap'; return s; }
export const sirala = (s) => s.P.map((_, i) => i).sort((a, b) => s.sc[b] - s.sc[a]);
export function botCevap(s, i) { const q = soru(s), us = 0.42 + ((i * 13) % 5) * 0.07; if (q.t) { const g = q.b - q.a, k = (Math.random() + Math.random() - 1) * 0.32 * (1.2 - us); return Math.round(Math.max(q.a, Math.min(q.b, q.c + k * g))); } return Math.random() < us ? q.d : q.s.filter((x) => x !== q.d)[Math.floor(Math.random() * 3)]; }
