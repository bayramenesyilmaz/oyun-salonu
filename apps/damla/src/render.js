// Damla çizimi: toprak kesiti, su/lav, Filiz, çiçekler, efektler.
import { GW, GH, E, DIRT, ROCK, WATER, LAVA, STEAM, STONE, SAND, ICE, MOSS } from './sim.js';
import { WORLDS } from './levels.js';

let off = null, offCtx = null, img = null;
const P = [];
export function resetFx() { P.length = 0; }

export function computeView(w, h, dpr) {
  const top = 112, bot = 20, band = h - top - bot;
  const s = Math.min(w / GW, band / GH);
  return { w, h, dpr, s, ox: (w - GW * s) / 2, oy: top + (band - GH * s) / 2 };
}

function lerp(a, b, t) { return a + (b - a) * t; }

export function drawWorld(ctx, W, view, T) {
  if (!off) { off = document.createElement('canvas'); off.width = GW; off.height = GH; offCtx = off.getContext('2d'); img = offCtx.createImageData(GW, GH); }
  const d = img.data, g = W.g, tone = W.tone, wd = WORLDS[W.L.w];
  const [d0, d1] = wd.dirt, tt = T * 3;
  for (let y = 0; y < GH; y++) {
    const depth = y / GH;
    for (let x = 0; x < GW; x++) {
      const i = y * GW + x, v = g[i], n = tone[i] / 255, o = i * 4;
      let r, gg, b, a = 255;
      if (v === E) { r = lerp(58, 30, depth); gg = lerp(36, 20, depth); b = lerp(28, 18, depth); }
      else if (v === DIRT) {
        const up = y > 0 ? g[i - GW] : DIRT, rim = up === E || (x > 0 && g[i - 1] === E) || (x < GW - 1 && g[i + 1] === E) || (y < GH - 1 && g[i + GW] === E);
        const k = depth * 0.8 + n * 0.25;
        r = lerp(d0[0], d1[0], k); gg = lerp(d0[1], d1[1], k); b = lerp(d0[2], d1[2], k);
        if (tone[i] > 252) { r = 120; gg = 110; b = 104; }
        if (rim) { r *= 0.72; gg *= 0.72; b *= 0.72; }
        if (y < 5) { r = 86 + n * 30; gg = 170 + n * 30; b = 70; } // çimen
      } else if (v === ROCK) { const k = 0.75 + n * 0.25; r = 112 * k; gg = 116 * k; b = 132 * k; }
      else if (v === STONE) { const k = 0.7 + n * 0.3; r = 70 * k; gg = 70 * k; b = 80 * k; }
      else if (v === WATER) {
        const surf = y > 0 && g[i - GW] === E, sh = Math.sin(tt + x * 0.35 + y * 0.2) * 0.5 + 0.5;
        r = 50 + sh * 20; gg = 140 + sh * 25; b = 240; if (surf) { r = 170; gg = 220; b = 255; }
      } else if (v === LAVA) { const sh = Math.sin(T * 4 + x * 0.4 + y * 0.3 + n * 4) * 0.5 + 0.5; r = 255; gg = 90 + sh * 110; b = 20 + sh * 20; }
      else if (v === STEAM) { r = 235; gg = 240; b = 245; a = 150; }
      else if (v === SAND) { const k = 0.85 + n * 0.15; r = 236 * k; gg = 204 * k; b = 120 * k; }
      else if (v === ICE) { const k = 0.9 + n * 0.1; r = 190 * k; gg = 236 * k; b = 255 * k; if ((x + y) % 9 === 0) { r = gg = b = 255; } }
      else if (v === MOSS) { const k = 0.8 + n * 0.2; r = 70 * k; gg = 170 * k; b = 80 * k; }
      d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = a;
    }
  }
  offCtx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(off, view.ox, view.oy, GW * view.s, GH * view.s);
}

export function drawSky(ctx, view, w) {
  const wd = w;
  const g = ctx.createLinearGradient(0, 0, 0, view.oy + 10); g.addColorStop(0, wd.sky[0]); g.addColorStop(1, wd.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.oy + 2);
  ctx.fillStyle = '#2b1c14'; ctx.fillRect(0, view.oy + 1, view.w, view.h);
}

