// Kıvılcım: menüler, oyun döngüsü, dokunma, ses, kayıt, ödüllü reklam yeri.
import { createGame, step, act, ropeEnds, stars } from './sim.js';
import { LEVELS } from './levels.js';
import { draw, computeView, resetFx } from './render.js';
import { showRewarded } from './ads.js';

const KEY = 'kivilcim-v1';
let save = { stars: {}, sound: true, seenTip: {} };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* yok */ }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* yok */ } };

const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), ui = document.getElementById('ui');
let view = null, G = null, cur = 0, tool = null, hint = null, mode = 'menu', extraUsed = false, paused = false;

// ---------- ses ----------
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { AC = null; } } return AC; }
function noise(d, f, q, v, type = 'bandpass', sweep) {
  const a = ac(); if (!a || !save.sound) return;
  const n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  fl.type = type; fl.frequency.value = f; fl.Q.value = q; if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, a.currentTime + d);
  g.gain.value = v; s.buffer = buf; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start();
}
function tone(f, d, type = 'sine', v = 0.12, to) {
  const a = ac(); if (!a || !save.sound) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d);
}
const SFX = {
  match: () => { noise(0.18, 3000, 1, 0.35, 'highpass'); setTimeout(() => noise(0.4, 700, 0.8, 0.15), 120); },
  fire: () => noise(0.3, 900, 0.6, 0.08),
  snap: () => { noise(0.12, 2500, 2, 0.3, 'bandpass', 600); },
  pull: () => { noise(0.25, 400, 1, 0.25, 'lowpass', 150); },
  boom: () => { noise(0.9, 180, 0.7, 0.9, 'lowpass', 40); tone(80, 0.5, 'sine', 0.5, 30); try { navigator.vibrate && navigator.vibrate(120); } catch { /* yok */ } },
  pop: () => tone(900, 0.12, 'sine', 0.2, 200),
  poof: () => { tone(500, 0.2, 'triangle', 0.15, 120); noise(0.2, 1200, 1, 0.12); },
  ice: () => { for (let i = 0; i < 4; i++) setTimeout(() => tone(2000 + Math.random() * 1500, 0.06, 'triangle', 0.08), i * 30); },
  melt: () => noise(0.6, 4000, 0.5, 0.12, 'highpass'),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.18), i * 110)),
  fail: () => [400, 300, 220].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sawtooth', 0.06), i * 150)),
  tap: () => tone(700, 0.05, 'triangle', 0.08),
};
let fireCD = 0;

