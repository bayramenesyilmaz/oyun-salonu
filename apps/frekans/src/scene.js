// Yolculuk sahnesi: yan görünüm, dolgulu çizgi roman tarzı, parallax katmanlar
const INK = '#1b1230';
const TAU = Math.PI * 2;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const BIOMES = {
  forest: { sky: ['#7fd3ff', '#c9f0ff'], far: '#5a8fb8', mid: '#2f9e6a', midDark: '#1f7a50', ground: '#7a5634', road: '#4a4458', top: '#59c26a', prop: 'pine' },
  desert: { sky: ['#ffb36b', '#ffe3a3'], far: '#e08a5a', mid: '#e8b064', midDark: '#c98b45', ground: '#f0c27a', road: '#8a6e5a', top: '#f6d28e', prop: 'cactus' },
  snow: { sky: ['#a8c8ff', '#eef4ff'], far: '#8aa6d6', mid: '#dfe9ff', midDark: '#b3c4e6', ground: '#f4f8ff', road: '#6b7894', top: '#ffffff', prop: 'snowpine' },
  hills: { sky: ['#8fd0ff', '#fff0c9'], far: '#9b8fd1', mid: '#8fbf5a', midDark: '#6f9e45', ground: '#b98a58', road: '#5c5466', top: '#a6d66a', prop: 'olive' },
  jungle: { sky: ['#6fd6c8', '#d9fff0'], far: '#3f9a8a', mid: '#1f8a5a', midDark: '#146a44', ground: '#6a4a2a', road: '#4a3f44', top: '#3fc06a', prop: 'palm' },
  city: { sky: ['#b49ad6', '#ffd6b8'], far: '#7a6a9a', mid: '#8a7f9e', midDark: '#5e5474', ground: '#6e6878', road: '#3e3a4a', top: '#8d8a96', prop: 'ruin' },
  sea: { sky: ['#6fb8ff', '#d6f0ff'], far: '#6a8fc8', mid: '#2a7fd4', midDark: '#1a5fb0', ground: '#1f6fc4', road: '#1f6fc4', top: '#7fd0ff', prop: 'wave' },
};
export function biomeFor(lat, sea, seed) {
  if (sea) return 'sea';
  const a = Math.abs(lat);
  if (hash(seed) < 0.18) return 'city';
  if (a > 58) return 'snow';
  if (a > 44) return 'forest';
  if (a > 30) return 'hills';
  if (a > 14) return 'desert';
  return 'jungle';
}

// ---- yardımcılar ----
function outline(c, w = 3) { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
function blob(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); outline(c); }
function halftone(c, W, H, col, top, bot) {
  c.fillStyle = col;
  for (let y = top; y < bot; y += 9) for (let x = (y / 9) % 2 ? 4 : 0; x < W; x += 9) { const r = 2.2 * (1 - (y - top) / (bot - top)); if (r > 0.3) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }
}

