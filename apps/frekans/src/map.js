// Hafif harita: dünya bir kez arka plana çizilir, sonra sadece kırpılıp gösterilir.
// Haritaya dokunmak, gidilecek yönü o noktaya çevirir.
import { LAND_PATH } from './data/worldPath.js';
import { bearingDeg, destination } from './game/geoMath.js';
import { VAULT } from './data/places.js';
import { INK } from './scene.js';

let world = null; const WS = 8; // derece başına piksel (2880x1440)
function worldCanvas() {
  if (world) return world;
  world = document.createElement('canvas'); world.width = 360 * WS; world.height = 180 * WS;
  const c = world.getContext('2d');
  c.fillStyle = '#7fd0ff'; c.fillRect(0, 0, world.width, world.height);
  c.fillStyle = 'rgba(255,255,255,.25)';
  for (let y = 0; y < world.height; y += 14) for (let x = (y / 14) % 2 ? 7 : 0; x < world.width; x += 14) { c.beginPath(); c.arc(x, y, 1.6, 0, 6.283); c.fill(); }
  c.scale(WS, WS);
  const p = new Path2D(LAND_PATH);
  c.fillStyle = '#ffe9b0'; c.fill(p);
  c.lineWidth = 2.2 / WS; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(p);
  return world;
}

export function openMap(host, s, { onHeading, onClose, t: tr }) {
  const ov = document.createElement('div'); ov.className = 'mapov';
  ov.innerHTML = `<div class="maphead"><b>${tr('mapTitle')}</b><button class="mx">✕</button></div><canvas></canvas>
    <div class="mapbar"><button class="zin">＋</button><button class="zout">－</button><span class="hint">${tr('mapHint')}</span></div>`;
  host.appendChild(ov);
  const cv = ov.querySelector('canvas'), c = cv.getContext('2d');
  let span = 55, cx = s.pos.lon + 180, cy = 90 - s.pos.lat, drag = null, moved = false, t0 = performance.now(), raf = 0;
  const W0 = worldCanvas();
  const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; };
  fit();
  const toPx = (x, y) => { const k = cv.width / span; return [(x - cx) * k + cv.width / 2, (y - cy) * k + cv.height / 2]; };
  const toDeg = (px, py) => { const k = cv.width / span; return [(px - cv.width / 2) / k + cx, (py - cv.height / 2) / k + cy]; };
  const draw = () => {
    const W = cv.width, H = cv.height, k = W / span, t = (performance.now() - t0) / 1000;
    c.fillStyle = '#7fd0ff'; c.fillRect(0, 0, W, H);
    const sx = (cx - span / 2) * WS, sy = (cy - (span * H / W) / 2) * WS;
    c.imageSmoothingEnabled = true;
    c.drawImage(W0, sx, sy, span * WS, span * H / W * WS, 0, 0, W, H);
    // izlenen yol
    c.strokeStyle = '#ff7a3d'; c.lineWidth = 4; c.setLineDash([]); c.beginPath();
    s.trail.forEach((p, i) => { const [x, y] = toPx(p.lon + 180, 90 - p.lat); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
    const [px, py] = toPx(s.pos.lon + 180, 90 - s.pos.lat);
    // bugünkü rota
    const km = s.dayKm || 300, end = destination(s.pos.lat, s.pos.lon, s.heading, km), [ex, ey] = toPx(end.lon + 180, 90 - end.lat);
    c.strokeStyle = INK; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
    // sinyal tahmini
    if (s.est) {
      const e = destination(s.pos.lat, s.pos.lon, s.est.bearing, s.est.km), [qx, qy] = toPx(e.lon + 180, 90 - e.lat);
      const rr = Math.max(18, (s.est.km * s.est.spread * 0.5) / 111 * k);
      c.fillStyle = 'rgba(255,77,94,.12)'; c.beginPath(); c.arc(qx, qy, rr, 0, 6.283); c.fill();
      for (let i = 0; i < 2; i++) { const u = (t * 0.7 + i / 2) % 1; c.strokeStyle = `rgba(255,77,94,${1 - u})`; c.lineWidth = 4; c.beginPath(); c.arc(qx, qy, 10 + u * 40, 0, 6.283); c.stroke(); }
      c.fillStyle = '#ff4d5e'; c.beginPath(); c.arc(qx, qy, 8, 0, 6.283); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    }
    // görevler
    for (const q of s.quests) { const [qx, qy] = toPx(q.lon + 180, 90 - q.lat); c.font = '28px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(qx, qy, 18 + Math.sin(t * 4) * 2, 0, 6.283); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillText('!', qx, qy + 10); }
    if (s.clues >= 3) { const [vx, vy] = toPx(VAULT.lon + 180, 90 - VAULT.lat); c.font = '30px sans-serif'; c.textAlign = 'center'; c.fillText('❄️', vx, vy + 10); }
    // oyuncu
    c.save(); c.translate(px, py); c.rotate((s.heading * Math.PI) / 180);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, -18); c.lineTo(12, 12); c.lineTo(0, 6); c.lineTo(-12, 12); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore();
    c.fillStyle = INK; c.font = `bold ${22}px Nunito, sans-serif`; c.textAlign = 'left';
    c.fillText(`${Math.round(span * 111 * Math.cos((s.pos.lat * Math.PI) / 180))} km`, 14, H - 16);
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.addEventListener('pointerdown', (e) => { drag = pt(e); moved = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const q = pt(e), k = cv.width / span; if (Math.hypot(q[0] - drag[0], q[1] - drag[1]) > 8) moved = true; if (moved) { cx -= (q[0] - drag[0]) / k; cy -= (q[1] - drag[1]) / k; drag = q; } });
  cv.addEventListener('pointerup', (e) => {
    if (drag && !moved) { const [x, y] = toDeg(...pt(e)); onHeading(Math.round(bearingDeg(s.pos.lat, s.pos.lon, 90 - y, x - 180))); }
    drag = null;
  });
  ov.querySelector('.zin').onclick = () => { span = Math.max(4, span / 1.6); };
  ov.querySelector('.zout').onclick = () => { span = Math.min(200, span * 1.6); };
  const close = () => { cancelAnimationFrame(raf); ov.remove(); onClose && onClose(); };
  ov.querySelector('.mx').onclick = close;
  return close;
}
