import '@fontsource/bangers/latin-ext.css';
import '@fontsource/bangers/latin.css';
import '@fontsource/nunito/latin-ext-800.css';
import '@fontsource/nunito/latin-800.css';
import '@fontsource/nunito/latin-ext-600.css';
import '@fontsource/nunito/latin-600.css';
import './style.css';
import * as G from './game/engine.js';
import { STARTS } from './data/places.js';
import { compassLabel, norm360 } from './game/geoMath.js';
import { drawScene, biomeFor } from './scene.js';
import { openMap } from './map.js';
import { playGame } from './games.js';
import { FX, unlock, suspend, rain, setSound } from './game/sfx.js';
import { showRewarded } from './ads.js';
import { t, tx, lang, setLang } from './i18n.js';

const KEY = 'frekans-save-v2', SET = 'frekans-set-v2';
const app = document.getElementById('app');
let settings = (() => { try { return JSON.parse(localStorage.getItem(SET) || '{}'); } catch { return {}; } })();
if (settings.lang) setLang(settings.lang);
setSound(settings.sfx !== false);
const saveSet = () => { try { localStorage.setItem(SET, JSON.stringify(settings)); } catch { /* yok */ } };
const loadGame = () => { try { const g = JSON.parse(localStorage.getItem(KEY) || 'null'); return g && g.status === 'play' ? g : null; } catch { return null; } };
let s = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* yok */ } };
let first = true;
document.addEventListener('pointerdown', () => { if (first) { first = false; unlock(); } }, { capture: true });
document.addEventListener('visibilitychange', () => suspend(document.hidden));
const h = (html) => { app.innerHTML = html; };
const $ = (q) => app.querySelector(q);
const on = (q, fn) => app.querySelectorAll(q).forEach((b) => b.addEventListener('click', (e) => { FX.ui(); fn(e, b); }));
const ad = (fn) => showRewarded(fn);

// ---------- sahne döngüsü ----------
const scene = { biome: 'forest', t: 0, scroll: 0, speed: 0, night: 0.15, weather: 'clear', vehicle: 'car', dog: false, carHp: 80, camp: false };
let sceneCv = null, raf = 0, lastT = 0;
function sceneLoop(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000 || 0); lastT = now;
  scene.t += dt; scene.scroll += scene.speed * 420 * dt;
  if (sceneCv && sceneCv.isConnected) {
    const r = sceneCv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), hh = Math.round(r.height * d);
    if (sceneCv.width !== w || sceneCv.height !== hh) { sceneCv.width = w; sceneCv.height = hh; }
    const c = sceneCv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); drawScene(c, r.width, r.height, scene);
  }
  raf = requestAnimationFrame(sceneLoop);
}
function syncScene() {
  scene.vehicle = s.vehicle; scene.weather = s.weather; scene.dog = !!s.items.dog; scene.carHp = s.owned.car;
  scene.biome = biomeFor(s.pos.lat, G.terrainHere(s) === 'sea' || s.vehicle === 'raft' || s.vehicle === 'boat', s.day * 7 + Math.round(s.pos.lon));
  rain(settings.sfx !== false && (s.weather === 'rain' || s.weather === 'storm') ? (s.weather === 'storm' ? 0.7 : 0.4) : 0);
}

// ---------- kapak ----------
function title() {
  cancelAnimationFrame(raf); rain(0);
  const has = loadGame();
  h(`<div class="title"><canvas class="tbg"></canvas>
    <button class="langb">${lang() === 'tr' ? 'EN' : 'TR'}</button><button class="sndb">${settings.sfx === false ? '🔇' : '🔊'}</button>
    <div class="logo"><span class="freq">● 147.320 MHz</span><h1>SON<br>FREKANS</h1><em>${lang() === 'tr' ? 'Kız kardeşinin sesi, dünyanın öbür ucundan.' : 'Your sister\'s voice, from across the world.'}</em></div>
    <div class="tbtns">${has ? `<button class="cbtn big cont">${t('cont')}</button>` : ''}<button class="cbtn ${has ? '' : 'big'} new">${t('newGame')}</button></div></div>`);
  sceneCv = $('.tbg'); Object.assign(scene, { biome: 'forest', speed: 0.6, night: 0.55, weather: 'clear', vehicle: 'car', camp: false, dog: false });
  lastT = performance.now(); raf = requestAnimationFrame(sceneLoop);
  on('.cont', () => { s = has; game(); });
  on('.new', intro);
  on('.langb', () => { settings.lang = lang() === 'tr' ? 'en' : 'tr'; setLang(settings.lang); saveSet(); title(); });
  on('.sndb', () => { settings.sfx = settings.sfx === false; setSound(settings.sfx); saveSet(); title(); });
}