// ---------- simgeler ----------
const ICON = {
  match: '<svg viewBox="0 0 48 48"><rect x="21" y="14" width="6" height="30" rx="2" fill="#f2d2a0" stroke="#7a4a22" stroke-width="2"/><ellipse cx="24" cy="12" rx="6" ry="8" fill="#e0243a"/><path d="M24 2 q6 6 0 10 q-6 -4 0 -10z" fill="#ffb020"/></svg>',
  cut: '<svg viewBox="0 0 48 48"><circle cx="15" cy="34" r="7" fill="none" stroke="#fff" stroke-width="4"/><circle cx="33" cy="34" r="7" fill="none" stroke="#fff" stroke-width="4"/><path d="M19 28 L36 6 M29 28 L12 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>',
  pull: '<svg viewBox="0 0 48 48"><rect x="6" y="20" width="22" height="14" rx="3" fill="#dc9a55" stroke="#8a5a2b" stroke-width="2"/><path d="M30 27 h12 m-5 -6 l6 6 l-6 6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  home: '<svg viewBox="0 0 48 48"><path d="M8 24 L24 10 L40 24 M14 20 V38 H34 V20" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  retry: '<svg viewBox="0 0 48 48"><path d="M36 24 a12 12 0 1 1 -4 -9" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M33 6 v10 h-10" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  hint: '<svg viewBox="0 0 48 48"><path d="M24 6 a12 12 0 0 1 7 22 v5 h-14 v-5 a12 12 0 0 1 7 -22z" fill="#3a1f4a"/><rect x="18" y="36" width="12" height="5" rx="2" fill="#3a1f4a"/></svg>',
  play: '<svg viewBox="0 0 48 48"><path d="M16 10 L38 24 L16 38Z" fill="#3a1f4a"/></svg>',
  next: '<svg viewBox="0 0 48 48"><path d="M12 10 L30 24 L12 38Z M30 10 h6 v28 h-6z" fill="#3a1f4a"/></svg>',
  snd: '<svg viewBox="0 0 48 48"><path d="M8 18 h8 l10 -8 v28 l-10 -8 h-8z" fill="#fff"/><path d="M32 16 q6 8 0 16 M36 11 q11 13 0 26" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 48 48"><path d="M8 18 h8 l10 -8 v28 l-10 -8 h-8z" fill="#fff"/><path d="M32 18 l10 12 M42 18 l-10 12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>',
  ad: '<svg viewBox="0 0 48 48"><rect x="6" y="12" width="30" height="24" rx="5" fill="#3a1f4a"/><path d="M17 18 L27 24 L17 30Z" fill="#4dd6c8"/><path d="M38 24 h8 M42 20 v8" stroke="#3a1f4a" stroke-width="4" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 48 48"><rect x="12" y="22" width="24" height="18" rx="4" fill="#8a7fd0"/><path d="M17 22 v-6 a7 7 0 0 1 14 0 v6" stroke="#8a7fd0" stroke-width="4" fill="none"/></svg>',
};
const star = (on) => `<svg class="st ${on ? 'on' : ''}" viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z"/></svg>`;
const stars3 = (n) => star(n >= 1) + star(n >= 2) + star(n >= 3);
const REASON_ICON = { 'Yumurta kırıldı': '🥚', 'Yumurta kayboldu': '🥚', 'Kuş yandı': '🐦', 'Kuş yaralandı': '🐦', 'Kuş düştü': '🐦', 'Kuş patlamada yaralandı': '🐦', 'Araç kalmadı': '✋' };

