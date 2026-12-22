// Çizim: parlak çizgi film görünümü. Bloklar bir kez çizilip önbellekten basılır.
import { BOMB } from './sim.js';
const INK = '#33204a';
export const THEME = [
  { wall: '#ffb45e', wall2: '#ff9a3d', trim: '#fff0d0' }, { wall: '#7fdcae', wall2: '#52c48d', trim: '#f3ffe9' },
  { wall: '#ff9fb2', wall2: '#f57f98', trim: '#fff0f0' }, { wall: '#ffd95e', wall2: '#f5c033', trim: '#fff8dd' },
  { wall: '#8fc9ff', wall2: '#62aef5', trim: '#eef8ff' }, { wall: '#c3a4ff', wall2: '#a482f0', trim: '#f6efff' },
];
export const FXSKIN = [
  { fire: ['#fff3b0', '#ffd23f', '#ff8a2b', '#ff5130'], smoke: ['#e9dcc9', '#cdbda8'] },
  { fire: ['#fff', '#ffc4ea', '#ff7ac8', '#e84aa6'], smoke: ['#ffd9f0', '#ffb5e0'] },
  { fire: ['#fff', '#c4f4ff', '#5fd4ff', '#2f9cf0'], smoke: ['#dff6ff', '#b9e6fb'] },
  { fire: ['#fff', '#ffe14d', '#4de1a1', '#ff6a8a'], smoke: ['#fff3c4', '#ffe0ec'], confetti: true },
];
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; };
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
let cache = new Map(), cacheS = 0;
function sprite(b, S, crack) {
  if (cacheS !== S) { cache = new Map(); cacheS = S; }
  const key = [b.k || 'd', b.m, b.w.toFixed(2), b.h.toFixed(2), b.c, b.st, b.v, crack].join();
  let c = cache.get(key); if (c) return c;
  const pad = 0.3; c = cv((b.w + pad * 2) * S, (b.h + pad * 2) * S); const g = c.getContext('2d');
  g.scale(S, S); g.translate(b.w / 2 + pad, b.h / 2 + pad); g.lineJoin = 'round'; g.lineCap = 'round';
  paint(g, b); if (crack) cracks(g, b); cache.set(key, c); c.pad = pad; return c;
}
function cracks(g, b) {
  g.strokeStyle = 'rgba(40,20,60,.75)'; g.lineWidth = 0.05; g.beginPath(); const n = Math.max(1, Math.round(Math.max(b.w, b.h) / 1));
  for (let i = 0; i < n; i++) { const o = ((i + 0.5) / n - 0.5); let x = b.w > b.h ? o * b.w : -b.w / 2, y = b.w > b.h ? -b.h / 2 : o * b.h; g.moveTo(x, y); g.lineTo(x + 0.14, y + 0.12); g.lineTo(x + 0.06, y + 0.22); g.lineTo(x + 0.24, y + 0.32); } g.stroke();
}
function paint(g, b) {
  const { w, h } = b, x = -w / 2, y = -h / 2, th = THEME[b.c] || THEME[0]; g.lineWidth = 0.09; g.strokeStyle = INK;
  if (b.k === 'roof') {
    const tri = () => { g.beginPath(); g.moveTo(-w / 2, h / 2); g.lineTo(w / 2, h / 2); g.lineTo(0, -h / 2); g.closePath(); };
    tri(); g.save(); g.clip(); g.fillStyle = '#ee5a4a'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(110,20,40,.35)'; g.lineWidth = 0.06;
    for (let r = 0, yy = y + 0.1; yy < h / 2; yy += 0.38, r++) for (let xx = x - (r % 2) * 0.25; xx < w / 2; xx += 0.5) { g.beginPath(); g.arc(xx + 0.25, yy, 0.25, 0, Math.PI); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(0, y); g.lineTo(x, h / 2); g.lineTo(x + w * 0.22, h / 2); g.fill(); g.restore();
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(0, h * 0.12, Math.min(0.32, h * 0.2), 0, 7); g.fill(); g.lineWidth = 0.07; g.stroke(); g.lineWidth = 0.1; tri(); g.stroke(); return;
  }
  if (b.k === 'tank') {
    rr(g, x, y, w, h, 0.25); g.fillStyle = '#3fa9e8'; g.fill(); g.save(); g.clip(); g.fillStyle = '#6cc7f7'; g.fillRect(x, y, w * 0.28, h); g.fillStyle = '#2788c6'; g.fillRect(w / 2 - w * 0.15, y, w * 0.15, h); g.strokeStyle = 'rgba(20,50,110,.35)'; g.lineWidth = 0.07;
    for (let yy = y + h / 4; yy < h / 2 - 0.1; yy += h / 4) { g.beginPath(); g.moveTo(x, yy); g.lineTo(w / 2, yy); g.stroke(); } g.restore();
    g.fillStyle = '#fff'; const s = Math.min(h, w) * 0.24; g.beginPath(); g.moveTo(0, -s * 1.3); g.bezierCurveTo(s * 1.3, 0.1, s, s, 0, s); g.bezierCurveTo(-s, s, -s * 1.3, 0.1, 0, -s * 1.3); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.06; g.stroke();
    g.lineWidth = 0.1; rr(g, x, y, w, h, 0.25); g.stroke(); return;
  }
  if (b.k === 'panel') {
    rr(g, x, y, w, h, 0.08); g.fillStyle = th.wall; g.fill(); g.fillStyle = th.wall2; g.fillRect(x, h / 2 - 0.3, w, 0.3); g.strokeStyle = 'rgba(51,32,74,.55)'; g.lineWidth = 0.06; g.stroke(); g.strokeStyle = INK;
    if (b.st === 'door') {
      const dw = Math.min(1, w * 0.5); rr(g, -dw / 2, h / 2 - 1.6, dw, 1.6, 0.1); g.fillStyle = '#8a5a3c'; g.fill(); g.lineWidth = 0.08; g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(dw / 2 - 0.18, h / 2 - 0.75, 0.08, 0, 7); g.fill();
      const aw = w * 0.82, n = 5; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#fff' : '#ff5a6a'; g.beginPath(); g.moveTo(-aw / 2 + (i * aw) / n, y + 0.12); g.lineTo(-aw / 2 + ((i + 1) * aw) / n, y + 0.12); g.lineTo(-aw / 2 + ((i + 1) * aw) / n, y + 0.42); g.arc(-aw / 2 + ((i + 0.5) * aw) / n, y + 0.42, aw / n / 2, 0, Math.PI); g.fill(); } return;
    }
    const ww = Math.min(1.35, w * 0.66), wh = h * 0.52, wy = -h * 0.36; rr(g, -ww / 2, wy, ww, wh, 0.1); g.fillStyle = b.v === 2 ? '#ffe98a' : '#b8ecff'; g.fill(); g.save(); g.clip();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-ww / 2, wy + wh * 0.6); g.lineTo(-ww / 2 + ww * 0.5, wy); g.lineTo(-ww / 2 + ww * 0.75, wy); g.lineTo(-ww / 2, wy + wh * 0.9); g.fill();
    if (b.v === 0) { g.fillStyle = '#ff7b8c'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * ww / 2, wy); g.lineTo(s * 0.06, wy); g.quadraticCurveTo(s * ww * 0.22, wy + wh * 0.6, s * ww / 2, wy + wh * 0.8); g.fill(); } }
    if (b.v === 1) { g.fillStyle = '#4a3560'; g.beginPath(); g.ellipse(0.1, wy + wh, 0.24, 0.34, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0.1, wy + wh - 0.42, 0.19, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0.1 + s * 0.19, wy + wh - 0.45); g.lineTo(0.1 + s * 0.16, wy + wh - 0.72); g.lineTo(0.1 + s * 0.02, wy + wh - 0.58); g.fill(); g.fillStyle = '#ffe14d'; g.beginPath(); g.arc(0.1 + s * 0.08, wy + wh - 0.44, 0.04, 0, 7); g.fill(); g.fillStyle = '#4a3560'; } }
    g.restore(); g.strokeStyle = '#fff'; g.lineWidth = 0.1; rr(g, -ww / 2, wy, ww, wh, 0.1); g.stroke(); if (b.v !== 1) { g.beginPath(); g.moveTo(0, wy); g.lineTo(0, wy + wh); g.stroke(); }
    g.fillStyle = '#fff'; g.fillRect(-ww / 2 - 0.1, wy + wh, ww + 0.2, 0.13);
    if (b.v === 3) { g.fillStyle = '#c96f3a'; g.fillRect(-0.4, wy + wh - 0.02, 0.8, 0.24); for (let i = 0; i < 3; i++) { g.fillStyle = '#4fbf5d'; g.beginPath(); g.arc(-0.27 + i * 0.27, wy + wh - 0.1, 0.13, 0, 7); g.fill(); g.fillStyle = ['#ff5a7a', '#ffd23f', '#ff8ad0'][i]; g.beginPath(); g.arc(-0.27 + i * 0.27, wy + wh - 0.2, 0.09, 0, 7); g.fill(); } }
    return;
  }
  const r = b.k ? 0.07 : 0.12; rr(g, x, y, w, h, r); g.save(); g.clip();
  if (b.k === 'slab' && b.m !== 'conc') { g.fillStyle = th.trim; g.fillRect(x, y, w, h); g.fillStyle = b.m === 'wood' ? '#c98a4e' : th.wall2; g.fillRect(x, y + h * 0.5, w, h); }
  else if (b.m === 'wood') { g.fillStyle = '#c98a4e'; g.fillRect(x, y, w, h); g.fillStyle = '#e0a566'; g.fillRect(x, y, w * 0.3, h); g.strokeStyle = 'rgba(90,45,20,.45)'; g.lineWidth = 0.05; for (let yy = y + 0.3; yy < h / 2; yy += 0.55) { g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(0, yy + 0.18, w / 2, yy); g.stroke(); } }
  else if (b.m === 'brick') { g.fillStyle = '#d9694a'; g.fillRect(x, y, w, h); g.strokeStyle = '#ffd9bd'; g.lineWidth = 0.05; for (let i = 0, yy = y; yy < h / 2; yy += 0.23, i++) { g.beginPath(); g.moveTo(x, yy); g.lineTo(w / 2, yy); const o = i % 2 ? 0.1 : -0.1; g.moveTo(o, yy); g.lineTo(o, yy + 0.23); g.stroke(); } }
  else if (b.m === 'conc') { g.fillStyle = '#9aa3b5'; g.fillRect(x, y, w, h); g.fillStyle = '#b9c1d0'; if (w < h) g.fillRect(x, y, w * 0.3, h); else g.fillRect(x, y, w, h * 0.35); g.fillStyle = '#6d7690'; for (let i = 0; i < Math.max(w, h) * 2; i++) { const o = ((i * 0.37) % 1) - 0.5, q = ((i * 0.61) % 1) - 0.5; g.beginPath(); g.arc(o * w, q * h, 0.045, 0, 7); g.fill(); } if (w < h) { g.fillStyle = '#ffd23f'; for (const yy of [y + 0.12, h / 2 - 0.26]) g.fillRect(x, yy, w, 0.14); } }
  else { g.fillStyle = b.m === 'panel' ? th.wall : b.m === 'roof' ? '#ee5a4a' : b.m === 'tank' ? '#3fa9e8' : '#ccc'; g.fillRect(x, y, w, h); }
  g.restore(); rr(g, x, y, w, h, r); g.stroke();
}
export function bombIcon(g, type, s, delay) { // s: yarıçap
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = s * 0.16;
  if (type === 'dyn') {
    for (const o of [-0.62, 0.62, 0]) { rr(g, o * s - s * 0.33, -s * 0.8, s * 0.66, s * 1.7, s * 0.14); g.fillStyle = o ? '#e0303f' : '#ff5260'; g.fill(); g.stroke(); }
    g.fillStyle = '#ffd23f'; g.fillRect(-s * 0.98, -s * 0.2, s * 1.96, s * 0.4); g.strokeRect(-s * 0.98, -s * 0.2, s * 1.96, s * 0.4);
    g.beginPath(); g.moveTo(0, -s * 0.8); g.quadraticCurveTo(s * 0.1, -s * 1.4, s * 0.6, -s * 1.3); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(s * 0.68, -s * 1.32, s * 0.2, 0, 7); g.fill();
  } else {
    g.fillStyle = '#5a4a8a'; rr(g, -s * 0.25, -s * 1.25, s * 0.5, s * 0.4, s * 0.1); g.fill(); g.stroke();
    g.beginPath(); g.arc(0, 0, s, 0, 7); g.fillStyle = '#6a58b8'; g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.68, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = s * 0.1; g.stroke();
    g.fillStyle = INK; g.font = `800 ${s * 1.05}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(delay ? String(delay) : '?', 0, s * 0.1);
  }
  g.restore();
}
let bg = null, bgKey = '';
function background(W, H, gy, dpr) {
  const key = [W, H, gy | 0].join(); if (key === bgKey) return bg; bgKey = key; const m = 40; bg = cv((W + m * 2) * dpr, (H + m * 2) * dpr); bg.m = m;
  const g = bg.getContext('2d'); g.scale(dpr, dpr); g.translate(m, m); const s = g.createLinearGradient(0, 0, 0, gy); s.addColorStop(0, '#3fb4f0'); s.addColorStop(0.6, '#a5e6fb'); s.addColorStop(1, '#fff3cf'); g.fillStyle = s; g.fillRect(-m, -m, W + 2 * m, H + 2 * m);
  const sx = W * 0.82, sy = H * 0.17; g.save(); g.translate(sx, sy); g.fillStyle = 'rgba(255,255,220,.22)'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-26, -H); g.lineTo(26, -H); g.fill(); } g.fillStyle = '#ffe66b'; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.fillStyle = '#fff6b8'; g.beginPath(); g.arc(-6, -6, 21, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#8fd6e6'; g.beginPath(); g.moveTo(-m, gy); for (let x = -m; x <= W + m; x += 10) g.lineTo(x, gy - 110 - Math.sin(x * 0.011) * 38 - Math.sin(x * 0.027 + 2) * 16); g.lineTo(W + m, gy); g.fill();
  let q = 5; const R = () => ((q = (q * 16807) % 2147483647) / 2147483647); for (let x = -m; x < W + m;) { const w = 26 + R() * 30, h = 34 + R() * 62; g.fillStyle = ['#a9c9ec', '#b9bdeb', '#9fd3dc'][Math.floor(R() * 3)]; g.fillRect(x, gy - h - 12, w, h + 20); if (R() > 0.5) { g.beginPath(); g.moveTo(x - 3, gy - h - 12); g.lineTo(x + w / 2, gy - h - 30); g.lineTo(x + w + 3, gy - h - 12); g.fill(); } g.fillStyle = 'rgba(255,255,255,.4)'; for (let yy = gy - h; yy < gy - 24; yy += 14) for (let xx = x + 6; xx < x + w - 8; xx += 11) g.fillRect(xx, yy, 5, 7); x += w + 2; }
  g.fillStyle = '#74cf7c'; g.beginPath(); g.moveTo(-m, gy + 70); for (let x = -m; x <= W + m; x += 8) g.lineTo(x, gy - 20 - Math.sin(x * 0.02 + 1) * 9); g.lineTo(W + m, gy + 70); g.fill();
  for (let i = 0; i < 9; i++) { const x = (i + 0.3) * (W / 8), r = 12 + R() * 9, y = gy - 16; g.fillStyle = '#8a5a3c'; g.fillRect(x - 3, y - 4, 6, 20); g.fillStyle = i % 2 ? '#3fae63' : '#57c46e'; g.beginPath(); g.arc(x, y - r, r, 0, 7); g.arc(x - r * 0.7, y - r * 0.4, r * 0.7, 0, 7); g.arc(x + r * 0.7, y - r * 0.4, r * 0.7, 0, 7); g.fill(); }
  return bg;
}
function cloud(g, x, y, s) { g.beginPath(); g.arc(x, y, 18 * s, 0, 7); g.arc(x + 22 * s, y - 9 * s, 24 * s, 0, 7); g.arc(x + 48 * s, y, 19 * s, 0, 7); g.rect(x, y, 48 * s, 18 * s); g.fill(); }
const puff = {};
function puffOf(c) { if (puff[c]) return puff[c]; const p = cv(64, 64), g = p.getContext('2d'); g.fillStyle = c; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(24, 23, 15, 0, 7); g.fill(); return (puff[c] = p); }

export class View {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.parts = []; this.words = []; this.shake = 0; this.flash = 0; this.zoom = 1; this.zt = 1; this.fx = 0; this.fy = 0; this.time = 0; this.skin = 0; this.resize(); }
  resize() { this.dpr = Math.min(2, window.devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; this.c.width = this.W * this.dpr; this.c.height = this.H * this.dpr; }
  fit(level, H, top, bottom) {
    let a = 1e9, b = -1e9; for (const o of [...level.blocks, ...(level.neighbors || [])]) { a = Math.min(a, o.x - o.w / 2); b = Math.max(b, o.x + o.w / 2); }
    a -= 0.9; b += 0.9; const need = Math.max(8.6, b - a); this.cx = (a + b) / 2; this.gy = this.H - bottom;
    this.S = Math.min(this.W / need, (this.gy - top) / (H + 0.6)); this.parts = []; this.words = []; this.zoom = this.zt = 1; this.fx = this.cx; this.fy = H / 2; this.shake = this.flash = 0;
  }
  sx(x) { return this.W / 2 + (x - this.cx) * this.S; } sy(y) { return this.gy - y * this.S; }
  wx(px) { return (px - this.W / 2) / this.S + this.cx; } wy(py) { return (this.gy - py) / this.S; }
  add(p) { if (this.parts.length < 240) this.parts.push(p); }
  boom(e) {
    const sk = FXSKIN[this.skin], big = e.type === 'timed', n = big ? 20 : 14; this.shake = big ? 1 : 0.75; this.flash = 0.7;
    this.words.push({ x: e.x, y: e.y + 0.9, t: 0, w: big ? 'GÜÜM!' : 'BUM!', r: (Math.random() - 0.5) * 0.4 }); this.parts.unshift({ k: 'star', x: e.x, y: e.y, t: 0, l: 0.38, s: big ? 3.4 : 2.6 });
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 2 + Math.random() * 7; this.add({ k: 'fire', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1.5, t: 0, l: 0.35 + Math.random() * 0.45, s: 0.35 + Math.random() * 0.55, c: sk.fire[i % 4], g: -1 }); }
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 1 + Math.random() * 4; this.add({ k: 'puff', x: e.x, y: e.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, t: -0.08, l: 1 + Math.random(), s: 0.5 + Math.random() * 0.7, c: sk.smoke[i % 2], g: -0.7 }); }
    if (sk.confetti) for (let i = 0; i < 40; i++) this.confetti(e.x, e.y);
  }
  confetti(x, y) { const a = Math.random() * 6.3, v = 4 + Math.random() * 9; this.add({ k: 'conf', x, y, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v + 3, t: 0, l: 1.8 + Math.random(), s: 0.12 + Math.random() * 0.1, c: ['#ff5a7a', '#ffd23f', '#4de1a1', '#5fb4ff', '#c58aff'][Math.floor(Math.random() * 5)], g: 7, a: Math.random() * 6 }); }
  dust(x, y, n, s = 1) { const sm = FXSKIN[this.skin].smoke; for (let i = 0; i < n; i++) this.add({ k: 'puff', x: x + (Math.random() - 0.5) * 1.6, y: y + 0.2, vx: (Math.random() - 0.5) * 5, vy: Math.random() * 1.6, t: 0, l: 0.7 + Math.random() * 0.9, s: (0.3 + Math.random() * 0.5) * s, c: sm[i % 2], g: -0.4 }); }
  chips(e) { const c = e.m === 'panel' ? '#d6f6ff' : e.m === 'wood' ? '#c98a4e' : e.m === 'conc' ? '#aab2c4' : e.m === 'tank' ? '#6cc7f7' : '#e07a58'; for (let i = 0; i < 4; i++) this.add({ k: 'chip', x: e.x + (Math.random() - 0.5) * e.w, y: e.y + (Math.random() - 0.5) * e.h, vx: (Math.random() - 0.5) * 7, vy: Math.random() * 5, t: 0, l: 0.5 + Math.random() * 0.4, s: 0.1 + Math.random() * 0.1, c, g: 14, a: Math.random() * 6 }); this.dust(e.x, e.y, e.m === 'panel' ? 1 : 2, 0.9); if (e.m === 'tank') for (let i = 0; i < 26; i++) this.add({ k: 'fire', x: e.x, y: e.y, vx: (Math.random() - 0.5) * 12, vy: Math.random() * 8, t: 0, l: 0.8 + Math.random() * 0.5, s: 0.16 + Math.random() * 0.2, c: i % 2 ? '#5fd0ff' : '#c4f1ff', g: 13 }); }
  update(dt) {
    this.time += dt; this.shake = Math.max(0, this.shake - dt * 1.5); this.flash = Math.max(0, this.flash - dt * 4); this.zoom += (this.zt - this.zoom) * Math.min(1, dt * 5);
    this.parts = this.parts.filter((p) => { p.t += dt; if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= (p.g || 0) * dt; const d = Math.exp(-dt * (p.k === 'puff' || p.k === 'fire' ? 2.6 : 0.6)); p.vx *= d; if (p.k !== 'chip') p.vy *= d; if (p.y < 0.08) { p.y = 0.08; p.vy *= -0.3; } } return p.t < p.l; });
    this.words = this.words.filter((w) => (w.t += dt) < 0.9);
  }
  // sim: fizik, k: adımlar arası oran, ui: {ghost, hint, stage}
  draw(sim, k, ui) {
    const { g, W, H, S, dpr } = this; g.setTransform(dpr, 0, 0, dpr, 0, 0); const sh = this.shake * this.shake * 13, ox = Math.sin(this.time * 71) * sh, oy = Math.cos(this.time * 83) * sh;
    const b = background(W, H, this.gy, dpr); g.drawImage(b, -b.m + ox * 0.3, -b.m + oy * 0.3, b.width / dpr, b.height / dpr);
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) cloud(g, ((this.time * (5 + i * 3) + i * W * 0.45) % (W + 160)) - 100, H * (0.13 + i * 0.09), 0.75 + i * 0.2);
    g.save(); if (this.zoom !== 1 || sh) { const px = this.sx(this.fx), py = this.sy(this.fy); g.translate(px + ox, py + oy); g.scale(this.zoom, this.zoom); g.translate(-px, -py); }
    // zemin
    const gy = this.gy; g.fillStyle = '#58b85f'; g.fillRect(-W, gy, W * 3, 14); g.fillStyle = '#7ede78'; g.fillRect(-W, gy, W * 3, 6); g.fillStyle = '#b9814f'; g.fillRect(-W, gy + 14, W * 3, H); g.fillStyle = '#a06d40'; for (let i = -4; i < 24; i++) { g.beginPath(); g.ellipse((i * 57) % (W * 1.4), gy + 34 + ((i * 41) % 90 + 90) % 90, 9, 5, 0, 0, 7); g.fill(); }
    if (ui.level) this.lines(ui);
    for (const n of sim.neighbors) this.neighbor(n);
    const lerp = (o) => { const p = o.body.getPosition(); return [o.px + (p.x - o.px) * k, o.py + (p.y - o.py) * k, o.pa + (o.body.getAngle() - o.pa) * k]; };
    const hot = new Set(); const mark = (m) => { if (!sim.live) for (const q of sim.affected(m.type, m.x, m.y)) hot.add(q); }; sim.bombs.forEach(mark); if (ui.ghost?.ok) mark(ui.ghost);
    const spr = Math.round(S * dpr), order = { panel: 0, slab: 2, col: 1 };
    if (!sim.sorted || sim.sortedN !== sim.blocks.length) { sim.sorted = [...sim.blocks].sort((p, q) => (order[p.k] ?? 3) - (order[q.k] ?? 3)); sim.sortedN = sim.blocks.length; }
    const put = (o, fade = 1) => { const [x, y, a] = lerp(o), c = sprite(o, spr, o.hit && o.k ? 1 : 0), w = c.width / spr * S, h = c.height / spr * S; g.save(); g.translate(this.sx(x), this.sy(y)); if (a) g.rotate(-a); if (fade < 1) g.scale(fade, fade); g.drawImage(c, -w / 2, -h / 2, w, h); if (hot.has(o)) { g.globalAlpha = 0.35 + 0.25 * Math.sin(this.time * 9); g.fillStyle = '#ff2f4e'; if (o.k === 'roof') { g.beginPath(); g.moveTo(-o.w * S / 2, o.h * S / 2); g.lineTo(o.w * S / 2, o.h * S / 2); g.lineTo(0, -o.h * S / 2); g.fill(); } else g.fillRect(-o.w * S / 2, -o.h * S / 2, o.w * S, o.h * S); } g.restore(); };
    for (const o of sim.sorted) if (!o.gone) put(o); for (const d of sim.debris) put(d, Math.min(1, d.life * 2));
    const bs = Math.max(15, 0.42 * S);
    const bomb = (m, ghost) => { const x = this.sx(m.x), y = this.sy(m.y), R = BOMB[m.type].cut * S; g.save(); if (!sim.live) { g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = ghost && !m.ok ? 'rgba(90,90,110,.2)' : 'rgba(255,70,80,.18)'; g.fill(); g.setLineDash([6, 5]); g.lineDashOffset = -this.time * 20; g.lineWidth = 2.5; g.strokeStyle = ghost && !m.ok ? '#667' : '#ff2f4e'; g.stroke(); g.setLineDash([]); } g.translate(x, y); const p = sim.live ? 1 + 0.18 * Math.abs(Math.sin(this.time * 18)) : 1 + 0.05 * Math.sin(this.time * 5); g.scale(p, p); if (ghost && !m.ok) g.globalAlpha = 0.6; bombIcon(g, m.type, ghost ? bs * 1.15 : bs, sim.live ? Math.max(1, Math.ceil(m.delay - sim.t)) : m.delay); g.restore(); };
    if (ui.hint && !sim.live) for (const h of ui.hint) { const x = this.sx(h[1]), y = this.sy(h[2]), r = 16 + 5 * Math.sin(this.time * 6); g.lineWidth = 7; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = h[0] === 'dyn' ? '#19b85a' : '#6a58b8'; g.stroke(); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke(); }
    for (const m of sim.bombs) if (!m.dead) bomb(m); if (ui.ghost) bomb(ui.ghost, true);
    for (const p of this.parts) {
      if (p.t < 0) continue; const q = p.t / p.l, x = this.sx(p.x), y = this.sy(p.y);
      if (p.k === 'star') { const r = p.s * S * Math.min(1, q * 4) * (1 - q * 0.3); g.globalAlpha = 1 - q * q; for (const [m, c] of [[1, '#ff7a2b'], [0.72, '#ffd23f'], [0.42, '#fff']]) { g.fillStyle = this.skin && m < 1 && m > 0.5 ? FXSKIN[this.skin].fire[1] : this.skin && m === 1 ? FXSKIN[this.skin].fire[2] : c; g.beginPath(); for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283 + 0.2, l = r * m * (i % 2 ? 0.58 : 1); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.fill(); } g.globalAlpha = 1; }
      else if (p.k === 'puff' || p.k === 'fire') { const s = p.s * S * (p.k === 'puff' ? 1 + q * 1.3 : 1 - q * 0.7); g.globalAlpha = p.k === 'puff' ? 0.85 * (1 - q) : 1 - q * q; g.drawImage(puffOf(p.c), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; }
      else { const s = p.s * S; g.save(); g.translate(x, y); g.rotate(p.a + p.t * 9); if (p.k === 'conf') g.scale(1, Math.cos(p.t * 11)); g.globalAlpha = Math.min(1, (1 - q) * 3); g.fillStyle = p.c; g.fillRect(-s, -s * 0.6, s * 2, s * 1.2); g.restore(); }
    }
    for (const w of this.words) { const q = w.t / 0.9, s = Math.min(1, w.t * 9) * (1 + q * 0.15); g.save(); g.translate(Math.max(80, Math.min(W - 80, this.sx(w.x))), this.sy(w.y) - 40 - q * 30); g.rotate(w.r); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - q) * 3); g.font = '800 56px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = INK; g.strokeText(w.w, 0, 0); g.lineWidth = 0; g.fillStyle = '#ffe14d'; g.fillText(w.w, 0, 0); g.restore(); }
    g.restore();
    if (this.flash > 0) { g.fillStyle = `rgba(255,255,255,${this.flash * 0.6})`; g.fillRect(0, 0, W, H); }
  }
  lines(ui) {
    const g = this.g, W = this.W, L = ui.level, y = this.sy(L.line), ok = ui.h <= L.line;
    const dash = (yy, c, w) => { g.lineWidth = w + 4; g.strokeStyle = 'rgba(255,255,255,.75)'; g.setLineDash([]); g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); g.lineWidth = w; g.strokeStyle = c; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); g.setLineDash([]); };
    g.fillStyle = ok ? 'rgba(80,220,120,.13)' : 'rgba(255,70,90,.07)'; g.fillRect(0, 0, W, y);
    if (!L.neighbors?.length) dash(this.sy(L.gold), '#f0a800', 3); dash(y, ok ? '#19b85a' : '#ff3b55', 5);
    if (ui.live) { const hy = this.sy(ui.h); g.font = '800 18px "Baloo 2",sans-serif'; g.textAlign = 'right'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#fff'; const s = ui.h.toFixed(1) + ' m'; g.strokeText(s, W - 30, hy + 6); g.fillStyle = ok ? '#0e9a48' : '#e02440'; g.fillText(s, W - 30, hy + 6); g.beginPath(); g.moveTo(W, hy - 9); g.lineTo(W - 22, hy); g.lineTo(W, hy + 9); g.fill(); }
  }
  neighbor(n) {
    const g = this.g, S = this.S, w = n.w, h = n.h; g.save(); g.translate(this.sx(n.x), this.gy); if (n.broken) g.rotate(0.05); g.scale(S, -S); g.scale(1, -1); g.lineJoin = 'round'; g.lineWidth = 0.09; g.strokeStyle = INK;
    rr(g, -w / 2, -h, w, h, 0.1); g.fillStyle = n.st === 'tea' ? '#ffe9b8' : '#ffc6d9'; g.fill(); g.stroke();
    const f = n.broken ? 'sad' : 'happy'; for (const s of [-1, 1]) { rr(g, s * w * 0.24 - 0.33, -h + 0.75, 0.66, 0.72, 0.14); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 0.07; g.stroke(); g.fillStyle = INK; if (f === 'sad') { g.beginPath(); for (const q of [-1, 1]) { g.moveTo(s * w * 0.24 - 0.16, -h + 1.11 - 0.16 * q); g.lineTo(s * w * 0.24 + 0.16, -h + 1.11 + 0.16 * q); } g.stroke(); } else { g.beginPath(); g.arc(s * w * 0.24 + Math.sin(this.time) * 0.09, -h + 1.13, 0.17, 0, 7); g.fill(); } }
    g.beginPath(); if (f === 'sad') g.arc(0, -h + 2.1, 0.3, Math.PI * 1.15, Math.PI * 1.85); else g.arc(0, -h + 1.6, 0.36, 0.25, Math.PI - 0.25); g.lineWidth = 0.1; g.stroke();
    if (n.st === 'tea') { const a = w + 0.3, k = 6; for (let i = 0; i < k; i++) { g.fillStyle = i % 2 ? '#fff' : '#e8434f'; g.beginPath(); g.moveTo(-a / 2 + i * a / k, -h - 0.05); g.lineTo(-a / 2 + (i + 1) * a / k, -h - 0.05); g.lineTo(-a / 2 + (i + 1) * a / k, -h + 0.38); g.arc(-a / 2 + (i + 0.5) * a / k, -h + 0.38, a / k / 2, 0, Math.PI); g.fill(); } g.lineWidth = 0.08; g.strokeRect(-a / 2, -h - 0.05, a, 0.43); rr(g, -0.95, -h - 0.85, 1.9, 0.75, 0.14); g.fillStyle = '#e8434f'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '800 .62px "Baloo 2",sans-serif'; g.textAlign = 'center'; g.fillText('ÇAY', 0, -h - 0.27); }
    else { g.beginPath(); g.moveTo(-w / 2 - 0.3, -h); g.lineTo(0, -h - 1.1); g.lineTo(w / 2 + 0.3, -h); g.closePath(); g.fillStyle = '#5b8def'; g.fill(); g.stroke(); }
    if (n.broken) { g.lineWidth = 0.07; g.beginPath(); g.moveTo(-w * 0.1, -h); g.lineTo(0.1, -h + 0.5); g.lineTo(-0.15, -h + 0.9); g.lineTo(0.2, -h + 1.5); g.stroke(); }
    g.restore();
  }
}
