// İki kişilik masa oyunlarında karşında oturan kişi: nefes alır, düşünür, sevinir, ağlar. Yapay rakipse laf da eder.
import { kisi, TEMA, oda, cay } from './masa.js';
export const kimlik = (ad) => { let h = 7; for (const c of String(ad)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return { Neriman: 0, 'Kâzım': 1, Bedia: 2, Zeynep: 2, Kaptan: 1, Usta: 3 }[ad] ?? h % 4; };
const R = (L) => L[Math.floor(Math.random() * L.length)];
export class Karsi {
  constructor(M, i, laf) { this.M = M; this.i = i; this.laf = laf || {}; this.r = 0; this.rt = 0; this.b = null; this.T = Math.random() * 9; }
  his(r, k, sn = 2.4) { this.r = r; this.rt = sn; const L = k && this.laf[k]; if (L && this.M.P[this.i].kind === 'bot' && Math.random() < 0.7) this.b = { t: R(L), s: sn + 0.4, a: 0 }; }
  update(dt) { this.T += dt; if ((this.rt -= dt) <= 0) this.r = 0; if (this.b) { this.b.a += dt; if (this.b.a > this.b.s) this.b = null; } }
  // x,y: masa kenarı, k: boy, yon: balonun hangi yana açılacağı
  ciz(g, s, x, y, k, on, yon = 1, cer = 0) {
    const P = this.M.P[this.i]; if (!P) return; if (cer) { const Y = y - k * 0.72, d = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, Y, r * k, 0, 7); g.fill(); }; d(1.2, 'rgba(0,0,0,.35)'); d(1.14, on ? '#ffd23f' : '#8c5a36'); d(1.05, '#241610'); } const T = this.T, r = this.r || (on ? 4 : 0), gz = (T * 0.31) % 1 > 0.035 ? 1 : 0, zip = r === 1 ? Math.abs(Math.sin(T * 9)) * 0.12 : r === 2 ? Math.sin(T * 20) * 0.012 : Math.sin(T * 1.8) * 0.018, sal = r === 1 ? Math.sin(T * 9) * 0.05 : on ? Math.sin(T * 2.2) * 0.03 : 0;
    g.save(); g.beginPath(); if (cer) g.arc(x, y - k * 0.72, k * 1.05, 0, 7); else g.rect(x - 60, y - 60, 120, 60 + k * 0.02); g.clip(); if (cer) y += k * 0.1; g.translate(x, y - zip * k); g.save(); g.scale(k, k); if (on) { g.fillStyle = 'rgba(255,210,63,.2)'; g.beginPath(); g.arc(0, -0.95, 0.8 + Math.sin(T * 4) * 0.04, 0, 7); g.fill(); } g.rotate(sal); g.scale(1 / k, 1 / k); s.kopya(`q${kimlik(P.n)}${P.r2 || P.c}${gz}${r}${k.toFixed(1)}`, 2.2 * k, 3.7 * k, (h) => { h.scale(k, k); kisi(h, kimlik(P.n), P.r2 || '#e0703a', gz, r); }); g.scale(k, k);
    if (r === 2) for (const e of [-1, 1]) { const u = (T * 1.3 + (e > 0 ? 0.5 : 0)) % 1; g.fillStyle = `rgba(110,200,255,${1 - u})`; g.beginPath(); g.ellipse(e * 0.2, -0.92 + u * 0.5, 0.045, 0.07, 0, 0, 7); g.fill(); }
    if (r === 3) { g.fillStyle = 'rgba(255,255,255,.5)'; for (const e of [-1, 1]) { const u = (T * 1.4 + (e > 0 ? 0.4 : 0)) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.arc(e * (0.45 + u * 0.35), -1.15 - u * 0.4, 0.07 + u * 0.1, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (r === 4 && !this.b) for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * Math.max(0, Math.sin(T * 4 - i * 0.8))})`; g.beginPath(); g.arc(yon * (0.62 + i * 0.2), -1.4, 0.065, 0, 7); g.fill(); } g.restore(); g.restore();
    if (this.b && cer) balonUst(g, s, x, y - k * 2.05, k * 0.44, this.b.t, Math.min(1, this.b.a * 7) * Math.min(1, (this.b.s - this.b.a) * 6)); else if (this.b) balon(g, s, x + yon * k * 0.55, y - k * 1.15, k * 0.38, this.b.t, yon, Math.min(1, this.b.a * 7) * Math.min(1, (this.b.s - this.b.a) * 6));
  }
}
// yuvarlak portrenin üstünde duran balon: tahtayı kapatmaz, uzun söz iki satıra iner
export function balonUst(g, s, x, y, h, t, a = 1) {
  if (a <= 0) return; g.save(); g.font = `700 ${h}px "Outfit Variable",sans-serif`; const en = (s.sx(s.W - 8) - x) * 2, L = ['']; for (const w of t.split(' ')) { const u = L.at(-1) ? L.at(-1) + ' ' + w : w; if (L.at(-1) && g.measureText(u).width > Math.max(en - h, h * 4)) L.push(w); else L[L.length - 1] = u; }
  const w = Math.max(...L.map((q) => g.measureText(q).width)) + h * 1.1, H = L.length * h * 1.15 + h * 0.6; g.translate(x, y); g.scale(a, a); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w / 2, -H, w, H, h * 0.6); g.fill(); g.beginPath(); g.moveTo(-h * 0.35, -h * 0.1); g.lineTo(0, h * 0.5); g.lineTo(h * 0.35, -h * 0.1); g.fill(); g.fillStyle = '#1b2036'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((q, i) => g.fillText(q, 0, -H + h * 0.3 + (i + 0.55) * h * 1.15)); g.textBaseline = 'alphabetic'; g.restore();
}
export function balon(g, s, x, y, h, t, yon, a = 1) { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(a, a); g.font = `700 ${h}px "Outfit Variable",sans-serif`; let w = g.measureText(t).width + h * 1.1; if (s) { const sag = s.sx(yon > 0 ? s.W - 6 : 6), yer = Math.abs(sag - x) - h * 0.3; if (yon > 0 && w > yer) { const q = Math.max(0.6, yer / w); g.scale(q, q); } } g.fillStyle = '#fff'; g.beginPath(); g.roundRect(yon > 0 ? h * 0.3 : -w - h * 0.3, -h * 0.95, w, h * 1.8, h * 0.7); g.fill(); g.beginPath(); g.moveTo(yon * h * 0.5, -h * 0.25); g.lineTo(-yon * h * 0.15, h * 0.35); g.lineTo(yon * h * 0.6, h * 0.35); g.fill(); g.fillStyle = '#1b2036'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, yon * (h * 0.3 + w / 2), -h * 0.02); g.textBaseline = 'alphabetic'; g.restore(); }
// masa: önden bakış, üst kenarı y0. Kenarlar ekran dışına taşar, geniş ekranda görünür
export function masaKur(s, T, y0, z) { const W = s.W / z + 0.5, H = s.H / z + 0.5, cy = s.want.y, m = { y0: y0 - cy, y1: H / 2 + 2, u: Math.max(W * 0.46, 4), a: W * 0.6, kn: 14 / z }; s.katman('oda', oda(W, H, T, m, Math.min(1.5 * z, 1500 / Math.max(W, H))), s.want.x - W / 2, cy - H / 2, W, H); s.gok(T.oda[1]); }
export { TEMA, cay };
