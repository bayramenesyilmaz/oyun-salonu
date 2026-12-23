import { useEffect, useRef, useState } from 'react';
import { B, T, GRID, LIMIT, RANKS, REQ_TXT, CHAPTERS, cost, btime, bhp, prodRate, prodCap, PROD_MS, armyCapOf, tStat, genVillage, newVillage } from './game/data.js';
import { drawScene, drawBattle, fitView, fitBattle, toGrid, toScreen, createBattle, deploy, stepBattle, canDeploy } from './game/world.js';
import { cloud, cloudErr, withTimeout } from './game/cloud.js';
import { BIOME, biomeAt, planMarch, maxRange, targetLayout, targetLoot, gatherAmount, distanceKm, landAt as isLand, starterCamp } from './game/geo.js';
import { presence, nearbyPlayers, nearChatLoad, nearChatSend, rallyCreate, rallyJoin, rallyList, rallyFinish, mergeArmies, armySize } from './game/online.js';
import { autoBattle } from './game/auto.js';
import { showRewarded } from './game/ads.js';
import WorldMap from './WorldMap.jsx';
import Scene, { Portrait } from './Scene.jsx';
import { CAST, AS, EVENT_GAP, nextEvent, affordable } from './game/story.js';
import { unlock, FX } from './game/sfx.js';
import { drawFigure } from './game/units.js';

const KEY = 'sultanlik-v1';
const QS = new URLSearchParams(location.search);
const now = () => Date.now();
const clone = (o) => JSON.parse(JSON.stringify(o));
const fmt = (n) => Math.floor(n).toLocaleString('tr-TR');
const dur = (s) => { s = Math.max(0, Math.ceil(s)); if (s < 60) return s + ' sn'; if (s < 3600) return Math.floor(s / 60) + ' dk ' + (s % 60 ? (s % 60) + ' sn' : ''); return Math.floor(s / 3600) + ' sa ' + Math.floor((s % 3600) / 60) + ' dk'; };
const gemFor = (sec) => Math.max(1, Math.ceil(sec / 30));

function newSave(name) {
  return { v: 1, name, rank: 0, res: { a: 600, o: 600, y: 900 }, gems: 30, bs: newVillage().map((b) => ({ ...b, t: now(), busy: null })), nid: 10, army: { piyade: 12 }, queue: [], sefer: {}, stats: { egit: 12, yagma: 0, savun: 0 }, tro: 0, seen: {}, clan: null, news: [], home: null, marches: [], cleared: {}, ads: { day: '', n: 0, sp: 0 }, mid: 1, rallyDone: {} };
}
const loadSave = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 ? s : null; } catch { return null; } };

// ---------- türetilmiş değerler ----------
const konakLv = (s) => (s.bs.find((b) => b.k === 'konak') || { lv: 1 }).lv;
const capOf = (s) => 1000 * konakLv(s) + s.bs.filter((b) => b.k === 'ambar' && b.lv > 0).reduce((a, b) => a + B.ambar.cap * b.lv, 0);
const armyCap = (s) => s.bs.filter((b) => b.k === 'ordugah' && b.lv > 0).reduce((a, b) => a + armyCapOf(b.lv), 0);
const armyUsed = (s) => Object.entries(s.army).reduce((a, [k, n]) => a + n * T[k].sz, 0) + s.queue.reduce((a, q) => a + T[q.k].sz, 0) + (s.marches || []).reduce((a, m) => a + unitsOf(m.army), 0);
const kislaLv = (s) => Math.max(0, ...s.bs.filter((b) => b.k === 'kisla').map((b) => b.lv));
const smithLv = (s) => Math.max(0, ...s.bs.filter((b) => b.k === 'demirci').map((b) => b.lv));
const builders = (s) => 1 + (s.bs.some((b) => b.k === 'usta' && b.lv > 0) ? 1 : 0);
const busyCount = (s) => s.bs.filter((b) => b.busy).length;
const countOf = (s, k) => s.bs.filter((b) => b.k === k).length;
const seferWon = (s) => Object.values(s.sefer).filter((x) => x >= 1).length;
const starsTotal = (s) => Object.values(s.sefer).reduce((a, b) => a + b, 0);
const pending = (b) => (B[b.k].prod && b.lv > 0 && !b.busy ? Math.min(prodCap(b.k, b.lv), (prodRate(b.k, b.lv) * (now() - b.t)) / PROD_MS) : 0);
function reqVal(s, k) { return k === 'konak' ? konakLv(s) : k === 'sefer' ? seferWon(s) : k === 'egit' ? s.stats.egit : k === 'yagma' ? s.stats.yagma : k === 'kule' ? s.bs.filter((b) => b.k === 'kule' && b.lv > 0).length : k === 'yildiz' ? starsTotal(s) : 0; }

function tickSave(s) {
  const t = now(); let changed = false; const done = [];
  for (const b of s.bs) if (b.busy && b.busy.until <= t) { b.lv = b.busy.to; b.busy = null; b.t = t; changed = true; done.push(b); }
  while (s.queue.length && s.queue[0].until <= t) { const q = s.queue.shift(); s.army[q.k] = (s.army[q.k] || 0) + 1; s.stats.egit++; changed = true; }
  const ev = [];
  for (const m of s.marches || []) {
    if (m.phase === 'go' && m.arrive <= t) {
      changed = true;
      if (m.tk === 'kaynak') { m.phase = 'gather'; m.gatherEnd = t + (10 + m.tlv * 3) * 1000; ev.push(`Ordun ${m.tname} alanına ulaştı, topluyor.`); }
      else { m.phase = 'wait'; ev.push(`Ordun ${m.tname} önüne vardı! Saldırı emri bekliyor.`); }
    } else if (m.phase === 'gather' && m.gatherEnd <= t) { changed = true; m.loot = { a: 0, o: 0, y: 0, [m.res]: m.amount }; startBack(m, t); }
    else if (m.phase === 'back' && m.backEnd <= t) {
      changed = true; m.phase = 'done';
      for (const [k, n] of Object.entries(m.army)) s.army[k] = (s.army[k] || 0) + n;
      const c = capOf(s); for (const k of ['a', 'o', 'y']) s.res[k] = Math.min(c, s.res[k] + Math.round((m.loot && m.loot[k]) || 0));
      ev.push(`Ordun köye döndü${m.loot ? ' ganimetle' : ''}.`);
    }
  }
  if (s.marches) s.marches = s.marches.filter((m) => m.phase !== 'done');
  return { changed, done, ev };
}

function startBack(m, t) { m.phase = 'back'; m.backStart = t; m.backEnd = t + Math.max(4000, (m.arrive - m.start) * 0.7); }
const unitsOf = (army) => Object.entries(army || {}).reduce((a, [k, n]) => a + n * T[k].sz, 0);
const sumArmy = (army) => Object.values(army || {}).reduce((a, b) => a + b, 0);
const today = () => new Date().toDateString();
const AD_LADDER = [{ a: 300, o: 300, y: 300 }, { a: 500, o: 500, y: 600, g: 2 }, { g: 5 }, { a: 900, o: 900, y: 1200 }, { g: 8 }, { a: 1500, o: 1500, y: 2000, g: 15 }];
const kmTxt = (k) => (k < 10 ? k.toFixed(1) : Math.round(k)) + ' km';

// ---------- küçük bileşenler ----------
function Res({ k, v, cap }) { return <span className={'sl-res r-' + k}><i />{fmt(v)}{cap ? <small>/{fmt(cap)}</small> : null}</span>; }
function Cost({ c, s }) { return <span className="sl-cost">{c.a > 0 && <span className={s && s.res.a < c.a ? 'no' : ''}><i className="ra" />{fmt(c.a)}</span>}{c.o > 0 && <span className={s && s.res.o < c.o ? 'no' : ''}><i className="ro" />{fmt(c.o)}</span>}{c.y > 0 && <span className={s && s.res.y < c.y ? 'no' : ''}><i className="ry" />{fmt(c.y)}</span>}</span>; }
function Stars({ n, size = 18 }) { return <span className="sl-stars">{[0, 1, 2].map((i) => <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z" fill={i < n ? '#ffd23f' : '#4a3f7a'} stroke="#1c1442" strokeWidth="1" /></svg>)}</span>; }

// ---------- asker simgesi ----------
function TroopIcon({ k, size = 46 }) {
  const cv = useRef(null);
  useEffect(() => {
    const c = cv.current, ctx = c.getContext('2d'); c.width = c.height = size * 2; ctx.setTransform(2, 0, 0, 2, 0, 0);
    const S = size / (k === 'kocbasi' ? 4 : k === 'muhafiz' ? 4.6 : 3.8);
    drawFigure(ctx, size / 2, size - 4, S, { k, col: T[k].col, walk: 0, dir: 1 });
  }, [k, size]);
  return <canvas ref={cv} className="sl-ticon" style={{ width: size, height: size }} />;
}

// köyde gezinen askerler: ordugâhın çevresinde küçük turlar atar
function wanderers(s, t) {
  const camp = s.bs.find((b) => b.k === 'ordugah') || s.bs.find((b) => b.k === 'konak');
  if (!camp) return [];
  const out = [];
  for (const [k, n] of Object.entries(s.army)) for (let i = 0; i < n && out.length < 24; i++) {
    const j = out.length, a = j * 2.4, r = 1.35 + (j % 4) * 0.42, w = t / 2600 + j * 1.7;
    const x = camp.x + 1 + Math.cos(a) * r + Math.sin(w) * 0.45, y = camp.y + 1 + Math.sin(a) * r + Math.cos(w * 0.8) * 0.45;
    const moving = Math.sin(w * 1.3) > -0.3;
    out.push({ k, x, y, col: T[k].col, sz: T[k].sz, walk: moving ? t / 110 + j : 0, dir: Math.cos(w) >= 0 ? 1 : -1 });
  }
  return out;
}

// ---------- köy tuvali ----------
function Village({ save, sel, place, onTap, bad, api }) {
  const cv = useRef(null), V = useRef(null), sr = useRef({ save, sel, place }); sr.current = { save, sel, place };
  const ptrs = useRef(new Map()), drag = useRef(null);
  useEffect(() => {
    const c = cv.current, ctx = c.getContext('2d'); let raf;
    const loop = () => {
      const dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); if (!V.current) V.current = fitView(w, h, 1.7); }
      if (!V.current) V.current = fitView(w, h, 1.7);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const { save: s, sel: sl, place: pl } = sr.current, t = now();
      const list = s.bs.slice();
      if (pl && pl.at) list.push({ k: pl.k, lv: 1, x: pl.at[0], y: pl.at[1], ghost: true, id: -1 });
      drawScene(ctx, V.current, w, h, list, {
        units: wanderers(s, t),
        bad: pl ? (gx, gy) => bad(gx, gy, pl) : null,
        decor: (b) => {
          if (b.ghost) return { ghost: true, sel: true };
          const o = { sel: sl === b.id, ghost: b.lv === 0 };
          if (b.busy) { const tot = b.busy.until - b.busy.start, left = (b.busy.until - t) / 1000; o.busy = dur(left); o.busyP = Math.min(1, 1 - (b.busy.until - t) / Math.max(1, tot)); }
          else if (B[b.k].prod && b.lv > 0) { const p = pending(b); if (p >= Math.max(10, prodCap(b.k, b.lv) * 0.15)) o.ready = B[b.k].prod; }
          if (b.k === 'kisla' && s.queue.length) { o.busy = T[s.queue[0].k].n + ' ' + dur((s.queue[0].until - t) / 1000); o.busyP = 0.5; }
          return o;
        },
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // bir binanın ekrandaki yeri (uçan yazılar için)
    if (api) api.current = { pos: (b) => { const v = V.current; if (!v) return null; const r = c.getBoundingClientRect(), [x, y] = toScreen(v, b.x + B[b.k].sz / 2, b.y + B[b.k].sz / 2, 30); return [r.left + x, r.top + y]; } };
    const wheel = (e) => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.1 : 0.9); };
    c.addEventListener('wheel', wheel, { passive: false });
    return () => { cancelAnimationFrame(raf); c.removeEventListener('wheel', wheel); };
  }, []);
  const zoomAt = (x, y, f) => { const v = V.current; const nz = Math.max(0.35, Math.min(2.4, v.z * f)); const k = nz / v.z; v.ox = x - (x - v.ox) * k; v.oy = y - (y - v.oy) * k; v.z = nz; };
  const down = (e) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* yok */ } ptrs.current.set(e.pointerId, [e.nativeEvent.offsetX, e.nativeEvent.offsetY]); drag.current = { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY, moved: 0, pd: null }; };
  const move = (e) => {
    if (!ptrs.current.has(e.pointerId)) return;
    const p = [e.nativeEvent.offsetX, e.nativeEvent.offsetY], prev = ptrs.current.get(e.pointerId); ptrs.current.set(e.pointerId, p);
    const v = V.current; if (!v) return;
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (drag.current.pd) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / drag.current.pd);
      drag.current.pd = d; drag.current.moved = 99; return;
    }
    const { place: pl } = sr.current;
    if (pl) { const [gx, gy] = toGrid(v, p[0], p[1]); onTap(gx, gy, 'hover'); drag.current.moved += Math.hypot(p[0] - prev[0], p[1] - prev[1]); return; }
    v.ox += p[0] - prev[0]; v.oy += p[1] - prev[1]; drag.current.moved += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
  };
  const up = (e) => {
    ptrs.current.delete(e.pointerId);
    const d = drag.current; if (!d) return;
    if (d.moved < 10 || (sr.current.place && d.moved < 400)) { const [gx, gy] = toGrid(V.current, e.nativeEvent.offsetX, e.nativeEvent.offsetY); onTap(gx, gy, 'tap'); }
    if (!ptrs.current.size) drag.current = null;
  };
  return <canvas ref={cv} className="sl-cv" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={(e) => ptrs.current.delete(e.pointerId)} />;
}