// ---------- çizgi roman girişi ----------
const INTRO = {
  tr: [['📵', 'BİR GÜN BÜTÜN ŞEBEKELER SUSTU.', 'Telefonlar, internet, televizyon... hepsi.'], ['📻', 'KSSHHH... ÇITIRT!', '40 gün sonra bodrumdaki eski radyo canlandı.'], ['👧', '"BENİ DUYAN VAR MI? BEN ELA..."', '"...kuzeye gidiyorum. Lütfen bul beni."'], ['🧭', 'KIZ KARDEŞİN!', 'Sinyal binlerce kilometre öteden geliyor. Yola çıkma vakti.']],
  en: [['📵', 'ONE DAY EVERY NETWORK WENT SILENT.', 'Phones, internet, TV... all of it.'], ['📻', 'KSSHHH... CRACKLE!', '40 days later, the old radio in the basement came alive.'], ['👧', '"CAN ANYONE HEAR ME? THIS IS ELA..."', '"...I\'m heading north. Please find me."'], ['🧭', 'YOUR SISTER!', 'The signal comes from thousands of km away. Time to go.']],
};
function intro() {
  cancelAnimationFrame(raf);
  const P = INTRO[lang()]; let i = 0;
  h(`<div class="intro"><div class="panels"></div><div class="tap">${t('tapSkip')}</div></div>`);
  const box = $('.panels');
  const next = () => {
    if (i >= P.length) return pick();
    const [ic, big, small] = P[i++]; FX[i === 2 ? 'glitch' : i === 3 ? 'phone' : 'whoosh']();
    const el = document.createElement('div'); el.className = `panel p${i}`; el.innerHTML = `<div class="pic">${ic}</div><div class="cap"><b>${big}</b><span>${small}</span></div>`;
    box.appendChild(el); el.scrollIntoView({ behavior: 'smooth', block: 'end' });
  };
  next(); $('.intro').addEventListener('click', next);
}
function pick() {
  h(`<div class="pick"><h2>${t('pickStart')}</h2><div class="cities">${STARTS.map((c) => `<button class="city" data-id="${c.id}"><b>${tx(c.name)}</b><small>${c.lat.toFixed(1)}°, ${c.lon.toFixed(1)}°</small></button>`).join('')}</div></div>`);
  on('.city', (e, b) => { s = G.newGame(b.dataset.id, lang()); save(); game(); });
}

