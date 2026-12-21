// Gerçek dünya haritası: ülkeler, biyomlar, kamplar, oyuncular, seferler. Sürükle, iki parmakla yakınlaş, dokun.
import { useEffect, useRef } from 'react';
import { LAND, LAND_LO, BORDERS, COUNTRIES } from './data/worldGeo.js';
import { MASK_B64, MASK_RES } from './data/landMask.js';
import { biomeAt, thingsIn, starterCamp, setFineLand } from './game/geo.js';

const BIO_COL = { kar: [236, 244, 255], orman: [86, 160, 92], col: [238, 206, 140], cangil: [58, 150, 80], cayir: [132, 196, 96] };
let TEX = null, PATHS = null;
function texture() {
  if (TEX) return TEX;
  const W = 360 * MASK_RES, H = 180 * MASK_RES, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const lat = 90 - (y + 0.5) / MASK_RES, lon = (x + 0.5) / MASK_RES - 180, b = biomeAt(lat, lon, true), i = (y * W + x) * 4;
    const col = BIO_COL[b] || BIO_COL.cayir, n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, r = (n - Math.floor(n) - 0.5) * 18;
    d[i] = col[0] + r; d[i + 1] = col[1] + r; d[i + 2] = col[2] + r; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); TEX = c; return c;
}
function paths() { if (!PATHS) PATHS = { hi: new Path2D(LAND), lo: new Path2D(LAND_LO), bo: new Path2D(BORDERS) }; return PATHS; }
// İnce kara testi: 1°x1° karoları 128 px çözünürlükte çizip önbellekler (~0,9 km)
const TILES = new Map(), TD = 4, TP = 100 * TD; // 4°x4° karo, derece başına 100 px
let tileCv = null;
function fineLand(lat, lon) {
  lon = ((lon + 540) % 360) - 180;
  const ty = Math.floor(lat / TD) * TD, tx = Math.floor(lon / TD) * TD, key = ty * 1000 + tx;
  let t = TILES.get(key);
  if (!t) {
    if (!tileCv) { tileCv = document.createElement('canvas'); tileCv.width = TP; tileCv.height = TP; }
    const g = tileCv.getContext('2d', { willReadFrequently: true });
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TP, TP);
    const sc = TP / TD; g.setTransform(sc, 0, 0, sc, -(tx + 180) * sc, -(90 - (ty + TD)) * sc);
    g.fillStyle = '#000'; g.fill(paths().hi);
    const d = g.getImageData(0, 0, TP, TP).data; t = new Uint8Array(TP * TP);
    for (let i = 0; i < t.length; i++) t[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    if (TILES.size > 40) TILES.delete(TILES.keys().next().value);
    TILES.set(key, t);
  }
  const sc = TP / TD, px = Math.min(TP - 1, Math.floor((lon - tx) * sc)), py = Math.min(TP - 1, Math.floor((ty + TD - lat) * sc));
  return t[py * TP + px] === 1;
}
if (typeof document !== 'undefined') setFineLand(fineLand);
const hsh = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

