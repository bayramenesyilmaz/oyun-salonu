// Damla: menü (Ulu Ağaç), level seçimi, oyun, ses, kayıt.
import { createWorld, step, digLine, GW, GH } from './sim.js';
import { LEVELS, WORLDS } from './levels.js';
import { drawWorld, drawSky, drawFlower, drawFiliz, drawFx, drawHint, drawHand, drawTree, computeView, spawn, resetFx } from './render.js';
import { showRewarded } from './ads.js';

const KEY = 'damla-v1';
let save = { stars: {}, done: {}, sound: true, intro: 0 };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* yok */ }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* yok */ } };
const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), ui = document.getElementById('ui');
let view, W = null, cur = 0, mode = 'menu', hint = false, endT = 0, paused = false;
const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
const MAXS = LEVELS.length * 3;

// ---------- ses ----------
let AC = null, flow = null;
function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (!flow && AC) {
    const n = AC.sampleRate * 2, buf = AC.createBuffer(1, n, AC.sampleRate), ch = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < n; i++) { last = last * 0.92 + (Math.random() * 2 - 1) * 0.08; ch[i] = last * 4 * (0.6 + 0.4 * Math.sin(i / 900)); }
    const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    src.buffer = buf; src.loop = true; f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.7; g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(AC.destination); src.start(); flow = { g, f };
  }
  return AC;
}
function noise(d, f, q, v, type = 'bandpass', to) {
  const a = ac(); if (!a || !save.sound) return;
  const n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  fl.type = type; fl.frequency.value = f; fl.Q.value = q; if (to) fl.frequency.exponentialRampToValueAtTime(to, a.currentTime + d);
  g.gain.value = v; s.buffer = buf; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start();
}
function tone(f, d, type = 'sine', v = 0.12, to) {
  const a = ac(); if (!a || !save.sound) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d);
}
let digCD = 0, hissCD = 0, gulpCD = 0;
const SFX = {
  dig: () => { if (digCD > 0) return; digCD = 0.07; noise(0.08, 380 + Math.random() * 200, 1.2, 0.22, 'lowpass'); },
  bloom: () => [784, 988, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.12), i * 70)),
  burn: () => noise(0.4, 1500, 1, 0.2, 'bandpass', 300),
  hiss: () => { if (hissCD > 0) return; hissCD = 0.25; noise(0.35, 5000, 0.5, 0.12, 'highpass'); },
  gulp: () => { if (gulpCD > 0) return; gulpCD = 0.22; tone(420, 0.09, 'sine', 0.12, 180); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.15), i * 100)),
  fail: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'sine', 0.12), i * 160)),
  tap: () => tone(880, 0.05, 'triangle', 0.07),
};