// ---------- savaş ekranı ----------
function Battle({ layout, army, smith, title, loot, onEnd }) {
  const cv = useRef(null), V = useRef(null), st = useRef(null);
  const [hud, setHud] = useState({ t: 180, pct: 0, stars: 0, army: { ...army } });
  const [pickT, setPickT] = useState(Object.keys(army).find((k) => army[k] > 0) || null);
  const pk = useRef(pickT); pk.current = pickT;
  const [speed, setSpeed] = useState(1); const sp = useRef(1); sp.current = speed;
  const [done, setDone] = useState(null);
  useEffect(() => {
    const s = createBattle(layout, army, smith);
    st.current = s; if (QS.has('test')) window.__slb = s;
    s.onEnd = (x) => setTimeout(() => { x.stars ? FX.win() : FX.lose(); setDone({ stars: x.stars, pct: x.pct }); }, 1100);
    const c = cv.current, ctx = c.getContext('2d'); let raf, last = performance.now(), lh = '', stars_ = 0;
    const last_ = {}; unlock();
    const loop = (tm) => {
      const dt = Math.min(0.05, (tm - last) / 1000); last = tm;
      for (let i = 0; i < sp.current; i++) stepBattle(s, dt);
      // aynı sesi üst üste çalma
      for (const n of new Set(s.sfx.splice(0))) { const gap = n === 'boom' || n === 'hit' ? 180 : 140; if (!last_[n] || tm - last_[n] > gap) { last_[n] = tm; FX[n] && FX[n](); } }
      if (s.stars > stars_) { stars_ = s.stars; FX.win(); }
      const dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); V.current = fitBattle(w, h, s.bs); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBattle(ctx, V.current, w, h, s, { showBad: !s.started || pk.current });
      const k = [Math.ceil(s.dur - s.t), s.pct, s.stars, JSON.stringify(s.army)].join('|');
      if (k !== lh) { lh = k; setHud({ t: s.dur - s.t, pct: s.pct, stars: s.stars, army: { ...s.army } }); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const dragging = useRef(null);
  const drop = (e) => {
    const s = st.current, k = pk.current; if (!s || !k || !V.current) return;
    const r = cv.current.getBoundingClientRect(); const [gx, gy] = toGrid(V.current, e.clientX - r.left, e.clientY - r.top);
    if (!canDeploy(s, gx, gy)) { dragging.current && (dragging.current.bad = true); return; }
    if (deploy(s, k, gx, gy)) { if (!s.army[k]) { const nk = Object.keys(s.army).find((x) => s.army[x] > 0); setPickT(nk || null); } }
  };
  const down = (e) => { dragging.current = { t: 0 }; drop(e); };
  const move = (e) => { if (!dragging.current) return; dragging.current.t++; if (dragging.current.t % 4 === 0) drop(e); };
  const up = () => { dragging.current = null; };
  const finish = () => { const s = st.current; if (s && !s.over) { s.over = true; setDone({ stars: s.stars, pct: s.pct }); } };
  return (
    <div className="sl sl-battle">
      <div className="sl-btop">
        <div><b>{title}</b><small>Ganimet: <Cost c={{ a: Math.round(loot.a * hud.pct / 100), o: Math.round(loot.o * hud.pct / 100), y: Math.round(loot.y * hud.pct / 100) }} /></small></div>
        <div className="sl-bpct"><Stars n={hud.stars} /><b>%{hud.pct}</b><small>{dur(hud.t)}</small></div>
      </div>
      <canvas ref={cv} className="sl-cv" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      {!st.current?.started && <div className="sl-bhint">Bir asker seç, kırmızı olmayan bir yere dokun ya da sürükle.</div>}
      <div className="sl-bbar">
        {Object.entries(hud.army).filter(([, n]) => n >= 0).map(([k, n]) => (
          <button key={k} className={'sl-troop' + (pickT === k ? ' on' : '') + (!n ? ' empty' : '')} onClick={() => setPickT(k)} disabled={!n}>
            <TroopIcon k={k} /><b>{T[k].n}</b><small>x{n}</small>
          </button>
        ))}
        <button className="sl-sp" onClick={() => setSpeed(speed === 1 ? 2 : 1)}>x{speed}</button>
        <button className="sl-end" onClick={finish}>Bitir</button>
      </div>
      {done && (
        <div className="sl-modal"><div className="sl-mcard center">
          <h2>{done.stars ? 'Zafer!' : 'Yenilgi'}</h2>
          <Stars n={done.stars} size={44} />
          <p>Yıkım: %{done.pct}</p>
          <Cost c={{ a: Math.round(loot.a * done.pct / 100) * (done.dbl ? 2 : 1), o: Math.round(loot.o * done.pct / 100) * (done.dbl ? 2 : 1), y: Math.round(loot.y * done.pct / 100) * (done.dbl ? 2 : 1) }} />
          {!done.dbl && done.pct > 0 && <button className="ad big" onClick={() => showRewarded(() => setDone((d) => ({ ...d, dbl: true })))}>📺 Reklam izle · Ganimet x2</button>}
          {!done.heal && <button className="ad big" onClick={() => showRewarded(() => setDone((d) => ({ ...d, heal: true })))}>📺 Reklam izle · Yaralıların yarısını kurtar</button>}
          {(done.dbl || done.heal) && <p className="sl-d">{done.dbl ? 'Ganimet ikiye katlandı. ' : ''}{done.heal ? 'Yaralı askerlerin yarısı ayağa kalktı.' : ''}</p>}
          <button className="pri big" onClick={() => onEnd({ ...done, left: { ...st.current.army } })}>Ordu eve dönsün</button>
        </div></div>
      )}
    </div>
  );
}

// ---------- ana uygulama ----------
export default function App() {
  const [save, setSave] = useState(loadSave);
  const S = useRef(save); S.current = save;
  const [scr, setScr] = useState(save ? 'village' : 'start');
  const [sel, setSel] = useState(null);
  const [place, setPlace] = useState(null);
  const [panel, setPanel] = useState(null);
  const [dlg, setDlg] = useState(null);
  const [ev, setEv] = useState(null); // açık hikâye olayı
  const [toast, setToast] = useState(null);
  const [battle, setBattle] = useState(null);
  const [nm, setNm] = useState('');
  const [clanUI, setClanUI] = useState({ st: 'idle', list: [], msgs: [], input: '', name: '' });
  const [wsel, setWsel] = useState(null);
  const [send, setSend] = useState(null);
  const [near, setNear] = useState({ st: 'idle', list: [], msgs: [], input: '', tab: 'kisi' });
  const [rallies, setRallies] = useState({ st: 'idle', list: [] });
  const [fade, setFade] = useState(false);
  const [loc, setLoc] = useState({ st: 'idle' });
  const mapApi = useRef(null), subs = useRef({}), villageApi = useRef(null);
  const [flies, setFlies] = useState([]);
  const flyId = useRef(0);
  // ekranda uçup kaybolan yazı/simge; from ve to ekran koordinatı
  const fly = (items) => {
    const added = items.map((f) => ({ ...f, id: ++flyId.current }));
    setFlies((x) => [...x.slice(-30), ...added]);
    setTimeout(() => setFlies((x) => x.filter((f) => !added.some((a) => a.id === f.id))), 1700);
  };
  const flyRes = (res, amt, from) => {
    if (!from) return;
    const el = document.querySelector('.sl-top .r-' + res), r = el && el.getBoundingClientRect();
    const to = r ? [r.left + 12, r.top + r.height / 2] : [from[0], from[1] - 200];
    fly([{ cls: 'text', text: '+' + fmt(amt), from, to: [from[0], from[1] - 46], delay: 0 },
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ cls: 'coin ' + res, text: '', from: [from[0] + (i - 2.5) * 9, from[1] + (i % 2) * 8], to, delay: i * 70 }))]);
  };
  const [, force] = useState(0);
  useEffect(() => { document.title = 'Sultanlık Dünya'; }, []);

  const persist = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* dolu */ } };
  const say = (x) => { setToast(x); clearTimeout(say.t); say.t = setTimeout(() => setToast(null), 2600); };
  const mut = (fn) => { const s = clone(S.current); const r = fn(s); persist(s); S.current = s; setSave(s); upload(s); return r; };

  // zamanlayıcı
  useEffect(() => {
    if (!save) return undefined;
    const id = setInterval(() => {
      const s = clone(S.current); const before = { ...S.current.army }; const trained = S.current.queue.filter((q) => q.until <= Date.now()); const r = tickSave(s);
      if (r.changed) {
        persist(s); S.current = s; setSave(s);
        const at = (b, text) => { const p = villageApi.current && b && villageApi.current.pos(b); if (p) fly([{ cls: 'text big', text, from: p, to: [p[0], p[1] - 70], delay: 0 }]); };
        if (trained.length) {
          unlock(); FX.pick();
          const n = {}; trained.forEach((q) => { n[q.k] = (n[q.k] || 0) + 1; });
          at(s.bs.find((b) => b.k === 'kisla'), Object.entries(n).map(([k, c]) => `+${c} ${T[k].n}`).join(' '));
        }
        r.done.forEach((b) => { unlock(); FX.win(); at(b, '✨ Hazır!'); });
        r.done.forEach((b) => say(`${B[b.k].n} ${b.lv}. seviye hazır!`)); r.ev.forEach((x) => say(x)); upload(s); }
      else force((x) => x + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [!!save]);

  // bulut: köyü yükle, savunma raporlarını al
  const upTimer = useRef(null);
  const upload = (s) => {
    clearTimeout(upTimer.current);
    upTimer.current = setTimeout(async () => {
      try {
        const F = await withTimeout(cloud(), 8000);
        const lay = s.bs.filter((b) => b.lv > 0).map((b) => ({ k: b.k, lv: b.lv, x: b.x, y: b.y }));
        await F.set(`sultan/players/${F.uid}`, { n: s.name.slice(0, 20), rank: s.rank, kl: konakLv(s), tro: s.tro, lay: JSON.stringify(lay), res: { a: Math.floor(s.res.a * 0.25), o: Math.floor(s.res.o * 0.25), y: Math.floor(s.res.y * 0.25) }, clan: s.clan ? s.clan.n : '', t: Date.now() });
        if (s.clan) F.set(`sultan/clans/${s.clan.id}/m/${F.uid}`, { n: s.name.slice(0, 20), rank: s.rank, tro: s.tro }).catch(() => {});
        if (s.home) presence({ ...s, kl: konakLv(s) }).catch(() => {});
      } catch { /* çevrimdışı */ }
    }, 2500);
  };
  useEffect(() => {
    if (!save) return;
    (async () => {
      try {
        const F = await withTimeout(cloud(), 8000);
        const logs = await F.get(`sultan/logs/${F.uid}`);
        if (logs) {
          const list = Object.values(logs);
          let lost = { a: 0, o: 0, y: 0 };
          mut((s) => { for (const l of list) for (const k of ['a', 'o', 'y']) { const v = Math.min(s.res[k], l.loot?.[k] || 0); s.res[k] -= v; lost[k] += v; } s.tro = Math.max(0, s.tro - list.reduce((a, l) => a + (l.stars || 0) * 6, 0)); s.stats.savun += list.length; });
          await F.remove(`sultan/logs/${F.uid}`);
          setPanel({ k: 'defrep', list, lost });
        }
        upload(S.current);
      } catch { /* çevrimdışı */ }
    })();
    // günlük hediye
    const today = new Date().toDateString();
    if (S.current && S.current.daily !== today) {
      const first = !S.current.daily;
      mut((sv) => { sv.daily = today; if (!first) { sv.gems += 5; const c = capOf(sv); sv.res.a = Math.min(c, sv.res.a + 300); sv.res.o = Math.min(c, sv.res.o + 300); sv.res.y = Math.min(c, sv.res.y + 200); } });
      if (!first) setTimeout(() => say('Günlük hediye: 5 elmas, 300 altın, 300 odun, 200 yemek'), 800);
    }
  }, [!!save]);

  // ---------- başlangıç ----------
  const locate = async () => {
    setLoc({ st: 'wait' });
    let c = null;
    try {
      const { Geolocation } = await import('@capacitor/geolocation');
      try { await Geolocation.requestPermissions(); } catch { /* web */ }
      const p = await withTimeout(Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 }), 17000);
      c = p.coords;
    } catch {
      try { c = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition((p) => ok(p.coords), no, { timeout: 15000, maximumAge: 600000 })); } catch { c = null; }
    }
    if (!c) { setLoc({ st: 'fail' }); return; }
    settle(c.latitude, c.longitude);
  };
  const settle = (lat, lon) => {
    const sv = S.current && S.current.home ? clone(S.current) : newSave(nm.trim() || 'Bey');
    sv.home = { lat: +lat.toFixed(4), lon: +lon.toFixed(4) };
    persist(sv); S.current = sv; setSave(sv); setLoc({ st: 'idle' });
    setScr('intro');
  };
  if (scr === 'start' || !save || !save.home) {
    if (scr === 'pick') {
      return (
        <div className="sl sl-world">
          <WorldMap save={{ name: nm, marches: [], cleared: {} }} api={mapApi} startView={{ lat: 39, lon: 32, k: 9 }} onPick={(th) => {
            if (th.kind !== 'bos') return;
            if (th.k < 60) { mapApi.current && mapApi.current.flyTo(th.lat, th.lon, Math.min(900, th.k * 6), 900); return; }
            if (!isLand(th.lat, th.lon)) return say('Orası deniz. Karada bir yer seç.');
            setLoc({ st: 'pick', lat: th.lat, lon: th.lon });
          }} />
          <div className="sl-wtop"><div className="sl-title-sm">Köyünü nereye kuracaksın?</div><small>Haritayı sürükle, yaklaşmak için dokun. Yeterince yaklaşınca dokunduğun yer seçilir.</small></div>
          {loc.st === 'pick' && (
            <div className="sl-sheet pop">
              <div className="sl-sh-h"><b>Burası mı?</b><span>{BIOME[biomeAt(loc.lat, loc.lon)].n}</span></div>
              <p className="sl-d">Konum: {loc.lat.toFixed(3)}, {loc.lon.toFixed(3)}. Sonra değiştiremezsin.</p>
              <button className="pri big" onClick={() => settle(loc.lat, loc.lon)}>Köyümü buraya kur</button>
            </div>
          )}
          <button className="sl-back" onClick={() => { setScr('start'); setLoc({ st: 'idle' }); }}>‹ Geri</button>
          {toast && <div className="sl-toast">{toast}</div>}
        </div>
      );
    }
    return (
      <div className="sl sl-start">
        <div className="sl-heroes" aria-hidden="true"><Portrait id="alp" /><Portrait id="bey" /><Portrait id="hatun" /></div>
        <div className="sl-logo">SULTANLIK<br /><span>DÜNYA</span></div>
        <p className="sl-sub">Gerçek dünya haritasında, tam bulunduğun yerde köyünü kur. Komşu beylerle sohbet et, ittifak kur, orduları birleştir.</p>
        <div className="sl-card">
          <label>Adın</label>
          <input value={nm} maxLength={16} onChange={(e) => setNm(e.target.value)} placeholder="ör. Bayram" />
          <button className="pri big" disabled={nm.trim().length < 2 || loc.st === 'wait'} onClick={locate}>{loc.st === 'wait' ? 'Konum aranıyor…' : '📍 Konumumda başla'}</button>
          <button className="big alt" disabled={nm.trim().length < 2} onClick={() => setScr('pick')}>🗺️ Haritadan yer seç</button>
          {loc.st === 'fail' && <p className="sl-warn">Konum alınamadı. Konum iznini aç ya da haritadan seç.</p>}
          <small className="sl-priv">Konumun diğer oyunculara yaklaşık (~3 km kaydırılmış) gösterilir.</small>
        </div>
        {toast && <div className="sl-toast">{toast}</div>}
      </div>
    );
  }
  if (scr === 'intro') {
    return (
      <div className="sl sl-world">
        <WorldMap save={save} api={mapApi} intro onIntroDone={() => { setFade(true); setTimeout(() => { setScr('village'); setFade(false); if (!save.seen.c0i) { mut((sv) => { sv.seen.c0i = 1; }); setDlg({ lines: [['bilge', 'Hoş geldin evlat. Bu toprak senin obandır artık. Ocağını yak, adını duyur.'], ...CHAPTERS[0].intro] }); } }, 650); }} />
        <div className="sl-intro-t"><b>{save.name}</b><span>Topraklarına iniyorsun…</span></div>
        {fade && <div className="sl-fade" />}
      </div>
    );
  }

  const s = save, cap = capOf(s), kl = konakLv(s), ac = armyCap(s), au = armyUsed(s);
  const can = (c) => s.res.a >= (c.a || 0) && s.res.o >= (c.o || 0) && s.res.y >= (c.y || 0);
  const occupied = (sv, ignoreId) => { const g = Array.from({ length: GRID }, () => Array(GRID).fill(0)); for (const b of sv.bs) { if (b.id === ignoreId) continue; const z = B[b.k].sz; for (let i = 0; i < z; i++) for (let j = 0; j < z; j++) if (g[b.y + j]) g[b.y + j][b.x + i] = 1; } return g; };
  const fits = (k, x, y, ignoreId) => { const z = B[k].sz; if (x < 0 || y < 0 || x + z > GRID || y + z > GRID) return false; const g = occupied(S.current, ignoreId); for (let i = 0; i < z; i++) for (let j = 0; j < z; j++) if (g[y + j][x + i]) return false; return true; };
  const freeSpot = (k) => { const c = GRID / 2; let best = null, bd = 1e9; for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (fits(k, x, y)) { const d = Math.hypot(x - c + 1, y - c + 1) + (k === 'sur' ? 0 : Math.random() * 0.01); if (d < bd) { bd = d; best = [x, y]; } } return best; };
  const badCell = (gx, gy, pl) => { if (!pl || !pl.at) return false; const z = B[pl.k].sz; return gx >= pl.at[0] && gx < pl.at[0] + z && gy >= pl.at[1] && gy < pl.at[1] + z && !fits(pl.k, pl.at[0], pl.at[1], pl.move); };

  const onTap = (gx, gy, kind) => {
    if (place) {
      const z = B[place.k].sz, x = Math.round(gx - z / 2), y = Math.round(gy - z / 2);
      setPlace((p) => ({ ...p, at: [x, y] }));
      return;
    }
    if (kind !== 'tap') return;
    const b = s.bs.find((q) => gx >= q.x && gx < q.x + B[q.k].sz && gy >= q.y && gy < q.y + B[q.k].sz);
    if (!b) { setSel(null); setPanel(null); return; }
    if (B[b.k].prod && pending(b) >= 1) { collect(b.id); return; }
    setSel(b.id); setPanel({ k: 'bld', id: b.id });
  };
  const collect = (id) => {
    const cur = s.bs.find((q) => q.id === id), res = B[cur.k].prod;
    const got = Math.min(Math.floor(pending(cur)), capOf(s) - s.res[res]);
    if (got > 0) { unlock(); FX.pick(); flyRes(res, got, villageApi.current && villageApi.current.pos(cur)); }
    mut((x) => {
      const b = x.bs.find((q) => q.id === id), r = B[b.k].prod, amt = Math.floor(pending(b)), room = capOf(x) - x.res[r];
      const take = Math.max(0, Math.min(amt, room));
      x.res[r] += take; const rest = amt - take;
      b.t = now() - (rest / prodRate(b.k, b.lv)) * PROD_MS;
      if (rest > 0) setTimeout(() => say('Depo dolu! Ambar yap ya da geliştir.'), 0);
    });
  };
  const confirmPlace = () => {
    if (!place || !place.at) return;
    const [x, y] = place.at;
    if (!fits(place.k, x, y, place.move)) return say('Buraya sığmıyor.');
    if (place.move) { mut((sv) => { const b = sv.bs.find((q) => q.id === place.move); b.x = x; b.y = y; }); setPlace(null); return; }
    const c = cost(place.k, 1);
    if (!can(c)) return say('Kaynak yetmiyor.');
    if (busyCount(s) >= builders(s) && place.k !== 'sur') return say('Tüm ustalar meşgul.');
    mut((sv) => {
      sv.res.a -= c.a; sv.res.o -= c.o;
      const id = sv.nid++, tt = btime(place.k, 1);
      const nb = { id, k: place.k, lv: 0, x, y, t: now(), busy: { start: now(), until: now() + tt * 1000, to: 1 } };
      if (place.k === 'sur') { nb.lv = 1; nb.busy = null; }
      sv.bs.push(nb);
    });
    if (place.k === 'sur' && countOf(S.current, 'sur') < LIMIT.sur[kl - 1]) { setPlace({ k: 'sur', at: [x + 1, y] }); return; }
    setPlace(null); SFX();
  };
  const upgrade = (id) => {
    const b = s.bs.find((q) => q.id === id), nl = b.lv + 1, c = cost(b.k, nl);
    if (nl > B[b.k].max) return;
    if (b.k !== 'konak' && nl > kl + (b.k === 'sur' ? 0 : 0) && nl > kl) return say(`Önce Konak ${nl}. seviye olmalı.`);
    if (!can(c)) return say('Kaynak yetmiyor.');
    if (busyCount(s) >= builders(s) && b.k !== 'sur') return say('Tüm ustalar meşgul.');
    mut((sv) => { const q = sv.bs.find((x) => x.id === id); sv.res.a -= c.a; sv.res.o -= c.o; if (q.k === 'sur') { q.lv = nl; return; } const tt = btime(q.k, nl); q.busy = { start: now(), until: now() + tt * 1000, to: nl }; });
    SFX();
  };
  const speedup = (id) => {
    const b = s.bs.find((q) => q.id === id); if (!b.busy) return;
    const g = gemFor((b.busy.until - now()) / 1000);
    if (s.gems < g) return say('Elmas yetmiyor.');
    mut((sv) => { const q = sv.bs.find((x) => x.id === id); sv.gems -= g; q.busy.until = now(); tickSave(sv); });
  };
  const train = (k) => {
    const t = T[k];
    if (t.kisla > kislaLv(s)) return say(`Kışla ${t.kisla}. seviye gerekli.`);
    if (au + t.sz > ac) return say('Ordugâh dolu. Yeni ordugâh yap ya da geliştir.');
    if (s.res.y < t.cost) return say('Yemek yetmiyor.');
    unlock(); FX.latch();
    mut((sv) => { sv.res.y -= t.cost; const last = sv.queue.length ? sv.queue[sv.queue.length - 1].until : now(); sv.queue.push({ k, until: Math.max(last, now()) + t.t * 1000 }); });
  };
  const finishQueue = () => {
    if (!s.queue.length) return;
    const g = gemFor((s.queue[s.queue.length - 1].until - now()) / 1000);
    if (s.gems < g) return say('Elmas yetmiyor.');
    mut((sv) => { sv.gems -= g; sv.queue.forEach((q) => (q.until = now())); tickSave(sv); });
  };
  function SFX() { try { const A = new (window.AudioContext || window.webkitAudioContext)(); const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 520; o.type = 'triangle'; g.gain.value = 0.06; g.gain.exponentialRampToValueAtTime(0.001, A.currentTime + 0.2); o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + 0.2); } catch { /* ses yok */ } }

  // ---------- dünya: seferler ----------
  const openWorld = (focus) => {
    setFade(true);
    setTimeout(() => {
      setScr('world'); setFade(false); setPanel(null); setSel(null);
      setTimeout(() => { const h = S.current.home, f = focus || h; mapApi.current && mapApi.current.flyTo(f.lat, f.lon, 1300, 1400); }, 60);
      loadNear(true);
    }, 280);
  };
  const goVillage = () => { setFade(true); setTimeout(() => { setScr('village'); setWsel(null); setSend(null); setFade(false); }, 280); };
  const range = maxRange(kl);
  const pickWorld = (th) => {
    if (th.kind === 'bos') { setWsel(null); setSend(null); return; }
    if (th.kind === 'sefer') { setWsel({ kind: 'sefer', id: th.m.id }); return; }
    setWsel(th); setSend(null);
  };
  const openSend = (t) => {
    const p = planMarch(s.home, t, s.army);
    const avail = { ...s.army };
    setSend({ t, army: avail, plan: p });
  };
  const sendMarch = () => {
    const { t, army } = send, p = planMarch(s.home, t, army);
    const n = sumArmy(army);
    if (!n) return say('En az bir asker seç.');
    if (p.sea) return say('Yol denizden geçiyor. Bu orduyla oraya gidilemez.');
    if (p.km > range) return say(`Menzil dışı. Konak ${kl}. seviyede en fazla ${range} km gidebilirsin.`);
    if ((s.marches || []).length >= 1 + Math.floor(kl / 3)) return say('Tüm komutanların seferde. Konak geliştirince yeni sefer hakkı açılır.');
    if (s.res.y < p.food) return setPanel({ k: 'food', need: p.food });
    if (t.kind !== 'kaynak' && s.cleared[t.id] > now()) return say('Burası yağmalandı, sonra tekrar dene.');
    mut((sv) => {
      sv.res.y -= p.food;
      for (const [k, v] of Object.entries(army)) sv.army[k] = (sv.army[k] || 0) - v;
      sv.marches.push({ id: sv.mid++, tid: t.id, tk: t.kind, tname: t.kind === 'oyuncu' ? t.n : t.name, tlv: t.lv || t.kl || 1, res: t.res, amount: t.kind === 'kaynak' ? Math.min(gatherAmount(t), unitsOf(army) * 60) : 0, uid: t.kind === 'oyuncu' ? t.id : null, from: { ...sv.home }, to: { lat: t.lat, lon: t.lon }, army: { ...army }, start: now(), arrive: now() + p.sec * 1000, phase: 'go', km: p.km });
    });
    setSend(null); setWsel(null); say(`Ordu yola çıktı · ${kmTxt(p.km)} · ${dur(p.sec)}`);
  };
  const speedMarch = (id) => watchAd(() => mut((sv) => {
    const m = sv.marches.find((q) => q.id === id); if (!m) return;
    const t = now();
    if (m.phase === 'go') m.arrive = t + Math.max(0, (m.arrive - t) / 2);
    else if (m.phase === 'gather') m.gatherEnd = t + Math.max(0, (m.gatherEnd - t) / 2);
    else if (m.phase === 'back') { m.backEnd = t + Math.max(0, (m.backEnd - t) / 2); }
  }), 'Sefer yarı yarıya hızlandı!');
  const recall = (id) => mut((sv) => { const m = sv.marches.find((q) => q.id === id); if (!m || m.phase === 'back') return; const t = now(); if (m.phase === 'go') { const gone = t - m.start; m.backStart = t; m.backEnd = t + Math.max(4000, gone); m.phase = 'back'; m.to = { lat: m.from.lat + (m.to.lat - m.from.lat) * Math.min(1, gone / (m.arrive - m.start)), lon: m.from.lon + (m.to.lon - m.from.lon) * Math.min(1, gone / (m.arrive - m.start)) }; } else { if (m.phase === 'gather') { const f = 1 - Math.max(0, m.gatherEnd - t) / ((10 + m.tlv * 3) * 1000); m.loot = { a: 0, o: 0, y: 0, [m.res]: Math.round(m.amount * f) }; } startBack(m, t); } });
  const attackFromMarch = async (m) => {
    let lay, loot, title = m.tname;
    if (m.tk === 'oyuncu') {
      try {
        const F = await withTimeout(cloud(), 8000); const p = await F.get(`sultan/players/${m.uid}`);
        if (!p || !p.lay) throw new Error('yok');
        lay = JSON.parse(p.lay); loot = { a: p.res?.a || 0, o: p.res?.o || 0, y: p.res?.y || 0 };
      } catch { return say('Rakibin köyüne ulaşılamadı (internet). Ordunu geri çağırabilirsin.'); }
    } else { const t = { kind: m.tk, lv: m.tlv, lat: m.to.lat, lon: m.to.lon }; lay = targetLayout(t); loot = targetLoot(t); }
    setBattle({ kind: 'world', mid: m.id, lay, loot, title, army: { ...m.army }, smith: smithLv(s), uid: m.uid, tid: m.tid, tk: m.tk });
    setPanel(null); setWsel(null); setScr('battle');
  };
  const endBattle = (r) => {
    const cfg = battle;
    const mult = r.dbl ? 2 : 1;
    const got = { a: Math.round(cfg.loot.a * r.pct / 100) * mult, o: Math.round(cfg.loot.o * r.pct / 100) * mult, y: Math.round(cfg.loot.y * r.pct / 100) * mult };
    mut((sv) => {
      const m = sv.marches.find((q) => q.id === cfg.mid);
      const left = { ...r.left };
      if (r.heal) for (const [k, n] of Object.entries(cfg.army)) left[k] = Math.max(left[k] || 0, Math.min(n, (left[k] || 0) + Math.ceil((n - (left[k] || 0)) / 2)));
      if (m) { m.army = left; m.loot = got; startBack(m, now()); if (!sumArmy(left)) { m.backEnd = m.backStart + 4000; } }
      if (cfg.tk === 'oyuncu') { if (r.stars >= 1) { sv.stats.yagma++; sv.tro += r.stars * 10; } else sv.tro = Math.max(0, sv.tro - 8); }
      else { sv.sefer[cfg.tid] = Math.max(sv.sefer[cfg.tid] || 0, r.stars); if (r.stars >= 1) sv.cleared[cfg.tid] = now() + 15 * 60e3; if (r.stars === 3) sv.gems += 1; }
      sv.news.unshift(`${cfg.title}: ${r.stars} yıldız, %${r.pct}`); sv.news = sv.news.slice(0, 30);
      for (const k of Object.keys(sv.cleared)) if (sv.cleared[k] < now()) delete sv.cleared[k];
    });
    if (cfg.tk === 'oyuncu' && cfg.uid) {
      (async () => {
        try {
          const F = await withTimeout(cloud(), 8000);
          await F.push(`sultan/logs/${cfg.uid}`, { by: s.name, stars: r.stars, pct: r.pct, loot: got, t: Date.now() });
          if (S.current.clan && r.stars) { const cur = (await F.get(`sultan/clans/${S.current.clan.id}/score`)) || 0; await F.set(`sultan/clans/${S.current.clan.id}/score`, cur + r.stars); }
        } catch { /* çevrimdışı */ }
      })();
    }
    setBattle(null); setScr('world');
    say(r.stars ? 'Ganimet yüklendi, ordu dönüyor!' : 'Ordu geri çekiliyor.');
  };

  // ---------- reklam teşviki ----------
  const adsToday = s.ads && s.ads.day === today() ? s.ads : { day: today(), n: 0, sp: 0 };
  const watchAd = (fn, msg) => showRewarded(() => { fn(); if (msg) say(msg); });
  const adChest = () => {
    if (adsToday.n >= AD_LADDER.length) return say('Bugünkü sandıklar bitti. Yarın yine gel!');
    watchAd(() => mut((sv) => {
      const a = sv.ads && sv.ads.day === today() ? sv.ads : { day: today(), n: 0, sp: 0 };
      const g = AD_LADDER[a.n], c = capOf(sv);
      for (const k of ['a', 'o', 'y']) if (g[k]) sv.res[k] = Math.min(c, sv.res[k] + g[k]);
      if (g.g) sv.gems += g.g;
      sv.ads = { ...a, n: a.n + 1 };
    }), 'Sandık açıldı!');
  };
  const adBuild = (id) => {
    if (adsToday.sp >= 8) return say('Bugünkü reklamla hızlandırma hakkın bitti.');
    watchAd(() => mut((sv) => { const q = sv.bs.find((x) => x.id === id); if (!q || !q.busy) return; q.busy.until = now(); const a = sv.ads && sv.ads.day === today() ? sv.ads : { day: today(), n: 0, sp: 0 }; sv.ads = { ...a, sp: a.sp + 1 }; tickSave(sv); }), 'İnşaat bitti!');
  };

  // ---------- yakındakiler ve bölge sohbeti ----------
  const loadNear = async (quiet) => {
    if (!quiet) setNear((n) => ({ ...n, st: 'loading' }));
    try {
      const r = await nearbyPlayers(S.current.home);
      const h = S.current.home;
      const list = r.list.map((p) => ({ ...p, km: distanceKm(h.lat, h.lon, p.lat, p.lon), ally: S.current.clan && p.clan === S.current.clan.id })).sort((a, b) => a.km - b.km);
      setNear((n) => ({ ...n, st: 'ok', list }));
      if (!subs.current.near) subs.current.near = await nearChatLoad(h, (m) => setNear((n) => (n.msgs.some((x) => x.k === m.k) ? n : { ...n, msgs: [...n.msgs, m].sort((a, b) => a.t - b.t).slice(-60) })));
    } catch (e) { setNear((n) => ({ ...n, st: 'err', msg: cloudErr(e) })); }
  };
  const sendNear = async () => {
    const x = near.input.trim(); if (!x) return;
    setNear((n) => ({ ...n, input: '' }));
    try { await nearChatSend(s.home, s.name, x); } catch (e) { say(cloudErr(e)); }
  };

  // ---------- ittifak: birleşik saldırı ----------
  const loadRallies = async () => {
    if (!S.current.clan) return;
    setRallies((r) => ({ ...r, st: 'loading' }));
    try { const r = await rallyList(S.current.clan.id); setRallies({ st: 'ok', ...r }); r.list.forEach((x) => { if (!x.done && x.until <= Date.now()) resolveRally(x); else if (x.done) claimRally(x, r.me); }); }
    catch (e) { setRallies({ st: 'err', list: [], msg: cloudErr(e) }); }
  };
  const giveArmy = () => { const a = {}; for (const [k, n] of Object.entries(s.army)) if (n > 0) a[k] = n; return a; };
  const startRally = async (t) => {
    if (!s.clan) return say('Birleşik saldırı için önce bir ittifaka katıl.');
    const a = giveArmy(); if (!sumArmy(a)) return say('Ordun boş.');
    try { await rallyCreate(s.clan.id, s.name, t, a, 10); mut((sv) => { for (const k of Object.keys(a)) sv.army[k] -= a[k]; sv.rallyGiven = { ...(sv.rallyGiven || {}), pending: true }; }); say('Birleşik saldırı başladı! İttifak üyeleri 10 dakika içinde asker gönderebilir.'); setWsel(null); setPanel({ k: 'clan' }); loadClans(); loadRallies(); }
    catch (e) { say(cloudErr(e)); }
  };
  const joinRally = async (r) => {
    const a = giveArmy(); if (!sumArmy(a)) return say('Gönderecek askerin yok.');
    try { await rallyJoin(s.clan.id, r.id, s.name, a); mut((sv) => { for (const k of Object.keys(a)) sv.army[k] -= a[k]; }); say('Askerlerin birleşik orduya katıldı!'); loadRallies(); }
    catch (e) { say(cloudErr(e)); }
  };
  const resolveRally = async (r) => {
    const army = mergeArmies(r.troops);
    const res = autoBattle(targetLayout({ kind: 'kale', lv: r.lv, lat: r.lat, lon: r.lon }), army, smithLv(S.current));
    try { await rallyFinish(S.current.clan.id, r.id, { stars: res.stars, pct: res.pct }); loadRallies(); } catch { /* sonra */ }
  };
  const claimRally = (r, me) => {
    if (S.current.rallyDone && S.current.rallyDone[r.id]) return;
    const mine = r.troops && r.troops[me]; if (!mine) return;
    const total = armySize(mergeArmies(r.troops), T) || 1, share = armySize(mine.army, T) / total;
    const L = targetLoot({ kind: 'kale', lv: r.lv }), pct = r.done.pct / 100;
    const got = { a: Math.round(L.a * pct * share), o: Math.round(L.o * pct * share), y: Math.round(L.y * pct * share) };
    mut((sv) => {
      sv.rallyDone = { ...(sv.rallyDone || {}), [r.id]: 1 };
      const c = capOf(sv); for (const k of ['a', 'o', 'y']) sv.res[k] = Math.min(c, sv.res[k] + got[k]);
      const back = Math.max(0.4, 1 - (3 - r.done.stars) * 0.2);
      for (const [k, n] of Object.entries(mine.army)) sv.army[k] = (sv.army[k] || 0) + Math.floor(n * back);
      if (r.done.stars) { sv.tro += r.done.stars * 6; sv.gems += r.done.stars; }
      sv.news.unshift(`Birleşik saldırı (${r.name}): ${r.done.stars} yıldız`);
    });
    setPanel({ k: 'rallyres', r, got });
  };

  // ---------- klan ----------
  const loadClans = async () => {
    setClanUI((c) => ({ ...c, st: 'loading' }));
    try {
      const F = await withTimeout(cloud(), 8000);
      if (S.current.clan) {
        const cl = await F.get(`sultan/clans/${S.current.clan.id}`);
        if (!cl) { mut((sv) => { sv.clan = null; }); return loadClans(); }
        const msgs = await F.get(`sultan/chat/${S.current.clan.id}`);
        setClanUI((c) => ({ ...c, st: 'in', clan: cl, msgs: msgs ? Object.values(msgs).sort((a, b) => a.t - b.t).slice(-40) : [] }));
        if (!subs.current.clan) { subs.current.clan = F.onChild(`sultan/chat/${S.current.clan.id}`, (k, v) => setClanUI((c) => (c.msgs.some((m) => m.t === v.t && m.x === v.x) ? c : { ...c, msgs: [...c.msgs, v].slice(-40) }))); }
      } else {
        const list = await F.top('sultan/clans', 'score', 30);
        setClanUI((c) => ({ ...c, st: 'list', list }));
      }
    } catch (e) { setClanUI((c) => ({ ...c, st: 'err', msg: cloudErr(e) })); }
  };
  const createClan = async (name) => {
    if (name.trim().length < 3) return say('İttifak adı en az 3 harf.');
    if (s.res.a < 1000) return say('İttifak kurmak 1.000 altın.');
    try {
      const F = await withTimeout(cloud(), 8000);
      const id = 'c' + Date.now().toString(36);
      await F.set(`sultan/clans/${id}`, { n: name.trim().slice(0, 20), lead: F.uid, score: 0, t: Date.now(), m: { [F.uid]: { n: s.name, rank: s.rank, tro: s.tro } } });
      mut((sv) => { sv.res.a -= 1000; sv.clan = { id, n: name.trim().slice(0, 20) }; });
      loadClans();
    } catch (e) { say(cloudErr(e)); }
  };
  const joinClan = async (c) => {
    try {
      const F = await withTimeout(cloud(), 8000);
      const n = c.m ? Object.keys(c.m).length : 0; if (n >= 30) return say('İttifak dolu.');
      await F.set(`sultan/clans/${c.id}/m/${F.uid}`, { n: s.name, rank: s.rank, tro: s.tro });
      await F.push(`sultan/chat/${c.id}`, { n: 'İttifak', x: `${s.name} ittifaka katıldı!`, t: Date.now() });
      mut((sv) => { sv.clan = { id: c.id, n: c.n }; });
      loadClans();
    } catch (e) { say(cloudErr(e)); }
  };
  const leaveClan = async () => {
    try { const F = await withTimeout(cloud(), 8000); await F.remove(`sultan/clans/${s.clan.id}/m/${F.uid}`); } catch { /* yok */ }
    subs.current.clan && subs.current.clan(); subs.current.clan = null;
    mut((sv) => { sv.clan = null; }); setClanUI({ st: 'idle', list: [], msgs: [], input: '', name: '' }); loadClans();
  };
  const sendMsg = async () => {
    const x = clanUI.input.trim(); if (!x) return;
    setClanUI((c) => ({ ...c, input: '' }));
    try { const F = await withTimeout(cloud(), 8000); await F.push(`sultan/chat/${s.clan.id}`, { n: s.name, r: s.rank, x: x.slice(0, 140), t: Date.now() }); } catch (e) { say(cloudErr(e)); }
  };

  // ---------- hikâye ----------
  const eventReady = !dlg && now() >= ((s.story && s.story.at) || 0);
  const openEvent = () => { unlock(); FX.whoosh(); setEv({ e: nextEvent(S.current), reply: null }); };
  const choose = (o) => {
    if (!affordable(S.current, o.fx)) return say('Kaynak yetmiyor.');
    unlock(); FX.pick();
    mut((sv) => {
      const c = capOf(sv), f = o.fx;
      for (const k of ['a', 'o', 'y']) if (f[k]) sv.res[k] = f[k] > 0 ? Math.max(sv.res[k], Math.min(c, sv.res[k] + f[k])) : sv.res[k] + f[k];
      if (f.g) sv.gems += f.g;
      if (f.tro) sv.tro += f.tro;
      for (const [k, n] of Object.entries(f.army || {})) sv.army[k] = (sv.army[k] || 0) + n;
      const st = sv.story || { i: 0, flags: {} };
      sv.story = { i: st.i + 1, at: now() + EVENT_GAP, flags: o.flag ? { ...st.flags, [o.flag]: 1 } : st.flags };
      sv.news.unshift(`${ev.e.title}: ${o.t}`); sv.news = sv.news.slice(0, 30);
    });
    setEv((x) => ({ ...x, reply: o.reply }));
  };
  const gain = (fx) => {
    const n = { a: 'altın', o: 'odun', y: 'yemek', g: 'elmas', tro: 'kupa' };
    const out = Object.entries(fx).filter(([k, v]) => n[k] && v).map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${n[k]}`);
    for (const [k, v] of Object.entries(fx.army || {})) out.push(`+${v} ${T[k].n.toLowerCase()}`);
    return out.join(' · ');
  };

  // ---------- rütbe ----------
  const next = RANKS[s.rank + 1];
  const rankReady = next && next.req.every(([k, v]) => reqVal(s, k) >= v);
  const promote = () => {
    if (!rankReady) return;
    mut((sv) => { sv.rank++; sv.gems += next.gem; sv.news.unshift(`Terfi! Yeni rütben: ${next.n}`); });
    setDlg({ lines: [[s.rank + 1 >= 9 ? 'sevda' : 'alper', `Tebrikler! Artık ${next.n}sın. ${next.d}`]], big: next.n });
  };

  // ipucu satırı
  const hint = (() => {
    if (!s.bs.some((b) => b.k === 'oduncu')) return 'İnşa ▸ Oduncu yap: binalar için odun lazım.';
    if (!s.bs.some((b) => b.k === 'maden')) return 'İnşa ▸ Altın madeni yap.';
    if (!seferWon(s) && !(s.marches || []).length) return 'DÜNYA ▸ Yakındaki "Değirmen yolu haydutları"na ordunu gönder.';
    if ((s.marches || []).some((m) => m.phase === 'wait')) return 'Ordun hedefte bekliyor! DÜNYA ▸ ordu bayrağına dokun ▸ Saldır.';
    if (rankReady) return `Terfi zamanı! Rütbe ▸ ${next.n}`;
    if (next) { const r = next.req.find(([k, v]) => reqVal(s, k) < v); if (r) return `Sonraki rütbe (${next.n}): ${REQ_TXT[r[0]](r[1])}`; }
    return 'Dünya senin. İttifakınla Kara Han kalelerine birleşik saldırı yap!';
  })();

  // ---------- savaş ekranı ----------
  if (scr === 'battle' && battle) return <Battle layout={battle.lay} army={battle.army} smith={battle.smith} title={battle.title} loot={battle.loot} onEnd={endBattle} />;
  const clanPanel = (
        <div className="sl-modal" onClick={() => setPanel(null)}><div className="sl-mcard tall" onClick={(e) => e.stopPropagation()}>
          <h2>Dostlar</h2>
          <div className="sl-tabs big3">
            <button className={panel && panel.k === 'near' && near.tab === 'kisi' ? 'on' : ''} onClick={() => { setPanel({ k: 'near' }); setNear((n) => ({ ...n, tab: 'kisi' })); }}>👥 Komşu</button>
            <button className={panel && panel.k === 'near' && near.tab === 'chat' ? 'on' : ''} onClick={() => { setPanel({ k: 'near' }); setNear((n) => ({ ...n, tab: 'chat' })); }}>💬 Sohbet</button>
            <button className={panel && panel.k === 'clan' ? 'on' : ''} onClick={() => { setPanel({ k: 'clan' }); loadClans(); loadRallies(); }}>🤝 İttifak</button>
          </div>
          {clanUI.st === 'loading' && <p>Yükleniyor…</p>}
          {clanUI.st === 'err' && <p className="sl-warn">{clanUI.msg}</p>}
          {clanUI.st === 'list' && (
            <>
              <div className="sl-row"><input value={clanUI.name} maxLength={20} onChange={(e) => setClanUI((c) => ({ ...c, name: e.target.value }))} placeholder="Yeni ittifak adı" /><button className="pri" onClick={() => createClan(clanUI.name)}>Kur · 1.000</button></div>
              <h3>İttifaklar</h3>
              {clanUI.list.length ? clanUI.list.map((c) => (
                <div key={c.id} className="sl-clanrow"><b>{c.n}</b><small>{c.m ? Object.keys(c.m).length : 0}/30 üye · puan {c.score || 0}</small><button onClick={() => joinClan(c)}>Katıl</button></div>
              )) : <p className="sl-d">Henüz ittifak yok. İlkini sen kur, arkadaşlarını çağır.</p>}
            </>
          )}
          {clanUI.st === 'in' && clanUI.clan && (
            <>
              <div className="sl-raidh"><b>{clanUI.clan.n}</b><small>İttifak puanı {clanUI.clan.score || 0} · yağmalarda kazandığınız her yıldız puan olur</small></div>
              <div className="sl-members">{Object.entries(clanUI.clan.m || {}).sort((a, b) => (b[1].tro || 0) - (a[1].tro || 0)).map(([id, m]) => <span key={id}><b>{m.n}</b><small>{RANKS[m.rank || 0].n} · {m.tro || 0}</small></span>)}</div>
              <div className="sl-chat">{clanUI.msgs.map((m, i) => <p key={i}><b>{m.n}:</b> {m.x}</p>)}{!clanUI.msgs.length && <p className="sl-d">Sohbet boş.</p>}</div>
              <div className="sl-row"><input value={clanUI.input} maxLength={140} onChange={(e) => setClanUI((c) => ({ ...c, input: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && sendMsg()} placeholder="Mesaj yaz" /><button className="pri" onClick={sendMsg}>Gönder</button></div>
              <h3>🤝 Birleşik saldırılar</h3>
              {rallies.st === 'loading' && <p className="sl-d">Yükleniyor…</p>}
              {(rallies.list || []).length ? rallies.list.map((r) => {
                const n = Object.keys(r.troops || {}).length, mine = r.troops && rallies.me && r.troops[rallies.me], left = r.until - Date.now();
                return (
                  <div key={r.id} className="sl-rally">
                    <b>{r.name} · Sv {r.lv}</b>
                    <small>{r.ln} başlattı · {n} bey · {sumArmy(mergeArmies(r.troops))} asker · {r.done ? `Bitti: ${r.done.stars} yıldız, %${r.done.pct}` : left > 0 ? `Kalkış ${dur(left / 1000)}` : 'Saldırı yapılıyor…'}</small>
                    {!r.done && left > 0 && !mine && <button className="pri" onClick={() => joinRally(r)}>Askerlerimi gönder</button>}
                    {!r.done && left > 0 && mine && <small className="ok">Askerlerin hazır bekliyor</small>}
                    {!r.done && left <= 0 && <button onClick={() => resolveRally(r)}>Sonucu gör</button>}
                  </div>
                );
              }) : <p className="sl-d">Henüz yok. Dünya haritasında bir Kara Han kalesine dokun ▸ "Birleşik saldırı başlat". Üyeler 10 dakika içinde askerlerini ekler, tek dev ordu saldırır.</p>}
              <button onClick={loadRallies}>Yenile</button>
              <button className="danger" onClick={leaveClan}>İttifaktan ayrıl</button>
            </>
          )}
        </div></div>
        );

  // ---------- ortak paneller ----------
  const common = (
    <>
      {panel && panel.k === 'food' && (
        <div className="sl-modal" onClick={() => setPanel(null)}><div className="sl-mcard center pop" onClick={(e) => e.stopPropagation()}>
          <h2>Erzak yetmiyor</h2>
          <p>Bu yolculuk için <b>{fmt(panel.need)}</b> yemek gerekiyor, sende {fmt(s.res.y)} var. Uzak yol, kalabalık ordu = çok erzak.</p>
          <button className="ad big" onClick={() => watchAd(() => mut((sv) => { sv.res.y = Math.min(capOf(sv), sv.res.y + Math.max(600, panel.need - sv.res.y + 50)); }), 'Erzak arabası geldi!')}>📺 Reklam izle · Erzak arabası</button>
          <button onClick={() => setPanel(null)}>Daha az asker gönder</button>
        </div></div>
      )}
      {panel && panel.k === 'chest' && (
        <div className="sl-modal" onClick={() => setPanel(null)}><div className="sl-mcard pop" onClick={(e) => e.stopPropagation()}>
          <h2>Günlük hazine yolu</h2>
          <p className="sl-d">Her reklam bir sandık açar, sandıklar giderek büyür. Her gün sıfırlanır.</p>
          <div className="sl-ladder">
            {AD_LADDER.map((g, i) => (
              <div key={i} className={'sl-step' + (i < adsToday.n ? ' got' : i === adsToday.n ? ' now' : '')}>
                <b>{i < adsToday.n ? '✓' : i + 1}</b>
                <span>{g.a ? <><i className="ra" />{fmt(g.a)} </> : null}{g.o ? <><i className="ro" />{fmt(g.o)} </> : null}{g.y ? <><i className="ry" />{fmt(g.y)} </> : null}{g.g ? <><i className="rg" />{g.g}</> : null}</span>
              </div>
            ))}
          </div>
          <button className="ad big" disabled={adsToday.n >= AD_LADDER.length} onClick={adChest}>{adsToday.n >= AD_LADDER.length ? 'Yarın yeni sandıklar' : `📺 ${adsToday.n + 1}. sandığı aç`}</button>
        </div></div>
      )}
      {panel && panel.k === 'rallyres' && (
        <div className="sl-modal"><div className="sl-mcard center pop">
          <h2>{panel.r.done.stars ? 'Birleşik zafer!' : 'Kale düşmedi'}</h2>
          <Stars n={panel.r.done.stars} size={40} />
          <p>{panel.r.name} · yıkım %{panel.r.done.pct}. Payına düşen:</p>
          <Cost c={panel.got} />
          <button className="pri big" onClick={() => setPanel(null)}>Harika</button>
        </div></div>
      )}
      {panel && panel.k === 'near' && (
        <div className="sl-modal" onClick={() => setPanel(null)}><div className="sl-mcard tall pop" onClick={(e) => e.stopPropagation()}>
          <h2>Dostlar</h2>
          <div className="sl-tabs big3">
            <button className={panel && panel.k === 'near' && near.tab === 'kisi' ? 'on' : ''} onClick={() => { setPanel({ k: 'near' }); setNear((n) => ({ ...n, tab: 'kisi' })); }}>👥 Komşu</button>
            <button className={panel && panel.k === 'near' && near.tab === 'chat' ? 'on' : ''} onClick={() => { setPanel({ k: 'near' }); setNear((n) => ({ ...n, tab: 'chat' })); }}>💬 Sohbet</button>
            <button className={panel && panel.k === 'clan' ? 'on' : ''} onClick={() => { setPanel({ k: 'clan' }); loadClans(); loadRallies(); }}>🤝 İttifak</button>
          </div>
          {near.st === 'loading' && <p>Yükleniyor…</p>}
          {near.st === 'err' && <p className="sl-warn">{near.msg}</p>}
          {near.tab === 'kisi' && near.st === 'ok' && (near.list.length ? near.list.map((p) => (
            <div key={p.id} className="sl-clanrow"><b>{p.n}{p.ally ? ' 🤝' : ''}</b><small>{kmTxt(p.km)} · Konak {p.kl || 1} · kupa {p.tro || 0}{p.cn ? ' · ' + p.cn : ''}</small><button onClick={() => { setPanel(null); if (scr !== 'world') openWorld({ lat: p.lat, lon: p.lon }); else mapApi.current && mapApi.current.flyTo(p.lat, p.lon, 1300, 1400); }}>Haritada</button></div>
          )) : <p className="sl-d">Yakınında (yaklaşık 300 km) henüz kimse yok. Arkadaşlarına oyunu gönder; geldiklerinde burada görünürler.</p>)}
          {near.tab === 'chat' && (
            <>
              <div className="sl-chat">{near.msgs.map((m) => <p key={m.k}><b>{m.n}:</b> {m.x}</p>)}{!near.msgs.length && <p className="sl-d">Bölgede kimse yazmamış. Selam ver!</p>}</div>
              <div className="sl-row"><input value={near.input} maxLength={140} onChange={(e) => setNear((n) => ({ ...n, input: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && sendNear()} placeholder="Komşulara yaz" /><button className="pri" onClick={sendNear}>Gönder</button></div>
            </>
          )}
          <button onClick={() => loadNear(false)}>Yenile</button>
        </div></div>
      )}
      {panel && panel.k === 'clan' && clanPanel}
      {dlg && (
        <Scene who={AS[dlg.lines[0][0]] || dlg.lines[0][0]} title={dlg.big} text={dlg.lines[0][1]} onClick={() => { const rest = dlg.lines.slice(1); setDlg(rest.length ? { ...dlg, lines: rest } : null); }}>
          <small className="sc-tap">Devam için dokun ▸</small>
        </Scene>
      )}
      {ev && (
        <Scene who={ev.e.who} title={ev.e.title} text={ev.reply || ev.e.text}>
          {ev.reply ? <button onClick={() => setEv(null)}>Tamam</button> : (
            <>
              {ev.e.opts.map((o) => <button key={o.t} disabled={!affordable(s, o.fx)} onClick={() => choose(o)}>{o.t}<small>{gain(o.fx) || 'Bir şey değişmez'}</small></button>)}
            </>
          )}
        </Scene>
      )}
      {toast && <div className="sl-toast" key={toast}>{toast}</div>}
      {fade && <div className="sl-fade" />}
      {flies.map((f) => {
        const top = document.querySelector('.sl'), r = top ? top.getBoundingClientRect() : { left: 0, top: 0 };
        return <span key={f.id} className={'sl-fly ' + f.cls} style={{ left: f.from[0] - r.left, top: f.from[1] - r.top, '--dx': f.to[0] - f.from[0] + 'px', '--dy': f.to[1] - f.from[1] + 'px', animationDelay: f.delay + 'ms' }}>{f.text}</span>;
      })}
    </>
  );

  if (QS.has('test')) { window.__t = { pick: pickWorld, S, mapApi, mut, setScr }; window.__sc = starterCamp; }
  // ---------- dünya ekranı ----------
  if (scr === 'world') {
    const others = near.list || [];
    const activeRallies = (rallies.list || []).filter((r) => !r.done);
    const wm = wsel && wsel.kind === 'sefer' ? s.marches.find((m) => m.id === wsel.id) : null;
    const t = wsel && wsel.kind !== 'sefer' ? wsel : null;
    const pl = t && t.kind !== 'ev' ? planMarch(s.home, t, send ? send.army : s.army) : null;
    return (
      <div className="sl sl-world">
        <WorldMap save={s} others={others} rallies={activeRallies} api={mapApi} limitKm={range} startView={{ lat: s.home.lat, lon: s.home.lon, k: 700 }} onPick={pickWorld} />
        <div className="sl-top">
          <Res k="a" v={s.res.a} cap={cap} /><Res k="o" v={s.res.o} cap={cap} /><Res k="y" v={s.res.y} cap={cap} />
          <span className="sl-res r-g"><i />{s.gems}</span>
        </div>
        <div className="sl-wside">
          <button className="sl-round ad" onClick={() => setPanel({ k: 'chest' })} title="Sandık">🎁{adsToday.n < AD_LADDER.length && <em>{AD_LADDER.length - adsToday.n}</em>}</button>
        </div>
        {(s.marches || []).length > 0 && !t && !wm && (
          <div className="sl-mlist">{s.marches.map((m) => (
            <button key={m.id} className={m.phase === 'wait' ? 'hot' : ''} onClick={() => { setWsel({ kind: 'sefer', id: m.id }); const p = m.phase === 'back' ? m.from : m.to; mapApi.current.flyTo(p.lat, p.lon, 1100, 900); }}>
              {m.phase === 'wait' ? '⚔️' : m.phase === 'gather' ? '⛏️' : m.phase === 'back' ? '🏠' : '🚩'} {m.tname}<small>{m.phase === 'wait' ? 'Hazır!' : dur(((m.phase === 'go' ? m.arrive : m.phase === 'gather' ? m.gatherEnd : m.backEnd) - now()) / 1000)}</small>
            </button>
          ))}</div>
        )}
        {t && !send && (
          <div className="sl-sheet pop">
            <div className="sl-sh-h"><b>{t.kind === 'ev' ? s.name + ' köyü' : t.kind === 'oyuncu' ? t.n : t.name}</b><span>{t.kind === 'kamp' || t.kind === 'kale' ? `Seviye ${t.lv}` : t.kind === 'kaynak' ? `${t.resName} · Sv ${t.lv}` : t.kind === 'oyuncu' ? `Konak ${t.kl || 1}` : ''}</span><button className="x" onClick={() => setWsel(null)}>×</button></div>
            {t.kind === 'ev' ? (
              <><p className="sl-d">{BIOME[biomeAt(s.home.lat, s.home.lon)].n} · Menzilin {range} km · Sefer hakkı {1 + Math.floor(kl / 3)}</p><button className="pri big" onClick={goVillage}>Köye gir</button></>
            ) : (
              <>
                <div className="sl-info">
                  <span>📏 {kmTxt(pl.km)}</span><span>⏱️ {pl.sea ? '—' : dur(pl.sec)}</span><span>🌾 {fmt(pl.food)} erzak</span><span>🗺️ {pl.sea ? 'Deniz aşırı' : BIOME[biomeAt(t.lat, t.lon)].n}</span>
                </div>
                {t.kind === 'kamp' && <div className="sl-row"><span>Ganimet:</span><Cost c={targetLoot(t)} /></div>}
                {t.kind === 'kale' && <p className="sl-d">Kara Han'ın kalesi. Tek başına zor: ittifakınla birleşik saldırı kur, herkesin askeri tek orduda toplansın. Ganimet: <Cost c={targetLoot(t)} /></p>}
                {t.kind === 'kaynak' && <p className="sl-d">Askerlerin burada {t.resName.toLowerCase()} toplar. En fazla {fmt(gatherAmount(t))} (asker başına 60).</p>}
                {t.kind === 'oyuncu' && <p className="sl-d">{t.ally ? 'İttifak dostun. Komşu sohbetinden yazabilirsin.' : 'Gerçek oyuncu. Köyüne saldırırsan deposundan ganimet alırsın.'}</p>}
                {pl.sea && <p className="sl-warn">Yol denizden geçiyor; karadan gidilemez.</p>}
                {!pl.sea && pl.km > range && <p className="sl-warn">Menzil dışı ({range} km). Konağı geliştir.</p>}
                {s.cleared[t.id] > now() && <p className="sl-warn">Yağmalandı. {dur((s.cleared[t.id] - now()) / 1000)} sonra yeniden dolacak.</p>}
                {!(t.kind === 'oyuncu' && t.ally) && <button className="pri big" disabled={pl.sea || pl.km > range || (s.cleared[t.id] > now())} onClick={() => openSend(t)}>{t.kind === 'kaynak' ? 'Toplamaya gönder' : 'Sefere çık'}</button>}
                {t.kind === 'kale' && <button className="big alt" disabled={pl.sea} onClick={() => startRally(t)}>🤝 Birleşik saldırı başlat</button>}
              </>
            )}
          </div>
        )}
        {send && (
          <div className="sl-sheet pop">
            <div className="sl-sh-h"><b>Ordunu seç</b><span>{send.t.kind === 'oyuncu' ? send.t.n : send.t.name}</span><button className="x" onClick={() => setSend(null)}>×</button></div>
            {Object.entries(s.army).filter(([, n]) => n > 0).map(([k, n]) => (
              <div key={k} className="sl-pick"><TroopIcon k={k} size={40} /><b>{T[k].n}</b><small>hız {T[k].sp}</small>
                <button onClick={() => setSend((x) => ({ ...x, army: { ...x.army, [k]: Math.max(0, (x.army[k] || 0) - (n > 10 ? 5 : 1)) } }))}>−</button>
                <em>{send.army[k] || 0}/{n}</em>
                <button onClick={() => setSend((x) => ({ ...x, army: { ...x.army, [k]: Math.min(n, (x.army[k] || 0) + (n > 10 ? 5 : 1)) } }))}>+</button>
              </div>
            ))}
            {!sumArmy(s.army) && <p className="sl-warn">Köyde asker yok. Kışlada eğit.</p>}
            <div className="sl-info"><span>⏱️ {dur(pl.sec)}</span><span>🌾 {fmt(pl.food)}</span><span>En yavaş birlik hızı belirler</span></div>
            <button className="pri big" onClick={sendMarch}>Yola çık!</button>
          </div>
        )}
        {wm && (
          <div className="sl-sheet pop">
            <div className="sl-sh-h"><b>Ordun · {wm.tname}</b><span>{{ go: 'Yolda', wait: 'Hedefte', gather: 'Topluyor', back: 'Dönüyor' }[wm.phase]}</span><button className="x" onClick={() => setWsel(null)}>×</button></div>
            <p className="sl-d">{Object.entries(wm.army).filter(([, n]) => n).map(([k, n]) => `${n} ${T[k].n}`).join(', ')} · {kmTxt(wm.km)}</p>
            {wm.phase === 'wait' && <button className="pri big" onClick={() => attackFromMarch(wm)}>⚔️ Saldır!</button>}
            {wm.phase !== 'wait' && <div className="sl-row"><span>Kalan: {dur(((wm.phase === 'go' ? wm.arrive : wm.phase === 'gather' ? wm.gatherEnd : wm.backEnd) - now()) / 1000)}</span><button className="ad" onClick={() => speedMarch(wm.id)}>📺 Yarıya indir</button></div>}
            {wm.phase !== 'back' && <button onClick={() => recall(wm.id)}>Geri çağır</button>}
          </div>
        )}
        {!t && !wm && !send && <nav className="sl-nav"><button onClick={goVillage}><img className="ic" src="./kenney/ic_home.png" alt="" />Köy</button><button className="big" onClick={() => mapApi.current && mapApi.current.home()}><img className="ic spr" src="./kenney/medievalStructure_06.png" alt="" />Evim</button><button onClick={() => { setPanel({ k: 'near' }); loadNear(false); }}><img className="ic" src="./kenney/ic_multiplayer.png" alt="" />Dostlar</button></nav>}
        {common}
      </div>
    );
  }

  const selB = panel && panel.k === 'bld' ? s.bs.find((b) => b.id === panel.id) : null;

  return (
    <div className="sl">
      <div className="sl-top">
        <Res k="a" v={s.res.a} cap={cap} /><Res k="o" v={s.res.o} cap={cap} /><Res k="y" v={s.res.y} cap={cap} />
        <span className="sl-res r-g"><i />{s.gems}</span>
      </div>
      <div className="sl-rankbar" onClick={() => setPanel({ k: 'rank' })}>
        <b>{RANKS[s.rank].n}</b><span>{s.name}</span><span className="sl-bld">🔨 {builders(s) - busyCount(s)}/{builders(s)}</span>
      </div>
      <div className="sl-hint">{hint}</div>
      <button className="sl-chest" onClick={() => setPanel({ k: 'chest' })}>🎁{adsToday.n < AD_LADDER.length && <em>{AD_LADDER.length - adsToday.n}</em>}</button>
      {eventReady && !place && !panel && !ev && <button className="sc-letter" title="Haber var" onClick={openEvent}>✉️</button>}
      {(() => {
        const ready = s.bs.filter((b) => B[b.k].prod && !b.busy && pending(b) >= Math.max(10, prodCap(b.k, b.lv) * 0.15));
        return ready.length > 1 && !place && !panel && !ev && <button className="sc-all" onClick={() => ready.forEach((b, i) => setTimeout(() => collect(b.id), i * 140))}>🧺 Hepsini topla</button>;
      })()}
      {s.queue.length > 0 && !place && !panel && !ev && (
        <button className="sl-train" onClick={() => setPanel({ k: 'army' })}>
          <TroopIcon k={s.queue[0].k} size={40} />
          <span><b>{T[s.queue[0].k].n} eğitiliyor · {s.queue.length}</b><i><em style={{ animationDuration: T[s.queue[0].k].t + 's' }} key={s.queue[0].until} /></i></span>
        </button>
      )}
      <Village save={s} sel={sel} place={place} onTap={onTap} bad={badCell} api={villageApi} />
      {place ? (
        <div className="sl-placebar">
          <span>{place.move ? 'Taşı' : B[place.k].n}: yer seç</span>
          <button className="pri" onClick={confirmPlace}>Tamam</button>
          <button onClick={() => setPlace(null)}>Vazgeç</button>
        </div>
      ) : (
        <nav className="sl-nav">
          <button onClick={() => setPanel({ k: 'build' })}><img className="ic" src="./kenney/ic_wrench.png" alt="" />İnşa</button>
          <button onClick={() => setPanel({ k: 'army' })}><img className="ic" src="./kenney/ic_target.png" alt="" />Ordu</button>
          <button className="big globe" onClick={() => openWorld()}><img className="ic spr" src="./kenney/medievalStructure_06.png" alt="" />HARİTA{(s.marches || []).some((m) => m.phase === 'wait') && <em>!</em>}</button>
          <button onClick={() => { setPanel({ k: 'near' }); loadNear(false); }}><img className="ic" src="./kenney/ic_multiplayer.png" alt="" />Dostlar</button>
        </nav>
      )}

      {selB && (
        <div className="sl-sheet">
          <div className="sl-sh-h"><b>{B[selB.k].n}</b><span>{selB.lv ? selB.lv + '. seviye' : 'Yapılıyor'}</span><button className="x" onClick={() => { setPanel(null); setSel(null); }}>×</button></div>
          <p className="sl-d">{B[selB.k].d}</p>
          <div className="sl-info">
            <span>Can {bhp(selB.k, Math.max(1, selB.lv))}</span>
            {B[selB.k].prod && <span>Üretim {prodRate(selB.k, Math.max(1, selB.lv))}/5 dk · biriken {fmt(pending(selB))}</span>}
            {selB.k === 'ambar' && <span>Depo +{fmt(B.ambar.cap * selB.lv)}</span>}
            {selB.k === 'ordugah' && <span>Ordu +{armyCapOf(selB.lv)}</span>}
            {B[selB.k].def && <span>Menzil {B[selB.k].def.r} · güç x{(1 + 0.3 * (selB.lv - 1)).toFixed(1)}</span>}
            {selB.k === 'demirci' && <span>Askerler +%{selB.lv * 15} can ve hasar</span>}
            {selB.k === 'kisla' && <span>Açılan: {Object.values(T).filter((t) => t.kisla <= selB.lv).map((t) => t.n).join(', ')}</span>}
          </div>
          {selB.busy ? (
            <div className="sl-row"><span>Bitiş: {dur((selB.busy.until - now()) / 1000)}</span><button className="gem" onClick={() => speedup(selB.id)}>{gemFor((selB.busy.until - now()) / 1000)} elmas</button><button className="ad" onClick={() => adBuild(selB.id)}>📺 Hemen bitir</button></div>
          ) : selB.lv < B[selB.k].max ? (
            <div className="sl-row"><span>{selB.lv + 1}. seviye: <Cost c={cost(selB.k, selB.lv + 1)} s={s} /> · {dur(btime(selB.k, selB.lv + 1))}</span><button className="pri" onClick={() => upgrade(selB.id)}>Geliştir</button></div>
          ) : <p className="sl-d">En üst seviyede.</p>}
          <div className="sl-row">
            {B[selB.k].prod && <button onClick={() => collect(selB.id)}>Topla</button>}
            {selB.k === 'kisla' && <button onClick={() => setPanel({ k: 'army' })}>Asker eğit</button>}
            <button onClick={() => { setPlace({ k: selB.k, move: selB.id, at: [selB.x, selB.y] }); setPanel(null); }}>Taşı</button>
          </div>
        </div>
      )}

      {panel && panel.k === 'build' && (
        <div className="sl-modal" onClick={() => setPanel(null)}><div className="sl-mcard" onClick={(e) => e.stopPropagation()}>
          <h2>İnşa et</h2>
          <div className="sl-grid">
            {Object.keys(B).map((k) => {
              const lim = LIMIT[k][kl - 1], n = countOf(s, k), c = cost(k, 1);
              return (
                <button key={k} className="sl-bcard" disabled={n >= lim} onClick={() => { setPanel(null); setSel(null); setPlace({ k, at: freeSpot(k) }); }}>
                  <b>{B[k].n}</b><small>{n}/{lim}{lim === 0 ? ` · Konak ${LIMIT[k].findIndex((x) => x > 0) + 1} gerekli` : ''}</small><Cost c={c} s={s} />
                </button>
              );
            })}
          </div>
          <p className="sl-d">Binayı seç, köyde bir yere dokun, sonra Tamam'a bas. Konak geliştikçe daha fazla bina açılır.</p>
        </div></div>
      )}

      {panel && panel.k === 'army' && (
        <div className="sl-modal" onClick={() => setPanel(null)}><div className="sl-mcard" onClick={(e) => e.stopPropagation()}>
          <div className="sl-sh-h"><h2>Ordu</h2><span>{au}/{ac} yer</span></div>
          {Object.entries(T).map(([k, t]) => {
            const st = tStat(k, smithLv(s)), lock = t.kisla > kislaLv(s);
            return (
              <div key={k} className={'sl-trow' + (lock ? ' lock' : '')}>
                <TroopIcon k={k} size={54} />
                <div><b>{t.n} <small>x{s.army[k] || 0}</small></b><small>{lock ? `Kışla ${t.kisla}. seviye gerekli` : `${t.d} Can ${st.hp}, hasar ${Math.round(st.dps)}/sn, yer ${t.sz}`}</small></div>
                <button disabled={lock} onClick={() => train(k)}><i className="ry" />{t.cost}<small>{t.t} sn</small></button>
              </div>
            );
          })}
          {s.queue.length > 0 && <div className="sl-queue">{s.queue.slice(0, 8).map((q, i) => <span key={q.until} className={i === 0 ? 'now' : ''}><TroopIcon k={q.k} size={34} />{i === 0 && <em style={{ animationDuration: T[q.k].t + 's' }} />}</span>)}{s.queue.length > 8 && <b>+{s.queue.length - 8}</b>}</div>}
          {s.queue.length > 0 && <div className="sl-row"><span>Sırada {s.queue.length} asker · {dur((s.queue[s.queue.length - 1].until - now()) / 1000)}</span><button className="gem" onClick={finishQueue}>Bitir · {gemFor((s.queue[s.queue.length - 1].until - now()) / 1000)} elmas</button></div>}
          <p className="sl-d">Savaşta sahaya sürdüğün askerler geri dönmez; sürmediklerin ordunda kalır.</p>
        </div></div>
      )}

      {panel && panel.k === 'rank' && (
        <div className="sl-modal" onClick={() => setPanel(null)}><div className="sl-mcard tall" onClick={(e) => e.stopPropagation()}>
          <h2>Kariyer yolun</h2>
          {RANKS.map((r, i) => (
            <div key={i} className={'sl-rank' + (i === s.rank ? ' cur' : i < s.rank ? ' done' : '')}>
              <b>{r.n}</b>
              {i > s.rank && <small>{r.req.map(([k, v]) => <span key={k} className={reqVal(s, k) >= v ? 'ok' : ''}>{REQ_TXT[k](v)} ({Math.min(reqVal(s, k), v)}/{v})</span>)}</small>}
              {i === s.rank && <small>{r.d}</small>}
            </div>
          ))}
          {next && <button className="pri big" disabled={!rankReady} onClick={promote}>{rankReady ? `Terfi et: ${next.n}` : `Sıradaki: ${next.n}`}</button>}
          <h3>Son olaylar</h3>
          {s.news.slice(0, 8).map((n, i) => <p key={i} className="sl-d">{n}</p>)}
          <button className="danger sm" onClick={() => setPanel({ k: 'reset' })}>Oyunu sıfırla</button>
        </div></div>
      )}
      {panel && panel.k === 'reset' && (
        <div className="sl-modal"><div className="sl-mcard center"><h2>Emin misin?</h2><p>Köyün ve ilerlemen silinir.</p><button className="danger" onClick={() => { try { localStorage.removeItem(KEY); } catch { /* yok */ } setSave(null); setPanel(null); setScr('start'); }}>Sıfırla</button><button onClick={() => setPanel(null)}>Vazgeç</button></div></div>
      )}
      {panel && panel.k === 'defrep' && (
        <div className="sl-modal"><div className="sl-mcard"><h2>Savunma raporu</h2>
          {panel.list.map((l, i) => <p key={i}><b>{l.by}</b> köyüne saldırdı: {l.stars} yıldız, %{l.pct}</p>)}
          <div className="sl-row"><span>Kaybedilen:</span><Cost c={panel.lost} /></div>
          <p className="sl-d">Kule ve sur geliştir, konağı köyün ortasına al.</p>
          <button className="pri big" onClick={() => setPanel(null)}>Tamam</button></div></div>
      )}

      {common}
    </div>
  );
}

const IC = {
  build: 'M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6',
  army: 'M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  raid: 'M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5',
  clan: 'M6 3v18M6 4h12l-3 4 3 4H6',
  chat: 'M4 5h16v11H9l-5 4z',
};
function Ic({ k }) { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={IC[k]} /></svg>; }