function drawProp(c, kind, x, gy, s, B) {
  c.save(); c.translate(x, gy); c.scale(s, s);
  if (kind === 'pine' || kind === 'snowpine') {
    c.fillStyle = '#6a4a2a'; c.fillRect(-4, -14, 8, 14); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-4, -14, 8, 14);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-26 + i * 5, -12 - i * 18); c.lineTo(0, -50 - i * 18); c.lineTo(26 - i * 5, -12 - i * 18); c.closePath(); c.fillStyle = i % 2 ? B.mid : B.midDark; if (kind === 'snowpine') c.fillStyle = i % 2 ? '#3f8a6a' : '#2e6e54'; c.fill(); outline(c); }
    if (kind === 'snowpine') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-10, -84); c.lineTo(0, -104); c.lineTo(10, -84); c.closePath(); c.fill(); }
  } else if (kind === 'cactus') {
    c.fillStyle = '#4fae5a'; c.beginPath(); c.roundRect(-8, -60, 16, 60, 8); c.fill(); outline(c);
    c.beginPath(); c.roundRect(-24, -40, 12, 22, 6); c.fill(); outline(c); c.beginPath(); c.roundRect(12, -48, 12, 26, 6); c.fill(); outline(c);
  } else if (kind === 'olive') {
    c.fillStyle = '#7a5634'; c.fillRect(-4, -26, 8, 26); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-4, -26, 8, 26);
    blob(c, -10, -36, 16, '#7fb04a'); blob(c, 10, -40, 18, '#8fc45a'); blob(c, 0, -52, 14, '#9fd46a');
  } else if (kind === 'palm') {
    c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -40, 4, -80); c.stroke(); c.strokeStyle = '#a07040'; c.lineWidth = 6; c.stroke();
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.6; c.beginPath(); c.moveTo(4, -80); c.quadraticCurveTo(4 + Math.cos(a) * 30, -80 + Math.sin(a) * 30 - 6, 4 + Math.cos(a) * 46, -80 + Math.sin(a) * 46 + 14); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#3fc06a'; c.stroke(); }
  } else if (kind === 'ruin') {
    const h = 60 + hash(x) * 70, w = 40 + hash(x + 1) * 30;
    c.fillStyle = '#9a8fb0'; c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -h); c.lineTo(-w / 6, -h + 12); c.lineTo(w / 6, -h - 6); c.lineTo(w / 2, -h + 18); c.lineTo(w / 2, 0); c.closePath(); c.fill(); outline(c);
    c.fillStyle = '#2a2240'; for (let yy = -h + 26; yy < -10; yy += 20) for (let xx = -w / 2 + 8; xx < w / 2 - 10; xx += 16) if (hash(xx * 3 + yy) > 0.3) c.fillRect(xx, yy, 8, 10);
  }
  c.restore();
}