// ---------- oyun ekranı ----------
const WICON = { clear: '☀️', cloud: '⛅', rain: '🌧️', storm: '⛈️', snow: '❄️', fog: '🌫️' };
const VICON = { foot: '🚶', car: '🚙', raft: '🛶', boat: '🚤' };
let busy = false, toastT = 0;
function game() {
  cancelAnimationFrame(raf);
  h(`<div class="game">
    <div class="hud"><div class="r1"><span class="chip day"></span><span class="chip wx"></span><span class="chip dist"></span><span class="chip sig"></span></div>
      <div class="r2">${['water', 'food', 'fuel', 'hp'].map((k) => `<div class="bar ${k}"><i>${{ water: '💧', food: '🥫', fuel: '⛽', hp: '❤️' }[k]}</i><div class="trk"><s></s></div><b></b></div>`).join('')}</div></div>
    <div class="stage"><canvas class="scv"></canvas><div class="pops"></div><div class="toast"></div></div>
    <div class="radiostrip"><span class="rdot"></span><p class="rtxt"></p></div>
    <div class="nav"><canvas class="dial" width="220" height="220"></canvas>
      <div class="navr"><div class="hd"></div><div class="nb"><button class="cbtn sm tosig">📡 ${t('toSignal')}</button><button class="cbtn sm mapb">🗺️ ${t('map')}</button></div><button class="cbtn sm veh"></button></div></div>
    <div class="acts"><button class="cbtn side srch">🔦<br>${t('search')}</button><button class="cbtn big gob">${t('go')}</button><button class="cbtn side rst">⛺<br>${t('rest')}</button></div>
    <div class="tabs"><button class="tab tb-bag">🎒 ${t('bag')}</button><button class="tab tb-q">❗ ${t('quests')}<i class="qn"></i></button><button class="tab tb-r">📻 ${t('radio')}</button><button class="tab tb-home">⌂</button></div>
  </div>`);
  sceneCv = $('.scv'); syncScene(); scene.speed = 0; scene.night = 0.15; scene.camp = false;
  lastT = performance.now(); raf = requestAnimationFrame(sceneLoop);
  hud(); dial();
  on('.gob', go); on('.srch', search); on('.rst', rest);
  on('.tosig', () => { if (s.est) { s.heading = Math.round(s.est.bearing / 5) * 5; save(); hud(); } });
  on('.mapb', () => openMap(app, { ...s, dayKm: G.VEHICLES[s.vehicle].km }, { t, onHeading: (b) => { s.heading = b; save(); hud(); toast(`🧭 ${b}° ${compassLabel(b, lang())}`); }, onClose: hud }));
  on('.veh', () => sheet('veh')); on('.tb-bag', () => sheet('bag')); on('.tb-q', () => sheet('quests')); on('.tb-r', () => sheet('radio'));
  on('.tb-home', () => { save(); title(); });
  if (s.event) setTimeout(() => encounter(), 300);
}
function hud() {
  if (!$('.hud')) return;
  const dist = G.elaDistance(s);
  $('.day').textContent = `${t('day')} ${s.day}`;
  $('.wx').textContent = `${WICON[s.weather]} ${t(s.weather)}`;
  $('.dist').textContent = `📍 ${s.est && s.est.exact ? Math.round(dist) : '~' + Math.round((s.est ? s.est.km : dist) / 10) * 10} km`;
  const sig = $('.sig'); sig.textContent = `📶 ${s.signal}%`; sig.className = 'chip sig ' + (s.signal < 20 ? 'low' : s.signal < 50 ? 'mid' : 'hi');
  for (const k of ['water', 'food', 'fuel', 'hp']) { const v = s.res[k], m = G.MAX[k], el = $(`.bar.${k}`); el.querySelector('s').style.width = `${Math.max(0, Math.min(100, (v / m) * 100))}%`; el.querySelector('b').textContent = Math.round(v); el.classList.toggle('low', v / m < 0.2); }
  $('.hd').innerHTML = `<b>${Math.round(s.heading)}°</b> ${compassLabel(s.heading, lang())}`;
  $('.veh').textContent = `${VICON[s.vehicle]} ${t(s.vehicle)}${s.vehicle !== 'foot' ? ` · ${Math.round(s.owned[s.vehicle])}%` : ''}`;
  $('.qn').textContent = s.quests.length ? s.quests.length : '';
  radioLine(); dial();
}
const RADIO = {
  tr: ['...kşşş... beni duyan var mı...', 'Ben Ela... kuzeye gidiyorum...', '...soğuk... buz... kasa açık kalmalı...', 'Kuş çizimlerimi takip et...', 'Neredeyse geldim... ışıklar yanıyor...'],
  en: ['...kshhh... can anyone hear me...', 'This is Ela... heading north...', '...cold... ice... the vault must stay open...', 'Follow my bird drawings...', 'Almost there... the lights are on...'],
};
function radioLine() {
  const L = RADIO[lang()], line = L[Math.min(L.length - 1, Math.floor(s.clues / 1.5) + (s.signal > 60 ? 1 : 0))];
  const g = line.split('').map((ch, i) => (ch !== ' ' && Math.sin(i * 9.7 + s.day) * 50 + 50 > s.signal + 25 ? '▒' : ch)).join('');
  $('.rtxt').textContent = `“${g}”`;
}
function dial() {
  const cv = $('.dial'); if (!cv) return; const c = cv.getContext('2d'), R = 100;
  c.setTransform(1, 0, 0, 1, 110, 110); c.clearRect(-110, -110, 220, 220);
  c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.fill(); c.lineWidth = 7; c.strokeStyle = '#1b1230'; c.stroke();
  c.fillStyle = 'rgba(255,138,61,.18)'; for (let y = -R; y < R; y += 10) for (let x = -R; x < R; x += 10) if (x * x + y * y < (R - 10) ** 2) { c.beginPath(); c.arc(x, y, 1.8, 0, 6.283); c.fill(); }
  c.font = '26px Bangers, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1b1230';
  const N = lang() === 'tr' ? ['K', 'D', 'G', 'B'] : ['N', 'E', 'S', 'W'];
  N.forEach((l, i) => { const a = (i * Math.PI) / 2 - Math.PI / 2; c.fillStyle = i === 0 ? '#ff4d5e' : '#1b1230'; c.fillText(l, Math.cos(a) * (R - 20), Math.sin(a) * (R - 20)); });
  for (let k = 0; k < 360; k += 15) { const a = (k * Math.PI) / 180 - Math.PI / 2; c.lineWidth = k % 90 ? 2 : 4; c.beginPath(); c.moveTo(Math.cos(a) * (R - 4), Math.sin(a) * (R - 4)); c.lineTo(Math.cos(a) * (R - (k % 45 ? 9 : 13)), Math.sin(a) * (R - (k % 45 ? 9 : 13))); c.stroke(); }
  const arrow = (deg, col, len, w) => { c.save(); c.rotate((deg * Math.PI) / 180); c.fillStyle = col; c.beginPath(); c.moveTo(0, -len); c.lineTo(w, 6); c.lineTo(0, 0); c.lineTo(-w, 6); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = '#1b1230'; c.stroke(); c.restore(); };
  if (s.est) { c.save(); c.rotate((s.est.bearing * Math.PI) / 180); const spr = s.est.exact ? 0.05 : (100 - s.signal) * 0.006; c.fillStyle = 'rgba(255,77,94,.25)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R - 6, -Math.PI / 2 - spr, -Math.PI / 2 + spr); c.fill(); c.restore(); }
  for (const q of s.quests) arrow(G.questBearing(s, q), '#ffd23f', R - 34, 7);
  if (s.est) arrow(s.est.bearing, '#ff4d5e', R - 22, 8);
  arrow(s.heading, '#2ec4b6', R - 14, 13);
  c.fillStyle = '#1b1230'; c.beginPath(); c.arc(0, 0, 8, 0, 6.283); c.fill();
  if (!cv.dataset.b) {
    cv.dataset.b = 1; let a0 = null;
    const ang = (e) => { const r = cv.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
    cv.addEventListener('pointerdown', (e) => { if (busy) return; a0 = ang(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (a0 == null) return; const a = ang(e); let dA = a - a0; if (dA > 180) dA -= 360; if (dA < -180) dA += 360; if (Math.abs(dA) >= 2) { s.heading = norm360(s.heading + dA); a0 = a; $('.hd').innerHTML = `<b>${Math.round(s.heading)}°</b> ${compassLabel(s.heading, lang())}`; dial(); } });
    cv.addEventListener('pointerup', () => { if (a0 == null) return; a0 = null; s.heading = Math.round(s.heading / 5) * 5; save(); dial(); FX.ui(); });
  }
}
function toast(m) { const el = $('.toast'); if (!el) return; el.textContent = m; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2400); }
function pow(txt, cls = '') {
  const box = $('.pops'); if (!box) return; const el = document.createElement('div'); el.className = 'pow ' + cls; el.textContent = txt;
  el.style.left = 20 + Math.random() * 40 + '%'; el.style.top = 10 + Math.random() * 30 + '%'; el.style.setProperty('--r', (Math.random() * 20 - 10).toFixed(0) + 'deg');
  box.appendChild(el); setTimeout(() => el.remove(), 1600);
}
const lock = (v) => { busy = v; app.querySelectorAll('.acts button, .nav button').forEach((b) => { b.disabled = v; }); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function go() {
  if (busy || s.event || s.status !== 'play') return;
  lock(true);
  const before = { ...s.res }, qd = s.qdone.length;
  // sabah olur
  for (let i = 0; i < 10; i++) { scene.night = Math.max(0, scene.night - 0.08); await wait(30); }
  scene.camp = false;
  const r = G.travel(s); save();
  if (r && r.km > 3) {
    FX.engine && FX.engine(); scene.speed = 0; pow(s.vehicle === 'car' ? 'VRRRM!' : s.vehicle === 'boat' ? 'BRRRR!' : s.vehicle === 'raft' ? 'ŞLAP!' : 'TAP TAP!');
    const dur = 2600 + Math.min(1800, r.km * 4), t0 = performance.now();
    const kmEl = document.createElement('div'); kmEl.className = 'kmc'; $('.stage').appendChild(kmEl);
    await new Promise((res) => { const f = () => { const u = Math.min(1, (performance.now() - t0) / dur); scene.speed = u < 0.15 ? u / 0.15 : u > 0.85 ? (1 - u) / 0.15 : 1; scene.night = 0.65 * u; kmEl.textContent = `+${Math.round(r.km * u)} km`; if (u < 1) requestAnimationFrame(f); else res(); }; f(); });
    scene.speed = 0; kmEl.classList.add('done'); setTimeout(() => kmEl.remove(), 1200);
  } else { scene.night = 0.65; }
  syncScene(); scene.camp = !G.VEHICLES[s.vehicle].terrain.includes('sea') && !s.event; hud();
  if (r && r.stop) { const m = { coast: 'coastMsg', shore: 'shoreMsg', nofuel: 'nofuelMsg', inland: 'inlandMsg' }[r.stop]; pow(r.stop === 'shore' ? 'KARA!' : r.stop === 'nofuel' ? 'PÖT PÖT...' : 'DUR!', 'red'); toast(t(m)); }
  diffToast(before);
  if (s.qdone.length > qd) await questPanel(s.qdone.slice(qd));
  lock(false);
  if (s.status !== 'play') return ending();
  if (s.event) { await wait(400); encounter(); }
}
function diffToast(before) {
  const parts = []; for (const k of ['water', 'food', 'fuel', 'hp']) { const d = Math.round(s.res[k] - before[k]); if (d) parts.push(`${d > 0 ? '+' : ''}${d} ${{ water: '💧', food: '🥫', fuel: '⛽', hp: '❤️' }[k]}`); }
  if (parts.length) setTimeout(() => toast(parts.join('  ')), 900);
}
function search() {
  if (busy || s.event) return;
  const before = { ...s.res }, had = s.owned.car; const g = G.scavenge(s); save(); syncScene(); hud();
  pow(lang() === 'tr' ? 'ARA TARA!' : 'RUMMAGE!'); FX.pick(); diffToast(before);
  if (!had && s.owned.car) { pow('🚙 !!!', 'gold'); toast(lang() === 'tr' ? 'Çalışan bir araba buldun!' : 'You found a working car!'); }
  if (s.status !== 'play') return ending();
  if (s.event) setTimeout(encounter, 700);
  return g;
}
function rest() {
  if (busy || s.event) return;
  const before = { ...s.res }; G.rest(s); save(); syncScene(); scene.night = 0.8; scene.camp = true; hud(); pow('Zzz...'); diffToast(before);
  if (s.status !== 'play') ending();
}

// ---------- karşılaşma ----------
function encounter() {
  const ev = G.eventDef(s.event.id); if (!ev) { s.event = null; return; }
  FX.alarm && FX.alarm();
  const ov = document.createElement('div'); ov.className = 'encov';
  const crit = G.isCritical(s);
  ov.innerHTML = `<div class="enc"><div class="burst"><span>${ev.sfx || '!!'}</span></div><div class="eart">${ev.icon}</div>
    <h3>${tx(ev.title)}</h3><p class="etx">${tx(ev.text)}</p>
    <div class="ech">${ev.choices.map((c, i) => { const ok = G.canChoose(s, c), need = c.need ? Object.entries(c.need).map(([k, v]) => (k === 'item' ? '🧰' : `${{ water: '💧', food: '🥫', fuel: '⛽' }[k]}${v}`)).join(' ') : ''; return `<button class="cbtn choice ${c.game ? 'gm' : ''}" data-i="${i}" ${ok ? '' : 'disabled'}>${c.game ? '🎮 ' : ''}${tx(c.label)}${need ? `<small>${need}</small>` : ''}</button>`; }).join('')}
    ${crit ? `<button class="cbtn choice adb emer">${t('emergency')}<small>▶ ${t('emergencySub')}</small></button>` : ''}</div></div>`;
  app.appendChild(ov);
  ov.querySelectorAll('.choice[data-i]').forEach((b) => b.addEventListener('click', async () => {
    FX.ui(); const i = +b.dataset.i, ch = ev.choices[i]; let win;
    if (ch.game) {
      ov.style.display = 'none';
      for (;;) {
        win = await playGame(ch.game, app, { lang: lang(), theme: ev.art === 'zombies' ? 'zombies' : ev.art === 'storm' ? 'storm' : 'wolves', dog: !!s.items.dog, vehicle: s.vehicle, onAd: (cb) => ad(cb) });
        if (win !== null) break;
      }
    }
    ov.remove(); resolveChoice(i, win);
  }));
  const em = ov.querySelector('.emer'); if (em) em.addEventListener('click', () => { FX.ui(); ad(() => { G.rewardEmergency(s); save(); hud(); ov.remove(); pow('📡 SOS!', 'gold'); toast('+20 ⛽ +8 💧 +8 🥫'); if (s.event) encounter(); }); });
}
async function resolveChoice(i, win) {
  const before = { ...s.res }, qd = s.qdone.length, nq = s.quests.length, cl = s.clues;
  const out = G.choose(s, i, win); save(); syncScene(); hud();
  if (!out) return;
  const chips = []; for (const k of ['water', 'food', 'fuel', 'hp']) { const d = Math.round(s.res[k] - before[k]); if (d) chips.push(`<span class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d} ${{ water: '💧', food: '🥫', fuel: '⛽', hp: '❤️' }[k]}</span>`); }
  if (s.clues > cl) chips.push('<span class="up">+1 🐦</span>');
  if (s.quests.length > nq) chips.push(`<span class="gold">❗ ${lang() === 'tr' ? 'Yeni görev' : 'New quest'}</span>`);
  const ov = document.createElement('div'); ov.className = 'encov';
  ov.innerHTML = `<div class="enc res ${out.win === false ? 'bad' : out.win ? 'good' : ''}">${out.win !== undefined ? `<div class="burst ${out.win ? '' : 'red'}"><span>${out.win ? (lang() === 'tr' ? 'HARİKA!' : 'AWESOME!') : (lang() === 'tr' ? 'EYVAH!' : 'UH-OH!')}</span></div>` : ''}
    <p class="etx big">${tx(out.text)}</p><div class="chips">${chips.join('')}</div><button class="cbtn big okb">${t('ok')}</button></div>`;
  app.appendChild(ov);
  ov.querySelector('.okb').onclick = async () => { FX.ui(); ov.remove(); if (s.qdone.length > qd) await questPanel(s.qdone.slice(qd)); if (s.status !== 'play') ending(); else if (s.event) encounter(); };
}
function questPanel(ids) {
  return new Promise((res) => {
    const id = ids[0], Q = G.QUESTS[id];
    const ov = document.createElement('div'); ov.className = 'encov';
    ov.innerHTML = `<div class="enc good"><div class="burst gold"><span>${t('questDone')}</span></div><div class="eart">${Q.icon}</div><h3>${tx(Q.title)}</h3><p class="etx big">${tx(Q.done)}</p><button class="cbtn big okb">${t('ok')}</button></div>`;
    app.appendChild(ov); FX.win();
    ov.querySelector('.okb').onclick = () => { FX.ui(); ov.remove(); if (ids.length > 1) questPanel(ids.slice(1)).then(res); else res(); };
  });
}

// ---------- alt sayfalar ----------
function sheet(kind) {
  const old = app.querySelector('.sheet'); if (old) { old.remove(); if (old.dataset.k === kind) return; }
  const el = document.createElement('div'); el.className = 'sheet'; el.dataset.k = kind;
  let html = '';
  if (kind === 'veh') {
    html = `<h4>${t('vehicle')}</h4>` + ['foot', 'car', 'raft', 'boat'].map((v) => { const has = v === 'foot' || s.owned[v] > 0, V = G.VEHICLES[v]; return `<button class="row ${s.vehicle === v ? 'cur' : ''}" data-v="${v}" ${has ? '' : 'disabled'}><span class="ic">${VICON[v]}</span><span class="nm">${t(v)}<small>${V.km} km · ${V.fuelPerKm ? '⛽' : '—'} · ${V.terrain === 'sea' ? '🌊' : '⛰️'}</small></span><span class="rt">${has ? (v === 'foot' ? '' : Math.round(s.owned[v]) + '%') : '🔒'}</span></button>`; }).join('');
  } else if (kind === 'bag') {
    html = `<h4>${t('bag')}</h4>` + [['medkit', '🩹'], ['tools', '🧰'], ['map', '🗺️', 'mapItem'], ['dog', '🐕']].map(([k, ic, lb]) => `<div class="row"><span class="ic">${ic}</span><span class="nm">${t(lb || k)} ×${s.items[k] || 0}</span>${k === 'medkit' && s.items.medkit > 0 ? `<button class="cbtn sm use">${t('use')} +40❤️</button>` : ''}</div>`).join('')
      + `<h4>${t('clues')}: ${s.clues} 🐦</h4><h4>${t('diary')}</h4>` + (s.log.length ? s.log.slice(0, 12).map((l) => `<p class="log"><b>${t('day')} ${l.day}</b> ${l.icon} ${tx(l.text)}</p>`).join('') : '<p class="log">—</p>');
  } else if (kind === 'quests') {
    html = `<h4>${t('quests')}</h4>` + (s.quests.length ? s.quests.map((q, i) => { const Q = G.QUESTS[q.id], b = Math.round(G.questBearing(s, q)); return `<div class="row q"><span class="ic">${Q.icon}</span><span class="nm">${tx(Q.title)}<small>${tx(Q.text)}<br>📍 ${Math.round(G.questDistance(s, q))} km · ${b}° ${compassLabel(b, lang())}</small></span><button class="cbtn sm qgo" data-i="${i}">🧭</button></div>`; }).join('') : `<p class="log">${t('noQuest')}</p>`);
  } else if (kind === 'radio') {
    html = `<h4>📻 147.${String(320 + s.day * 7).slice(-3)} MHz · ${s.signal}%</h4><canvas class="wave"></canvas><p class="rq">${$('.rtxt').textContent}</p>
      <button class="cbtn adb cf">📡 ${t('clearFreq')}<small>▶ ${t('clearFreqSub')}</small></button><button class="cbtn adb ft">⏩ ${t('fast')}<small>▶ ${t('fastSub')}</small></button>`;
  }
  el.innerHTML = `<div class="grab"></div>${html}`;
  app.querySelector('.game').appendChild(el);
  el.querySelector('.grab').onclick = () => el.remove();
  el.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => { FX.ui(); if (G.switchVehicle(s, b.dataset.v)) { save(); syncScene(); hud(); pow(VICON[s.vehicle]); el.remove(); } else toast(t('cantSwitch')); }));
  const u = el.querySelector('.use'); if (u) u.onclick = () => { FX.ui(); if (G.useMedkit(s)) { save(); hud(); pow('+40 ❤️', 'gold'); el.remove(); } };
  el.querySelectorAll('.qgo').forEach((b) => b.addEventListener('click', () => { FX.ui(); const q = s.quests[+b.dataset.i]; s.heading = Math.round(G.questBearing(s, q)); save(); hud(); el.remove(); toast('🧭 → ' + tx(G.QUESTS[q.id].title)); }));
  const cf = el.querySelector('.cf'); if (cf) cf.onclick = () => { FX.ui(); ad(() => { G.rewardClearFreq(s); save(); hud(); el.remove(); pow('BZZT! NET!', 'gold'); toast(`📡 ${Math.round(s.est.bearing)}° · ${Math.round(s.est.km)} km`); }); };
  const ft = el.querySelector('.ft'); if (ft) ft.onclick = () => { FX.ui(); ad(async () => { el.remove(); lock(true); const before = { ...s.res }; const rs = G.rewardFastTravel(s); save(); const km = rs.reduce((a, r) => a + (r ? r.km : 0), 0); scene.speed = 1.6; pow('ZIIIUUUM!'); await wait(2200); scene.speed = 0; syncScene(); hud(); toast(`⏩ +${km} km`); diffToast(before); lock(false); if (s.status !== 'play') ending(); else if (s.event) encounter(); }); };
  const wv = el.querySelector('.wave'); if (wv) waveAnim(wv);
}
function waveAnim(cv) {
  const r = cv.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; const c = cv.getContext('2d'); let t = 0;
  const f = () => { if (!cv.isConnected) return; t += 0.05; c.fillStyle = '#0d1a2a'; c.fillRect(0, 0, cv.width, cv.height); const k = s.signal / 100; c.strokeStyle = k > 0.5 ? '#7dffb0' : k > 0.2 ? '#ffd23f' : '#ff4d5e'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x < cv.width; x += 4) { const y = cv.height / 2 + Math.sin(x / 30 + t * 4) * cv.height * 0.3 * k + (Math.random() - 0.5) * cv.height * 0.6 * (1 - k); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); requestAnimationFrame(f); };
  f();
}