// ---------- simgeler ----------
function castle(c, x, y, s, flag, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 4, 26, 9, 0, 0, 6.283); c.fill();
  c.fillStyle = '#e9dcc0'; c.strokeStyle = '#3a2a1a'; c.lineWidth = 2.5;
  c.beginPath(); c.rect(-20, -22, 40, 26); c.fill(); c.stroke();
  for (const tx of [-24, 16]) { c.beginPath(); c.rect(tx, -34, 9, 38); c.fill(); c.stroke(); c.fillStyle = flag; c.beginPath(); c.moveTo(tx - 2, -34); c.lineTo(tx + 4.5, -44); c.lineTo(tx + 11, -34); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e9dcc0'; }
  c.fillStyle = '#5a3a24'; c.beginPath(); c.arc(0, 4, 7, Math.PI, 0); c.lineTo(7, 4); c.fill();
  c.strokeStyle = '#3a2a1a'; c.beginPath(); c.moveTo(0, -22); c.lineTo(0, -46); c.stroke();
  c.fillStyle = flag; c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(9, -44 + Math.sin(t * 4) * 2, 17, -42); c.lineTo(0, -37); c.fill();
  c.restore();
}
function tents(c, x, y, s, lv) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 4, 24, 8, 0, 0, 6.283); c.fill();
  const tent = (tx, ty, col) => { c.fillStyle = col; c.strokeStyle = '#3a1a10'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(tx - 12, ty); c.lineTo(tx, ty - 18); c.lineTo(tx + 12, ty); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#3a1a10'; c.beginPath(); c.moveTo(tx - 3, ty); c.lineTo(tx, ty - 8); c.lineTo(tx + 3, ty); c.fill(); };
  tent(-10, 0, '#b8423a'); tent(10, 2, '#9a3a30'); if (lv > 8) tent(0, -6, '#7a2a24');
  c.fillStyle = '#ff9a3a'; c.beginPath(); c.arc(0, 6, 3, 0, 6.283); c.fill();
  c.restore();
}
function resIcon(c, x, y, s, k) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 4, 20, 7, 0, 0, 6.283); c.fill();
  c.strokeStyle = '#2a2a1a'; c.lineWidth = 2;
  if (k === 'o') { for (const [tx, ty] of [[-9, 0], [8, 2], [0, -6]]) { c.fillStyle = '#2f7d4a'; c.beginPath(); c.moveTo(tx - 9, ty); c.lineTo(tx, ty - 22); c.lineTo(tx + 9, ty); c.closePath(); c.fill(); c.stroke(); } }
  else if (k === 'a') { c.fillStyle = '#9a9aa8'; c.beginPath(); c.moveTo(-18, 4); c.lineTo(-4, -18); c.lineTo(6, -6); c.lineTo(12, -14); c.lineTo(20, 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; for (const [gx, gy] of [[-4, -6], [4, -2], [10, -6]]) { c.beginPath(); c.arc(gx, gy, 2.6, 0, 6.283); c.fill(); } }
  else { c.fillStyle = '#e8c04a'; c.beginPath(); c.rect(-16, -8, 32, 12); c.fill(); c.stroke(); c.strokeStyle = '#a07a1a'; for (let i = -12; i <= 12; i += 6) { c.beginPath(); c.moveTo(i, 4); c.lineTo(i + 2, -12); c.stroke(); } }
  c.restore();
}
function badge(c, x, y, txt, col) {
  c.font = '700 12px "Baloo 2", sans-serif'; const w = c.measureText(txt).width + 12;
  c.fillStyle = col; c.strokeStyle = '#1a1030'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - w / 2, y - 9, w, 18, 9); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1);
}
function decor(c, kind, x, y, s, r) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (kind === 'orman' || kind === 'cangil' || (kind === 'cayir' && r < 0.4)) { c.fillStyle = kind === 'cangil' ? '#1f7a44' : '#3b8a4a'; c.strokeStyle = 'rgba(20,40,20,.55)'; c.lineWidth = 1.5; c.beginPath(); if (kind === 'orman') { c.moveTo(-6, 0); c.lineTo(0, -16); c.lineTo(6, 0); } else c.arc(0, -7, 7, 0, 6.283); c.closePath(); c.fill(); c.stroke(); }
  else if (kind === 'kar') { c.fillStyle = '#c8d4ec'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(0, -16); c.lineTo(12, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-4, -10); c.lineTo(0, -16); c.lineTo(4, -10); c.fill(); }
  else if (kind === 'col') { c.strokeStyle = 'rgba(160,110,50,.6)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 6, 12, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  else { c.strokeStyle = 'rgba(40,110,40,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3, 0); c.lineTo(-1, -6); c.moveTo(2, 0); c.lineTo(3, -7); c.stroke(); }
  c.restore();
}

