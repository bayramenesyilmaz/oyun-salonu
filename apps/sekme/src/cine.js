// Ara sahne oynatıcı: anime/film kareleri, kamera kaydırma, manga paneller, altyazı. Seslendirme yok, sadece efekt.
import { drawPerson, drawSymbol, drawBackground } from './game/draw.js';
import { FX } from './game/sfx.js';

const VW = 1280, VH = 720, TAU = Math.PI * 2;
const WHO = { sekme: ['SEKME', '#9fd0ff'], arda: ['ARDA', '#7ee0a0'], demir: ['DEMİR', '#ffd27a'], golge: ['GÖLGE', '#ff5a6a'], elif: ['ELİF', '#ff9ec4'], '': ['', '#fff'] };
const rnd = (s) => { s = Math.sin(s * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- sahneler ----------
function rain(c, t, n = 160, a = 0.35) { c.strokeStyle = `rgba(180,200,255,${a})`; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < n; i++) { const x = (rnd(i) * 1500 - (t * 400 + i * 37) % 1500 + 1500) % 1500 - 100, y = (rnd(i + 9) * 800 + t * 1400) % 800 - 40; c.moveTo(x, y); c.lineTo(x + 6, y - 30); } c.stroke(); }
function speedLines(c, t, cx = VW / 2, cy = VH / 2, col = 'rgba(255,255,255,.55)') { c.save(); c.strokeStyle = col; for (let i = 0; i < 70; i++) { const a = rnd(i) * TAU, r0 = 180 + rnd(i + 3) * 160 + (t * 600 % 200); c.lineWidth = 1 + rnd(i + 5) * 4; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * 1100, cy + Math.sin(a) * 1100); c.stroke(); } c.restore(); }
function bust(c, kind, x, y, s, face = 1, o = {}) { drawPerson(c, { x, y: y + 92 * s * 0.55, face, kind, scale: s, aim: o.aim ?? -0.2, gun: o.gun ?? false, t: o.t || 0, hold: o.hold ?? (o.gun ? undefined : 'down'), hurt: o.hurt }); }
function monitors(c, t) {
  c.fillStyle = '#0b1020'; c.fillRect(0, 0, VW, VH);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
    const x = 90 + k * 190, y = 60 + r * 130;
    c.fillStyle = '#101a30'; c.fillRect(x, y, 170, 110); c.fillStyle = (k + r) % 3 ? '#14304a' : '#2a1420'; c.fillRect(x + 8, y + 8, 154, 94);
    c.strokeStyle = 'rgba(120,200,255,.35)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 8; i++) { c.moveTo(x + 14, y + 20 + i * 10); c.lineTo(x + 14 + rnd(r * 9 + k + i) * 130, y + 20 + i * 10); } c.stroke();
    if ((k + r) % 3 === 0) drawSymbol(c, x + 85, y + 55, 28, t, { glow: true });
  }
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, VW, VH);
  c.fillStyle = '#1a2238'; c.fillRect(0, 560, VW, 160);
}
const SCENES = {
  city(c, t) { drawBackground(c, 'roof', VW, VH, { x: t * 60 }, t); c.fillStyle = '#0a0d1c'; c.fillRect(0, 600, VW, 120); rain(c, t); },
  hq(c, t) { monitors(c, t); },
  map(c, t) {
    c.fillStyle = '#06101c'; c.fillRect(0, 0, VW, VH);
    c.strokeStyle = 'rgba(80,200,255,.18)'; c.lineWidth = 1; for (let x = 0; x < VW; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, VH); c.stroke(); } for (let y = 0; y < VH; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(VW, y); c.stroke(); }
    c.fillStyle = 'rgba(80,200,255,.25)'; c.beginPath(); c.moveTo(0, 420); c.bezierCurveTo(300, 380, 500, 470, 760, 430); c.lineTo(900, 560); c.lineTo(1280, 520); c.lineTo(1280, 720); c.lineTo(0, 720); c.fill();
    c.strokeStyle = '#4dd6ff'; c.lineWidth = 3; for (let i = 0; i < 6; i++) c.strokeRect(500 + i * 60, 300 + (i % 2) * 30, 48, 30);
    const p = 1 + Math.sin(t * 6) * 0.2; c.fillStyle = '#ff3048'; c.beginPath(); c.arc(700, 320, 14 * p, 0, TAU); c.fill(); c.strokeStyle = '#ff3048'; c.lineWidth = 3; c.beginPath(); c.arc(700, 320, 40 + (t * 60 % 60), 0, TAU); c.stroke();
    drawSymbol(c, 1080, 160, 70, t, { glow: true });
  },
  van(c, t) {
    c.fillStyle = '#0d1018'; c.fillRect(0, 0, VW, VH);
    c.fillStyle = '#1b2030'; c.fillRect(60, 80, 1160, 560);
    for (let i = 0; i < 3; i++) { c.fillStyle = '#0a2a38'; c.fillRect(140 + i * 220, 360, 180, 110); c.fillStyle = 'rgba(80,220,255,.6)'; c.fillRect(150 + i * 220, 370, 160, 90); }
    c.fillStyle = 'rgba(80,220,255,.12)'; c.fillRect(0, 0, VW, VH);
  },
  dock(c, t) { drawBackground(c, 'liman', VW, VH, { x: t * 200 }, t); c.fillStyle = '#1a1634'; c.fillRect(0, 600, VW, 120); },
  noise(c, t) { const im = c.createImageData(160, 90); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } const tmp = document.createElement('canvas'); tmp.width = 160; tmp.height = 90; tmp.getContext('2d').putImageData(im, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(tmp, 0, 0, VW, VH); c.imageSmoothingEnabled = true; c.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 0; y < VH; y += 6) c.fillRect(0, y, VW, 3); },
  vanOpen(c, t) {
    drawBackground(c, 'depo', VW, VH, { x: 0 }, t); c.fillStyle = '#0c0f1a'; c.fillRect(0, 600, VW, 120);
    c.fillStyle = '#d8dce6'; c.fillRect(300, 300, 560, 300); c.fillStyle = '#1b2030'; c.fillRect(620, 320, 220, 260);
    c.fillStyle = '#b8bcc8'; c.save(); c.translate(840, 320); c.rotate(0.5); c.fillRect(0, 0, 30, 260); c.restore();
    c.fillStyle = '#0a2a38'; c.fillRect(660, 500, 120, 60); c.strokeStyle = '#7ad8ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(670, 505); c.lineTo(720, 540); c.lineTo(700, 555); c.stroke();
    rain(c, t, 200, 0.4);
  },
  road(c, t) {
    c.fillStyle = '#05060c'; c.fillRect(0, 0, VW, VH); const g = c.createLinearGradient(0, 360, 0, VH); g.addColorStop(0, '#10131f'); g.addColorStop(1, '#222838'); c.fillStyle = g; c.beginPath(); c.moveTo(600, 360); c.lineTo(680, 360); c.lineTo(1280, 720); c.lineTo(0, 720); c.fill();
    const k = Math.min(1, t / 3), x = 640, y = 360 + (1 - k) * 200, s = 1 - k * 0.85;
    c.fillStyle = `rgba(255,30,40,${0.9})`; c.beginPath(); c.arc(x - 50 * s, y, 10 * s + 2, 0, TAU); c.arc(x + 50 * s, y, 10 * s + 2, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,30,40,.25)'; c.beginPath(); c.moveTo(x - 50 * s, y); c.lineTo(400, 720); c.lineTo(880, 720); c.lineTo(x + 50 * s, y); c.fill();
    rain(c, t, 200, 0.4);
  },
  phone(c, t, sh) {
    c.fillStyle = '#05060c'; c.fillRect(0, 0, VW, VH);
    c.fillStyle = '#16181f'; c.beginPath(); c.roundRect ? c.roundRect(390, 20, 500, 680, 46) : c.rect(390, 20, 500, 680); c.fill();
    c.save(); c.beginPath(); c.rect(410, 60, 460, 600); c.clip();
    c.fillStyle = '#120a0c'; c.fillRect(410, 60, 460, 600);
    const lamp = c.createRadialGradient(640, 200, 10, 640, 300, 360); lamp.addColorStop(0, 'rgba(255,220,160,.35)'); lamp.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = lamp; c.fillRect(410, 60, 460, 600);
    if (sh.timer) { c.fillStyle = '#ff3048'; c.font = '800 84px monospace'; c.textAlign = 'center'; const left = 24 * 3600 - Math.floor(t * 37); const hh = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor(left / 60) % 60).padStart(2, '0'), ss = String(left % 60).padStart(2, '0'); c.fillText(`${hh}:${mm}:${ss}`, 640, 380); drawSymbol(c, 640, 200, 60, t, { glow: true }); }
    else {
      c.fillStyle = '#3a2a22'; c.fillRect(560, 470, 160, 14); c.fillRect(570, 484, 10, 140); c.fillRect(700, 484, 10, 140);
      bust(c, 'arda', 640, 380, 3.2, 1, { hold: 'down', t, hurt: true });
      c.strokeStyle = '#c9a46a'; c.lineWidth = 6; for (const yy of [430, 470, 540]) { c.beginPath(); c.moveTo(590, yy); c.lineTo(690, yy + 8); c.stroke(); }
      bust(c, 'golge', 500 + Math.sin(t) * 10, 330, 4, 1, { t, gun: true, aim: 0.3 });
    }
    c.fillStyle = '#ff3048'; c.beginPath(); c.arc(440, 90, 9 * (Math.sin(t * 8) > 0 ? 1 : 0.4), 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '700 22px monospace'; c.textAlign = 'left'; c.fillText('CANLI', 456, 98);
    if (Math.random() < 0.25) { c.fillStyle = 'rgba(255,40,80,.25)'; c.fillRect(410, 60 + Math.random() * 600, 460, 10 + Math.random() * 30); c.fillStyle = 'rgba(80,255,255,.2)'; c.fillRect(410, 60 + Math.random() * 600, 460, 6); }
    c.restore();
  },
  eyes(c, t) {
    c.fillStyle = '#0a0d1c'; c.fillRect(0, 0, VW, VH); speedLines(c, t, VW / 2, VH / 2, 'rgba(255,60,80,.35)');
    const cx = VW / 2 + Math.sin(t * 0.7) * 6, cy = VH / 2 + 60;
    c.fillStyle = '#f1c9a5'; c.strokeStyle = '#11131a'; c.lineWidth = 10; c.beginPath(); c.arc(cx, cy, 330, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#2b1d16'; c.beginPath(); c.arc(cx - 20, cy - 70, 340, Math.PI * 0.98, TAU * 1.01); c.fill();
    c.fillStyle = '#12151d'; c.beginPath(); c.roundRect ? c.roundRect(cx - 300, cy - 70, 600, 110, 30) : c.rect(cx - 300, cy - 70, 600, 110); c.fill();
    const g = c.createLinearGradient(cx - 280, 0, cx + 280, 0); g.addColorStop(0, '#3a8fd0'); g.addColorStop(0.5 + Math.sin(t * 3) * 0.3, '#e8f6ff'); g.addColorStop(1, '#3a8fd0');
    c.fillStyle = g; c.shadowColor = '#7cc8ff'; c.shadowBlur = 40; c.fillRect(cx - 270, cy - 45, 540, 50); c.shadowBlur = 0;
    c.strokeStyle = '#11131a'; c.lineWidth = 8; c.beginPath(); c.moveTo(cx - 60, cy + 190); c.quadraticCurveTo(cx, cy + 175, cx + 60, cy + 190); c.stroke();
    c.restore();
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, 0, VW, 170); c.fillRect(0, 560, VW, 170);
  },
  gadget(c, t, sh) {
    monitors(c, t); c.fillStyle = 'rgba(10,14,30,.75)'; c.fillRect(0, 0, VW, VH);
    const g = c.createRadialGradient(640, 360, 20, 640, 360, 320); g.addColorStop(0, 'rgba(80,220,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
    c.save(); c.translate(640, 360); c.rotate(Math.sin(t) * 0.2); c.scale(1 + Math.sin(t * 2) * 0.03, 1);
    if (sh.item === 'sniper') { c.fillStyle = '#1c2028'; c.fillRect(-260, -14, 200, 34); c.fillRect(-60, -8, 300, 16); c.fillStyle = '#3a4150'; c.fillRect(-200, -52, 140, 28); c.fillStyle = '#7cc8ff'; c.beginPath(); c.arc(-62, -38, 12, 0, TAU); c.fill(); c.fillStyle = '#2a2e38'; c.beginPath(); c.moveTo(-260, -14); c.lineTo(-330, 40); c.lineTo(-260, 40); c.fill(); }
    else if (sh.item === 'bow') { c.strokeStyle = '#6b4a2a'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.arc(-60, 0, 190, -1.15, 1.15); c.stroke(); c.strokeStyle = '#ddd'; c.lineWidth = 3; c.beginPath(); c.moveTo(-60 + Math.cos(-1.15) * 190, Math.sin(-1.15) * 190); c.lineTo(-60 + Math.cos(1.15) * 190, Math.sin(1.15) * 190); c.stroke(); c.strokeStyle = '#e8d2a0'; c.lineWidth = 6; c.beginPath(); c.moveTo(40, 0); c.lineTo(280, 0); c.stroke(); c.fillStyle = '#e0243a'; c.fillRect(20, -10, 30, 20); }
    else if (sh.item === 'hook') { c.strokeStyle = '#dfe6f0'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 120); c.lineTo(0, -40); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -40); c.quadraticCurveTo(s * 70, -60, s * 60, -120); c.stroke(); } c.strokeStyle = '#c9a46a'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 120); for (let i = 0; i < 6; i++) c.quadraticCurveTo((i % 2 ? 40 : -40), 150 + i * 20, 0, 170 + i * 20); c.stroke(); }
    else { c.fillStyle = '#5a6070'; c.beginPath(); c.roundRect ? c.roundRect(-55, -90, 110, 180, 30) : c.rect(-55, -90, 110, 180); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(-55, -20, 110, 18); c.fillStyle = '#2a2e38'; c.fillRect(-20, -120, 40, 34); for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(200,205,220,${0.25})`; c.beginPath(); c.arc(Math.sin(t * 2 + i) * 120, -120 - i * 30 - (t * 40) % 40, 40, 0, TAU); c.fill(); } }
    c.restore();
  },
  heli(c, t) {
    drawBackground(c, 'roof', VW, VH, { x: 0 }, t); rain(c, t, 220, 0.45);
    const x = 300 + t * 160, y = 220 - t * 30;
    c.fillStyle = '#05060c'; c.beginPath(); c.ellipse(x, y, 120, 46, 0, 0, TAU); c.fill(); c.fillRect(x + 80, y - 12, 180, 18); c.fillRect(x - 60, y + 46, 140, 8);
    c.fillRect(x - 200 + Math.sin(t * 60) * 160, y - 54, 400 - Math.abs(Math.sin(t * 60)) * 260, 6);
    c.fillStyle = 'rgba(255,240,180,.18)'; c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x - 260, 720); c.lineTo(x + 140, 720); c.fill();
    c.fillStyle = '#ff3048'; c.beginPath(); c.arc(x + 250, y - 4, 6 * (Math.sin(t * 10) > 0 ? 1 : 0), 0, TAU); c.fill();
  },
  rooftop(c, t) { drawBackground(c, 'roof', VW, VH, { x: 200 }, t); c.fillStyle = '#1d2238'; c.fillRect(0, 600, VW, 120); rain(c, t, 200, 0.4); },
  black(c) { c.fillStyle = '#000'; c.fillRect(0, 0, VW, VH); },
  speed(c, t) { c.fillStyle = '#0e1430'; c.fillRect(0, 0, VW, VH); speedLines(c, t); },
};

// karakter katmanları: {k, x, y, s, face, hold, aim, gun}
function drawChars(c, sh, t) {
  for (const ch of sh.chars || []) {
    const bob = Math.sin(t * 2 + (ch.x || 0)) * 2;
    if (ch.run) drawPerson(c, { x: ch.x + t * (ch.run || 0), y: ch.y, face: ch.face || 1, kind: ch.k, scale: ch.s || 1, run: 1, t, aim: ch.aim ?? 0, gun: ch.gun ?? true });
    else bust(c, ch.k, ch.x, ch.y + bob, ch.s || 3, ch.face || 1, { hold: ch.hold, aim: ch.aim, gun: ch.gun, t, hurt: ch.hurt });
  }
}

export function playCine(shots, canvas, ui, onDone) {
  const ctx = canvas.getContext('2d');
  let i = -1, st = 0, typed = 0, raf = 0, done = false, flash = 0;
  const box = document.createElement('div'); box.className = 'cine';
  box.innerHTML = '<div class="cap"><b></b><p></p></div><div class="ttl"></div><button class="skip">Atla ▸▸</button>';
  ui.appendChild(box);
  const capB = box.querySelector('.cap b'), capP = box.querySelector('.cap p'), cap = box.querySelector('.cap'), ttl = box.querySelector('.ttl');
  const next = () => {
    i++; st = 0; typed = 0;
    if (i >= shots.length) { finish(); return; }
    const sh = shots[i];
    if (sh.sfx) (Array.isArray(sh.sfx) ? sh.sfx : [sh.sfx]).forEach((n) => FX[n] && FX[n]());
    if (sh.trans === 'flash') flash = 1; else if (sh.trans === 'slash') flash = 0.6;
    const w = WHO[sh.who || ''] || WHO[''];
    capB.textContent = w[0]; capB.style.color = w[1]; capP.textContent = '';
    cap.style.display = sh.text ? '' : 'none';
    ttl.innerHTML = sh.title ? `<span>${sh.title}</span>${sh.sub ? `<small>${sh.sub}</small>` : ''}` : ''; ttl.className = 'ttl' + (sh.title ? ' on' : '');
  };
  const finish = () => { if (done) return; done = true; cancelAnimationFrame(raf); box.remove(); onDone && onDone(); };
  const tap = () => { const sh = shots[i]; if (!sh) return; if (sh.text && typed < sh.text.length) typed = sh.text.length; else next(); };
  box.addEventListener('pointerdown', (e) => { if (e.target.classList.contains('skip')) return; tap(); });
  box.querySelector('.skip').onclick = (e) => { e.stopPropagation(); finish(); };
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; st += dt;
    const sh = shots[i]; if (!sh) return;
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(r.width * dpr)) { canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); }
    const W = canvas.width, H = canvas.height, k = Math.max(W / VW, H / VH);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    // kamera: z0->z1, kaydırma
    const d = sh.dur || 4, u = Math.min(1, st / d), e = u * u * (3 - 2 * u), cm = sh.cam || {};
    const z = (cm.z0 || 1) + ((cm.z1 || cm.z0 || 1.06) - (cm.z0 || 1)) * e, cx = (cm.x0 || 0) + ((cm.x1 ?? cm.x0 ?? 0) - (cm.x0 || 0)) * e, cy = (cm.y0 || 0) + ((cm.y1 ?? cm.y0 ?? 0) - (cm.y0 || 0)) * e;
    const shake = sh.shake ? (Math.random() - 0.5) * sh.shake * Math.max(0, 1 - st) : 0;
    ctx.setTransform(k * z, 0, 0, k * z, W / 2 - (VW / 2 + cx) * k * z + shake * k, H / 2 - (VH / 2 + cy) * k * z + shake * k);
    if (sh.panels) {
      sh.panels.forEach((p, n) => {
        const appear = Math.min(1, Math.max(0, (st - n * 0.45) / 0.3)); if (appear <= 0) return;
        ctx.save(); ctx.beginPath(); p.poly.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x + (1 - appear) * 300, y))); ctx.closePath(); ctx.clip();
        const ps = p.sh; ctx.translate(p.off ? p.off[0] : 0, p.off ? p.off[1] : 0); ctx.scale(p.z || 1, p.z || 1);
        (SCENES[ps.scene] || SCENES.black)(ctx, st, ps); drawChars(ctx, ps, st);
        ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); p.poly.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.stroke();
      });
    } else { (SCENES[sh.scene] || SCENES.black)(ctx, st, sh); drawChars(ctx, sh, st); }
    if (sh.speed) speedLines(ctx, st);
    // sinema bantları ve efektler
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bar = H * 0.1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 3); }
    if (sh.red) { ctx.fillStyle = `rgba(255,20,40,${0.25 + 0.15 * Math.sin(st * 10)})`; ctx.fillRect(0, 0, W, H); }
    if (sh.glitch && Math.random() < 0.3) { const y = Math.random() * H; ctx.drawImage(canvas, 0, y, W, 20, (Math.random() - 0.5) * 40, y, W, 20); }
    // altyazı yazımı
    if (sh.text) { const n = Math.min(sh.text.length, Math.floor(st * 42)); if (n > typed) { typed = n; if (n % 3 === 0) FX.type(); } capP.textContent = sh.text.slice(0, typed); }
    if (!sh.wait && st > d + (sh.text ? Math.max(0, sh.text.length / 42 - d + 1.6) : 0)) next();
    raf = requestAnimationFrame(loop);
  };
  next(); raf = requestAnimationFrame(loop);
  return finish;
}

// ---------- 1. bölüm senaryosu ----------
export const CINES = {
  intro: [
    { scene: 'city', dur: 3.5, cam: { z0: 1.15, z1: 1, y0: -40 }, title: 'KOD ADI: SEKME', sub: '1. Bölüm · Gözde', sfx: 'thunder', trans: 'flash' },
    { scene: 'hq', dur: 3, chars: [{ k: 'demir', x: 420, y: 420, s: 4.2 }], cam: { z0: 1, z1: 1.12, x0: -40, x1: -80 }, who: 'demir', text: 'Teşkilatın en iyi ajanı sensin, Sekme. Bu iş sana göre.', sfx: 'whoosh' },
    { scene: 'hq', dur: 2.5, chars: [{ k: 'agent', x: 820, y: 420, s: 4.4, face: -1 }], cam: { z0: 1.2, z1: 1.3, x0: 120, x1: 150, y0: -60 }, who: 'sekme', text: 'Hedef ne?' },
    { scene: 'map', dur: 4, cam: { z0: 1, z1: 1.25, x0: 0, x1: 60, y0: 0, y1: -30 }, who: 'demir', text: 'Kızıl Ağ limandaki depoda bir veri sürücüsü saklıyor. İçinde bütün ajanlarımızın kimliği var.', sfx: 'term' },
    { scene: 'van', dur: 3.5, chars: [{ k: 'arda', x: 640, y: 430, s: 4 }], cam: { z0: 1.05, z1: 1.12 }, who: 'arda', text: 'Kameralar bende, sen sadece sektir. Girip çıkacağız, söz!' },
    { scene: 'rooftop', dur: 3.2, chars: [{ k: 'elif', x: 640, y: 420, s: 4.2 }], cam: { z0: 1.1, z1: 1.2 }, who: 'elif', text: 'Ben karşı çatıdayım, seni dürbünden izliyorum. Yayını unutma: sessizdir.', sfx: 'thunder' },
    { scene: 'gadget', item: 'bow', dur: 2.6, who: 'elif', text: '...Ve bu sefer sağ salim geri dön. Akşam yemeğine sözümüz var.', sfx: 'pick' },
    { scene: 'eyes', dur: 2, who: 'sekme', text: 'Hiç kaçırdım mı?' },
    { panels: [
      { poly: [[0, 0], [700, 0], [560, 720], [0, 720]], sh: { scene: 'speed', chars: [{ k: 'agent', x: 330, y: 400, s: 4.6, aim: -0.3, gun: true }] } },
      { poly: [[720, 0], [1280, 0], [1280, 720], [580, 720]], sh: { scene: 'dock', chars: [{ k: 'agent', x: 900, y: 620, s: 1.6, run: 60, face: 1 }] } },
    ], dur: 2.6, sfx: 'whoosh', title: 'GÖREV 1', sub: 'Liman Deposu' },
  ],
  capture: [
    { scene: 'dock', dur: 3, chars: [{ k: 'agent', x: 200, y: 620, s: 1.8, run: 120 }], cam: { z0: 1.1, z1: 1 }, who: 'sekme', text: 'Sürücü bende. Arda, minibüsü çalıştır.' },
    { scene: 'noise', dur: 2.2, glitch: true, who: 'arda', text: 'Sekme... biri var... arkamda— AH!', sfx: ['glitch', 'hit'], shake: 30 },
    { scene: 'vanOpen', dur: 3.2, cam: { z0: 1.3, z1: 1.05, x0: 120, x1: 40 }, who: 'sekme', text: 'Arda? ARDA!', sfx: 'heart' },
    { scene: 'road', dur: 3.2, sfx: ['engine', 'tires'] },
    { scene: 'black', dur: 1.2, sfx: 'phone' },
    { scene: 'phone', dur: 4.2, glitch: true, cam: { z0: 1, z1: 1.15, y0: -20 }, who: 'golge', text: 'Sürücüyü bana getir, Sekme. Yoksa arkadaşını bir daha göremezsin.', sfx: 'glitch' },
    { scene: 'phone', timer: true, dur: 3.4, glitch: true, who: 'golge', text: 'Yirmi dört saatin var. Bizi bulursan... gel de al.' },
    { scene: 'eyes', dur: 2.6, red: true, cam: { z0: 1, z1: 1.2 }, who: 'sekme', text: 'Seni bulacağım.', sfx: 'heart', trans: 'flash' },
    { scene: 'rooftop', dur: 3.2, chars: [{ k: 'elif', x: 520, y: 420, s: 3.8 }, { k: 'agent', x: 780, y: 420, s: 3.8, face: -1 }], who: 'elif', text: 'Yalnız gitmene izin vermeyeceğim. Ama gideceksen... bunu al.' },
    { scene: 'gadget', item: 'sniper', dur: 2.8, who: 'elif', text: 'Dürbünlü tüfeğim. Uzaktan vur, yakına gelmelerine izin verme.', sfx: 'reload' },
    { scene: 'gadget', item: 'hook', dur: 3, who: 'demir', text: 'Bir de kanca halat. Sinyal eski şehrin çatılarından geliyor.', sfx: 'pick' },
    { scene: 'rooftop', dur: 2.4, chars: [{ k: 'agent', x: 640, y: 600, s: 1.8, run: 0, gun: true }], speed: true, title: 'GÖREV 3', sub: 'Yağmurlu Çatılar', sfx: 'thunder', trans: 'flash' },
  ],
  tower: [
    { scene: 'hq', dur: 3, chars: [{ k: 'demir', x: 420, y: 420, s: 4.2 }], who: 'demir', text: 'Aracı izledik: Merkez Kule. Kızıl Ağ\'ın yeni yuvası.' },
    { scene: 'gadget', item: 'smoke', dur: 3, who: 'demir', text: 'Duman bombası. Kameralar ve muhafızlar duman içinden göremez.', sfx: 'smoke' },
    { scene: 'phone', dur: 3.2, glitch: true, who: 'golge', text: 'Kuleye mi geliyorsun? Seni Doktor karşılayacak.' },
    { scene: 'city', dur: 2.2, cam: { z0: 1, z1: 1.3, y0: -80, y1: -140 }, title: 'GÖREV 4', sub: 'Kule Lobisi', trans: 'flash', sfx: 'whoosh' },
  ],
  dark: [
    { scene: 'eyes', dur: 2.4, who: 'sekme', text: 'Doktor düştü. Arda üst katlarda bir yerde.' },
    { scene: 'black', dur: 1.4, sfx: 'boom', who: 'golge', text: 'Hızlısın. Ama karanlıkta göremezsin.' },
    { scene: 'black', dur: 1.8, title: 'GÖREV 5', sub: 'Karanlık Kat', sfx: 'heart' },
  ],
  storm: [
    { scene: 'heli', dur: 3, who: 'arda', text: '(telsiz) Sekme! Beni çatıya çıkardılar, bir helikopter var!', sfx: ['thunder', 'engine'] },
    { panels: [
      { poly: [[0, 0], [1280, 0], [1280, 330], [0, 400]], sh: { scene: 'rooftop', chars: [{ k: 'kurt', x: 640, y: 300, s: 3.6, gun: true, aim: 0.2 }] }, off: [0, -60] },
      { poly: [[0, 420], [1280, 350], [1280, 720], [0, 720]], sh: { scene: 'eyes' } },
    ], dur: 3, who: 'golge', text: 'Kurt, onu oyala. Ben paketi alıyorum.', sfx: 'whoosh' },
    { scene: 'rooftop', dur: 2, speed: true, title: 'GÖREV 6', sub: 'Fırtına', trans: 'flash', sfx: 'thunder' },
  ],
  ending: [
    { scene: 'rooftop', dur: 3, chars: [{ k: 'arda', x: 560, y: 420, s: 3.8, hold: 'down' }, { k: 'agent', x: 800, y: 420, s: 3.8, face: -1 }], who: 'arda', text: 'Geldin... Geleceğini biliyordum.' },
    { scene: 'heli', dur: 3.2, who: 'golge', text: 'Bu sadece başlangıç, Sekme. Sürücü bende değil ama... sen benimsin.', sfx: 'engine' },
    { scene: 'rooftop', dur: 3.4, chars: [{ k: 'elif', x: 600, y: 420, s: 4 }, { k: 'agent', x: 720, y: 420, s: 4, face: -1 }], cam: { z0: 1, z1: 1.25 }, who: 'elif', text: 'Bir daha beni böyle korkutma. Söz ver.', sfx: 'heart' },
    { scene: 'eyes', dur: 2.2, who: 'sekme', text: 'Söz veremem. Ama hep döneceğim.' },
    { scene: 'van', dur: 3, chars: [{ k: 'arda', x: 640, y: 430, s: 4.4, hurt: true }], cam: { z0: 1.1, z1: 1.35 }, who: 'arda', text: 'Sekme... beni kaçıranlar bizim şifreleri biliyordu. Gölge teşkilattan biri.', sfx: 'heart' },
    { scene: 'eyes', dur: 2.4, red: true, who: 'sekme', text: 'İçimizde bir köstebek var.', trans: 'flash' },
    { scene: 'black', dur: 3.5, title: '1. BÖLÜM SONU', sub: 'Sırada: 2. Bölüm · Köstebek' },
  ],
};
