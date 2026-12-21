// Mini oyunlar: scare (dokun-kovala), dodge (şerit değiştir), pump (zamanlama), wires (kablo bulmacası), tune (frekans ayarı)
import { INK, blob, drawCar, drawBoat } from './scene.js';
import { FX } from './game/sfx.js';

const TAU = Math.PI * 2;
const TXT = {
  tr: { scare: 'Yaklaşanlara DOKUN, fenerle kovala!', dodge: 'Sola / sağa dokun: engellerden kaç!', pump: 'İbre YEŞİLDEYKEN bas! (3 isabet)', wires: 'Parçaları döndür: kıvılcımı pile ulaştır!', tune: 'Kaydırarak dalgaları üst üste getir!', ready: 'HAZIR...', go: 'BAŞLA!', win: 'BAŞARDIN!', lose: 'OLMADI!', retry: '▶ Reklam izle, tekrar dene', ok: 'Devam' },
  en: { scare: 'TAP the ones coming, scare them off!', dodge: 'Tap left / right: dodge!', pump: 'Tap when the needle is GREEN! (3 hits)', wires: 'Rotate tiles: get the spark to the battery!', tune: 'Slide to match the waves!', ready: 'READY...', go: 'GO!', win: 'NAILED IT!', lose: 'MISSED!', retry: '▶ Watch ad, try again', ok: 'Continue' },
};

export function playGame(kind, host, { lang = 'tr', theme = 'wolves', dog = false, vehicle = 'car', onAd } = {}) {
  const L = TXT[lang] || TXT.tr;
  return new Promise((resolve) => {
    const ov = document.createElement('div'); ov.className = 'gameov';
    ov.innerHTML = `<div class="gbox"><div class="gtitle">${L[kind]}</div><div class="gwrap"><canvas></canvas><div class="gbig"></div></div><div class="gctl"></div></div>`;
    host.appendChild(ov);
    const cv = ov.querySelector('canvas'), c = cv.getContext('2d'), big = ov.querySelector('.gbig'), ctl = ov.querySelector('.gctl');
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cv.width = r.width * d; cv.height = r.height * d; const W = cv.width, H = cv.height;
    const G = GAMES[kind]({ c, W, H, d, ctl, theme, dog, vehicle });
    let state = 'intro', t = 0, last = performance.now(), raf = 0, result = null;
    const pop = (txt, cls = '') => { big.className = 'gbig on ' + cls; big.textContent = txt; big.style.animation = 'none'; void big.offsetWidth; big.style.animation = ''; };
    pop(L.ready); FX.ui();
    setTimeout(() => { pop(L.go); FX.whoosh(); state = 'play'; setTimeout(() => { if (state === 'play') big.className = 'gbig'; }, 600); }, 900);
    const end = (win) => {
      if (state === 'end') return; state = 'end'; result = win;
      pop(win ? L.win : L.lose, win ? 'win' : 'lose'); win ? FX.win() : FX.lose();
      setTimeout(() => {
        const box = document.createElement('div'); box.className = 'gend';
        box.innerHTML = `${!win && onAd ? `<button class="cbtn ad">${L.retry}</button>` : ''}<button class="cbtn ok">${L.ok}</button>`;
        ov.querySelector('.gbox').appendChild(box);
        box.querySelector('.ok').onclick = () => { FX.ui(); finish(win); };
        const ad = box.querySelector('.ad'); if (ad) ad.onclick = () => { FX.ui(); onAd(() => { finish(null); }); };
      }, 900);
    };
    const finish = (v) => { cancelAnimationFrame(raf); ov.remove(); G.cleanup && G.cleanup(); resolve(v); };
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      const res = G.step(state === 'play' ? dt : 0, t, state);
      if (state === 'play' && res !== undefined && res !== null) end(res);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const pt = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * d, (e.clientY - b.top) * d]; };
    cv.addEventListener('pointerdown', (e) => { if (state === 'play' && G.down) G.down(...pt(e)); });
    cv.addEventListener('pointermove', (e) => { if (state === 'play' && G.move) G.move(...pt(e)); });
    cv.addEventListener('pointerup', (e) => { if (state === 'play' && G.up) G.up(...pt(e)); });
  });
}
// tekrar dene: null döner → çağıran yeniden başlatır