// ---- araçlar ----
function drawCar(c, x, y, t, speed, night, hp) {
  const bob = speed > 0 ? Math.sin(t * 22) * 1.5 : 0;
  c.save(); c.translate(x, y + bob);
  if (night) { const g = c.createLinearGradient(40, -20, 200, -10); g.addColorStop(0, 'rgba(255,240,170,.55)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(44, -22); c.lineTo(220, -50); c.lineTo(220, 20); c.lineTo(44, -12); c.fill(); }
  // gövde
  c.beginPath(); c.moveTo(-54, -10); c.lineTo(-54, -34); c.quadraticCurveTo(-52, -40, -44, -40); c.lineTo(-20, -40); c.lineTo(-8, -62); c.lineTo(26, -62); c.quadraticCurveTo(32, -62, 34, -56); c.lineTo(42, -40); c.lineTo(50, -38); c.quadraticCurveTo(56, -36, 56, -28); c.lineTo(56, -10); c.closePath();
  c.fillStyle = hp < 35 ? '#c96a4a' : '#ff7a3d'; c.fill(); outline(c, 3.5);
  c.fillStyle = '#ffb27a'; c.fillRect(-50, -36, 100, 6);
  // camlar ve sürücü
  c.beginPath(); c.moveTo(-14, -40); c.lineTo(-4, -57); c.lineTo(8, -57); c.lineTo(8, -40); c.closePath(); c.fillStyle = '#bfeaff'; c.fill(); outline(c, 2.5);
  c.beginPath(); c.moveTo(13, -40); c.lineTo(13, -57); c.lineTo(25, -57); c.lineTo(34, -40); c.closePath(); c.fillStyle = '#bfeaff'; c.fill(); outline(c, 2.5);
  blob(c, 3, -47, 6, '#ffcf9e'); c.fillStyle = '#3a2a4a'; c.beginPath(); c.arc(3, -50, 6, Math.PI, TAU); c.fill();
  // tavan çantası, far, stop
  c.fillStyle = '#5b9e5a'; c.beginPath(); c.roundRect(-6, -72, 30, 10, 4); c.fill(); outline(c, 2.5);
  c.fillStyle = '#fff6a0'; c.beginPath(); c.arc(52, -30, 4, 0, TAU); c.fill(); outline(c, 2);
  c.fillStyle = '#ff4d5e'; c.fillRect(-56, -30, 5, 8);
  // tekerler
  for (const wx of [-30, 32]) { c.save(); c.translate(wx, -8); c.rotate(t * speed * 0.12); blob(c, 0, 0, 13, '#2a2238'); c.fillStyle = '#c9c4d6'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.strokeStyle = '#c9c4d6'; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.moveTo(0, -9); c.lineTo(0, 9); c.stroke(); c.restore(); }
  c.restore();
}
function drawWalker(c, x, y, t, speed, dog) {
  const ph = speed > 0 ? t * 9 : 0, sw = Math.sin(ph) * 0.6;
  c.save(); c.translate(x, y);
  const leg = (a, col) => { c.save(); c.translate(0, -30); c.rotate(a); c.fillStyle = col; c.beginPath(); c.roundRect(-4, 0, 8, 30, 4); c.fill(); outline(c, 2.5); c.restore(); };
  leg(-sw, '#3a4a7a'); leg(sw, '#4a5a8a');
  c.fillStyle = '#ff7a3d'; c.beginPath(); c.roundRect(-11, -62, 22, 34, 8); c.fill(); outline(c, 3);
  c.fillStyle = '#5b9e5a'; c.beginPath(); c.roundRect(-20, -60, 12, 26, 5); c.fill(); outline(c, 2.5);
  blob(c, 2, -72, 10, '#ffcf9e'); c.fillStyle = '#3a2a4a'; c.beginPath(); c.arc(2, -75, 10, Math.PI, TAU); c.fill();
  c.save(); c.translate(6, -56); c.rotate(-sw * 0.8); c.fillStyle = '#ff7a3d'; c.beginPath(); c.roundRect(-3, 0, 7, 22, 3); c.fill(); outline(c, 2); c.restore();
  c.restore();
  if (dog) drawDog(c, x - 50, y, t, speed);
}
function drawDog(c, x, y, t, speed) {
  const b = speed > 0 ? Math.abs(Math.sin(t * 12)) * 4 : 0;
  c.save(); c.translate(x, y - b);
  c.fillStyle = '#d99a5a'; c.beginPath(); c.roundRect(-16, -22, 30, 14, 7); c.fill(); outline(c, 2.5);
  blob(c, 16, -26, 8, '#d99a5a'); c.fillStyle = '#7a4a2a'; c.beginPath(); c.ellipse(13, -32, 4, 7, -0.4, 0, TAU); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; for (const lx of [-12, -4, 6, 11]) { c.beginPath(); c.moveTo(lx, -10); c.lineTo(lx + Math.sin(t * 12 + lx) * (speed > 0 ? 3 : 0), 0); c.stroke(); }
  c.beginPath(); c.moveTo(-16, -18); c.quadraticCurveTo(-26, -26 + Math.sin(t * 15) * 4, -24, -32); c.stroke();
  c.restore();
}
function drawBoat(c, x, y, t, speed, raft, night) {
  const bob = Math.sin(t * 3) * 4, tilt = Math.sin(t * 2.3) * 0.05;
  c.save(); c.translate(x, y + bob); c.rotate(tilt);
  if (raft) {
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#3a8fd0' : '#4aa0e0'; c.beginPath(); c.roundRect(-52 + i * 26, -16, 24, 18, 8); c.fill(); outline(c, 2.5); }
    c.fillStyle = '#b5844f'; c.fillRect(-56, -22, 112, 8); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(-56, -22, 112, 8);
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -100); c.stroke();
    c.beginPath(); c.moveTo(4, -96); c.quadraticCurveTo(48 + Math.sin(t * 2) * 6, -70, 4, -34); c.closePath(); c.fillStyle = '#fff4d6'; c.fill(); outline(c, 3);
    drawWalker(c, -26, -22, t, 0, false);
  } else {
    c.beginPath(); c.moveTo(-62, -30); c.lineTo(66, -30); c.lineTo(48, 0); c.lineTo(-52, 0); c.closePath(); c.fillStyle = '#fff4d6'; c.fill(); outline(c, 3.5);
    c.fillStyle = '#ff4d5e'; c.fillRect(-58, -14, 110, 6);
    c.beginPath(); c.roundRect(-30, -58, 44, 28, 6); c.fillStyle = '#2ec4b6'; c.fill(); outline(c, 3);
    c.fillStyle = '#bfeaff'; c.fillRect(-24, -52, 14, 12); c.fillRect(-4, -52, 14, 12);
    blob(c, -17, -46, 5, '#ffcf9e');
    if (night) { c.fillStyle = '#fff6a0'; c.beginPath(); c.arc(16, -60, 4, 0, TAU); c.fill(); }
    if (speed > 0) { c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-70 - i * 18, -4, 6 + ((t * 40 + i * 9) % 10), Math.PI * 0.6, Math.PI * 1.4); c.stroke(); } }
  }
  c.restore();
}