export default function WorldMap({ save, others = [], rallies = [], onPick, api, intro, onIntroDone, startView }) {
  const cv = useRef(null), st = useRef(null), props = useRef({}); props.current = { save, others, rallies, onPick };
  useEffect(() => {
    const c = cv.current, ctx = c.getContext('2d');
    const home = save.home;
    const S = st.current = { lat: home ? home.lat : 30, lon: home ? home.lon : 20, k: 1400, moving: 0, fly: null, ptr: new Map(), last: null, things: [], thingsKey: '', dpr: 1 };
    if (intro) { S.lat = 28; S.lon = 30; S.k = 1.2; }
    if (startView) Object.assign(S, startView);
    if (api) api.current = {
      flyTo: (lat, lon, k, ms = 2200, cb) => { S.fly = { a: { lat: S.lat, lon: S.lon, k: S.k }, b: { lat, lon, k }, t0: performance.now(), ms, cb }; },
      home: () => { const h = props.current.save.home; if (h) api.current.flyTo(h.lat, h.lon, 1400, 900); },
      view: () => ({ lat: S.lat, lon: S.lon, k: S.k }),
    };
    let raf;
    const P = paths(), TX = texture();
    const pat = ctx.createPattern(TX, 'no-repeat');
    const frame = (now) => {
      const dpr = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
      const t = now / 1000;
      // uçuş
      if (S.fly) {
        const f = S.fly, u = Math.min(1, (now - f.t0) / f.ms), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        const lk = Math.log(f.a.k) + (Math.log(f.b.k) - Math.log(f.a.k)) * e;
        S.k = Math.exp(lk); S.lat = f.a.lat + (f.b.lat - f.a.lat) * e; S.lon = f.a.lon + (f.b.lon - f.a.lon) * e;
        if (u >= 1) { const cb = f.cb; S.fly = null; cb && cb(); }
      }
      S.lat = Math.max(-80, Math.min(84, S.lat)); S.lon = ((S.lon + 540) % 360) - 180;
      const cos = Math.max(0.25, Math.cos((S.lat * Math.PI) / 180)), kx = S.k * cos, ky = S.k;
      const X = (lon) => W / 2 + (lon - S.lon) * kx, Y = (lat) => H / 2 - (lat - S.lat) * ky;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // deniz
      const sg = ctx.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#4aa8e0'); sg.addColorStop(1, '#2f86c8'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 18; i++) { const wx = ((hsh(i, 1) * W + t * 12 * (i % 3 + 1)) % (W + 40)) - 20, wy = hsh(i, 2) * H; ctx.beginPath(); ctx.arc(wx, wy, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.arc(wx + 12, wy, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      // kara (derece uzayında)
      const busy = S.fly || S.ptr.size > 0 || S.moving > 0;
      const path = S.k < 30 || (busy && S.k < 400) ? P.lo : P.hi;
      ctx.setTransform(dpr * kx, 0, 0, dpr * ky, dpr * (W / 2 - (S.lon + 180) * kx), dpr * (H / 2 - (90 - S.lat) * ky));
      pat.setTransform(new DOMMatrix().scale(1 / MASK_RES));
      ctx.fillStyle = 'rgba(20,60,110,.35)'; ctx.save(); ctx.translate(3 / kx, 4 / ky); ctx.fill(path); ctx.restore();
      ctx.fillStyle = pat; ctx.fill(path);
      ctx.lineWidth = 2.2 / S.k; ctx.strokeStyle = '#3a5a2a'; ctx.stroke(path);
      if (S.k > 4) { ctx.setLineDash([5 / S.k, 4 / S.k]); ctx.lineWidth = 1.6 / S.k; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke(P.bo); ctx.setLineDash([]); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // görünen alan
      const minLon = S.lon - W / 2 / kx, maxLon = S.lon + W / 2 / kx, minLat = S.lat - H / 2 / ky, maxLat = S.lat + H / 2 / ky;
      // süs: ağaç, kum tepesi, dağ
      if (S.k > 260 && !S.fly) {
        const step = Math.max(S.k > 900 ? 0.006 : 0.014, Math.sqrt(((maxLat - minLat) * (maxLon - minLon)) / 900)), sc = Math.min(1.3, S.k / 1100);
        let n = 0;
        for (let la = Math.floor(minLat / step) * step; la < maxLat && n < 700; la += step) for (let lo = Math.floor(minLon / step) * step; lo < maxLon && n < 700; lo += step) {
          const r = hsh(Math.round(la / step), Math.round(lo / step)); if (r > 0.55) continue;
          const pla = la + hsh(lo * 3, la) * step, plo = lo + hsh(la * 7, lo) * step, b = biomeAt(pla, plo); if (b === 'deniz') continue;
          decor(ctx, b, X(plo), Y(pla), sc, r); n++;
        }
      }
      // ülke adları
      if (S.k < 60 && S.k > 2.5) {
        ctx.textAlign = 'center'; ctx.font = `700 ${Math.min(16, 9 + S.k / 6)}px "Baloo 2", sans-serif`;
        for (const [nm, lon, lat, area] of COUNTRIES) { if (area * S.k * S.k < 9000) continue; const x = X(lon), y = Y(lat); if (x < -60 || x > W + 60 || y < -20 || y > H + 20) continue; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,50,20,.6)'; ctx.strokeText(nm, x, y); ctx.fillStyle = '#fffbe8'; ctx.fillText(nm, x, y); }
      }
      // nesneler
      const { save: sv, others: oth, rallies: ral } = props.current, hm = sv.home;
      const hit = [];
      if (S.k > 250) {
        const onlyBig = S.k < 420;
        const key = [minLat, maxLat, minLon, maxLon].map((v) => (v * 50) | 0).join(',') + onlyBig;
        if (key !== S.thingsKey) { S.thingsKey = key; S.things = thingsIn(minLat - 0.05, maxLat + 0.05, minLon - 0.05, maxLon + 0.05, hm, 400, onlyBig); if (hm) S.things.push(starterCamp(hm)); }
        const sc = Math.min(1.25, Math.max(0.55, S.k / 1300));
        for (const th of S.things) {
          if (onlyBig && th.kind !== 'kale' && th.id !== 'start') continue;
          const x = X(th.lon), y = Y(th.lat); if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
          const dead = sv.cleared && sv.cleared[th.id] > Date.now();
          ctx.globalAlpha = dead ? 0.35 : 1;
          if (th.kind === 'kamp') tents(ctx, x, y, sc, th.lv); else if (th.kind === 'kaynak') resIcon(ctx, x, y, sc, th.res); else castle(ctx, x, y, sc * 1.15, '#d02a2a', t);
          ctx.globalAlpha = 1;
          if (S.k > 420) badge(ctx, x, y + 16 * sc, dead ? 'Yağmalandı' : th.kind === 'kaynak' ? `${th.resName} ${th.lv}` : `Sv ${th.lv}`, th.kind === 'kale' ? '#b02a3a' : th.kind === 'kaynak' ? '#2a8a5a' : '#8a4a2a');
          hit.push({ x, y: y - 10 * sc, r: 26 * sc + 6, th });
        }
      }
      // birleşik saldırı işaretleri
      for (const r of ral || []) { const x = X(r.lon), y = Y(r.lat); const p = (t * 1.2) % 1; ctx.strokeStyle = `rgba(255,210,63,${1 - p})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - 10, 20 + p * 30, 0, 6.283); ctx.stroke(); }
      // diğer oyuncular
      for (const o of oth) {
        const x = X(o.lon), y = Y(o.lat); if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
        const sc = Math.min(1.2, Math.max(0.4, S.k / 1300));
        if (S.k < 120) { ctx.fillStyle = '#3d7bff'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.283); ctx.fill(); continue; }
        castle(ctx, x, y, sc, o.ally ? '#2ac06a' : '#3d7bff', t);
        badge(ctx, x, y + 18 * sc, `${o.n} · K${o.kl || 1}`, o.ally ? '#1f9a55' : '#2a5ad0');
        hit.push({ x, y: y - 10 * sc, r: 26 * sc + 6, th: { ...o, kind: 'oyuncu' } });
      }
      // seferler
      const nowMs = Date.now();
      for (const m of sv.marches || []) {
        const back = m.phase === 'back', a = back ? m.to : m.from, b = back ? m.from : m.to, t0 = back ? m.backStart : m.start, t1 = back ? m.backEnd : m.arrive;
        const u = Math.max(0, Math.min(1, (nowMs - t0) / Math.max(1, t1 - t0)));
        const ax = X(a.lon), ay = Y(a.lat), bx = X(b.lon), by = Y(b.lat);
        ctx.setLineDash([8, 7]); ctx.lineDashOffset = -t * 20; ctx.strokeStyle = back ? 'rgba(80,200,120,.9)' : 'rgba(255,240,180,.95)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
        const mx = ax + (bx - ax) * u, my = ay + (by - ay) * u;
        ctx.save(); ctx.translate(mx, my);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 5, 16, 5, 0, 0, 6.283); ctx.fill();
        for (let i = 0; i < 3; i++) { const ox = (i - 1) * 8, bob = Math.abs(Math.sin(t * 8 + i)) * 2; ctx.fillStyle = '#e8505b'; ctx.strokeStyle = '#2a1020'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, -6 - bob, 4, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillRect(ox - 3, -2 - bob, 6, 6); }
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, 2); ctx.lineTo(10, -22); ctx.stroke(); ctx.fillStyle = back ? '#2ac06a' : '#ffd23f'; ctx.beginPath(); ctx.moveTo(10, -22); ctx.lineTo(24, -18); ctx.lineTo(10, -13); ctx.fill();
        ctx.restore();
        const left = Math.max(0, Math.ceil((t1 - nowMs) / 1000));
        badge(ctx, mx, my + 14, m.phase === 'gather' ? `Topluyor ${Math.max(0, Math.ceil((m.gatherEnd - nowMs) / 1000))} sn` : m.phase === 'wait' ? 'Savaşa hazır!' : `${back ? 'Dönüş' : 'Varış'} ${left} sn`, m.phase === 'wait' ? '#d02a2a' : '#3a2a6a');
        hit.push({ x: mx, y: my - 8, r: 22, th: { kind: 'sefer', m } });
      }
      // ev
      if (hm) {
        const x = X(hm.lon), y = Y(hm.lat);
        if (S.k < 120) { const p = (t % 1.4) / 1.4; ctx.strokeStyle = `rgba(255,210,63,${1 - p})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 6 + p * 26, 0, 6.283); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.283); ctx.fill(); ctx.stroke(); }
        else {
          const sc = Math.min(1.5, Math.max(0.6, S.k / 1100));
          const p = (t % 2) / 2; ctx.strokeStyle = `rgba(255,210,63,${0.8 - p * 0.8})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y + 4, 30 * sc + p * 30, (30 * sc + p * 30) * 0.4, 0, 0, 6.283); ctx.stroke();
          castle(ctx, x, y, sc * 1.35, '#ffd23f', t); badge(ctx, x, y + 22 * sc, sv.name + ' (sen)', '#c08a00');
          hit.push({ x, y: y - 12 * sc, r: 34 * sc, th: { kind: 'ev' } });
        }
      }
      S.hit = hit;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // dokunma
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const zoomAt = (x, y, f) => {
      const W = c.clientWidth, H = c.clientHeight, cos = Math.max(0.25, Math.cos((S.lat * Math.PI) / 180));
      const lon0 = S.lon + (x - W / 2) / (S.k * cos), lat0 = S.lat - (y - H / 2) / S.k;
      S.k = Math.max(1.1, Math.min(3200, S.k * f));
      const cos2 = Math.max(0.25, Math.cos((S.lat * Math.PI) / 180));
      S.lon = lon0 - (x - W / 2) / (S.k * cos2); S.lat = lat0 + (y - H / 2) / S.k;
    };
    const down = (e) => { c.setPointerCapture(e.pointerId); S.ptr.set(e.pointerId, pos(e)); S.last = { moved: 0, pd: null, t: performance.now() }; S.fly = null; };
    const move = (e) => {
      if (!S.ptr.has(e.pointerId)) return; const p = pos(e), q = S.ptr.get(e.pointerId); S.ptr.set(e.pointerId, p);
      if (S.ptr.size === 2) { const [a, b] = [...S.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (S.last.pd) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / S.last.pd); S.last.pd = d; S.last.moved = 99; return; }
      const cos = Math.max(0.25, Math.cos((S.lat * Math.PI) / 180)), dx = p[0] - q[0], dy = p[1] - q[1];
      S.lon -= dx / (S.k * cos); S.lat += dy / S.k; S.last.moved += Math.hypot(dx, dy);
    };
    const up = (e) => {
      const p = pos(e); S.ptr.delete(e.pointerId);
      if (S.last && S.last.moved < 8 && !S.ptr.size) {
        let best = null, bd = 1e9; for (const h of S.hit || []) { const d = Math.hypot(h.x - p[0], h.y - p[1]); if (d < h.r && d < bd) { bd = d; best = h; } }
        const W = c.clientWidth, H = c.clientHeight, cos = Math.max(0.25, Math.cos((S.lat * Math.PI) / 180));
        props.current.onPick && props.current.onPick(best ? best.th : { kind: 'bos', lat: S.lat - (p[1] - H / 2) / S.k, lon: S.lon + (p[0] - W / 2) / (S.k * cos), k: S.k });
      }
      if (!S.ptr.size) { S.moving = 8; setTimeout(() => { S.moving = 0; }, 160); }
    };
    const wheel = (e) => { e.preventDefault(); const p = pos(e); zoomAt(p[0], p[1], e.deltaY < 0 ? 1.15 : 0.87); };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', wheel, { passive: false });
    if (intro && home) setTimeout(() => api && api.current.flyTo(home.lat, home.lon, 1300, 3600, onIntroDone), 400);
    return () => { cancelAnimationFrame(raf); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); c.removeEventListener('wheel', wheel); };
  }, []);
  return <canvas ref={cv} className="wm-cv" />;
}
