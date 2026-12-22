// Sultanlık: yukarıdan görünüm (Kenney RTS Medieval sprite'ları) + savaş motoru.
import { B, GRID, bhp, tStat } from './data.js';
import { SPR, loadSprites, spr } from './sprites.js';
if (typeof document !== 'undefined') loadSprites();

export const TS = 48; // bir karo (dünya birimi)
export const TW = TS, TH = TS;
export const iso = (gx, gy) => [gx * TS, gy * TS];
export function toScreen(v, gx, gy, h = 0) { return [v.ox + gx * TS * v.z, v.oy + (gy * TS - h * 0.5) * v.z]; }
export function toGrid(v, sx, sy) { return [(sx - v.ox) / v.z / TS, (sy - v.oy) / v.z / TS]; }
export function fitView(w, h, k = 1.3) {
  const z = Math.min((w / (GRID * TS)) * 0.97, (h / (GRID * TS)) * 0.9, 1.8);
  return { z, ox: w / 2 - (GRID / 2) * TS * z, oy: h / 2 - (GRID / 2) * TS * z + 40 };
}

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f)));
  return `rgb(${r},${g},${b})`;
};

function poly(ctx, pts, fill, stroke) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } }

// iso prizma: [x0,x1]x[y0,y1] taban, z0 yükseklikten h kadar
function prism(ctx, v, x0, y0, x1, y1, z0, h, col) {
  const P = (x, y, z) => toScreen(v, x, y, z);
  const tl = P(x0, y0, z0 + h), tr = P(x1, y0, z0 + h), br = P(x1, y1, z0 + h), bl = P(x0, y1, z0 + h);
  const br0 = P(x1, y1, z0), bl0 = P(x0, y1, z0), tr0 = P(x1, y0, z0);
  poly(ctx, [bl, br, br0, bl0], shade(col, 0.78), 'rgba(0,0,0,.18)');
  poly(ctx, [br, tr, tr0, br0], shade(col, 0.62), 'rgba(0,0,0,.18)');
  poly(ctx, [tl, tr, br, bl], shade(col, 1.06), 'rgba(0,0,0,.15)');
}
function pyramid(ctx, v, x0, y0, x1, y1, z0, h, col) {
  const P = (x, y, z) => toScreen(v, x, y, z);
  const a = P((x0 + x1) / 2, (y0 + y1) / 2, z0 + h), bl = P(x0, y1, z0), br = P(x1, y1, z0), tr = P(x1, y0, z0), tl = P(x0, y0, z0);
  poly(ctx, [tl, tr, a], shade(col, 1.1)); poly(ctx, [tl, bl, a], shade(col, 0.95));
  poly(ctx, [bl, br, a], shade(col, 0.82), 'rgba(0,0,0,.2)'); poly(ctx, [br, tr, a], shade(col, 0.66), 'rgba(0,0,0,.2)');
}
function flag(ctx, v, x, y, z, col) {
  const [px, py] = toScreen(v, x, y, z), [qx, qy] = toScreen(v, x, y, z + 22);
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 2 * v.z; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke();
  const t = performance.now() / 300;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.quadraticCurveTo(qx + 7 * v.z, qy + (2 + Math.sin(t)) * v.z, qx + 14 * v.z, qy + 3 * v.z); ctx.lineTo(qx, qy + 8 * v.z); ctx.fill();
}