function timerBar(c, W, k, col = '#2ec4b6') { c.fillStyle = '#fff4d6'; c.fillRect(12, 12, W - 24, 14); c.fillStyle = col; c.fillRect(12, 12, (W - 24) * Math.max(0, k), 14); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(12, 12, W - 24, 14); }
function hearts(c, W, n, max) { c.font = `${26}px sans-serif`; c.textAlign = 'right'; c.fillText('❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, max - n)), W - 14, 58); }

const GAMES = {
  // --- yaklaşan kurtları / zombileri dokunarak kovala
  scare({ c, W, H, d, theme, dog }) {
    const DUR = 12, gy = H * 0.78, foes = []; let spawn = 0.4, lives = 3, flashes = [], time = 0;
    const zombie = theme === 'zombies';
    const add = () => { const left = Math.random() < 0.5; foes.push({ x: left ? -40 : W + 40, dir: left ? 1 : -1, v: (60 + Math.random() * 50 + time * 6) * d * (dog ? 0.8 : 1), y: gy - Math.random() * H * 0.08, hit: 0, ph: Math.random() * 6 }); };
    return {
      step(dt, t) {
        time += dt;
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1650'); g.addColorStop(1, '#3a2a6a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#fff'; for (let i = 0; i < 25; i++) c.fillRect((i * 137) % W, (i * 71) % (H * 0.5), 2 * d, 2 * d);
        c.fillStyle = '#2a2050'; c.fillRect(0, gy, W, H - gy); c.strokeStyle = INK; c.lineWidth = 3 * d; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
        c.save(); c.translate(W / 2, gy + 6 * d); c.scale(d * 1.2, d * 1.2); drawCar(c, 0, 0, t, 0, true, 80); c.restore();
        if (dt) { spawn -= dt; if (spawn <= 0 && time < DUR - 1) { add(); spawn = Math.max(0.35, 1.1 - time * 0.06); } }
        for (const f of foes) {
          if (f.hit) { f.x -= f.dir * 420 * d * dt; f.hit += dt; } else f.x += f.dir * f.v * dt;
          const s = d * 1.5; c.save(); c.translate(f.x, f.y); c.scale(f.dir * s, s);
          if (zombie) { const sw = Math.sin(t * 6 + f.ph) * 0.3; c.fillStyle = '#7fbf6a'; c.beginPath(); c.roundRect(-10, -62, 20, 34, 6); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); blob(c, 0, -72, 11, '#9fd68a'); c.fillStyle = '#ff4d5e'; c.fillRect(2, -75, 4, 4); c.save(); c.translate(6, -54); c.rotate(-1.4 + sw); c.fillStyle = '#9fd68a'; c.fillRect(0, -3, 26, 7); c.restore(); c.fillStyle = '#5a4a7a'; c.fillRect(-8, -30, 7, 30); c.fillRect(2, -30, 7, 30); }
          else { const b = Math.abs(Math.sin(t * 12 + f.ph)) * 5; c.translate(0, -b); c.fillStyle = '#8a8fa8'; c.beginPath(); c.roundRect(-26, -34, 46, 20, 10); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(16, -36); c.lineTo(38, -40); c.lineTo(34, -24); c.lineTo(18, -18); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(22, -40); c.lineTo(24, -52); c.lineTo(30, -40); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(30, -33, 3, 0, TAU); c.fill(); c.strokeStyle = INK; for (const lx of [-20, -10, 6, 14]) { c.beginPath(); c.moveTo(lx, -16); c.lineTo(lx + Math.sin(t * 12 + lx) * 5, 0); c.stroke(); } }
          c.restore();
          if (!f.hit && Math.abs(f.x - W / 2) < 90 * d) { f.gone = true; lives--; FX.hurt(); }
        }
        for (let i = foes.length - 1; i >= 0; i--) if (foes[i].gone || foes[i].x < -200 || foes[i].x > W + 200) foes.splice(i, 1);
        for (const f of flashes) { f.t += dt || 0.016; c.fillStyle = `rgba(255,250,200,${Math.max(0, 0.7 - f.t * 2)})`; c.beginPath(); c.arc(f.x, f.y, 30 * d + f.t * 200 * d, 0, TAU); c.fill(); }
        flashes = flashes.filter((f) => f.t < 0.4);
        timerBar(c, W, 1 - time / DUR); hearts(c, W, lives, 3);
        if (lives <= 0) return false; if (time >= DUR) return true; return null;
      },
      down(x, y) {
        flashes.push({ x, y, t: 0 }); FX.ui();
        for (const f of foes) if (!f.hit && Math.abs(f.x - x) < 80 * d && Math.abs(f.y - 50 * d - y) < 100 * d) { f.hit = 0.01; FX.hit(); }
      },
    };
  },
  // --- şerit değiştirerek engellerden kaç (yol veya deniz)
  dodge({ c, W, H, d, theme, vehicle }) {
    const DUR = 13, lanes = 3, obs = []; let lane = 1, lx = 1, spawn = 0.5, lives = 3, time = 0, inv = 0;
    const sea = vehicle === 'boat' || vehicle === 'raft' || theme === 'storm';
    const LW = W / lanes, py = H * 0.8;
    return {
      step(dt, t) {
        time += dt; inv = Math.max(0, inv - dt); lx += (lane - lx) * Math.min(1, dt * 14);
        c.fillStyle = sea ? '#2a7fd4' : '#4a4458'; c.fillRect(0, 0, W, H);
        if (sea) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3 * d; for (let i = 0; i < 14; i++) { const y = ((i * 90 * d + time * 300 * d) % (H + 100)) - 50; c.beginPath(); c.arc((i * 173) % W, y, 18 * d, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
        else { c.fillStyle = '#ffd23f'; for (let k = 1; k < lanes; k++) for (let y = -60 * d + ((time * 600 * d) % (80 * d)); y < H; y += 80 * d) c.fillRect(k * LW - 3 * d, y, 6 * d, 40 * d); c.fillStyle = '#59c26a'; c.fillRect(0, 0, 8 * d, H); c.fillRect(W - 8 * d, 0, 8 * d, H); }
        if (dt) { spawn -= dt; if (spawn <= 0 && time < DUR - 1) { const free = Math.floor(Math.random() * lanes); for (let k = 0; k < lanes; k++) if (k !== free && Math.random() < 0.55) obs.push({ lane: k, y: -60 * d, kind: Math.random() }); spawn = Math.max(0.45, 1.0 - time * 0.04); } }
        const sp = (380 + time * 25) * d;
        for (const o of obs) {
          o.y += sp * dt; const x = o.lane * LW + LW / 2;
          c.save(); c.translate(x, o.y); c.scale(d, d);
          if (sea) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-40, 10); c.quadraticCurveTo(-10, -40, 30, -20); c.quadraticCurveTo(10, -10, 40, 10); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#7fd0ff'; c.fillRect(-40, 6, 80, 8); }
          else if (theme === 'zombies') { blob(c, 0, -10, 18, '#9fd68a'); c.fillStyle = '#ff4d5e'; c.fillRect(-8, -14, 5, 5); c.fillRect(4, -14, 5, 5); c.fillStyle = '#7fbf6a'; c.beginPath(); c.roundRect(-16, 6, 32, 26, 8); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
          else { c.fillStyle = '#8a7f9e'; c.beginPath(); c.moveTo(-30, 20); c.lineTo(-20, -18); c.lineTo(8, -24); c.lineTo(30, 20); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
          c.restore();
          if (!o.hit && o.lane === lane && Math.abs(o.y - py) < 50 * d) { o.hit = true; if (!inv) { lives--; inv = 0.8; FX.hurt(); } }
        }
        for (let i = obs.length - 1; i >= 0; i--) if (obs[i].y > H + 80 * d) obs.splice(i, 1);
        c.save(); c.translate(lx * LW + LW / 2, py + 40 * d); c.rotate(-Math.PI / 2); c.scale(d * 0.8, d * 0.8);
        if (inv && Math.floor(inv * 12) % 2) c.globalAlpha = 0.4;
        if (sea) drawBoat(c, 0, 0, t, 1, vehicle === 'raft', false); else drawCar(c, 0, 0, t, 1, false, 80);
        c.restore();
        timerBar(c, W, 1 - time / DUR); hearts(c, W, lives, 3);
        if (lives <= 0) return false; if (time >= DUR) return true; return null;
      },
      down(x) { lane = Math.max(0, Math.min(lanes - 1, lane + (x < W / 2 ? -1 : 1))); FX.whoosh(); },
    };
  },
  // --- zamanlama: ibre yeşildeyken bas
  pump({ c, W, H, d }) {
    let a = 0, dir = 1, hits = 0, tries = 0, zone = 0.5 + (Math.random() - 0.5) * 0.4, zw = 0.16, msg = null, msgT = 0, speed = 1.2;
    return {
      step(dt) {
        a += dir * dt * speed; if (a > 1) { a = 1; dir = -1; } if (a < 0) { a = 0; dir = 1; }
        c.fillStyle = '#ffe9b0'; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(255,138,61,.25)'; for (let y = 0; y < H; y += 12 * d) for (let x = (y / (12 * d)) % 2 ? 6 * d : 0; x < W; x += 12 * d) { c.beginPath(); c.arc(x, y, 2 * d, 0, TAU); c.fill(); }
        const cx = W / 2, cy = H * 0.7, R = Math.min(W, H) * 0.42, A0 = Math.PI * 1.1, A1 = Math.PI * 1.9;
        c.lineWidth = 34 * d; c.strokeStyle = '#ff4d5e'; c.beginPath(); c.arc(cx, cy, R, A0, A1); c.stroke();
        c.strokeStyle = '#59c26a'; c.beginPath(); c.arc(cx, cy, R, A0 + (A1 - A0) * (zone - zw / 2), A0 + (A1 - A0) * (zone + zw / 2)); c.stroke();
        c.lineWidth = 4 * d; c.strokeStyle = INK; c.beginPath(); c.arc(cx, cy, R + 17 * d, A0, A1); c.stroke(); c.beginPath(); c.arc(cx, cy, R - 17 * d, A0, A1); c.stroke();
        const ang = A0 + (A1 - A0) * a; c.lineWidth = 8 * d; c.strokeStyle = INK; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); c.stroke();
        blob(c, cx, cy, 16 * d, '#ff8a3d');
        c.font = `${40 * d}px Bangers, sans-serif`; c.textAlign = 'center'; c.fillStyle = INK; c.fillText('⛽ ' + '★'.repeat(hits) + '☆'.repeat(3 - hits), cx, H * 0.18);
        if (msg) { msgT -= dt || 0.016; c.fillStyle = msg === '+' ? '#2ea84a' : '#ff4d5e'; c.font = `${46 * d}px Bangers, sans-serif`; c.fillText(msg === '+' ? 'GLUK!' : 'PFFT!', cx, H * 0.36); if (msgT <= 0) msg = null; }
        if (hits >= 3) return true; if (tries - hits >= 3) return false; return null;
      },
      down() {
        tries++;
        if (Math.abs(a - zone) <= zw / 2) { hits++; msg = '+'; FX.pick(); zone = 0.2 + Math.random() * 0.6; speed += 0.35; zw *= 0.85; }
        else { msg = '-'; FX.hurt(); }
        msgT = 0.6;
      },
    };
  },
  // --- kablo bulmacası: parçaları döndürerek yol oluştur
  wires({ c, W, H, d }) {
    const N = 4, DUR = 35; let time = 0;
    // yol üret: soldan (0, r0) → sağa (N-1, r1)
    const grid = [...Array(N)].map(() => Array(N).fill(null));
    let r = Math.floor(Math.random() * N), col = 0, prev = 'W';
    const path = [];
    while (col < N) {
      const opts = []; if (col < N) opts.push('E'); if (r > 0 && prev !== 'N') opts.push('N'); if (r < N - 1 && prev !== 'S') opts.push('S');
      let mv = opts[Math.floor(Math.random() * opts.length)];
      if (path.filter((p) => p.c === col).length >= 2) mv = 'E';
      path.push({ c: col, r, a: prev, b: mv });
      if (mv === 'E') { col++; prev = 'W'; } else if (mv === 'N') { r--; prev = 'S'; } else { r++; prev = 'N'; }
    }
    const R0 = path[0].r, R1 = path[path.length - 1].r;
    const DIRS = ['N', 'E', 'S', 'W'], rotD = (x, k) => DIRS[(DIRS.indexOf(x) + k) % 4];
    for (const p of path) { const straight = (p.a === 'W' && p.b === 'E') || (p.a === 'N' && p.b === 'S') || (p.a === 'S' && p.b === 'N'); grid[p.r][p.c] = { type: straight ? 'I' : 'L', base: [p.a, p.b], rot: 0 }; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!grid[y][x]) grid[y][x] = { type: Math.random() < 0.5 ? 'I' : 'L', base: Math.random() < 0.5 ? ['W', 'E'] : ['N', 'E'], rot: 0 };
    for (const row of grid) for (const g of row) g.rot = Math.floor(Math.random() * 4);
    const ends = (g) => g.base.map((x) => rotD(x, g.rot));
    const S = Math.min(W * 0.84, H * 0.84) / N, ox = (W - S * N) / 2, oy = (H - S * N) / 2 + 10 * d;
    const lit = () => {
      const on = new Set(); let x = 0, y = R0, from = 'W';
      for (let i = 0; i < N * N; i++) {
        if (x < 0 || y < 0 || x >= N || y >= N) return { on, ok: false };
        const e = ends(grid[y][x]); if (!e.includes(from)) return { on, ok: false };
        on.add(y * N + x); const to = e.find((q) => q !== from);
        if (x === N - 1 && y === R1 && to === 'E') return { on, ok: true };
        if (to === 'E') { x++; from = 'W'; } else if (to === 'W') { x--; from = 'E'; } else if (to === 'N') { y--; from = 'S'; } else { y++; from = 'N'; }
      }
      return { on, ok: false };
    };
    let state = lit(), doneT = 0;
    const vec = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
    return {
      step(dt, t) {
        time += dt;
        c.fillStyle = '#2a2050'; c.fillRect(0, 0, W, H);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const g = grid[y][x], px = ox + x * S, py = oy + y * S, on = state.on.has(y * N + x);
          c.fillStyle = on ? '#3a3070' : '#342a60'; c.fillRect(px + 3 * d, py + 3 * d, S - 6 * d, S - 6 * d);
          c.strokeStyle = INK; c.lineWidth = 3 * d; c.strokeRect(px + 3 * d, py + 3 * d, S - 6 * d, S - 6 * d);
          const cx = px + S / 2, cy = py + S / 2;
          for (const pass of [0, 1]) {
            c.lineWidth = (pass ? 9 : 17) * d; c.strokeStyle = pass ? (on ? '#ffd23f' : '#8a8fa8') : INK; c.lineCap = 'round';
            c.beginPath(); const e = ends(g); c.moveTo(cx + vec[e[0]][0] * S / 2, cy + vec[e[0]][1] * S / 2); c.lineTo(cx, cy); c.lineTo(cx + vec[e[1]][0] * S / 2, cy + vec[e[1]][1] * S / 2); c.stroke();
          }
          if (on && state.ok) { c.fillStyle = `rgba(255,210,63,${0.3 + 0.2 * Math.sin(t * 10)})`; c.fillRect(px + 3 * d, py + 3 * d, S - 6 * d, S - 6 * d); }
        }
        c.font = `${34 * d}px sans-serif`; c.textAlign = 'center';
        c.fillText('⚡', ox - 20 * d, oy + R0 * S + S / 2 + 12 * d); c.fillText('🔋', ox + N * S + 20 * d, oy + R1 * S + S / 2 + 12 * d);
        timerBar(c, W, 1 - time / DUR, '#ffd23f');
        if (state.ok) { doneT += dt; if (doneT > 0.5) return true; }
        if (time >= DUR) return false; return null;
      },
      down(x, y) {
        const gx = Math.floor((x - ox) / S), gy = Math.floor((y - oy) / S);
        if (gx < 0 || gy < 0 || gx >= N || gy >= N || state.ok) return;
        grid[gy][gx].rot = (grid[gy][gx].rot + 1) % 4; FX.ui(); state = lit(); if (state.ok) FX.free();
      },
    };
  },
  // --- frekans ayarı: kaydırıcıyla dalgayı hedefe oturt
  tune({ c, W, H, d }) {
    const DUR = 18, target = 0.2 + Math.random() * 0.6; let v = target > 0.5 ? 0.1 : 0.9, hold = 0, time = 0, drag = false;
    return {
      step(dt, t) {
        time += dt;
        c.fillStyle = '#0d1a2a'; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(46,196,182,.15)'; c.lineWidth = 1 * d; for (let x = 0; x < W; x += 30 * d) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H * 0.75); c.stroke(); }
        const diff = Math.abs(v - target), noise = Math.min(1, diff * 3);
        const wave = (f, col, amp, nz) => { c.strokeStyle = col; c.lineWidth = 4 * d; c.beginPath(); for (let x = 0; x <= W; x += 4 * d) { const y = H * 0.38 + Math.sin(x / W * TAU * (2 + f * 6) + t * 5) * amp + (Math.random() - 0.5) * nz * 40 * d; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); };
        wave(target, 'rgba(255,77,94,.85)', H * 0.16, 0);
        wave(v, '#2ec4b6', H * 0.16, noise);
        const sy = H * 0.84; c.fillStyle = '#1b2a40'; c.beginPath(); c.roundRect(30 * d, sy - 10 * d, W - 60 * d, 20 * d, 10 * d); c.fill(); c.strokeStyle = '#fff4d6'; c.lineWidth = 3 * d; c.stroke();
        blob(c, 30 * d + v * (W - 60 * d), sy, 22 * d, '#ffd23f');
        c.fillStyle = '#fff4d6'; c.font = `${22 * d}px monospace`; c.textAlign = 'center'; c.fillText(`${(88 + v * 20).toFixed(1)} MHz`, W / 2, H * 0.7);
        if (diff < 0.035) { hold += dt; c.fillStyle = '#7dffb0'; c.fillRect(30 * d, H * 0.74, (W - 60 * d) * Math.min(1, hold / 1.2), 6 * d); } else hold = Math.max(0, hold - dt * 2);
        timerBar(c, W, 1 - time / DUR, '#ff4d5e');
        if (hold >= 1.2) return true; if (time >= DUR) return false; return null;
      },
      down(x) { drag = true; this.move(x); },
      move(x) { if (!drag) return; v = Math.max(0, Math.min(1, (x - 30 * d) / (W - 60 * d))); if (Math.random() < 0.15) FX.glitch(); },
      up() { drag = false; },
    };
  },
};