// ---------- son ----------
function ending() {
  const won = s.status === 'won'; save();
  const ov = document.createElement('div'); ov.className = 'encov';
  ov.innerHTML = `<div class="enc ${won ? 'good' : 'bad'}"><div class="burst ${won ? 'gold' : 'red'}"><span>${won ? t('won') : t('dead')}</span></div><div class="eart">${won ? '👧❄️' : '📻'}</div>
    <p class="etx big">${won ? (lang() === 'tr' ? 'Ela buzların ortasındaki çelik kapının önünde, elinde telsizle bekliyordu. "Geleceğini biliyordum," dedi. Arkasındaki kapı aralıktı ve içeriden yeşil bir ışık sızıyordu... (Devamı: 2. Bölüm)' : 'Ela was waiting at the steel door in the ice, radio in hand. "I knew you\'d come." The door behind her was ajar, green light spilling out... (To be continued)') : (lang() === 'tr' ? 'Radyo son bir kez cızırdadı... ama artık cevap verecek gücün kalmamıştı.' : 'The radio crackled one last time... but you had no strength left to answer.')}</p>
    <p class="etx">${t('day')} ${s.day} · ${t('clues')} ${s.clues} · ${t('quests')} ${s.qdone.length}</p><button class="cbtn big okb">${t('newGame')}</button></div>`;
  app.appendChild(ov); won ? FX.win() : FX.lose();
  ov.querySelector('.okb').onclick = () => { try { localStorage.removeItem(KEY); } catch { /* yok */ } s = null; ov.remove(); title(); };
}

window.addEventListener('popstate', () => { history.pushState(null, ''); const top = app.querySelector('.sheet, .mapov'); if (top) top.remove(); });
history.pushState(null, '');
window.__fr = { get s() { return s; }, set s(v) { s = v; }, game, title, encounter, hud, G };
title();
