import './style.css';
import { Engine, UPGRADES, stats, WEAPONS } from './game/engine.js';
import { MISSIONS } from './game/missions.js';
import { drawPerson, drawSymbol } from './game/draw.js';
import { FX, unlock, suspend, rain, setSound } from './game/sfx.js';
import { playCine, CINES } from './cine.js';
import { showRewarded } from './ads.js';

const KEY = 'sekme-save-v1';
const def0 = () => ({ coins: 0, up: {}, best: {}, intel: [], cine: {}, sfx: true, done: 0 });
let save = (() => { try { return { ...def0(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return def0(); } })();
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* yok */ } };
setSound(save.sfx);

const CINE_BEFORE = { 0: 'intro', 2: 'capture', 3: 'tower', 4: 'dark', 5: 'storm' };
const CINE_NAMES = [['intro', 'Gözde'], ['capture', 'Rehine'], ['tower', 'Kule'], ['dark', 'Karanlık'], ['storm', 'Fırtına'], ['ending', 'Köstebek']];
const WHO = { elif: ['ELİF', '#ff9ec4'], arda: ['ARDA', '#7ee0a0'], demir: ['DEMİR', '#ffd27a'], golge: ['GÖLGE', '#ff5a6a'], agent: ['SEKME', '#9fd0ff'] };
const ICON = { bounce: '↯', mag: '▮▮', reload: '⟳', hp: '♥', dmg: '✸', pierce: '➶', hook: '⚓', smoke: '☁', yay: '🏹', sniper: '🎯', fist: '👊', slow: '⏱' };

const app = document.getElementById('app');
app.innerHTML = '<canvas id="cv"></canvas><canvas id="cc"></canvas><div id="ui"></div>';
const cv = document.getElementById('cv'), cc = document.getElementById('cc'), ui = document.getElementById('ui');
const h = (html) => { ui.innerHTML = html; return ui; };
const $ = (s) => ui.querySelector(s);
const tap = (sel, fn) => ui.querySelectorAll(sel).forEach((b) => b.addEventListener('click', (e) => { FX.ui(); fn(e, b); }));
let firstTap = false;
document.addEventListener('pointerdown', () => { if (!firstTap) { firstTap = true; unlock(); } }, { capture: true });
document.addEventListener('visibilitychange', () => { suspend(document.hidden); if (document.hidden && E && !E.over) { E.paused = true; showPause(); } });

