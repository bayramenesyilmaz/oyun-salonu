import '@fontsource/baloo-2/latin-700.css'; import '@fontsource/baloo-2/latin-800.css'; import '@fontsource/baloo-2/latin-ext-700.css'; import '@fontsource/baloo-2/latin-ext-800.css';
import './style.css';
import { Sim, DT } from './sim.js';
import { LEVELS } from './levels.js';
import { View, bombIcon, FXSKIN } from './render.js';
import { FX, unlock, suspend, setSound } from './sfx.js';
import { showRewarded } from './ads.js';
import { t, lang, setLang } from './i18n.js';
import HINTS from './hints.json';

const $ = (s) => document.querySelector(s), ui = $('#ui'), view = new View($('#c'));
const save = { stars: {}, coins: 0, fx: 0, own: [0], sound: true, lang: (navigator.language || 'tr').startsWith('tr') ? 0 : 1 };
try { Object.assign(save, JSON.parse(localStorage.getItem('yikgec') || '{}')); } catch { /* boş */ }
const store = () => { try { localStorage.setItem('yikgec', JSON.stringify(save)); } catch { /* yok */ } };
setLang(save.lang); setSound(save.sound); view.skin = save.fx;
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* yok */ } };
const PRICE = [0, 150, 300, 500];

let S = null; // oyun durumu
let mode = 'home', acc = 0, slow = 1;
const star = (on, cls = '') => `<svg class="${cls}" viewBox="0 0 40 40"><path d="M20 3l5.2 10.6 11.7 1.7-8.500 8.200 2 11.600L20 29.600 9.600 35.100l2-11.600L3.100 15.300l11.700-1.700z" fill="${on ? '#ffd23f' : '#d5cbe0'}" stroke="#33204a" stroke-width="3" stroke-linejoin="round"/></svg>`;
const I = { back: '<svg viewBox="0 0 24 24" fill="none" stroke="#33204a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg>', re: '<svg viewBox="0 0 24 24" fill="none" stroke="#33204a" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5"/></svg>', fx: '<svg viewBox="0 0 24 24"><path d="M12 1l2.600 6 6-2.600L18 10.400 23 13l-5.600 1.800L19 21l-5.400-3L11 23l-1.600-5.400L3 19l2.600-5.600L1 10l6-.6L6 3l5 3.400z" fill="#ff8a2b" stroke="#33204a" stroke-width="2" stroke-linejoin="round"/></svg>',
  snd: (v) => `<svg viewBox="0 0 24 24" fill="none" stroke="#33204a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="#ffd23f"/>${v ? '<path d="M17 8.500c2 2 2 5 0 7M20 5.500c3.600 3.600 3.600 9.400 0 13"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>` };
const usta = (m = 0) => `<svg viewBox="0 0 80 80" stroke="#33204a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M12 80c0-14 12-19 28-19s28 5 28 19z" fill="#ff8a2b"/><path d="M27 62v18M53 62v18" stroke="#ffe14d" stroke-width="6"/><circle cx="40" cy="42" r="22" fill="#ffcf9f"/><path d="M15 34c0-17 11-26 25-26s25 9 25 26z" fill="#ffd23f"/><path d="M35 9h10v18H35z" fill="#ffe98a"/><path d="M11 35h58" stroke-width="7"/><path d="M12 34.500h56" stroke="#ffd23f" stroke-width="3"/>${m === 2 ? '<path d="M28 42l7 4M52 42l-7 4"/>' : '<circle cx="32" cy="44" r="2.600" fill="#33204a"/><circle cx="48" cy="44" r="2.600" fill="#33204a"/>'}<path d="M26 55c4-6 10-5 14-1 4-4 10-5 14 1-5 3-10 3-14 0-4 3-9 3-14 0z" fill="#5a3a2a"/>${m === 1 ? '<path d="M34 59c3 4 9 4 12 0" fill="#fff"/>' : ''}</svg>`;