// ---------- simgeler ----------
const I = {
  play: '<svg viewBox="0 0 48 48"><path d="M16 10 L38 24 L16 38Z" fill="#1d4e89"/></svg>',
  home: '<svg viewBox="0 0 48 48"><path d="M8 24 L24 10 L40 24 M14 20 V38 H34 V20" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  retry: '<svg viewBox="0 0 48 48"><path d="M36 24 a12 12 0 1 1 -4 -9" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M33 6 v10 h-10" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hint: '<svg viewBox="0 0 48 48"><path d="M24 6 a12 12 0 0 1 7 22 v5 h-14 v-5 a12 12 0 0 1 7 -22z" fill="#1d4e89"/><rect x="18" y="36" width="12" height="5" rx="2" fill="#1d4e89"/></svg>',
  next: '<svg viewBox="0 0 48 48"><path d="M12 10 L30 24 L12 38Z M30 10 h6 v28 h-6z" fill="#1d4e89"/></svg>',
  ad: '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="30" height="24" rx="5" fill="#1d4e89"/><path d="M17 18 L27 24 L17 30Z" fill="#7ee0d6"/><path d="M38 24 h8 M42 20 v8" stroke="#1d4e89" stroke-width="4" stroke-linecap="round"/></svg>',
  snd: '<svg viewBox="0 0 48 48"><path d="M8 18 h8 l10 -8 v28 l-10 -8 h-8z" fill="#fff"/><path d="M32 16 q6 8 0 16 M36 11 q11 13 0 26" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 48 48"><path d="M8 18 h8 l10 -8 v28 l-10 -8 h-8z" fill="#fff"/><path d="M32 18 l10 12 M42 18 l-10 12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 48 48"><rect x="12" y="22" width="24" height="18" rx="4" fill="#9fb3d1"/><path d="M17 22 v-6 a7 7 0 0 1 14 0 v6" stroke="#9fb3d1" stroke-width="4" fill="none"/></svg>',
  drop: '<svg viewBox="0 0 24 24"><path d="M12 2 C12 2 4 11 4 15.5 A8 8 0 0 0 20 15.5 C20 11 12 2 12 2z" fill="#4aa8ff" stroke="#fff" stroke-width="1.5"/></svg>',
};
const flower = (on) => `<svg class="fl ${on ? 'on' : ''}" viewBox="0 0 24 24"><g>${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${12 + Math.cos(i * 1.2566) * 5}" cy="${12 + Math.sin(i * 1.2566) * 5}" rx="4.2" ry="3" transform="rotate(${i * 72} ${12 + Math.cos(i * 1.2566) * 5} ${12 + Math.sin(i * 1.2566) * 5})"/>`).join('')}</g><circle cx="12" cy="12" r="3.4" class="c"/></svg>`;
const flowers3 = (n) => flower(n >= 1) + flower(n >= 2) + flower(n >= 3);
const WICON = ['🌿', '🌋', '❄️'];

// ---------- ekranlar ----------
function menu() {
  mode = 'menu'; W = null;
  ui.innerHTML = `
    <div class="menu">
      <div class="logo">${I.drop}<h1>Damla</h1></div>
      <div class="sp"></div>
      <div class="total">${flower(true)}<b>${totalStars()}</b><span>/ ${MAXS}</span></div>
      <button class="big pri" id="go">${I.play}</button>
      <button class="round snd" id="snd">${save.sound ? I.snd : I.mute}</button>
    </div>`;
  ui.querySelector('#go').onclick = () => { ac(); SFX.tap(); if (!save.intro) { save.intro = 1; persist(); start(0); } else levels(); };
  ui.querySelector('#snd').onclick = () => { save.sound = !save.sound; persist(); menu(); };
}
function levels() {
  mode = 'levels'; W = null;
  const open = (i) => i === 0 || save.done[i];
  let html = `<div class="levels"><div class="lv-head"><button class="round" id="home">${I.home}</button><div class="total">${flower(true)}<b>${totalStars()}</b><span>/ ${MAXS}</span></div></div>`;
  WORLDS.forEach((wd, wi) => {
    html += `<div class="wsec w${wi}"><div class="wtitle">${WICON[wi]}<b>${wi + 1}</b></div><div class="grid">`;
    LEVELS.forEach((L, i) => { if (L.w !== wi) return; html += `<button class="lv ${open(i) ? '' : 'locked'} ${save.done[i + 1] ? 'done' : ''}" data-i="${i}">${open(i) ? `<b>${i + 1}</b><span>${flowers3(save.stars[i + 1] || 0)}</span>` : I.lock}</button>`; });
    html += '</div></div>';
  });
  ui.innerHTML = html + '</div>';
  ui.querySelector('#home').onclick = () => { SFX.tap(); menu(); };
  ui.querySelectorAll('.lv').forEach((b) => (b.onclick = () => { const i = +b.dataset.i; if (!open(i)) return; SFX.tap(); start(i); }));
  const curEl = ui.querySelector('.lv:not(.locked):not(.done)'); if (curEl) curEl.scrollIntoView({ block: 'center' });
}
function start(i) {
  cur = i; W = createWorld(LEVELS[i], 7 + i); resetFx(); mode = 'play'; hint = i < 2 && !save.done[i + 1]; endT = 0; paused = false;
  hud();
}
function hud() {
  ui.innerHTML = `
    <div class="top">
      <button class="round" id="home">${I.home}</button>
      <div class="lvl">${WICON[LEVELS[cur].w]} ${cur + 1}</div>
      <button class="round" id="retry">${I.retry}</button>
      <button class="round gold" id="hint">${I.hint}<i class="adtag">${I.ad}</i></button>
    </div>
    <div class="meter"><span class="dropi">${I.drop}</span><div class="bar"><i id="fill"></i></div><span id="fls">${flowers3(0)}</span></div>`;
  ui.querySelector('#home').onclick = () => { SFX.tap(); levels(); };
  ui.querySelector('#retry').onclick = () => { SFX.tap(); start(cur); };
  ui.querySelector('#hint').onclick = () => { SFX.tap(); showRewarded(() => { hint = true; }); };
}
let lastBlooms = -1;
function updHud() {
  const f = ui.querySelector('#fill'); if (f) f.style.width = Math.min(100, (W.got / W.need) * 100) + '%';
  const b = W.flowers.filter((x) => x.bloom).length;
  if (b !== lastBlooms) { lastBlooms = b; const e = ui.querySelector('#fls'); if (e) e.innerHTML = flowers3(b); }
}
function result() {
  const won = W.state === 'win', n = W.flowers.filter((f) => f.bloom).length;
  if (won) { save.done[cur + 1] = 1; save.stars[cur + 1] = Math.max(save.stars[cur + 1] || 0, n); persist(); SFX.win(); } else SFX.fail();
  mode = 'result';
  const last = cur + 1 >= LEVELS.length;
  ui.insertAdjacentHTML('beforeend', `
    <div class="panel-wrap"><div class="panel ${won ? 'win' : 'lose'}">
      ${won ? `<div class="big-fl">${flowers3(n)}</div>` : `<div class="why">${W.reason === 'lava' ? '🌋' : '💧'}<small>${W.reason === 'lava' ? 'Lav Filiz’e ulaştı' : 'Su yetmedi'}</small></div>`}
      <div class="row">
        <button class="round" id="r-home">${I.home}</button>
        <button class="round" id="r-retry">${I.retry}</button>
        ${won ? (last ? `<button class="big pri" id="r-tree">🌳</button>` : `<button class="big pri" id="r-next">${I.next}</button>`) : `<button class="big ad" id="r-hint">${I.hint}<i class="adtag">${I.ad}</i></button>`}
      </div>
    </div></div>`);
  ui.querySelector('#r-home').onclick = () => levels();
  ui.querySelector('#r-retry').onclick = () => start(cur);
  const nx = ui.querySelector('#r-next'); if (nx) nx.onclick = () => start(cur + 1);
  const tr = ui.querySelector('#r-tree'); if (tr) tr.onclick = () => menu();
  const h = ui.querySelector('#r-hint'); if (h) h.onclick = () => showRewarded(() => { start(cur); hint = true; });
}

// ---------- dokunma: parmakla kaz ----------
let last = null, finger = null;
const toGrid = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.ox) / view.s, (e.clientY - r.top - view.oy) / view.s]; };
cv.addEventListener('pointerdown', (e) => { if (mode !== 'play' || W.state !== 'play') return; ac(); const p = toGrid(e); last = p; finger = p; digLine(W, p[0], p[1], p[0], p[1], 6); try { cv.setPointerCapture(e.pointerId); } catch { /* yok */ } });
cv.addEventListener('pointermove', (e) => { if (!last || mode !== 'play') return; const p = toGrid(e); finger = p; digLine(W, last[0], last[1], p[0], p[1], 6); last = p; });
const up = () => { last = null; finger = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

// ---------- döngü ----------
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  view = computeView(w, h, dpr);
}
addEventListener('resize', resize); resize();
let lt = performance.now(), T = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - lt) / 1000); lt = now; T += dt; digCD -= dt; hissCD -= dt; gulpCD -= dt;
  ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  if (mode === 'menu' || mode === 'levels') {
    drawTree(ctx, view.w, view.h, totalStars(), MAXS, T);
    if (flow) flow.g.gain.value = 0;
  } else if (W) {
    if (!paused) { step(W); if (W.state === 'play' || T - endT < 3) step(W); }
    for (const ev of W.events.splice(0)) {
      const k = ev[0];
      if (k === 'dig') { SFX.dig(); spawn('dirt', ev[2], ev[3], 3); try { if (digCD > 0.05) navigator.vibrate && navigator.vibrate(4); } catch { /* yok */ } }
      else if (k === 'bloom') { SFX.bloom(); spawn('petal', ev[1], ev[2], 10); spawn('spark', ev[1], ev[2], 8); }
      else if (k === 'burn') SFX.burn();
      else if (k === 'hiss' || k === 'melt') { SFX.hiss(); if (Math.random() < 0.3) spawn('steam', ev[1], ev[2], 2); }
      else if (k === 'win' || k === 'fail') endT = T;
    }
    if (W.drink) { SFX.gulp(); if (Math.random() < 0.3) { const G = W.goal; spawn('drop', G.x + G.w / 2 + (Math.random() - 0.5) * 10, G.y - 2, 1); } }
    if (W.state === 'win' && Math.random() < 0.3) spawn('petal', Math.random() * GW, -2, 1);
    if (flow) { const target = save.sound ? Math.min(0.22, W.moving / 2500) : 0; flow.g.gain.value += (target - flow.g.gain.value) * 0.1; }
    drawSky(ctx, view, WORLDS[W.L.w]);
    drawWorld(ctx, W, view, T);
    if (hint && W.state === 'play') { drawHint(ctx, view, W.L.sol, T); if (cur < 2 && W.dug < 400) drawHand(ctx, view, W.L.sol, T); }
    for (const f of W.flowers) drawFlower(ctx, view, f, T);
    drawFiliz(ctx, view, W, T, W.state === 'win' ? 'win' : W.state === 'fail' ? 'fail' : '');
    drawFx(ctx, view, dt);
    if (finger) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(view.ox + finger[0] * view.s, view.oy + finger[1] * view.s, 6 * view.s, 0, 7); ctx.stroke(); }
    if (mode === 'play') { updHud(); if (W.state !== 'play' && T - endT > (W.state === 'win' ? 1.6 : 1.2)) result(); }
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.addEventListener('visibilitychange', () => { paused = document.hidden; if (AC) (document.hidden ? AC.suspend() : AC.resume()).catch(() => {}); });
if (new URLSearchParams(location.search).has('test')) window.__d = { get W() { return W; }, start, levels, get view() { return view; } };
menu();