// ---------- motor ----------
let E = null, mi = 0, raf = 0, hudKey = '', toastT = 0;
function engine() {
  if (E) return E;
  E = new Engine(cv, {
    toast: (m) => toast(m),
    end: (r) => result(r),
    radio: (who, text) => radioMsg(who, text),
    freed: () => {},
  });
  return E;
}
function toast(m) { const t = $('.toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1500); }
let radioT = 0;
function radioMsg(who, text) {
  const b = $('.radio'); if (!b) return; const w = WHO[who] || WHO.arda;
  b.querySelector('b').textContent = w[0]; b.querySelector('b').style.color = w[1]; b.querySelector('p').textContent = text;
  const pc = b.querySelector('canvas'), c = pc.getContext('2d'); c.clearRect(0, 0, 96, 96);
  c.fillStyle = '#0c1424'; c.fillRect(0, 0, 96, 96);
  drawPerson(c, { x: 46, y: 176, face: 1, kind: who === 'agent' ? 'agent' : who, scale: 2.5, aim: 0, gun: false, t: 0 });
  b.classList.add('on'); FX.phone(); clearTimeout(radioT); radioT = setTimeout(() => b.classList.remove('on'), 4200);
}

// ---------- menü ----------
function bgLoop(on) {
  cancelAnimationFrame(raf);
  if (!on) return;
  const c = cc.getContext('2d'); let t0 = performance.now();
  const f = (now) => {
    const t = (now - t0) / 1000, r = cc.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (cc.width !== Math.round(r.width * d)) { cc.width = Math.round(r.width * d); cc.height = Math.round(r.height * d); }
    const W = cc.width, H = cc.height; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060912'); g.addColorStop(1, '#1a0f22'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const x = ((i * 97 + t * (20 + i % 5 * 12)) % (W + 200)) - 100, bh = H * (0.2 + (i * 37 % 50) / 100); c.fillStyle = `rgba(${20 + i % 3 * 6},${24 + i % 4 * 4},${44},1)`; c.fillRect(W - x, H - bh, 60 + i % 4 * 20, bh); for (let k = 0; k < 6; k++) if ((i * 7 + k * 3) % 5 === 0) { c.fillStyle = 'rgba(255,210,120,.5)'; c.fillRect(W - x + 10 + k % 3 * 16, H - bh + 14 + k * 22, 6, 8); } }
    c.strokeStyle = 'rgba(160,190,255,.25)'; c.lineWidth = 1.5 * d; c.beginPath(); for (let i = 0; i < 120; i++) { const x = (i * 131 % W + t * -260 + W * 4) % W, y = (i * 71 + t * 900) % H; c.moveTo(x, y); c.lineTo(x + 5 * d, y - 22 * d); } c.stroke();
    c.save(); c.translate(W * 0.74, H * 0.95); const s = H / 260; drawPerson(c, { x: 0, y: 0, face: -1, kind: 'agent', scale: s, aim: Math.PI + 0.25 + Math.sin(t) * 0.05, gun: true, t }); c.restore();
    drawSymbol(c, W * 0.9, H * 0.18, H * 0.08, t, { glow: true });
    raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
}
const stars = () => Object.values(save.best).reduce((a, b) => a + b, 0);
function menu() {
  stopPlay(); bgLoop(true); cv.style.display = 'none'; cc.style.display = '';
  h(`<div class="menu">
    <div class="logo"><small>KOD ADI</small><h1>SEKME</h1><em>1. Bölüm · Gözde</em></div>
    <div class="col">
      <button class="big go">${save.done ? 'DEVAM ET' : 'BAŞLA'}</button>
      <button class="map">Görevler</button>
      <button class="gear">Ekipman <span class="coin">◉ ${save.coins}</span></button>
      <button class="cines">Sahneler</button>
      <button class="snd">${save.sfx ? 'Ses: Açık' : 'Ses: Kapalı'}</button>
    </div>
    <div class="foot">★ ${stars()}/18 · Belgeler ${save.intel.length}</div></div>`);
  tap('.go', () => startMission(Math.min(save.done, MISSIONS.length - 1)));
  tap('.map', mapScr); tap('.gear', () => gear(menu)); tap('.cines', cineList);
  tap('.snd', () => { save.sfx = !save.sfx; setSound(save.sfx); store(); menu(); });
}
function mapScr() {
  bgLoop(true); cv.style.display = 'none'; cc.style.display = '';
  h(`<div class="panel"><div class="top"><button class="back">‹</button><h2>Görevler</h2><span class="coin">◉ ${save.coins}</span></div>
    <div class="ms">${MISSIONS.map((m, i) => { const open = i <= save.done, b = save.best[m.id] || 0; return `<button class="mcard ${open ? '' : 'lock'}" data-i="${i}" ${open ? '' : 'disabled'}><i>${m.id}</i><b>${m.name}</b><small>${m.place}</small><span>${open ? '★'.repeat(b) + '☆'.repeat(3 - b) : '🔒'}</span></button>`; }).join('')}</div></div>`);
  tap('.back', menu); tap('.mcard', (e, b) => startMission(+b.dataset.i, true));
}
function gear(back) {
  const st = stats(save.up);
  h(`<div class="panel"><div class="top"><button class="back">‹</button><h2>Ekipman</h2><span class="coin">◉ ${save.coins}</span></div>
    <p class="sub">Can ${st.hp} · Şarjör ${st.mag} · Sekme ${st.bounces}${st.hook ? ' · Kanca ✓' : ''}${st.smoke ? ' · Duman ×' + st.smoke : ''}</p>
    <div class="ups">${UPGRADES.map((u) => { const l = save.up[u.id] || 0, max = u.costs.length, cost = u.costs[l]; const locked = u.gadget && !l; return `<div class="up ${locked ? 'lock' : ''}"><i>${ICON[u.id] || '•'}</i><div><b>${u.name}</b><small>${locked ? 'Hikâyede açılır' : u.desc}</small><em>${'■'.repeat(l)}${'□'.repeat(max - l)}</em></div>${locked ? '<span>🔒</span>' : l >= max ? '<span>MAX</span>' : `<button data-u="${u.id}" ${save.coins < cost ? 'disabled' : ''}>◉ ${cost}</button>`}</div>`; }).join('')}</div>
    <button class="adcoin">▶ Reklam izle: +100 ◉</button></div>`);
  tap('.back', back);
  tap('.up button', (e, b) => { const u = UPGRADES.find((x) => x.id === b.dataset.u), l = save.up[u.id] || 0; if (save.coins >= u.costs[l]) { save.coins -= u.costs[l]; save.up[u.id] = l + 1; store(); FX.pick(); gear(back); } });
  tap('.adcoin', () => showRewarded(() => { save.coins += 100; store(); FX.win(); gear(back); }));
}
function cineList() {
  h(`<div class="panel"><div class="top"><button class="back">‹</button><h2>Sahneler</h2></div><div class="ms">${CINE_NAMES.map(([k, n], i) => `<button class="mcard ${save.cine[k] ? '' : 'lock'}" data-k="${k}" ${save.cine[k] ? '' : 'disabled'}><i>${i + 1}</i><b>${n}</b><span>${save.cine[k] ? '▶' : '🔒'}</span></button>`).join('')}</div></div>`);
  tap('.back', menu); tap('.mcard', (e, b) => cine(b.dataset.k, cineList));
}
function cine(name, then) {
  stopPlay(); bgLoop(false); cv.style.display = 'none'; cc.style.display = ''; h('');
  save.cine[name] = 1; store(); rain(0);
  playCine(CINES[name], cc, ui, then);
}

// ---------- oyun ----------
function startMission(i, fromMap) {
  const key = CINE_BEFORE[i];
  if (key && !save.cine[key]) return cine(key, () => brief(i));
  brief(i);
}
function brief(i) {
  const m = MISSIONS[i]; mi = i;
  for (const u of [].concat(m.unlock || [])) if (!save.up[u]) { save.up[u] = 1; store(); }
  bgLoop(true); cv.style.display = 'none'; cc.style.display = '';
  const st = stats(save.up);
  h(`<div class="brief"><small>GÖREV ${m.id}</small><h2>${m.name}</h2><em>${m.place}</em><p>${m.goal}</p>
    <ul><li>★ Görevi bitir</li><li>★ ${m.needRico || 2} sekme vuruşu</li><li>★ ${m.starRule === 'nodmg' ? 'Hiç hasar alma' : 'Kameralara görünme'}</li></ul>
    <div class="kit">Silahlar: ${(m.weapons || ['tabanca']).filter((w) => w === 'tabanca' || st[w]).map((w) => WEAPONS[w].icon + ' ' + WEAPONS[w].name).join(' · ')} · 👊 Yumruk${st.hook ? ' · ⚓ Kanca' : ''}${st.smoke ? ' · ☁ Duman ×' + st.smoke : ''}</div>
    <div class="row"><button class="gearb">Ekipman ◉ ${save.coins}</button><button class="big go">GÖREVE BAŞLA</button></div>
    <button class="back2">‹ Görevler</button></div>`);
  tap('.go', () => play(i)); tap('.gearb', () => gear(() => brief(i))); tap('.back2', mapScr);
}
function play(i) {
  bgLoop(false); cc.style.display = 'none'; cv.style.display = '';
  const m = MISSIONS[i]; mi = i;
  h(`<div class="hud"><div class="hl"><span class="hp"></span><span class="am"></span></div><div class="hc"><span class="kc"></span><span class="al">ALARM</span></div><div class="hr"><span class="coin cn"></span><button class="pz">II</button></div></div>
    <div class="toast"></div><div class="radio"><canvas width="96" height="96"></canvas><div><b></b><p></p></div></div>
    <div class="mv"><button class="b-l">◀</button><button class="b-r">▶</button></div>
    <div class="gad"><button class="b-hook">⚓</button><button class="b-smoke">☁<small></small></button></div>
    <div class="btns"><button class="b-swap"><span></span><small></small></button><button class="b-slow">ODAK<u><s></s></u></button><button class="b-melee">👊</button><button class="b-rel">R</button><button class="b-jump">ZIPLA</button></div>
    <div class="aimhint">Hedefe dokun: ateş · Basılı tut: ağır çekim nişan</div>`);
  const e = engine(); e.sfx = save.sfx; e.resize(); e.load(m, save); e.paused = false; hudKey = '';
  rain(m.rain && save.sfx ? 0.5 : 0);
  bindControls(e);
  let last = performance.now(), hc = 0;
  const loop = (now) => { const dt = (now - last) / 1000; last = now; e.step(dt); if ((hc += dt) > 0.1) { hc = 0; hud(e); } raf = requestAnimationFrame(loop); };
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  setTimeout(() => { const a = $('.aimhint'); a && a.classList.add('off'); }, 4500);
}
function stopPlay() { cancelAnimationFrame(raf); if (unbind) unbind(); unbind = null; rain(0); if (E) { E.L = null; E.over = null; } }
function hud(e) {
  const d = e.hud(); if (!d) return; const k = JSON.stringify(d); if (k === hudKey) return; hudKey = k;
  $('.hp').innerHTML = '♥'.repeat(Math.max(0, d.hp)) + '<s>' + '♥'.repeat(Math.max(0, d.maxHp - d.hp)) + '</s>';
  $('.am').textContent = (WEAPONS[d.w] ? WEAPONS[d.w].icon + ' ' : '') + (d.rel ? 'DOLDURULUYOR…' : '▮'.repeat(d.ammo) + '▯'.repeat(Math.max(0, d.mag - d.ammo)));
  const sw = $('.b-swap'); sw.style.display = d.nw > 1 ? '' : 'none'; sw.querySelector('span').textContent = WEAPONS[d.w] ? WEAPONS[d.w].icon : '';
  const sl = $('.b-slow'); sl.querySelector('s').style.width = Math.round(d.focus * 100) + '%'; sl.classList.toggle('cd', d.focus < 0.5);
  $('.kc').textContent = `☠ ${d.kills}/${d.total}${d.locked ? ' · 🔒' : ' · ÇIKIŞ AÇIK'}${d.host === 1 ? ' · ARDA' : d.host === 2 ? ' · ARDA ✓' : ''}`;
  $('.al').classList.toggle('on', d.alarm);
  $('.cn').textContent = '◉ ' + d.coins;
  const hb = $('.b-hook'); hb.style.display = d.hook < 0 ? 'none' : ''; hb.classList.toggle('cd', d.hook === 0);
  const sb = $('.b-smoke'); sb.style.display = stats(save.up).smoke ? '' : 'none'; sb.querySelector('small').textContent = d.smoke; sb.classList.toggle('cd', !d.smoke);
}
let unbind = null;
function bindControls(e) {
  if (unbind) unbind();
  const I = e.in;
  let aimId = null, holdT = 0;
  const px = (ev) => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * cv.width / r.width, y: (ev.clientY - r.top) * cv.height / r.height }; };
  const setAim = (q) => { I.ax = q.x; I.ay = q.y; };
  const pd = (ev) => {
    const q = px(ev);
    if (ev.pointerType === 'mouse') { e.mouseAim = true; setAim(q); if (ev.button === 0) I.fire = true; else if (ev.button === 2) I.focus = true; return; }
    if (aimId != null) return;
    try { cv.setPointerCapture(ev.pointerId); } catch { /* yok */ }
    aimId = ev.pointerId; setAim(q); e.touchAim = true;
    clearTimeout(holdT); holdT = setTimeout(() => { if (aimId != null) I.focus = true; }, 200);
  };
  const pm = (ev) => { const q = px(ev); if (ev.pointerType === 'mouse') { e.mouseAim = true; setAim(q); return; } if (ev.pointerId === aimId) setAim(q); };
  const pu = (ev) => {
    if (ev.pointerType === 'mouse') { if (ev.button === 2) I.focus = false; return; }
    if (ev.pointerId !== aimId) return;
    aimId = null; clearTimeout(holdT); I.focus = false; e.touchAim = false;
    if (ev.type === 'pointerup') { setAim(px(ev)); e.p.aim = Math.atan2(e.toWorld(I.ax, I.ay).y - (e.p.y - 62), e.toWorld(I.ax, I.ay).x - (e.p.x + 2 * e.p.face)); I.fire = true; }
  };
  const kd = (ev) => { const k = ev.code; if (k === 'KeyA' || k === 'ArrowLeft') I.l = 1; else if (k === 'KeyD' || k === 'ArrowRight') I.r = 1; else if (k === 'Space' || k === 'KeyW' || k === 'ArrowUp') { if (!I.jumpHeld) I.jump = true; I.jumpHeld = true; ev.preventDefault(); } else if (k === 'ShiftLeft' || k === 'KeyQ') I.focus = true; else if (k === 'KeyR') I.reload = true; else if (k === 'KeyE') I.hook = true; else if (k === 'KeyF') I.smoke = true; else if (k === 'KeyX') I.swap = true; else if (k === 'KeyC') I.melee = true; else if (k === 'KeyV') I.dodge = true; else if (k === 'Escape') { e.paused = true; showPause(); } };
  const ku = (ev) => { const k = ev.code; if (k === 'KeyA' || k === 'ArrowLeft') I.l = 0; else if (k === 'KeyD' || k === 'ArrowRight') I.r = 0; else if (k === 'Space' || k === 'KeyW' || k === 'ArrowUp') I.jumpHeld = false; else if (k === 'ShiftLeft' || k === 'KeyQ') I.focus = false; };
  const btn = (sel, down, up) => { const b = $(sel); b.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); down(); }); if (up) { b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); } };
  btn('.b-jump', () => { I.jump = true; I.jumpHeld = true; }, () => { I.jumpHeld = false; });
  btn('.b-l', () => { I.l = 1; }, () => { I.l = 0; });
  btn('.b-r', () => { I.r = 1; }, () => { I.r = 0; });
  btn('.b-swap', () => { I.swap = true; });
  btn('.b-melee', () => { I.melee = true; });
  btn('.b-slow', () => { I.dodge = true; });
  btn('.b-rel', () => { I.reload = true; });
  btn('.b-hook', () => { I.hook = true; });
  btn('.b-smoke', () => { I.smoke = true; });
  $('.pz').addEventListener('click', () => { FX.ui(); e.paused = true; showPause(); });
  const cm = (ev) => ev.preventDefault(), rs = () => e.resize();
  cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu); cv.addEventListener('contextmenu', cm);
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('resize', rs);
  unbind = () => { cv.removeEventListener('pointerdown', pd); cv.removeEventListener('pointermove', pm); cv.removeEventListener('pointerup', pu); cv.removeEventListener('pointercancel', pu); cv.removeEventListener('contextmenu', cm); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', rs); };
}
function overlay(html) { const o = document.createElement('div'); o.className = 'ov'; o.innerHTML = html; ui.appendChild(o); return o; }
function showPause() {
  if (!E || !E.L || ui.querySelector('.ov')) return;
  rain(0);
  const o = overlay(`<div class="box"><h2>DURAKLATILDI</h2><p>${MISSIONS[mi].goal}</p><button class="big res">Devam</button><button class="rst">Baştan başla</button><button class="out">Görevden çık</button><small>İpucu: Sağda sürüklerken zaman yavaşlar ve sekme çizgisi görünür.</small></div>`);
  const close = () => { o.remove(); E.paused = false; rain(MISSIONS[mi].rain && save.sfx ? 0.5 : 0); };
  o.querySelector('.res').onclick = () => { FX.ui(); close(); };
  o.querySelector('.rst').onclick = () => { FX.ui(); o.remove(); play(mi); };
  o.querySelector('.out').onclick = () => { FX.ui(); mapScr(); };
}
function result(r) {
  rain(0);
  const m = MISSIONS[mi];
  if (!r.win) {
    const o = overlay(`<div class="box lose"><h2>AJAN DÜŞTÜ</h2><p>☠ ${r.kills}/${r.total}</p>
      <button class="big ad">▶ Reklam izle: kaldığın yerden devam</button>${r.canResume ? '<button class="cp">Kontrol noktasından devam</button>' : ''}<button class="rst">Baştan başla</button><button class="out">Görevler</button></div>`);
    o.querySelector('.ad').onclick = () => { FX.ui(); showRewarded(() => { o.remove(); E.revive(); rain(m.rain && save.sfx ? 0.5 : 0); }); };
    const cp = o.querySelector('.cp'); if (cp) cp.onclick = () => { FX.ui(); o.remove(); E.respawn(); rain(m.rain && save.sfx ? 0.5 : 0); };
    o.querySelector('.rst').onclick = () => { FX.ui(); o.remove(); play(mi); };
    o.querySelector('.out').onclick = () => { FX.ui(); mapScr(); };
    return;
  }
  const first = mi >= save.done;
  save.best[m.id] = Math.max(save.best[m.id] || 0, r.stars);
  r.intel.forEach((id) => { if (!save.intel.includes(id)) save.intel.push(id); });
  if (first) save.done = mi + 1;
  let gain = r.coins; save.coins += gain; store();
  const o = overlay(`<div class="box win"><small>GÖREV ${m.id} TAMAM</small><h2>${m.name}</h2>
    <div class="st">${[0, 1, 2].map((k) => `<i class="${k < r.stars ? 'on' : ''}" style="animation-delay:${0.2 + k * 0.25}s">★</i>`).join('')}</div>
    <ul><li class="${r.stars >= 1 ? 'ok' : ''}">Görev bitti</li><li class="${r.rico >= (m.needRico || 2) ? 'ok' : ''}">Sekme vuruşu ${r.rico}/${m.needRico || 2}</li><li class="${r.third ? 'ok' : ''}">${m.starRule === 'nodmg' ? 'Hasarsız' : 'Görünmeden'}</li></ul>
    <p class="gain">+<b>${gain}</b> ◉</p>
    <button class="big ad">▶ Reklam izle: ödülü 2 katına çıkar</button>
    <button class="next">${mi + 1 < MISSIONS.length ? 'Sonraki görev ›' : 'Final ›'}</button><button class="out">Görevler</button></div>`);
  const ad = o.querySelector('.ad');
  ad.onclick = () => { FX.ui(); showRewarded(() => { save.coins += gain; store(); o.querySelector('.gain b').textContent = gain * 2; ad.disabled = true; ad.textContent = '2 kat alındı ✓'; FX.win(); }); };
  o.querySelector('.next').onclick = () => { FX.ui(); if (mi + 1 < MISSIONS.length) startMission(mi + 1); else cine('ending', menu); };
  o.querySelector('.out').onclick = () => { FX.ui(); mapScr(); };
  for (let k = 0; k < r.stars; k++) setTimeout(() => FX.pick(), 300 + k * 250);
}

// geri tuşu (Android)
window.addEventListener('popstate', () => { history.pushState(null, ''); if (E && E.L && !E.over) { E.paused = true; showPause(); } else menu(); });
history.pushState(null, '');
window.__sekme = { get E() { return E; }, save: () => save, startMission, cine, menu };
menu();