/* ---------- ana ekran ---------- */
function home() {
  mode = 'home'; attract(); const cur = Math.min(LEVELS.length, 1 + LEVELS.filter((l) => save.stars[l.id]).length);
  ui.innerHTML = `<div class="top"><button class="btn ic" id="snd">${I.snd(save.sound)}</button><button class="btn ic" id="lng" style="font-size:19px">${lang ? 'EN' : 'TR'}</button><h2></h2><div class="coin"><i></i>${save.coins}</div></div>
  <div class="logo"><h1>YIK<br><span>GEÇ</span></h1><br><p>${t('sub')}</p></div>
  <div class="lv"><div class="grid">${LEVELS.map((l) => { const n = save.stars[l.id] || 0, lock = l.id > cur; return `<button data-l="${l.id}" class="${lock ? 'lock' : l.id === cur && !n ? 'cur' : ''} ${l.boss ? 'boss' : ''}" ${lock ? 'disabled' : ''}>${l.id}${n ? `<u>${[1, 2, 3].map((i) => star(i <= n)).join('')}</u>` : ''}</button>`; }).join('')}</div>
  <div class="row"><button class="btn g" id="go">${t('play')}</button><button class="btn ic" id="sh">${I.fx}</button></div></div>`;
  ui.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { FX.ui(); start(+b.dataset.l); }));
  $('#go').onclick = () => { FX.ui(); start(cur); }; $('#sh').onclick = () => { FX.ui(); shop(); };
  $('#snd').onclick = () => { save.sound = !save.sound; setSound(save.sound); store(); FX.ui(); $('#snd').innerHTML = I.snd(save.sound); };
  $('#lng').onclick = () => { save.lang = lang ? 0 : 1; setLang(save.lang); store(); FX.ui(); home(); };
}
function attract() { // arkada kendi kendine yıkılan bina
  const L = LEVELS[2]; S = { L, sim: new Sim(L), attract: 1.6, end: 0 }; S.sim.visual = true; view.fit(L, S.sim.startH, view.H * 0.36, Math.min(330, view.H * 0.42)); for (const h of HINTS[3]) S.sim.place(...h); slow = 1;
}
function shop() {
  const v = document.createElement('div'); v.className = 'veil';
  const draw = () => { v.innerHTML = `<div class="card"><h1 style="font-size:36px">${t('shop')}</h1><div class="row" style="margin-top:8px"><div class="coin"><i></i>${save.coins}</div></div><div class="shop">${FXSKIN.map((f, i) => `<button data-i="${i}" class="${save.fx === i ? 'on' : ''}"><i style="background:radial-gradient(${f.fire[0]} 15%,${f.fire[1]} 40%,${f.fire[2]} 65%,${f.fire[3]})"></i>${t('fx' + i)}<small>${save.fx === i ? t('used') : save.own.includes(i) ? t('use') : PRICE[i]}</small></button>`).join('')}</div><button class="btn" id="cl">${t('close')}</button></div>`;
    v.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { const i = +b.dataset.i; if (!save.own.includes(i)) { if (save.coins < PRICE[i]) { FX.off(); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 160); return; } save.coins -= PRICE[i]; save.own.push(i); FX.coin(); } else FX.ui(); save.fx = view.skin = i; store(); draw(); }));
    v.querySelector('#cl').onclick = () => { FX.ui(); home(); }; };
  draw(); ui.appendChild(v);
}