const X = (v, x) => v.ox + (x + 0.5) * v.s, Y = (v, y) => v.oy + (y + 0.5) * v.s;

export function drawFlower(ctx, v, f, T) {
  const x = X(v, f.x), y = Y(v, f.y), s = v.s;
  if (f.burnt) { ctx.fillStyle = '#3a3030'; ctx.beginPath(); ctx.arc(x, y, 3 * s, 0, 7); ctx.fill(); return; }
  if (!f.bt && f.bloom) f.bt = T;
  const k = f.bloom ? Math.min(1, (T - f.bt) / 0.6) : 0;
  ctx.strokeStyle = '#3c9a4a'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(x, y + 4 * s); ctx.lineTo(x, y); ctx.stroke();
  if (!f.bloom) {
    const p = 1 + Math.sin(T * 3 + f.x) * 0.08;
    ctx.fillStyle = '#ff8fb1'; ctx.beginPath(); ctx.ellipse(x, y - 1 * s, 2 * s * p, 2.8 * s * p, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.ellipse(x - 1.4 * s, y + 0.5 * s, 1.2 * s, 2 * s, -0.6, 0, 7); ctx.ellipse(x + 1.4 * s, y + 0.5 * s, 1.2 * s, 2 * s, 0.6, 0, 7); ctx.fill();
    return;
  }
  const r = (2 + 2.6 * k) * s, rot = T * 0.6;
  ctx.fillStyle = '#ff5c8a';
  for (let i = 0; i < 6; i++) { const a = rot + (i * Math.PI) / 3; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.75, y - s + Math.sin(a) * r * 0.75, r * 0.55, r * 0.35, a, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(x, y - s, r * 0.42, 0, 7); ctx.fill();
}

export function drawFiliz(ctx, v, W, T, mood) {
  const G = W.goal, cx = X(v, G.x + G.w / 2 - 0.5), by = Y(v, G.y + G.h), s = v.s;
  const fill = Math.min(1, W.got / W.need), drink = W.drink > 0;
  const bounce = mood === 'win' ? Math.abs(Math.sin(T * 8)) * 3 * s : drink ? Math.sin(T * 30) * 0.4 * s : 0;
  ctx.save(); ctx.translate(cx, by - bounce);
  // saksı
  const pw = 11 * s, ph = 9 * s;
  ctx.fillStyle = '#d9714a'; ctx.beginPath(); ctx.moveTo(-pw, -ph); ctx.lineTo(pw, -ph); ctx.lineTo(pw * 0.78, 0); ctx.lineTo(-pw * 0.78, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b4553a'; ctx.fillRect(-pw * 1.08, -ph - 2 * s, pw * 2.16, 2.6 * s);
  // yüz
  const blink = Math.sin(T * 1.3) > 0.97;
  ctx.fillStyle = '#2b1f1a';
  if (mood === 'fail') { ctx.lineWidth = 0.8 * s; ctx.strokeStyle = '#2b1f1a'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 4 * s - 1.2 * s, -ph * 0.62 - 1.2 * s); ctx.lineTo(sx * 4 * s + 1.2 * s, -ph * 0.62 + 1.2 * s); ctx.moveTo(sx * 4 * s + 1.2 * s, -ph * 0.62 - 1.2 * s); ctx.lineTo(sx * 4 * s - 1.2 * s, -ph * 0.62 + 1.2 * s); ctx.stroke(); } }
  else for (const sx of [-1, 1]) { ctx.beginPath(); if (blink) ctx.fillRect(sx * 4 * s - 1.3 * s, -ph * 0.62, 2.6 * s, 0.6 * s); else ctx.arc(sx * 4 * s, -ph * 0.62, 1.4 * s, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ff9db0'; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(-6.5 * s, -ph * 0.4, 1.4 * s, 0, 7); ctx.arc(6.5 * s, -ph * 0.4, 1.4 * s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#2b1f1a'; ctx.beginPath();
  if (drink || mood === 'win') ctx.ellipse(0, -ph * 0.3, 1.8 * s, (drink ? 1.6 : 1.2) * s, 0, 0, 7);
  else if (mood === 'fail') { ctx.arc(0, -ph * 0.2, 1.6 * s, Math.PI, 0); }
  else ctx.arc(0, -ph * 0.38, 1.4 * s, 0.1, Math.PI - 0.1);
  ctx.fill();
  // filiz: dolulukla büyür
  const sh = (4 + fill * 9) * s, sway = Math.sin(T * 2) * 0.12;
  ctx.strokeStyle = '#3c9a4a'; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(0, -ph - 2 * s); ctx.quadraticCurveTo(sway * 10 * s, -ph - sh * 0.6, sway * 6 * s, -ph - sh); ctx.stroke();
  ctx.fillStyle = '#5cc45a';
  const leaf = (lx, ly, a, sz) => { ctx.save(); ctx.translate(lx, ly); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(sz * 0.9, 0, sz, sz * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); };
  leaf(sway * 6 * s, -ph - sh, -0.5 + sway, (2.6 + fill * 2) * s);
  leaf(sway * 6 * s, -ph - sh, Math.PI + 0.5 + sway, (2.6 + fill * 2) * s);
  if (fill > 0.5) leaf(sway * 3 * s, -ph - sh * 0.5, -0.2, 2.2 * s);
  if (mood === 'win') { ctx.fillStyle = '#ff5c8a'; for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5 + T; ctx.beginPath(); ctx.arc(sway * 6 * s + Math.cos(a) * 2.2 * s, -ph - sh - 2 * s + Math.sin(a) * 2.2 * s, 1.5 * s, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(sway * 6 * s, -ph - sh - 2 * s, 1.3 * s, 0, 7); ctx.fill(); }
  ctx.restore();
}

export function spawn(k, x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = 20 + Math.random() * 60;
    P.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (k === 'dirt' ? 30 : 10), t: 0, T: 0.4 + Math.random() * 0.4 });
  }
}
export function drawFx(ctx, v, dt) {
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.t += dt; if (p.t > p.T) { P.splice(i, 1); continue; }
    p.vy += (p.k === 'steam' ? -60 : p.k === 'petal' ? 40 : 160) * dt; if (p.k === 'petal') { p.T = Math.max(p.T, 2.5); p.vx = Math.sin(p.t * 3 + p.y) * 30; } p.x += p.vx * dt / 10; p.y += p.vy * dt / 10;
    const k = p.t / p.T, sx = X(v, p.x), sy = Y(v, p.y);
    ctx.globalAlpha = 1 - k;
    if (p.k === 'dirt') { ctx.fillStyle = '#7a5032'; ctx.fillRect(sx, sy, v.s * 1.2, v.s * 1.2); }
    else if (p.k === 'spark') { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(sx, sy, v.s * 0.9, 0, 7); ctx.fill(); }
    else if (p.k === 'petal') { ctx.fillStyle = '#ff8fb1'; ctx.beginPath(); ctx.ellipse(sx, sy, v.s, v.s * 0.6, p.t * 5, 0, 7); ctx.fill(); }
    else if (p.k === 'drop') { ctx.fillStyle = '#7ec8ff'; ctx.beginPath(); ctx.arc(sx, sy, v.s * 0.9, 0, 7); ctx.fill(); }
    else if (p.k === 'steam') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, v.s * (1 + k * 2), 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}

export function drawHand(ctx, v, sol, T) {
  const s = sol[0], p = Array.isArray(s) ? s : s.p; if (p.length < 2) return;
  let tot = 0; const seg = []; for (let i = 0; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); seg.push(l); tot += l; }
  let d = ((T * 40) % (tot + 40)); if (d > tot) d = tot;
  let i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
  const f = Math.min(1, d / seg[i]), x = X(v, p[i][0] + (p[i + 1][0] - p[i][0]) * f), y = Y(v, p[i][1] + (p[i + 1][1] - p[i][1]) * f);
  ctx.save(); ctx.translate(x + 8, y + 10); ctx.rotate(-0.5); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1d4e89'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-8, -24, 16, 34, 8) : ctx.rect(-8, -24, 16, 34); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-16, 2, 32, 28, 10) : ctx.rect(-16, 2, 32, 28); ctx.fill(); ctx.stroke(); ctx.restore();
}
export function drawHint(ctx, v, sol, T) {
  ctx.save(); ctx.setLineDash([v.s * 2, v.s * 2.5]); ctx.lineDashOffset = -T * 20; ctx.lineWidth = v.s * 2.2; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineCap = 'round';
  for (const s of sol) { const p = Array.isArray(s) ? s : s.p; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(X(v, x), Y(v, y)) : ctx.moveTo(X(v, x), Y(v, y)))); ctx.stroke(); }
  ctx.restore();
}

