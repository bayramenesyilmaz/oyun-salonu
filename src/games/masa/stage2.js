// Yandan görünüşlü oyunların 2B sahnesi. Stage ile aynı arayüz: Match ikisini de kullanabilir. y aşağı doğru artar.
// Hız: değişmeyen her şey (gök, dağ, toprak, masa) ayrı bir katman tuvaline bir kez çizilir ve ekran kartı onu yalnız kaydırır;
// ana tuval saydamdır, her karede sadece hareket edenler çizilir.
import { yanPay } from './stage.js';
import { Kalite, hafifCizim } from '../../engine/kalite.js';
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export class Stage2 {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d', { alpha: true }); this.K = new Map(); this.kutu = [0, 1].map((n) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;contain:strict'; if (n) cv.after(d); else cv.before(d); return d; }); this.c = { x: 0, y: 0, z: 20 }; this.want = { x: 0, y: 0, z: 20, k: 4 }; this.parts = []; this.shake = 0; this.T = 0; this.kl = new Kalite((q, h) => { hafifCizim(this.g, h); if (q !== this.q) this.resize(); }); hafifCizim(this.g, this.kl.hafif); this.onR = () => this.resize(); addEventListener('resize', this.onR); this.resize(); }
  resize() { this.W = innerWidth; this.H = innerHeight; this.pay = yanPay(); this.q = this.kl.q; this.D = Math.min(1.6, devicePixelRatio || 1) * this.q; this.cv.width = Math.round(this.W * this.D); this.cv.height = Math.round(this.H * this.D); this.onResize?.(); }
  aim(x, y, z, k = 4) { this.want = { x, y, z, k }; if (k === 0) this.c = { x, y, z }; }
  sx(x) { return (x - this.W / 2) / this.c.z + this.c.x; } sy(y) { return (y - this.H / 2) / this.c.z + this.c.y; }
  px(x, y) { return [(x - this.c.x) * this.c.z + this.W / 2, (y - this.c.y) * this.c.z + this.H / 2]; }
  // sabit katman: dünya dikdörtgeni [x,y,w,h], p derinlik, on: ana tuvalin önünde mi, f: katmana özel kamera
  katman(ad, im, x, y, w, h, p = 1, o = {}) { this.sil(ad); im.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;max-width:none;width:${im.width}px;height:${im.height}px`; this.kutu[o.on ? 1 : 0].append(im); this.K.set(ad, { im, x, y, w, h, p, ...o }); return im; }
  sil(ad) { const k = this.K.get(ad); if (k) { k.im.remove(); this.K.delete(ad); } } temizle() { for (const a of [...this.K.keys()]) this.sil(a); }
  gok(renk) { this.kutu[0].style.background = renk; }
  yerles() { const { x, y, z } = this.c, a = this.shake * this.shake * 9; for (const k of this.K.values()) { if (k.sabit) { k.im.style.transform = `scale(${this.W / k.im.width},${this.H / k.im.height})`; continue; } const p = k.p, zz = k.kz ? k.kz(z) : z, ox = k.ox || 0, oy = k.oy || 0, L = (k.x - ox - (x - ox) * p) * zz + this.W / 2 + this.rx * a * p + (k.dx || 0) * zz, U = (k.y - oy - (y - oy) * (k.py ?? p)) * zz + this.H / 2 + this.ry * a * p; k.im.style.transform = `translate3d(${L.toFixed(2)}px,${U.toFixed(2)}px,0) scale(${((k.w * zz) / k.im.width).toFixed(5)},${((k.h * zz) / k.im.height).toFixed(5)})`; } }
  // küçük resim önbelleği: aynı karakter ve yazı her karede yeniden çizilmez
  kopya(ad, w, h, f) { this.kp ||= new Map(); const q = Math.round(Math.min(110, this.c.z * this.D * 1.15) / 12) * 12 || 12, a = ad + ':' + q; let c = this.kp.get(a); if (!c) { if (this.kp.size > 140) this.kp.clear(); c = layer(w * q, h * q, (g) => { g.scale(q, q); g.translate(w / 2, h / 2); f(g); }); this.kp.set(a, c); } this.g.drawImage(c, -w / 2, -h / 2, w, h); }
  // p: derinlik katsayısı (1 = oyun düzlemi, 0 = sabit)
  world(p = 1) { const { x, y, z } = this.c, D = this.D, s = z * D, a = this.shake * this.shake * 9 * D; this.g.setTransform(s, 0, 0, s, (this.W / 2) * D - x * p * s + this.rx * a * p, (this.H / 2) * D - y * p * s + this.ry * a * p); }
  screen() { this.g.setTransform(this.D, 0, 0, this.D, 0, 0); }
  burst(x, y, _z, n = 30, cols = ['#ff5a5f', '#3d9bff', '#ffc22e', '#3ecf7a'], sp = 9, size = 0.22, gr = 14) { for (let i = 0; i < n && this.parts.length < 170; i++) { const a = Math.random() * 6.283, v = sp * (0.25 + Math.random()); const t = 0.7 + Math.random() * 0.7; this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.5, s: size * (0.5 + Math.random()), c: cols[i % cols.length], g: gr, t, L: t, r: Math.random() * 6, w: (Math.random() - 0.5) * 14, k: 0 }); } }
  smoke(x, y, n, cols, size, life = 0.9, sp = 2, gr = -1.5) { for (let i = 0; i < n && this.parts.length < 170; i++) { const a = Math.random() * 6.283, v = sp * Math.random(), t = life * (0.6 + Math.random() * 0.6); this.parts.push({ x: x + Math.cos(a) * size * 0.3, y: y + Math.sin(a) * size * 0.3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: size * (0.6 + Math.random() * 0.7), c: cols[i % cols.length], g: gr, t, L: t, k: 1 }); } }
  say(x, y, txt, c = '#fff', s = 1.5) { this.parts.push({ x, y, vx: 0, vy: -2.6, g: 1.2, t: 1.5, L: 1.5, txt, c, s, k: 2 }); }
  drawParts() { const g = this.g; for (const p of this.parts) { const u = p.t / p.L; g.globalAlpha = p.k === 1 ? Math.min(0.85, u * 1.2) : Math.min(1, u * 2.2); g.fillStyle = p.c; if (p.k === 2) { g.font = `800 ${p.s}px "Outfit Variable",sans-serif`; g.textAlign = 'center'; g.save(); g.translate(p.x, p.y); this.kopya('y' + p.txt + p.c + p.s, p.txt.length * p.s * 0.75 + p.s, p.s * 1.8, (h) => { h.font = g.font; h.textAlign = 'center'; h.lineWidth = p.s * 0.16; h.strokeStyle = 'rgba(15,20,40,.75)'; h.lineJoin = 'round'; h.strokeText(p.txt, 0, p.s * 0.35); h.fillStyle = p.c; h.fillText(p.txt, 0, p.s * 0.35); }); g.restore(); } else if (p.k === 1) { g.beginPath(); g.arc(p.x, p.y, p.s * (1.35 - u * 0.75), 0, 7); g.fill(); } else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); g.restore(); } } g.globalAlpha = 1; }
  frame(dt) {
    this.T += dt; const w = this.want, k = 1 - Math.exp(-dt * w.k), c = this.c; c.x = lerp(c.x, w.x, k); c.y = lerp(c.y, w.y, k); c.z = Math.exp(lerp(Math.log(c.z), Math.log(w.z), k)); this.shake = Math.max(0, this.shake - dt * 1.7); this.rx = Math.random() - 0.5; this.ry = Math.random() - 0.5;
    this.parts = this.parts.filter((p) => { p.t -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.w) p.r += p.w * dt; if (p.k === 1) { p.vx *= 0.96; p.vy *= 0.96; } return p.t > 0; });
    this.screen(); this.g.clearRect(0, 0, this.W, this.H); this.draw?.(this.g, dt); this.yerles(); this.kl.kare();
  }
  dispose() { removeEventListener('resize', this.onR); this.kutu.forEach((d) => d.remove()); this.K.clear(); }
}
export const layer = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); f(c.getContext('2d'), c.width, c.height); return c; };
export const rng = (seed) => { let q = (seed * 48271 + 11) % 2147483647; return () => ((q = (q * 48271) % 2147483647) / 2147483647); };