// ---- ana çizim ----
// st: { biome, t, scroll, speed, vehicle, night(0..1), weather, dog, carHp, stopped, camp }
export function drawScene(c, W, H, st) {
  const B = BIOMES[st.biome] || BIOMES.forest, n = st.night || 0, sea = st.biome === 'sea';
  const gy = H * 0.78;
  // gökyüzü
  const g = c.createLinearGradient(0, 0, 0, gy);
  g.addColorStop(0, mix(B.sky[0], '#141038', n)); g.addColorStop(1, mix(B.sky[1], '#3a2a6a', n));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  halftone(c, W, H, n > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.22)', 0, gy * 0.6);
  // güneş / ay
  if (n < 0.5) { c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(W * 0.78, H * 0.2, 26, 0, TAU); c.fill(); outline(c, 3); }
  else { c.fillStyle = '#fff8dc'; c.beginPath(); c.arc(W * 0.78, H * 0.18, 20, 0, TAU); c.fill(); outline(c, 3); c.fillStyle = mix(B.sky[0], '#141038', n); c.beginPath(); c.arc(W * 0.78 + 9, H * 0.16, 17, 0, TAU); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { const sx = hash(i) * W, sy = hash(i + 50) * gy * 0.6; c.fillRect(sx, sy, 2, 2); } }
  // bulutlar
  for (let i = 0; i < 4; i++) { const cx = ((hash(i + 7) * W * 1.6 - st.scroll * 0.05 * (1 + i * 0.3)) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3, cy = H * (0.1 + hash(i + 3) * 0.2);
    c.fillStyle = st.weather === 'storm' ? '#5a5a78' : st.weather === 'rain' ? '#9a9ab4' : '#ffffff'; c.beginPath(); c.arc(cx, cy, 16, 0, TAU); c.arc(cx + 18, cy - 8, 20, 0, TAU); c.arc(cx + 40, cy, 16, 0, TAU); c.rect(cx, cy, 40, 16); c.fill(); }
  // uzak dağlar
  layer(c, W, gy - 20, st.scroll * 0.15, 90, 60, mix(B.far, '#2a2050', n * 0.7), 1);
  // orta tepeler
  layer(c, W, gy - 4, st.scroll * 0.35, 60, 35, mix(B.midDark, '#1a1638', n * 0.6), 2);
  // dekor
  if (!sea) {
    const sp = 150, off = st.scroll * 0.6;
    for (let k = Math.floor(off / sp) - 1; k < Math.floor((off + W) / sp) + 2; k++) {
      if (hash(k) < 0.35) continue;
      drawProp(c, B.prop, k * sp - off + hash(k + 2) * 60, gy - 2, 0.7 + hash(k + 9) * 0.5, B);
    }
  }
  // zemin / deniz
  if (sea) {
    c.fillStyle = mix(B.mid, '#10204a', n * 0.6); c.fillRect(0, gy - 10, W, H);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
    for (let r = 0; r < 4; r++) { const yy = gy + r * 18, off = (st.scroll * (0.6 + r * 0.3) + r * 40) % 60; c.beginPath(); for (let x = -60 - off; x < W + 60; x += 60) { c.moveTo(x, yy); c.quadraticCurveTo(x + 15, yy - 8 - (st.weather === 'storm' ? 10 : 0) * Math.sin(st.t * 3 + x), x + 30, yy); } c.stroke(); }
  } else {
    c.fillStyle = mix(B.top, '#2a2a4a', n * 0.6); c.fillRect(0, gy - 6, W, 10);
    c.fillStyle = mix(B.road, '#1a1828', n * 0.5); c.fillRect(0, gy + 2, W, H * 0.14);
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, gy + 2); c.lineTo(W, gy + 2); c.stroke();
    c.fillStyle = '#ffd23f'; const off = st.scroll % 70; for (let x = -off; x < W; x += 70) c.fillRect(x, gy + H * 0.065, 34, 5);
    c.fillStyle = mix(B.ground, '#1a1828', n * 0.5); c.fillRect(0, gy + 2 + H * 0.14, W, H);
    c.fillStyle = 'rgba(0,0,0,.15)'; const o2 = (st.scroll * 1.3) % 90; for (let x = -o2; x < W; x += 90) { c.beginPath(); c.ellipse(x + 20, gy + H * 0.18, 10, 4, 0, 0, TAU); c.fill(); }
  }
  // kamp ateşi (dururken gece)
  if (st.camp && !sea) {
    const fx = W * 0.62, fy = gy + 6;
    c.fillStyle = '#6a4a2a'; c.fillRect(fx - 14, fy - 4, 28, 6);
    for (let i = 0; i < 3; i++) { const fl = 16 + Math.sin(st.t * 12 + i * 2) * 5; c.fillStyle = ['#ff4d5e', '#ff8a3d', '#ffd23f'][i]; c.beginPath(); c.moveTo(fx - 10 + i * 3, fy - 2); c.quadraticCurveTo(fx, fy - fl * (1.4 - i * 0.3) - 10, fx + 10 - i * 3, fy - 2); c.fill(); }
    const gl = c.createRadialGradient(fx, fy - 10, 5, fx, fy - 10, 120); gl.addColorStop(0, 'rgba(255,170,80,.35)'); gl.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = gl; c.fillRect(fx - 120, fy - 130, 240, 200);
  }
  // araç
  const vx = W * 0.36, vy = gy + (sea ? 4 : 8);
  if (st.vehicle === 'car') drawCar(c, vx, vy, st.t, st.speed, n > 0.5, st.carHp);
  else if (st.vehicle === 'boat') drawBoat(c, vx, vy, st.t, st.speed, false, n > 0.5);
  else if (st.vehicle === 'raft') drawBoat(c, vx, vy, st.t, st.speed, true, n > 0.5);
  else drawWalker(c, vx, vy, st.t, st.speed, st.dog);
  if (st.dog && st.vehicle === 'car') drawDog(c, vx - 90, vy, st.t, st.speed);
  // egzoz / toz
  if (st.speed > 0 && st.vehicle === 'car') for (let i = 0; i < 5; i++) { const k = (st.t * 2 + i / 5) % 1; c.fillStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; c.beginPath(); c.arc(vx - 60 - k * 60, vy - 16 - k * 14, 5 + k * 10, 0, TAU); c.fill(); }
  // hız çizgileri
  if (st.speed > 0.5) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { const y = H * 0.25 + hash(i) * H * 0.5, x = ((hash(i + 9) * W - st.t * 900) % W + W) % W; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 50, y); c.stroke(); } }
  // hava
  if (st.weather === 'rain' || st.weather === 'storm') { c.fillStyle = 'rgba(60,70,110,.22)'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,110,190,.75)'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 80; i++) { const x = (hash(i) * W * 1.2 + st.t * -200) % (W * 1.2), y = (hash(i + 3) * H + st.t * 700) % H; c.moveTo(x, y); c.lineTo(x - 6, y + 16); } c.stroke(); }
  if (st.weather === 'snow') { c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = ((hash(i) * W + Math.sin(st.t + i) * 20 - st.t * 30) % W + W) % W, y = (hash(i + 3) * H + st.t * 60) % H; c.beginPath(); c.arc(x, y, 2.5, 0, TAU); c.fill(); } }
  if (st.weather === 'fog') { c.fillStyle = 'rgba(230,230,240,.45)'; c.fillRect(0, 0, W, H); }
  if (st.weather === 'storm' && Math.sin(st.t * 1.7) > 0.985) { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, 0, W, H); }
  // gece kararması
  if (n > 0) { c.fillStyle = `rgba(16,10,50,${n * 0.35})`; c.fillRect(0, 0, W, H); }
  // çerçeve
  c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(3, 3, W - 6, H - 6);
}

function layer(c, W, base, off, amp, freq, col, seed) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, base + 40);
  for (let x = 0; x <= W + 10; x += 10) { const u = (x + off) / freq; c.lineTo(x, base - amp * (0.5 + 0.3 * Math.sin(u * 0.7 + seed) + 0.2 * Math.sin(u * 1.9 + seed * 3))); }
  c.lineTo(W, base + 40); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
}
function mix(a, b, k) {
  if (!k) return a;
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k), g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k), bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
  return `rgb(${r},${g},${bl})`;
}
export { drawCar, drawWalker, drawBoat, drawDog, INK, blob, outline };