/* ---------- bölüm ---------- */
function start(id, extra = 0) {
  if (mode !== 'play') history.pushState({ p: 1 }, ''); mode = 'play'; const L = LEVELS[id - 1];
  S = { L, sim: new Sim(L), left: { ...L.bombs }, sel: 'dyn', ghost: null, hint: null, tried: S?.L === L ? S.tried || 0 : 0, extra, ending: 0 }; S.left.dyn += extra; S.sim.visual = true; slow = 1; acc = 0;
  view.fit(L, S.sim.startH, 168, 150);
  const tip = extra ? '' : t('tip' + id);
  ui.innerHTML = `<div class="top"><button class="btn ic" id="bk">${I.back}</button><h2>${L.name[lang]}</h2><button class="btn ic" id="re">${I.re}</button></div>
  <div class="side"><button class="btn" id="hi">${t('hint')}<small>▶ ${t('ad')}</small></button>${extra ? '' : `<button class="btn" id="mo">${t('more')}<small>▶ ${t('ad')}</small></button>`}</div>
  ${tip ? `<div class="say">${usta(1)}<p>${tip}</p></div>` : ''}<div class="tray"></div>`;
  $('#bk').onclick = () => history.back(); $('#re').onclick = () => { FX.ui(); start(id, S.extra); };
  $('#hi').onclick = () => showRewarded(() => { if (S.L !== L || S.sim.live) return; S.hint = HINTS[id]; for (const h of HINTS[id]) if (h[3]) S.hintDelay = h[3]; say(t('hintT') + (S.hintDelay ? ` (${S.hintDelay} ${lang ? "s" : "sn"})` : '')); });
  if ($('#mo')) $('#mo').onclick = () => showRewarded(() => { if (S.L !== L || S.sim.live) return; S.extra = 1; S.left.dyn++; $('#mo').remove(); tray(); FX.coin(); });
  tray();
}
function say(x, m = 1) { ui.querySelector('.say')?.remove(); const d = document.createElement('div'); d.className = 'say'; d.innerHTML = `${usta(m)}<p>${x}</p>`; ui.appendChild(d); }
function tray() {
  const el = $('.tray'); if (!el) return; const ks = S.L.bombs.timed ? ['dyn', 'timed'] : ['dyn'];
  if (!S.left[S.sel]) S.sel = ks.find((k) => S.left[k]) || S.sel;
  el.innerHTML = ks.map((k) => `<button class="slot ${S.sel === k ? 'sel' : ''} ${S.left[k] ? '' : 'zero'}" data-k="${k}"><canvas width="136" height="136"></canvas><b>${S.left[k]}</b></button>`).join('') + `<button class="red" ${S.sim.bombs.length ? '' : 'disabled'}>${t('boom')}</button>`;
  el.querySelectorAll('.slot').forEach((b) => { const g = b.firstChild.getContext('2d'); g.translate(68, 76); bombIcon(g, b.dataset.k, 36, 0); b.onpointerdown = (e) => { e.preventDefault(); unlock(); if (!S.left[b.dataset.k]) return; S.sel = b.dataset.k; grab(e, b.dataset.k, 1, true); }; });
  el.querySelector('.red').onclick = blast;
}
function grab(e, type, delay, far) { S.left[type]--; S.ghost = { type, delay: type === 'timed' ? delay : 0, id: e.pointerId, sx: e.clientX, sy: e.clientY, far, x: 0, y: 0, ok: false }; aim(e); }
function aim(e) {
  const m = S.ghost; if (!m.far && Math.hypot(e.clientX - m.sx, e.clientY - m.sy) > 12) m.far = m.moved = true; if (Math.hypot(e.clientX - m.sx, e.clientY - m.sy) > 12) m.moved = true;
  m.x = view.wx(e.clientX); m.y = view.wy(e.clientY - (m.far ? 62 : 0)); m.ok = !!S.sim.blockAt(m.x, m.y);
}
addEventListener('pointerdown', (e) => {
  unlock(); if (mode !== 'play' || e.target !== view.c || !S || S.sim.live || S.ghost) return;
  const near = S.sim.bombs.find((b) => Math.hypot(view.sx(b.x) - e.clientX, view.sy(b.y) - e.clientY) < 34);
  if (near) { S.sim.bombs.splice(S.sim.bombs.indexOf(near), 1); S.left[near.type]++; grab(e, near.type, near.delay || 1, false); S.ghost.was = near; if (!S.ghost.moved) { S.ghost.x = near.x; S.ghost.y = near.y; S.ghost.ok = true; } }
  else if (S.left[S.sel]) grab(e, S.sel, 1, false);
});
addEventListener('pointermove', (e) => { if (S?.ghost && e.pointerId === S.ghost.id) { if (S.ghost.was && !S.ghost.moved && Math.hypot(e.clientX - S.ghost.sx, e.clientY - S.ghost.sy) <= 12) return; aim(e); } });
const drop = (e) => {
  if (!S?.ghost || e.pointerId !== S.ghost.id) return; const m = S.ghost; S.ghost = null;
  if (m.was && !m.moved) { m.x = m.was.x; m.y = m.was.y; m.ok = true; if (m.type === 'timed') { m.delay = (m.delay % 3) + 1; FX.tick(); } }
  if (e.type !== 'pointercancel' && m.ok && S.sim.place(m.type, m.x, m.y, m.delay)) { if (!m.was || m.moved) FX.put(); buzz(12); } else { S.left[m.type]++; if (m.moved) FX.off(); }
  tray();
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
function blast() {
  if (S.sim.live || !S.sim.bombs.length || S.ghost) return; FX.fuse(); S.sim.detonate(); S.tried++;
  ui.querySelector('.say')?.remove(); $('.side')?.remove(); const tr = $('.tray'); tr.style.transition = 'transform .3s'; tr.style.transform = 'translateY(170px)';
}
function finish() {
  const L = S.L, r = S.sim.result(), old = save.stars[L.id] || 0; S.over = true; let coins = 0;
  const v = document.createElement('div'); v.className = 'veil';
  if (r.pass) {
    coins = r.stars * 10 + (L.boss ? 50 : 0) + (old ? 0 : 20); save.stars[L.id] = Math.max(old, r.stars); save.coins += coins; store(); FX.win(); for (let i = 0; i < 60; i++) view.confetti(view.cx + (Math.random() - 0.5) * 8, 1 + Math.random() * 3);
    const last = L.id === LEVELS.length;
    v.innerHTML = `<div class="card"><h1>${t('win')}</h1><div class="stars">${[1, 2, 3].map((i) => star(i <= r.stars, i <= r.stars ? 'on' : '').replace('<svg', `<svg style="animation-delay:${i * 0.3}s"`)).join('')}</div>
    <ul class="crit"><li class="y">${t('c1')}</li><li class="${r.s2 ? 'y' : ''}">${t('c2', { n: L.par })}</li><li class="${r.s3 ? 'y' : ''}">${t(L.neighbors ? 'c3a' : 'c3b')}</li></ul>
    <div class="row" style="align-items:center;margin-top:0"><div class="coin"><i></i><span id="cn">+${coins}</span></div><button class="btn w" id="db" style="font-size:18px">${t('dbl')}<small>▶ ${t('ad')}</small></button></div>
    ${last ? `<p class="big">${t('end')}</p>` : ''}<div class="row"><button class="btn w" id="rt">${t('retry')}</button><button class="btn g" id="nx">${t(last ? 'map' : 'next')}</button></div></div>`;
    for (let i = 0; i < r.stars; i++) setTimeout(() => { FX.star(i); buzz(20); }, 300 + i * 300);
  } else {
    FX.lose(); v.innerHTML = `<div class="card bad">${usta(2).replace('<svg', '<svg width="110"')}<h1>${t('lose')}</h1><p class="big">${Math.max(0.1, r.h - L.line).toFixed(1)} ${t('left')}</p>
    ${S.extra ? '' : `<button class="btn w" id="ex" style="width:100%">${t('more')}<small>▶ ${t('ad')}</small></button>`}<div class="row"><button class="btn w" id="mp">${t('map')}</button><button class="btn g" id="rt">${t('retry')}</button></div></div>`;
  }
  ui.appendChild(v); const q = (s, f) => { const b = v.querySelector(s); if (b) b.onclick = () => { FX.ui(); f(b); }; };
  q('#rt', () => start(L.id)); q('#mp', () => history.back()); q('#nx', () => (L.id === LEVELS.length ? history.back() : start(L.id + 1)));
  q('#ex', () => showRewarded(() => start(L.id, 1))); q('#db', (b) => showRewarded(() => { save.coins += coins; store(); FX.coin(); v.querySelector('#cn').textContent = '+' + coins * 2; b.remove(); }));
}
addEventListener('popstate', () => { document.querySelector('.adfake')?.remove(); if (mode === 'play') { FX.ui(); home(); } });

/* ---------- döngü ---------- */
function events() {
  const mute = mode === 'home';
  for (const e of S.sim.events) {
    if (e.k === 'boom') { view.boom(e); if (!mute) { FX.boom(e.type === 'timed'); buzz(e.type === 'timed' ? 90 : 60); slow = 0.22; S.slowT = 0.55; view.fx = e.x; view.fy = e.y; view.zt = 1.16; } }
    else if (e.k === 'break') { view.chips(e); if (!mute) FX.brk(e.m); }
    else if (e.k === 'thud') { view.dust(e.x, e.y, 2); if (e.s > 14) view.shake = Math.min(0.8, view.shake + 0.12); if (!mute) FX.thud(e.s); }
    else if (e.k === 'neighbor') { FX.cry(); view.shake = 0.8; view.dust(e.n.x, e.n.h, 8); }
  }
  S.sim.events.length = 0;
}
function frame(dt) {
  if (S.slowT > 0) { S.slowT -= dt; if (S.slowT <= 0) view.zt = 1; } else slow += (1 - slow) * Math.min(1, dt * 4);
  const sd = dt * (S.sim.live ? slow : 1);
  if (S.attract) { S.attract -= dt; if (S.attract <= 0 && !S.sim.live) S.sim.detonate(); if (S.sim.done) { S.end += dt; if (S.end > 2) return attract(); } }
  if (S.sim.live) { acc += sd; let n = 0; while (acc >= DT && n++ < 4) { S.sim.step(); acc -= DT; } if (n > 4) acc = 0; }
  events(); view.update(sd < dt ? sd * 1.6 : dt);
  const h = S.sim.live ? S.sim.height() : S.sim.startH; S.h = S.h === undefined || !S.sim.live ? h : h;
  view.draw(S.sim, S.sim.live ? Math.min(1, acc / DT) : 1, { ghost: S.ghost, hint: S.hint, level: mode === 'play' ? S.L : null, h: S.h, live: S.sim.live });
  if (mode === 'play' && S.sim.done && !S.over) { S.ending += dt; if (S.ending > 0.5) finish(); }
}
let last = performance.now(), hold = false;
function loop(n) { const dt = Math.min(0.05, (n - last) / 1000); last = n; if (!hold) frame(dt); requestAnimationFrame(loop); }
addEventListener('resize', () => { view.resize(); if (mode === 'home') { attract(); } else if (S) { const p = view.parts; view.fit(S.L, S.sim.startH, 168, 150); view.parts = p; } });
document.addEventListener('visibilitychange', () => { suspend(document.hidden); last = performance.now(); });
if (import.meta.env.DEV) window.__t = { start, home, blast, S: () => S, HINTS, tray, hold: (v) => (hold = v), frame, save };
home(); requestAnimationFrame(loop);
