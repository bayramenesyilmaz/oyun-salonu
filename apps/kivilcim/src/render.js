// Kıvılcım çizimi: arka plan, nesneler, ipler ve parçacık efektleri.
import { DW, DH, GROUND, ropeEnds } from './sim.js';

const P = []; // parçacıklar
let BG = null, BGkey = '';
const rnd = (a, b) => a + Math.random() * (b - a);

export function resetFx() { P.length = 0; }

function drawBackground(ctx, w, h, view) {
  const key = w + 'x' + h;
  if (BG && BGkey === key) { ctx.drawImage(BG, 0, 0, w * view.dpr, h * view.dpr, 0, 0, w, h); return; }
  BG = document.createElement('canvas'); BG.width = Math.round(w * view.dpr); BG.height = Math.round(h * view.dpr); BGkey = key;
  const c = BG.getContext('2d'); c.scale(view.dpr, view.dpr);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff8e6e'); g.addColorStop(0.55, '#ffc98a'); g.addColorStop(1, '#ffe7b0');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const X = (x) => view.ox + x * view.s, Y = (y) => view.oy + y * view.s, S = (v) => v * view.s;
  c.fillStyle = 'rgba(255,240,180,.75)'; c.beginPath(); c.arc(X(560), Y(330), S(90), 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)';
  for (const [x, y, r] of [[120, 220, 40], [170, 210, 30], [430, 160, 34], [470, 150, 26], [640, 420, 30]]) { c.beginPath(); c.ellipse(X(x), Y(y), S(r * 1.8), S(r * 0.7), 0, 0, 7); c.fill(); }
  c.fillStyle = '#f3a77a'; c.beginPath(); c.moveTo(0, Y(980));
  for (let x = -40; x <= DW + 40; x += 40) c.lineTo(X(x), Y(940 - Math.sin(x / 90) * 50 - Math.sin(x / 37) * 14));
  c.lineTo(w, Y(980)); c.lineTo(w, h); c.lineTo(0, h); c.fill();
  c.fillStyle = '#8fd17a'; c.beginPath(); c.moveTo(0, Y(1090));
  for (let x = -40; x <= DW + 40; x += 30) c.lineTo(X(x), Y(1070 - Math.sin(x / 70 + 1) * 30));
  c.lineTo(w, h); c.lineTo(0, h); c.fill();
  c.fillStyle = '#5aa84f'; c.fillRect(0, Y(GROUND), w, h - Y(GROUND));
  c.fillStyle = '#74c464'; c.fillRect(0, Y(GROUND), w, S(10));
  c.fillStyle = '#4a8f41'; for (let x = 0; x < DW; x += 26) { c.beginPath(); c.arc(X(x + 10), Y(GROUND + 40 + (x % 3) * 18), S(4), 0, 7); c.fill(); }
  ctx.drawImage(BG, 0, 0, w * view.dpr, h * view.dpr, 0, 0, w, h);
}

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

const COL = {
  wood: ['#dc9a55', '#8a5a2b', '#c4823f'], stone: ['#a4afc0', '#5f6b80', '#8d98aa'], ice: ['rgba(196,236,255,.88)', '#6fb8de', '#e9f9ff'],
};