const LV = (lv) => 0.85 + lv * 0.05;
const BSPR = { konak: 'ev', oduncu: 'oduncu', ambar: 'ambar', kisla: 'kisla', kule: 'kuleK', demirci: 'demirci', usta: 'kulube', ordugah: 'cadir' };
export function drawBuilding(ctx, v, b, o = {}) {
  const s = B[b.k].sz, lv = b.lv || 1, z = v.z, foot = s * TS * z;
  const [bx, by] = toScreen(v, b.x, b.y), cxp = bx + foot / 2, bot = by + foot - 3 * z;
  const fit = (k, f = 0.92) => { const im = SPR[k]; return im ? (foot * f) / Math.max(im.width, im.height * 0.8) : 1; };
  ctx.globalAlpha = o.ghost ? 0.6 : 1;
  if (o.dead) {
    ctx.fillStyle = 'rgba(80,60,40,.35)'; ctx.beginPath(); ctx.ellipse(cxp, by + foot / 2, foot * 0.42, foot * 0.3, 0, 0, 7); ctx.fill();
    spr(ctx, 'kaya0', cxp - foot * 0.18, by + foot * 0.62, fit('kaya0', 0.45)); spr(ctx, 'kaya', cxp + foot * 0.15, by + foot * 0.7, fit('kaya', 0.4)); spr(ctx, 'kutuk', cxp, by + foot * 0.85, fit('kutuk', 0.4));
    ctx.globalAlpha = 1; return;
  }
  ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.beginPath(); ctx.ellipse(cxp + 2 * z, bot - 2 * z, foot * 0.4, foot * 0.14, 0, 0, 7); ctx.fill();
  const grow = 0.86 + Math.min(lv, 8) * 0.02;
  switch (b.k) {
    case 'tarla': {
      const im = SPR.tToprak; if (im) ctx.drawImage(im, bx + 3 * z, by + 3 * z, foot - 6 * z, foot - 6 * z);
      ctx.strokeStyle = lv >= 4 ? '#f2c94c' : '#4f9a3a'; ctx.lineWidth = 4 * z; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const yy = by + foot * (0.2 + i * 0.2); ctx.beginPath(); ctx.moveTo(bx + foot * 0.12, yy); ctx.lineTo(bx + foot * 0.6, yy); ctx.stroke(); }
      ctx.lineCap = 'butt';
      spr(ctx, 'degirmen2', bx + foot * 0.78, by + foot * 0.72, fit('degirmen2', 0.46));
      break;
    }
    case 'maden':
      spr(ctx, 'kaya2', cxp - foot * 0.14, by + foot * 0.7, fit('kaya2', 0.62 * grow));
      spr(ctx, 'altin', cxp + foot * 0.16, by + foot * 0.9, fit('altin', 0.55 * grow));
      break;
    case 'ordugah':
      spr(ctx, 'cadir', cxp - foot * 0.2, by + foot * 0.55, fit('cadir', 0.5)); spr(ctx, 'cadir', cxp + foot * 0.2, by + foot * 0.6, fit('cadir', 0.5)); spr(ctx, 'cadir2', cxp, by + foot * 0.98, fit('cadir2', 0.48));
      spr(ctx, 'ates', cxp + foot * 0.3, by + foot * 0.95, fit('ates', 0.2));
      break;
    case 'sur': {
      const im = SPR.tTas, pad = 2 * z; if (im) ctx.drawImage(im, bx + pad, by - 6 * z, foot - pad * 2, foot);
      ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 2.5 * z; ctx.strokeRect(bx + pad, by - 6 * z, foot - pad * 2, foot);
      ctx.fillStyle = lv >= 6 ? '#7d8597' : lv >= 3 ? '#a59f94' : '#b58a5a'; ctx.fillRect(bx + pad, by + foot - 10 * z, foot - pad * 2, 6 * z);
      break;
    }
    case 'top': {
      spr(ctx, 'kaya2', cxp, bot, fit('kaya2', 0.9));
      const [px, py] = [cxp, by + foot * 0.35], a = o.aim || -0.6;
      ctx.strokeStyle = '#2b2b30'; ctx.lineWidth = 9 * z; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * 18 * z, py + Math.sin(a) * 18 * z); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#3a3a42'; ctx.beginPath(); ctx.arc(px, py, 8 * z, 0, 7); ctx.fill();
      break;
    }
    default: {
      const k = BSPR[b.k] || 'ev2';
      spr(ctx, k, cxp, bot, fit(k, (b.k === 'konak' ? 1.05 : 0.95) * grow), 1);
      if (b.k === 'konak') { ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5 * z; ctx.beginPath(); ctx.moveTo(cxp, by + foot * 0.05); ctx.lineTo(cxp, by - foot * 0.3); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(cxp, by - foot * 0.3); ctx.lineTo(cxp + foot * 0.24, by - foot * 0.24 + Math.sin(performance.now() / 260) * 2 * z); ctx.lineTo(cxp, by - foot * 0.16); ctx.fill(); ctx.stroke(); }
      if (b.k === 'oduncu') spr(ctx, 'kutuk', cxp + foot * 0.25, by + foot * 0.95, fit('kutuk', 0.3));
    }
  }
  // seviye rozeti
  if (!o.ghost && lv > 1) {
    const r = 9 * z, x = bx + foot - r, y = by + r;
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#4a2a00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a2a00'; ctx.font = `800 ${Math.round(12 * z)}px "Baloo 2", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lv, x, y + 1);
  }
  if (o.sel) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]); ctx.strokeRect(bx + 1, by + 1, foot - 2, foot - 2); ctx.setLineDash([]); }
  ctx.globalAlpha = 1;
  const [cx, cy] = toScreen(v, b.x + s / 2, b.y + s / 2, 0);
  if (o.hp != null && o.hp < 1) {
    const w = 30 * v.z * Math.max(1, s * 0.8), y = cy - (s * 30 + 8) * v.z;
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(cx - w / 2, y, w, 5 * v.z); ctx.fillStyle = o.hp > 0.5 ? '#51cf66' : o.hp > 0.25 ? '#fcc419' : '#ff6b6b'; ctx.fillRect(cx - w / 2, y, w * o.hp, 5 * v.z);
  }
  if (o.busy) {
    const y = cy - (s * 24 + 22) * v.z;
    ctx.fillStyle = 'rgba(30,22,70,.85)'; ctx.fillRect(cx - 34 * v.z, y - 9 * v.z, 68 * v.z, 16 * v.z);
    ctx.fillStyle = '#4dd6c8'; ctx.fillRect(cx - 32 * v.z, y + 3 * v.z, 64 * v.z * o.busyP, 3 * v.z);
    ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(11 * v.z)}px "Baloo 2", sans-serif`; ctx.textAlign = 'center'; ctx.fillText(o.busy, cx, y + 1 * v.z);
  }
  if (o.ready) {
    const y = cy - (s * 24 + 18) * v.z + Math.sin(performance.now() / 250) * 3 * v.z;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, y, 11 * v.z, 0, 7); ctx.fill(); ctx.strokeStyle = '#2b1f5c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = o.ready === 'a' ? '#f5b700' : o.ready === 'o' ? '#8d5a2b' : '#7ccf5a'; ctx.beginPath(); ctx.arc(cx, y, 7 * v.z, 0, 7); ctx.fill();
  }
}

let GPAT = null;
export function drawGround(ctx, v, w, h, opt = {}) {
  ctx.fillStyle = '#5eac50'; ctx.fillRect(0, 0, w, h);
  const z = v.z, [x0, y0] = toScreen(v, 0, 0), size = GRID * TS * z;
  if (SPR.tCim) {
    if (!GPAT || GPAT.ctx !== ctx) GPAT = { ctx, p: ctx.createPattern(SPR.tCim, 'repeat') };
    GPAT.p.setTransform(new DOMMatrix().translate(v.ox, v.oy).scale((TS * z) / SPR.tCim.width));
    ctx.fillStyle = GPAT.p; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(20,60,10,.22)'; ctx.fillRect(0, 0, w, h);
  }
  // köy alanı: açık renk, hafif karo çizgisi
  ctx.fillStyle = 'rgba(255,255,200,.16)'; ctx.fillRect(x0, y0, size, size);
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
  ctx.beginPath(); for (let i = 1; i < GRID; i++) { ctx.moveTo(x0 + i * TS * z, y0); ctx.lineTo(x0 + i * TS * z, y0 + size); ctx.moveTo(x0, y0 + i * TS * z); ctx.lineTo(x0 + size, y0 + i * TS * z); } ctx.stroke();
  ctx.strokeStyle = 'rgba(90,60,20,.55)'; ctx.lineWidth = 4 * z; ctx.setLineDash([12 * z, 8 * z]); ctx.strokeRect(x0, y0, size, size); ctx.setLineDash([]);
  if (opt.bad) for (let gx = -3; gx < GRID + 3; gx++) for (let gy = -3; gy < GRID + 3; gy++) if (opt.bad(gx, gy)) { const [px, py] = toScreen(v, gx, gy); ctx.fillStyle = 'rgba(240,70,90,.35)'; ctx.fillRect(px, py, TS * z, TS * z); }
  // köy dışı: orman ve kayalar
  for (let gx = -5; gx < GRID + 5; gx++) for (let gy = -6; gy < GRID + 6; gy++) {
    if (gx >= -1 && gy >= -1 && gx <= GRID && gy <= GRID) continue;
    const r = Math.abs(Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453) % 1; if (r > 0.55) continue;
    const [px, py] = toScreen(v, gx + 0.5, gy + 0.9);
    spr(ctx, r < 0.08 ? 'kaya' : r < 0.3 ? 'agac' : 'agac2', px, py, (TS * z * 0.9) / 128 * (r < 0.08 ? 1.1 : 1.7));
  }
}

export function drawScene(ctx, v, w, h, bs, opt = {}) {
  drawGround(ctx, v, w, h, opt);
  const items = bs.map((b) => ({ d: b.y + B[b.k].sz, b }));
  if (opt.units) for (const u of opt.units) items.push({ d: u.y + 0.01, u });
  items.sort((a, b) => a.d - b.d);
  for (const it of items) {
    if (it.b) drawBuilding(ctx, v, it.b, opt.decor ? opt.decor(it.b) : {});
    else drawUnit(ctx, v, it.u);
  }
}

const USPR = { piyade: 'uPiyade', okcu: 'uOkcu', atli: 'uAtli', kocbasi: 'uKoc', muhafiz: 'uMuhafiz' };
export function drawUnit(ctx, v, u) {
  const [x, y] = toScreen(v, u.x, u.y, 0), z = v.z, big = u.sz >= 5 ? 1.45 : u.sz >= 3 ? 1.2 : 1;
  const bob = Math.abs(Math.sin(u.walk || 0)) * 2.5 * z;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 9 * z * big, 4 * z * big, 0, 0, 7); ctx.fill();
  const k = USPR[u.k];
  if (SPR[k]) spr(ctx, k, x, y - bob, (TS * 0.5 * z * big) / SPR[k].height, 0.92);
  else { ctx.fillStyle = u.col; ctx.beginPath(); ctx.arc(x, y - 8 * z - bob, 7 * z, 0, 7); ctx.fill(); }
  if (u.hit) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x + 8 * z, y - 18 * z, 4 * z, 0, 7); ctx.fill(); }
  if (u.hp < u.max) { const w = 18 * z; ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - w / 2, y - 30 * z * big - bob, w, 3.5 * z); ctx.fillStyle = '#51cf66'; ctx.fillRect(x - w / 2, y - 30 * z * big - bob, w * Math.max(0, u.hp / u.max), 3.5 * z); }
}

// ---------------- savaş ----------------
const RESB = { tarla: 1, maden: 1, oduncu: 1, ambar: 1, konak: 1 };
export function createBattle(layout, army, smith = 0, dur = 180) {
  const bs = layout.map((b, i) => {
    const s = B[b.k].sz, max = bhp(b.k, b.lv);
    return { ...b, id: i, s, hp: max, max, alive: true, cx: b.x + s / 2, cy: b.y + s / 2, cool: 0, aim: -0.6 };
  });
  const occ = Array.from({ length: GRID }, () => Array(GRID).fill(null));
  for (const b of bs) for (let i = 0; i < b.s; i++) for (let j = 0; j < b.s; j++) occ[b.y + j][b.x + i] = b;
  const bad = Array.from({ length: GRID + 6 }, () => Array(GRID + 6).fill(false));
  for (const b of bs) for (let i = -1; i <= b.s; i++) for (let j = -1; j <= b.s; j++) { const x = b.x + i + 3, y = b.y + j + 3; if (bad[y] && x >= 0 && x < GRID + 6) bad[y][x] = true; }
  const total = bs.filter((b) => b.k !== 'sur').length;
  return { bs, occ, bad, units: [], army: { ...army }, smith, t: 0, dur, proj: [], fx: [], pct: 0, stars: 0, konakDown: false, over: false, total, started: false, deployed: 0, uid: 1 };
}
export const canDeploy = (st, gx, gy) => {
  if (gx < -3 || gy < -3 || gx >= GRID + 3 || gy >= GRID + 3) return false;
  const r = st.bad[Math.floor(gy) + 3]; return !(r && r[Math.floor(gx) + 3]);
};
export function deploy(st, k, gx, gy) {
  if (st.over || !st.army[k] || !canDeploy(st, gx, gy)) return false;
  st.army[k]--; st.started = true; st.deployed++;
  const s = tStat(k, st.smith);
  st.units.push({ id: st.uid++, k, x: gx + (Math.random() - 0.5) * 0.3, y: gy + (Math.random() - 0.5) * 0.3, hp: s.hp, max: s.hp, s, col: s.col, sz: s.sz, big: s.sz >= 5, tgt: null, walk: 0, cd: 0 });
  return true;
}
const edgeDist = (u, b) => { const dx = Math.max(b.x - u.x, 0, u.x - (b.x + b.s)), dy = Math.max(b.y - u.y, 0, u.y - (b.y + b.s)); return Math.hypot(dx, dy); };

function pickTarget(st, u) {
  const live = st.bs.filter((b) => b.alive && b.k !== 'sur');
  if (!live.length) { const w = st.bs.filter((b) => b.alive); return nearest(u, w); }
  let pool = live;
  if (u.s.pref === 'res') { const p = live.filter((b) => RESB[b.k]); if (p.length) pool = p; }
  if (u.s.pref === 'def') { const p = live.filter((b) => b.k === 'kule' || b.k === 'top'); if (p.length) pool = p; }
  return nearest(u, pool);
}
function nearest(u, list) { let best = null, bd = 1e9; for (const b of list) { const d = edgeDist(u, b); if (d < bd) { bd = d; best = b; } } return best; }

export function stepBattle(st, dt) {
  if (st.over) return;
  if (st.started) st.t += dt;
  // birimler
  for (const u of st.units) {
    if (u.hp <= 0) continue;
    if (!u.tgt || !u.tgt.alive) { u.tgt = pickTarget(st, u); u.wall = null; }
    const tg = u.wall && u.wall.alive ? u.wall : u.tgt;
    if (!tg) continue;
    const d = edgeDist(u, tg);
    if (d <= u.s.r) {
      u.cd -= dt; u.hit = u.cd > 0.25;
      if (u.cd <= 0) {
        u.cd = 0.5;
        const dmg = u.s.dps * 0.5 * (u.k === 'kocbasi' && tg.k !== 'sur' ? 1.6 : 1);
        if (u.k === 'okcu') st.proj.push({ x: u.x, y: u.y, tx: tg.cx, ty: tg.cy, t: 0, T: 0.3, kind: 'ok', h0: 10, h1: 20 });
        tg.hp -= dmg;
        if (tg.hp <= 0 && tg.alive) killBuilding(st, tg);
      }
    } else {
      u.wall = null;
      const dx = tg.cx - u.x, dy = tg.cy - u.y, l = Math.hypot(dx, dy) || 1;
      const nx = u.x + (dx / l) * u.s.sp * dt, ny = u.y + (dy / l) * u.s.sp * dt;
      const cell = st.occ[Math.floor(ny)] && st.occ[Math.floor(ny)][Math.floor(nx)];
      if (cell && cell.alive && cell.k === 'sur' && cell !== tg) { u.wall = cell; }
      else { u.x = nx; u.y = ny; u.walk += dt * 12; }
    }
  }
  // hafif itişme
  for (let i = 0; i < st.units.length; i++) for (let j = i + 1; j < st.units.length; j++) {
    const a = st.units[i], b = st.units[j]; if (a.hp <= 0 || b.hp <= 0) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d < 0.28 && d > 0.001) { const o = (0.28 - d) / 2; a.x -= (dx / d) * o; a.y -= (dy / d) * o; b.x += (dx / d) * o; b.y += (dy / d) * o; }
  }
  // savunmalar
  for (const b of st.bs) {
    if (!b.alive) continue;
    const D = B[b.k].def; if (!D) continue;
    b.cool -= dt;
    let tgt = null, td = 1e9;
    for (const u of st.units) { if (u.hp <= 0) continue; const d = Math.hypot(u.x - b.cx, u.y - b.cy); if (d <= D.r && d < td) { td = d; tgt = u; } }
    if (!tgt) continue;
    const lvf = 1 + 0.3 * (b.lv - 1);
    if (D.kind === 'ok' && b.cool <= 0) {
      b.cool = 0.5;
      st.proj.push({ x: b.cx, y: b.cy, tx: tgt.x, ty: tgt.y, t: 0, T: 0.25, kind: 'ok', h0: 56, h1: 8, u: tgt, dmg: D.dps * 0.5 * lvf });
    }
    if (D.kind === 'top' && b.cool <= 0) {
      b.cool = D.rate; b.aim = Math.atan2((tgt.y - b.cy) + (tgt.x - b.cx), (tgt.x - b.cx) - (tgt.y - b.cy));
      st.proj.push({ x: b.cx, y: b.cy, tx: tgt.x, ty: tgt.y, t: 0, T: 0.7, kind: 'top', h0: 18, h1: 0, dmg: D.dmg * lvf, splash: D.splash });
    }
  }
  // mermiler
  for (const p of st.proj) {
    p.t += dt;
    if (p.t >= p.T && !p.done) {
      p.done = true;
      if (p.kind === 'ok' && p.u) { p.u.hp -= p.dmg; }
      if (p.kind === 'top') { st.fx.push({ x: p.tx, y: p.ty, t: 0, T: 0.4, k: 'boom' }); for (const u of st.units) if (u.hp > 0 && Math.hypot(u.x - p.tx, u.y - p.ty) < p.splash) u.hp -= p.dmg; }
    }
  }
  st.proj = st.proj.filter((p) => !p.done);
  for (const u of st.units) if (u.hp <= 0 && !u.dead) { u.dead = true; st.fx.push({ x: u.x, y: u.y, t: 0, T: 0.5, k: 'poof' }); }
  st.units = st.units.filter((u) => !u.dead);
  for (const f of st.fx) f.t += dt; st.fx = st.fx.filter((f) => f.t < f.T);
  // sonuç
  const left = Object.values(st.army).reduce((a, b) => a + b, 0);
  if (st.t >= st.dur || st.pct >= 100 || (st.started && !st.units.length && !left)) end(st);
}
function killBuilding(st, b) {
  b.alive = false; b.hp = 0;
  st.fx.push({ x: b.cx, y: b.cy, t: 0, T: 0.7, k: 'boom', big: true });
  if (b.k === 'konak') st.konakDown = true;
  const dead = st.bs.filter((x) => !x.alive && x.k !== 'sur').length;
  st.pct = Math.round((dead / Math.max(1, st.total)) * 100);
  st.stars = (st.pct >= 50 ? 1 : 0) + (st.konakDown ? 1 : 0) + (st.pct >= 100 ? 1 : 0);
  if (st.onKill) st.onKill(b);
}
function end(st) { st.over = true; if (st.onEnd) st.onEnd(st); }

export function drawBattle(ctx, v, w, h, st, opt = {}) {
  drawScene(ctx, v, w, h, st.bs, {
    units: st.units,
    bad: opt.showBad ? (gx, gy) => !canDeploy(st, gx + 0.5, gy + 0.5) : null,
    decor: (b) => ({ dead: !b.alive, hp: b.alive ? b.hp / b.max : null, aim: b.aim }),
  });
  for (const p of st.proj) {
    const f = Math.min(1, p.t / p.T), x = p.x + (p.tx - p.x) * f, y = p.y + (p.ty - p.y) * f;
    const hgt = p.h0 + (p.h1 - p.h0) * f + Math.sin(f * Math.PI) * (p.kind === 'top' ? 40 : 10);
    const [sx, sy] = toScreen(v, x, y, hgt);
    if (p.kind === 'ok') { ctx.strokeStyle = '#5a3d24'; ctx.lineWidth = 2 * v.z; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 6 * v.z, sy - 2 * v.z); ctx.stroke(); }
    else { ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(sx, sy, 5 * v.z, 0, 7); ctx.fill(); }
  }
  for (const f of st.fx) {
    const [sx, sy] = toScreen(v, f.x, f.y, 6), k = f.t / f.T;
    if (f.k === 'boom') { ctx.fillStyle = `rgba(255,${160 - k * 100},40,${1 - k})`; ctx.beginPath(); ctx.arc(sx, sy, (f.big ? 30 : 16) * v.z * (0.4 + k), 0, 7); ctx.fill(); ctx.fillStyle = `rgba(120,110,100,${0.6 - k * 0.6})`; ctx.beginPath(); ctx.arc(sx, sy - 10 * v.z * k, (f.big ? 24 : 10) * v.z * (0.5 + k), 0, 7); ctx.fill(); }
    else { ctx.fillStyle = `rgba(255,255,255,${0.8 - k})`; ctx.beginPath(); ctx.arc(sx, sy, 10 * v.z * (0.5 + k), 0, 7); ctx.fill(); }
  }
}