// ---------- ekranlar ----------
function menu() {
  mode = 'menu'; G = null; resetFx();
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
  ui.innerHTML = `
    <div class="menu">
      <div class="logo"><div class="flame"></div><h1>Kıvılcım</h1></div>
      <button class="big pri" id="go">${ICON.play}</button>
      <div class="total">${star(true)}<b>${total}</b><span>/ ${LEVELS.length * 3}</span></div>
      <button class="round" id="snd">${save.sound ? ICON.snd : ICON.mute}</button>
    </div>`;
  ui.querySelector('#go').onclick = () => { SFX.tap(); levels(); };
  ui.querySelector('#snd').onclick = () => { save.sound = !save.sound; persist(); menu(); };
  demo();
}
function levels() {
  mode = 'levels'; G = null;
  const unlocked = (n) => n === 1 || (save.stars[n - 1] || 0) > 0;
  ui.innerHTML = `
    <div class="levels">
      <div class="lv-head"><button class="round" id="home">${ICON.home}</button><div class="world"><b>1</b><span>☀️</span></div><div class="total">${star(true)}<b>${Object.values(save.stars).reduce((a, b) => a + b, 0)}</b></div></div>
      <div class="grid">${LEVELS.map((L) => `<button class="lv ${unlocked(L.n) ? '' : 'locked'} ${save.stars[L.n] ? 'done' : ''}" data-n="${L.n}">${unlocked(L.n) ? `<b>${L.n}</b><span>${stars3(save.stars[L.n] || 0)}</span>` : ICON.lock}</button>`).join('')}</div>
      <div class="soon">2 ❄️ · 3 🍭 · 4 🏜️ · 5 🚀</div>
    </div>`;
  ui.querySelector('#home').onclick = () => { SFX.tap(); menu(); };
  ui.querySelectorAll('.lv').forEach((b) => (b.onclick = () => { const n = +b.dataset.n; if (!unlocked(n)) return; SFX.tap(); start(n - 1); }));
}
function start(i) {
  cur = i; const L = LEVELS[i];
  G = createGame(L); resetFx(); extraUsed = false; paused = false; mode = 'play';
  tool = Object.keys(G.tools).find((k) => G.tools[k] > 0) || null;
  hint = null;
  if (i < 3 || (L.n === 5 && !save.seenTip[5]) || (L.n === 7 && !save.seenTip[7])) { showHint(0); save.seenTip[L.n] = 1; persist(); }
  hud();
}
function hud() {
  const T = G.tools;
  ui.innerHTML = `
    <div class="top">
      <button class="round" id="home">${ICON.home}</button>
      <div class="lvl">${LEVELS[cur].n}</div>
      <button class="round" id="retry">${ICON.retry}</button>
      <button class="round gold" id="hint">${ICON.hint}<i class="adtag">${ICON.ad}</i></button>
    </div>
    <div class="goal">${LEVELS[cur].goal === 'blobs' ? '<i class="g-blob"></i>' : LEVELS[cur].goal === 'both' ? '<i class="g-egg"></i><i class="g-blob"></i>' : '<i class="g-egg"></i>'}${G.objs.some((o) => o.t === 'bird') ? '<i class="g-bird"></i>' : ''}</div>
    <div class="tools">
      ${['match', 'cut', 'pull'].filter((k) => (LEVELS[cur].tools[k] || 0) > 0 || T[k] > 0).map((k) => `<button class="tool ${tool === k ? 'on' : ''} ${T[k] ? '' : 'empty'}" data-k="${k}">${ICON[k]}<b>${T[k]}</b></button>`).join('')}
      <button class="tool ad ${extraUsed ? 'empty' : ''}" id="extra">${ICON.ad}<b>+1</b></button>
    </div>`;
  ui.querySelector('#home').onclick = () => { SFX.tap(); levels(); };
  ui.querySelector('#retry').onclick = () => { SFX.tap(); start(cur); };
  ui.querySelector('#hint').onclick = () => { SFX.tap(); showRewarded(() => { showHint(0); }); };
  ui.querySelector('#extra').onclick = () => { if (extraUsed) return; giveExtra(); };
  ui.querySelectorAll('.tool[data-k]').forEach((b) => (b.onclick = () => { tool = b.dataset.k; SFX.tap(); hud(); }));
}
function giveExtra() {
  showRewarded(() => {
    extraUsed = true;
    const k = tool || Object.keys(LEVELS[cur].tools)[0];
    G.tools[k] = (G.tools[k] || 0) + 1;
    if (G.state === 'fail') { const keep = { ...G.tools }; start(cur); G.tools = keep; extraUsed = true; }
    hud();
  });
}
function showHint(idx) {
  const s = LEVELS[cur].sol[Math.min(idx, LEVELS[cur].sol.length - 1)];
  hint = { s, idx };
  if (s.tool && G.tools[s.tool] > 0) { tool = s.tool; }
  if (mode === 'play') hud();
}
function hintPos() {
  if (!hint || !G) return null;
  const s = hint.s;
  if (s.id) { const o = G.byId[s.id]; if (!o || !o.alive) { hint = null; return null; } return { x: o.body.position.x, y: o.body.position.y }; }
  if (s.rope) { const r = G.ropes.find((z) => z.id === s.rope); if (!r || !r.alive) { hint = null; return null; } const e = ropeEnds(r); return { x: (e[0] + e[2]) / 2, y: (e[1] + e[3]) / 2 }; }
  return null;
}
function result() {
  const won = G.state === 'win', st = won ? stars(G) : 0, L = LEVELS[cur];
  if (won) { save.stars[L.n] = Math.max(save.stars[L.n] || 0, st); persist(); SFX.win(); } else SFX.fail();
  mode = 'result';
  const last = cur + 1 >= LEVELS.length;
  ui.insertAdjacentHTML('beforeend', `
    <div class="panel-wrap"><div class="panel ${won ? 'win' : 'lose'}">
      ${won ? `<div class="big-stars">${stars3(st)}</div>` : `<div class="why">${REASON_ICON[G.reason] || '✖'}<small>${G.reason}</small></div>`}
      <div class="row">
        <button class="round" id="r-home">${ICON.home}</button>
        <button class="round" id="r-retry">${ICON.retry}</button>
        ${won ? (last ? '' : `<button class="big pri" id="r-next">${ICON.next}</button>`) : (!extraUsed ? `<button class="big ad" id="r-extra">${ICON.ad}<b>+1</b></button>` : '')}
      </div>
    </div></div>`);
  ui.querySelector('#r-home').onclick = () => levels();
  ui.querySelector('#r-retry').onclick = () => start(cur);
  const n = ui.querySelector('#r-next'); if (n) n.onclick = () => start(cur + 1);
  const x = ui.querySelector('#r-extra'); if (x) x.onclick = () => giveExtra();
}