function drawBox(ctx, o, view) {
  const b = o.body, s = view.s, w = o.w * s, h = o.h * s, burn = o.fire ? Math.min(1, o.fire / 3) : 0;
  ctx.save(); ctx.translate(view.ox + b.position.x * s, view.oy + b.position.y * s); ctx.rotate(b.angle);
  const [fill, line, grain] = COL[o.t];
  rr(ctx, -w / 2, -h / 2, w, h, Math.min(8 * s, w / 4, h / 4)); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 3 * s; ctx.strokeStyle = line; ctx.stroke();
  ctx.save(); ctx.clip();
  if (o.t === 'wood') {
    ctx.strokeStyle = grain; ctx.lineWidth = 2 * s;
    const horiz = w >= h, n = Math.max(1, Math.floor((horiz ? h : w) / (14 * s)));
    for (let i = 1; i <= n; i++) { ctx.beginPath(); if (horiz) { const y = -h / 2 + (h * i) / (n + 1); ctx.moveTo(-w / 2 + 6 * s, y); ctx.lineTo(w / 2 - 10 * s, y + (i % 2 ? 1 : -1) * s); } else { const x = -w / 2 + (w * i) / (n + 1); ctx.moveTo(x, -h / 2 + 6 * s); ctx.lineTo(x + s, h / 2 - 10 * s); } ctx.stroke(); }
  } else if (o.t === 'stone') {
    ctx.fillStyle = grain; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(((i * 37) % 100 / 100 - 0.5) * w * 0.8, ((i * 61) % 100 / 100 - 0.5) * h * 0.8, 3 * s, 0, 7); ctx.fill(); }
  } else if (o.t === 'ice') {
    ctx.strokeStyle = grain; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-w / 2 + 8 * s, -h / 2 + 5 * s); ctx.lineTo(-w / 2 + 28 * s, -h / 2 + 5 * s); ctx.stroke();
    if (o.heat) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.6, o.heat / 2)})`; ctx.fillRect(-w / 2, -h / 2, w, h); }
  }
  if (burn) { ctx.fillStyle = `rgba(40,16,6,${burn * 0.75})`; ctx.fillRect(-w / 2, -h / 2, w, h); }
  ctx.restore();
  if (o.static) { ctx.fillStyle = line; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { if ((x > 0 ? w : w) < 30 * s && x > 0) continue; ctx.beginPath(); ctx.arc(x * (w / 2 - 7 * s), y * (h / 2 - 7 * s), 2.6 * s, 0, 7); ctx.fill(); } }
  ctx.restore();
}

function face(ctx, kind, r, mood) {
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.12, r * 0.24, 0, 7); ctx.arc(r * 0.32, -r * 0.12, r * 0.24, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b1f3c';
  const lk = mood === 'scared' ? 0 : 0.05;
  ctx.beginPath(); ctx.arc(-r * 0.28 + lk * r, -r * 0.08, r * 0.11, 0, 7); ctx.arc(r * 0.36 + lk * r, -r * 0.08, r * 0.11, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2b1f3c'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
  if (kind === 'blob') {
    ctx.beginPath(); ctx.moveTo(-r * 0.58, -r * 0.48); ctx.lineTo(-r * 0.12, -r * 0.3); ctx.moveTo(r * 0.58, -r * 0.48); ctx.lineTo(r * 0.12, -r * 0.3); ctx.stroke();
    ctx.beginPath(); if (mood === 'scared') ctx.arc(0, r * 0.38, r * 0.14, 0, 7); else { ctx.moveTo(-r * 0.25, r * 0.38); ctx.quadraticCurveTo(0, r * 0.22, r * 0.25, r * 0.38); } ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0, r * 0.22, r * 0.22, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

function drawRound(ctx, o, view, t) {
  const b = o.body, s = view.s, r = b.circleRadius * s, x = view.ox + b.position.x * s, y = view.oy + b.position.y * s;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(r * 0.15, r * 0.2, r, r * 0.95, 0, 0, 7); ctx.fill();
  if (o.t === 'egg') {
    ctx.rotate(b.angle);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.9, r * 1.08, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#c99a10'; ctx.stroke();
    ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.4, r * 0.2, r * 0.32, -0.3, 0, 7); ctx.fill();
    const tw = (Math.sin(t * 3) + 1) / 2; ctx.fillStyle = `rgba(255,255,255,${0.4 + tw * 0.6})`; ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.7, 3 * s * (0.6 + tw * 0.6), 0, 7); ctx.fill();
  } else if (o.t === 'blob') {
    const sq = 1 + Math.sin(t * 4 + b.id) * 0.04;
    ctx.scale(1 / sq, sq);
    ctx.fillStyle = o.fire ? '#c25d8a' : '#a37cf0'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#5b3aa8'; ctx.stroke();
    ctx.fillStyle = '#5b3aa8'; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.95); ctx.lineTo(0, -r * 1.35); ctx.lineTo(r * 0.2, -r * 0.95); ctx.fill();
    face(ctx, 'blob', r, o.fire ? 'scared' : 'angry');
  } else if (o.t === 'bird') {
    ctx.fillStyle = '#4dabf7'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#1f6fb8'; ctx.stroke();
    ctx.fillStyle = '#9fd4ff'; ctx.beginPath(); ctx.ellipse(-r * 0.15, r * 0.35, r * 0.55, r * 0.4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.moveTo(r * 0.75, -r * 0.05); ctx.lineTo(r * 1.25, r * 0.08); ctx.lineTo(r * 0.75, r * 0.25); ctx.fill();
    ctx.fillStyle = '#1f6fb8'; ctx.beginPath(); ctx.ellipse(-r * 0.6, r * 0.05, r * 0.35, r * 0.22, -0.5 + Math.sin(t * 8) * 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.25, r * 0.22, 0, 7); ctx.fill(); ctx.fillStyle = '#2b1f3c'; ctx.beginPath(); ctx.arc(r * 0.36, -r * 0.24, r * 0.1, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1f6fb8'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(-r * 0.1, -r); ctx.quadraticCurveTo(r * 0.1, -r * 1.4, r * 0.25, -r * 1.05); ctx.stroke();
  } else if (o.t === 'balloon') {
    ctx.fillStyle = '#ff5c7a'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r * 1.08, 0, 0, 7); ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#c23552'; ctx.stroke();
    ctx.fillStyle = '#c23552'; ctx.beginPath(); ctx.moveTo(-6 * s, r * 1.05); ctx.lineTo(6 * s, r * 1.05); ctx.lineTo(0, r * 1.25); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.15, r * 0.3, -0.4, 0, 7); ctx.fill();
  }
  ctx.restore();
}

function drawBarrel(ctx, o, view, t) {
  const b = o.body, s = view.s, w = o.w * s, h = o.h * s;
  ctx.save(); ctx.translate(view.ox + b.position.x * s, view.oy + b.position.y * s); ctx.rotate(b.angle);
  rr(ctx, -w / 2, -h / 2, w, h, 12 * s); ctx.fillStyle = '#e8505b'; ctx.fill(); ctx.lineWidth = 3 * s; ctx.strokeStyle = '#8a2030'; ctx.stroke();
  ctx.fillStyle = '#8a2030'; ctx.fillRect(-w / 2, -h * 0.28, w, 5 * s); ctx.fillRect(-w / 2, h * 0.2, w, 5 * s);
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(0, -h * 0.16); ctx.quadraticCurveTo(w * 0.22, 0, 0, h * 0.14); ctx.quadraticCurveTo(-w * 0.22, 0, 0, -h * 0.16); ctx.fill();
  if (o.fuse > 0 && Math.sin(t * 40) > 0) { ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(ctx, -w / 2, -h / 2, w, h, 12 * s); ctx.fill(); }
  ctx.restore();
}

function drawBasket(ctx, o, view) {
  const s = view.s, x = view.ox + o.x * s, y = view.oy + o.y * s, w = o.w * s, h = o.h * s;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#b5793f'; ctx.beginPath(); ctx.moveTo(-w / 2 - 8 * s, -h / 2); ctx.lineTo(w / 2 + 8 * s, -h / 2); ctx.lineTo(w / 2 - 4 * s, h / 2); ctx.lineTo(-w / 2 + 4 * s, h / 2); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3 * s; ctx.strokeStyle = '#7a4a22'; ctx.stroke();
  ctx.strokeStyle = '#8f5a2c'; ctx.lineWidth = 2.5 * s;
  for (let i = 1; i < 6; i++) { const yy = -h / 2 + (h * i) / 6; ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); }
  for (let i = 1; i < 6; i++) { const xx = -w / 2 + (w * i) / 6; ctx.beginPath(); ctx.moveTo(xx, -h / 2); ctx.lineTo(xx * 0.9, h / 2); ctx.stroke(); }
  ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(-w / 2 - 8 * s, -h / 2); ctx.lineTo(w / 2 + 8 * s, -h / 2); ctx.stroke();
  ctx.restore();
}

function drawRope(ctx, r, view) {
  const s = view.s, e = ropeEnds(r);
  const ax = view.ox + e[0] * s, ay = view.oy + e[1] * s, bx = view.ox + e[2] * s, by = view.oy + e[3] * s;
  const d = Math.hypot(e[2] - e[0], e[3] - e[1]), sag = Math.max(0, r.len - d) * 0.6 * s;
  const mx = (ax + bx) / 2, my = (ay + by) / 2 + sag;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
  ctx.strokeStyle = '#d8b47a'; ctx.lineWidth = 3.5 * s; ctx.setLineDash([7 * s, 5 * s]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke(); ctx.setLineDash([]);
  if (!r.c.bodyA) { ctx.fillStyle = '#5f6b80'; ctx.beginPath(); ctx.arc(ax, ay, 7 * s, 0, 7); ctx.fill(); ctx.fillStyle = '#a4afc0'; ctx.beginPath(); ctx.arc(ax, ay, 3.5 * s, 0, 7); ctx.fill(); }
  if (r.fire) {
    const k = Math.min(1, r.fire / 1.1);
    ctx.strokeStyle = '#ff6a2a'; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(mx - (bx - ax) * 0.5 * k, my - (by - ay) * 0.5 * k); ctx.lineTo(mx + (bx - ax) * 0.5 * k, my + (by - ay) * 0.5 * k); ctx.stroke();
    for (let i = 0; i < 2; i++) { const f = Math.random(); spawnFire((e[0] + (e[2] - e[0]) * (0.5 + (f - 0.5) * k)), (e[1] + (e[3] - e[1]) * (0.5 + (f - 0.5) * k)), 0.6); }
  }
  ctx.lineCap = 'butt';
}

function spawnFire(x, y, k = 1) {
  P.push({ k: 'fire', x, y, vx: rnd(-20, 20), vy: rnd(-90, -40), t: 0, T: rnd(0.35, 0.7) * k, r: rnd(7, 15) * k });
  if (Math.random() < 0.07) P.push({ k: 'smoke', x, y: y - 10, vx: rnd(-10, 10), vy: rnd(-60, -30), t: 0, T: rnd(1, 1.6), r: rnd(8, 14) });
}

function burst(f) {
  if (f.k === 'boom') {
    for (let i = 0; i < 40; i++) { const a = rnd(0, 6.28), v = rnd(150, 520); P.push({ k: 'fire', x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, T: rnd(0.3, 0.7), r: rnd(12, 26), drag: 3 }); }
    for (let i = 0; i < 14; i++) { const a = rnd(0, 6.28), v = rnd(60, 200); P.push({ k: 'smoke', x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, T: rnd(1, 1.8), r: rnd(16, 30), drag: 2 }); }
    P.push({ k: 'ring', x: f.x, y: f.y, t: 0, T: 0.35, r: 200 });
  } else if (f.k === 'poof' || f.k === 'pop') {
    for (let i = 0; i < 14; i++) { const a = rnd(0, 6.28), v = rnd(60, 200); P.push({ k: 'puff', x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, T: rnd(0.4, 0.8), r: rnd(8, 16), c: f.k === 'pop' ? '#ff8fa3' : f.c || '#fff', drag: 4 }); }
  } else if (f.k === 'shatter') {
    for (let i = 0; i < 18; i++) P.push({ k: 'shard', x: f.x + rnd(-f.w / 2, f.w / 2), y: f.y + rnd(-f.h / 2, f.h / 2), vx: rnd(-200, 200), vy: rnd(-300, -50), t: 0, T: rnd(0.6, 1), r: rnd(4, 9), g: 900, a: rnd(0, 6) });
  } else if (f.k === 'ash') {
    for (let i = 0; i < 16; i++) P.push({ k: 'ash', x: f.x + rnd(-(f.w || 20) / 2, (f.w || 20) / 2), y: f.y + rnd(-(f.h || 20) / 2, (f.h || 20) / 2), vx: rnd(-40, 40), vy: rnd(-60, 10), t: 0, T: rnd(0.8, 1.4), r: rnd(3, 7), g: 300 });
  } else if (f.k === 'steam') {
    for (let i = 0; i < 12; i++) P.push({ k: 'smoke', x: f.x + rnd(-40, 40), y: f.y, vx: rnd(-20, 20), vy: rnd(-90, -40), t: 0, T: rnd(0.8, 1.3), r: rnd(10, 18), c: '#fff' });
  } else if (f.k === 'spark' || f.k === 'snap') {
    for (let i = 0; i < 12; i++) { const a = rnd(0, 6.28), v = rnd(80, 260); P.push({ k: 'spark', x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, T: rnd(0.2, 0.45), r: 3, g: 400 }); }
  } else if (f.k === 'pull') {
    P.push({ k: 'ghost', x: f.x, y: f.y, w: f.w, h: f.h, a: f.a, t: 0, T: 0.45, c: f.c });
  }
}

export function draw(ctx, G, view, t, hint) {
  const { w, h, s, ox, oy } = view;
  let sx = 0, sy = 0;
  if (G.shake) { sx = rnd(-1, 1) * 14 * G.shake; sy = rnd(-1, 1) * 14 * G.shake; }
  ctx.save(); ctx.translate(sx, sy);
  drawBackground(ctx, w, h, view);
  for (const f of G.fx) if (!f.spawned) { f.spawned = true; burst(f); }
  for (const o of G.objs) if (o.alive && o.t === 'basket') drawBasket(ctx, o, view);
  for (const r of G.ropes) if (r.alive) drawRope(ctx, r, view);
  for (const o of G.objs) {
    if (!o.alive || !o.body) continue;
    if (o.t === 'wood' || o.t === 'stone' || o.t === 'ice') drawBox(ctx, o, view);
    else if (o.t === 'barrel') drawBarrel(ctx, o, view, t);
    else drawRound(ctx, o, view, t);
    if (o.fire > 0 && o.t !== 'barrel') {
      const bb = o.body.bounds, n = o.t === 'wood' ? Math.ceil(((bb.max.x - bb.min.x) * (bb.max.y - bb.min.y)) / 2500) : 2;
      for (let i = 0; i < Math.min(6, n); i++) spawnFire(rnd(bb.min.x, bb.max.x), rnd(bb.min.y, bb.max.y));
    }
    if (o.t === 'barrel' && o.fuse > 0) spawnFire(o.body.position.x, o.body.bounds.min.y, 0.6);
  }
  // parçacıklar
  const dt = view.dt || 1 / 60;
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i]; p.t += dt; if (p.t >= p.T) { P.splice(i, 1); continue; }
    if (p.vx != null) { const dr = p.drag ? Math.exp(-p.drag * dt) : 1; p.vx *= dr; p.vy = p.vy * dr + (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    const k = p.t / p.T, X = ox + p.x * s, Y = oy + p.y * s;
    if (p.k === 'fire') { ctx.fillStyle = k < 0.3 ? '#fff3a0' : k < 0.6 ? '#ffb020' : '#ff5a1f'; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(X, Y, p.r * s * (1 - k * 0.6), 0, 7); ctx.fill(); }
    else if (p.k === 'smoke') { ctx.fillStyle = p.c || '#6b6060'; ctx.globalAlpha = (1 - k) * 0.35; ctx.beginPath(); ctx.arc(X, Y, p.r * s * (1 + k), 0, 7); ctx.fill(); }
    else if (p.k === 'puff') { ctx.fillStyle = p.c; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(X, Y, p.r * s * (1 + k * 0.5), 0, 7); ctx.fill(); }
    else if (p.k === 'shard') { ctx.fillStyle = '#d4f2ff'; ctx.globalAlpha = 1 - k; ctx.save(); ctx.translate(X, Y); ctx.rotate(p.a + p.t * 8); ctx.fillRect(-p.r * s, -p.r * s * 0.5, p.r * 2 * s, p.r * s); ctx.restore(); }
    else if (p.k === 'ash') { ctx.fillStyle = '#3a2a22'; ctx.globalAlpha = 1 - k; ctx.fillRect(X, Y, p.r * s, p.r * s); }
    else if (p.k === 'spark') { ctx.fillStyle = '#fff3a0'; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(X, Y, p.r * s, 0, 7); ctx.fill(); }
    else if (p.k === 'ring') { ctx.strokeStyle = '#fff'; ctx.globalAlpha = (1 - k) * 0.8; ctx.lineWidth = 10 * s * (1 - k); ctx.beginPath(); ctx.arc(X, Y, p.r * s * k, 0, 7); ctx.stroke(); }
    else if (p.k === 'ghost') { ctx.globalAlpha = (1 - k) * 0.7; ctx.save(); ctx.translate(X, Y - k * 60 * s); ctx.rotate(p.a); ctx.fillStyle = COL[p.c] ? COL[p.c][0] : '#ccc'; ctx.fillRect(-p.w * s / 2, -p.h * s / 2, p.w * s, p.h * s); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
  if (hint) {
    const pulse = (Math.sin(t * 6) + 1) / 2, X = ox + hint.x * s, Y = oy + hint.y * s;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5 * s; ctx.globalAlpha = 0.5 + pulse * 0.5; ctx.beginPath(); ctx.arc(X, Y, (34 + pulse * 14) * s, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    drawHand(ctx, X + 26 * s, Y + 26 * s + pulse * 8 * s, s);
  }
  ctx.restore();
}

function drawHand(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a1f4a'; ctx.lineWidth = 3 * s;
  rr(ctx, -9 * s, -30 * s, 18 * s, 44 * s, 9 * s); ctx.fill(); ctx.stroke();
  rr(ctx, -20 * s, 4 * s, 40 * s, 36 * s, 12 * s); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function computeView(w, h, dpr) {
  // görünür tasarım bandı y=200..1200; üstte 110, altta 120 px arayüz payı
  const top = 104, bot = 124, band = Math.max(200, h - top - bot);
  const s = Math.min(w / DW, band / 1000);
  const oy = top + (band - 1000 * s) / 2 - 200 * s;
  return { w, h, s, ox: (w - DW * s) / 2, oy, dpr };
}
