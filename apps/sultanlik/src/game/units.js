// Koddan çizilen küçük askerler. (x, y) ayak noktası, S temel boyut (px).
const INK = '#2a1a12';
function shadow(ctx, x, y, w) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.42, 0, 0, 7); ctx.fill(); }
function blob(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); }
function line(ctx, x1, y1, x2, y2, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

function man(ctx, x, y, S, col, o) {
  const step = Math.sin(o.walk || 0), bob = Math.abs(step) * S * 0.18, sw = o.hit ? 1 : 0, d = o.dir || 1;
  ctx.lineCap = 'round';
  line(ctx, x - S * 0.22, y - S * 0.55 - bob, x - S * 0.22 + step * S * 0.3, y, INK, S * 0.28);
  line(ctx, x + S * 0.22, y - S * 0.55 - bob, x + S * 0.22 - step * S * 0.3, y, INK, S * 0.28);
  const by = y - S * 1.2 - bob;
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, S * 0.12);
  ctx.beginPath(); ctx.moveTo(x - S * 0.42, by - S * 0.45); ctx.lineTo(x + S * 0.42, by - S * 0.45); ctx.lineTo(x + S * 0.62, by + S * 0.65); ctx.lineTo(x - S * 0.62, by + S * 0.65); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  line(ctx, x - S * 0.5, by + S * 0.2, x + S * 0.5, by + S * 0.2, '#e7c26a', S * 0.16);
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, S * 0.12);
  const hy = by - S * 0.88;
  blob(ctx, x, hy, S * 0.48, S * 0.48, '#f0c39a');
  ctx.fillStyle = INK; ctx.fillRect(x + d * S * 0.08, hy - S * 0.06, S * 0.12, S * 0.14); ctx.fillRect(x + d * S * 0.3, hy - S * 0.06, S * 0.1, S * 0.14);
  // miğfer
  ctx.beginPath(); ctx.arc(x, hy - S * 0.1, S * 0.52, Math.PI, 0); ctx.closePath(); ctx.fillStyle = o.helm || '#c9ced6'; ctx.fill(); ctx.stroke();
  line(ctx, x, hy - S * 0.6, x, hy - S * 0.95, col, S * 0.2);
  if (o.bow) {
    ctx.strokeStyle = '#6b3f1e'; ctx.lineWidth = S * 0.18; ctx.beginPath(); ctx.arc(x + d * S * 0.55, by, S * 0.75, d > 0 ? -1.2 : Math.PI - 1.2, d > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke();
    line(ctx, x + d * S * 0.82, by - S * 0.68, x + d * S * (0.82 - sw * 0.6), by, '#eee', 1);
  } else {
    const a = o.hit ? 0.25 : -0.9;
    line(ctx, x + d * S * 0.6, by, x + d * (S * 0.6 + Math.cos(a) * S * 1.1), by + Math.sin(a) * S * 1.1, '#eef2f6', S * 0.2);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, S * 0.12);
    blob(ctx, x - d * S * 0.55, by + S * 0.12, S * 0.34, S * 0.45, '#a9702f'); blob(ctx, x - d * S * 0.55, by + S * 0.12, S * 0.12, S * 0.14, '#e7c26a');
  }
  ctx.lineCap = 'butt';
}

export function drawFigure(ctx, x, y, S, u) {
  const o = { walk: u.walk, hit: u.hit, dir: u.dir };
  ctx.save(); ctx.lineJoin = 'round';
  if (u.k === 'kocbasi') {
    shadow(ctx, x, y, S * 1.8);
    man(ctx, x - S, y - S * 0.2, S * 0.62, u.col, { walk: u.walk }); man(ctx, x + S, y - S * 0.2, S * 0.62, u.col, { walk: (u.walk || 0) + 2 });
    const push = u.hit ? (u.dir || 1) * S * 0.6 : 0;
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, S * 0.14);
    ctx.fillStyle = '#7a4a24'; ctx.beginPath(); ctx.roundRect(x - S * 1.5 + push, y - S * 1.15, S * 3, S * 0.7, S * 0.3); ctx.fill(); ctx.stroke();
    blob(ctx, x + (u.dir || 1) * S * 1.5 + push, y - S * 0.8, S * 0.36, S * 0.42, '#9aa3ad');
    blob(ctx, x - S * 0.8, y - S * 0.25, S * 0.34, S * 0.34, '#4a2c16'); blob(ctx, x + S * 0.8, y - S * 0.25, S * 0.34, S * 0.34, '#4a2c16');
  } else if (u.k === 'atli') {
    shadow(ctx, x, y, S * 1.3);
    const d = u.dir || 1, step = Math.sin(u.walk || 0) * S * 0.35;
    for (const [lx, ph] of [[-0.8, 1], [-0.4, -1], [0.4, -1], [0.8, 1]]) line(ctx, x + lx * S, y - S * 0.8, x + lx * S + step * ph, y, '#3d2314', S * 0.22);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, S * 0.12);
    blob(ctx, x, y - S, S * 1.1, S * 0.58, '#8a5230');
    blob(ctx, x + d * S * 1.15, y - S * 1.55, S * 0.38, S * 0.5, '#8a5230');
    man(ctx, x - d * S * 0.15, y - S * 0.8, S * 0.78, u.col, { hit: u.hit, dir: d });
  } else {
    const big = u.k === 'muhafiz', k = big ? 1.35 : 1;
    shadow(ctx, x, y, S * 0.75 * k);
    man(ctx, x, y, S * k, u.col, { ...o, bow: u.k === 'okcu', helm: big ? '#5b6470' : u.k === 'okcu' ? '#2f7d4a' : '#c9ced6' });
  }
  ctx.restore();
}