// Ulu Ağaç: toplam yıldıza göre büyür
export function drawTree(ctx, w, h, starsN, max, T) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fd3ff'); g.addColorStop(0.7, '#d9f4ff'); g.addColorStop(1, '#eaf9ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (const [x, y, r] of [[0.15, 0.12, 30], [0.8, 0.2, 38], [0.5, 0.08, 24]]) { const cx = (x * w + T * 6) % (w + 80) - 40; ctx.beginPath(); ctx.ellipse(cx, y * h, r * 1.8, r * 0.7, 0, 0, 7); ctx.fill(); }
  const gy = h * 0.78;
  ctx.fillStyle = '#86d16f'; ctx.beginPath(); ctx.moveTo(0, gy); ctx.quadraticCurveTo(w / 2, gy - 30, w, gy); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, gy + 18, w, h);
  ctx.fillStyle = '#6b4226'; for (let i = 0; i < 40; i++) { const x = (i * 97) % w, y = gy + 30 + ((i * 53) % Math.max(10, h - gy - 30)); ctx.fillRect(x, y, 3, 3); }
  const k = max ? starsN / max : 0, cx = w / 2, base = gy - 8;
  const th = h * 0.16 + k * h * 0.3, tw = 16 + k * 26;
  ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(cx - tw, base); ctx.quadraticCurveTo(cx - tw * 0.4, base - th * 0.5, cx - tw * 0.35, base - th); ctx.lineTo(cx + tw * 0.35, base - th); ctx.quadraticCurveTo(cx + tw * 0.4, base - th * 0.5, cx + tw, base); ctx.fill();
  // kökler
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4 + k * 4; ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * tw * 0.6, base); ctx.quadraticCurveTo(cx + s * tw * 2, base + 10, cx + s * tw * 3, base + 34); ctx.stroke(); }
  // dallar ve yapraklar
  const n = 3 + Math.floor(k * 9), top = base - th;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + ((i / Math.max(1, n - 1)) - 0.5) * 2.2, len = 30 + k * 90 * (0.6 + ((i * 37) % 10) / 25);
    const bx = cx + Math.cos(a) * len, by = top + 10 + Math.sin(a) * len * 0.8;
    ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 3 + k * 5; ctx.beginPath(); ctx.moveTo(cx, top + 14); ctx.quadraticCurveTo((cx + bx) / 2, top - 10, bx, by); ctx.stroke();
  }
  const leaves = 7 + Math.floor(k * 30);
  for (let i = 0; i < leaves; i++) {
    const a = (i * 2.399) % (Math.PI * 2), rr = (0.3 + ((i * 41) % 70) / 100) * (55 + k * 100);
    const lx = cx + Math.cos(a) * rr, ly = top - 6 + Math.sin(a) * rr * 0.62;
    const gk = Math.min(1, k * 4 + (i / leaves) * 0.2), dry = [176, 150, 112], wet = i % 3 ? [76, 175, 80] : [102, 201, 90];
    ctx.fillStyle = `rgb(${Math.round(dry[0] + (wet[0] - dry[0]) * gk)},${Math.round(dry[1] + (wet[1] - dry[1]) * gk)},${Math.round(dry[2] + (wet[2] - dry[2]) * gk)})`;
    ctx.beginPath(); ctx.arc(lx, ly + Math.sin(T * 1.5 + i) * 1.5, 22 + k * 16, 0, 7); ctx.fill();
  }
  const flowers = Math.floor(k * 24);
  for (let i = 0; i < flowers; i++) { const a = (i * 1.7) % 6.28, rr = (0.3 + ((i * 29) % 60) / 100) * (40 + k * 100); ctx.fillStyle = i % 2 ? '#ff5c8a' : '#fff'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, top - 6 + Math.sin(a) * rr * 0.62, 4, 0, 7); ctx.fill(); }
}