// menüde arka planda dönen gösteri
function demo() { G = createGame(LEVELS[5]); resetFx(); G.demo = 1; }

// ---------- dokunma ----------
let down = null, trail = [];
const toWorld = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.ox) / view.s, (e.clientY - r.top - view.oy) / view.s]; };
cv.addEventListener('pointerdown', (e) => { if (mode !== 'play') return; const [x, y] = toWorld(e); down = { x, y, t: performance.now() }; trail = [[x, y]]; try { cv.setPointerCapture(e.pointerId); } catch { /* yok */ } ac(); });
cv.addEventListener('pointermove', (e) => {
  if (!down || mode !== 'play') return;
  const [x, y] = toWorld(e), p = trail[trail.length - 1]; trail.push([x, y]); if (trail.length > 14) trail.shift();
  if (tool === 'cut' && Math.hypot(x - down.x, y - down.y) > 20 && act(G, 'cut', p[0], p[1], x, y)) { afterAct(); down = null; }
});
cv.addEventListener('pointerup', (e) => {
  if (!down || mode !== 'play') { down = null; return; }
  const [x, y] = toWorld(e); const moved = Math.hypot(x - down.x, y - down.y); down = null;
  if (moved > 30 || !tool) return;
  if (act(G, tool, x, y)) afterAct();
  else bump();
});
function afterAct() {
  if (hint) { const nx = hint.idx + 1; hint = null; if (nx < LEVELS[cur].sol.length) showHint(nx); }
  if (G.tools[tool] <= 0) { const k = Object.keys(G.tools).find((q) => G.tools[q] > 0); if (k) tool = k; }
  hud();
}
function bump() { const el = ui.querySelector(`.tool[data-k="${tool}"]`); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } }

// ---------- döngü ----------
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  view = computeView(w, h, dpr);
}
addEventListener('resize', resize); resize();
let last = performance.now(), acc = 0, T = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  if (G && !paused) {
    acc += dt;
    while (acc >= 1 / 60) {
      step(G, 1 / 60); acc -= 1 / 60;
      if (G.demo && G.t > 1 && !G.demoLit) { G.demoLit = 1; act(G, 'match', 360, 1147); }
      if (G.demo && G.t > 5.5) demo();
    }
    for (const ev of G.events.splice(0)) {
      if (ev === 'fire') { if (fireCD <= 0) { SFX.fire(); fireCD = 0.25; } }
      else if (SFX[ev]) SFX[ev]();
    }
    fireCD -= dt;
    if (mode === 'play' && (G.state === 'win' || G.state === 'fail')) { if (!G.endT) G.endT = T; if (T - G.endT > (G.state === 'win' ? 0.9 : 1.2)) result(); }
  }
  const dpr = view.dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  view.dt = dt;
  if (G) draw(ctx, G, view, T, mode === 'play' ? hintPos() : null);
  if (down && tool === 'cut' && trail.length > 1) {
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
    trail.forEach(([x, y], i) => { const X = view.ox + x * view.s, Y = view.oy + y * view.s; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.addEventListener('visibilitychange', () => { paused = document.hidden; if (AC) (document.hidden ? AC.suspend() : AC.resume()).catch(() => {}); });
if (new URLSearchParams(location.search).has('test')) window.__k = { get G() { return G; }, start, levels, act: (t, x, y) => { const r = act(G, t, x, y); if (r) afterAct(); return r; } };
menu();
