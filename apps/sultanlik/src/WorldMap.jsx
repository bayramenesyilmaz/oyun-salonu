// Yakın çevre haritası: arka plan bir kez önbelleğe çizilir, her karede sadece kopyalanır.
// Uzak görünüm yalnızca açılış uçuşu ve köy yeri seçimi içindir (basit ve hafif çizim).
import { useEffect, useRef } from 'react';
import { LAND, LAND_LO, BORDERS, COUNTRIES } from './data/worldGeo.js';
import { biomeAt, thingsIn, starterCamp, setFineLand } from './game/geo.js';

// ---------- şekiller: kara halkaları, bölgeye göre süzülür ----------
function parseRings(str) {
  const out = [];
  for (const part of str.split('M')) {
    if (!part) continue;
    const nums = part.replace(/[LZ]/g, ' ').trim().split(/\s+/).map(Number);
    const a = new Float32Array(nums);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < a.length; i += 2) { const x = a[i], y = a[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    out.push({ a, x0, y0, x1, y1, closed: part.includes('Z') });
  }
  return out;
}
let RINGS = null, BRD = null, LO = null;
const rings = () => RINGS || (RINGS = parseRings(LAND));
const brd = () => BRD || (BRD = parseRings(BORDERS));
const lo = () => LO || (LO = new Path2D(LAND_LO));
function regionPath(list, x0, y0, x1, y1) {
  const p = new Path2D();
  for (const r of list) {
    if (r.x1 < x0 || r.x0 > x1 || r.y1 < y0 || r.y0 > y1) continue;
    const a = r.a; p.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]);
    if (r.closed) p.closePath();
  }
  return p;
}

// ---------- ince kara testi (4°x4° karolar, ~1 km) ----------
const TILES = new Map(), TD = 4, TP = 100 * TD;
let tileCv = null;
function fineLand(lat, lon) {
  lon = ((lon + 540) % 360) - 180;
  const ty = Math.floor(lat / TD) * TD, tx = Math.floor(lon / TD) * TD, key = ty * 1000 + tx;
  let t = TILES.get(key);
  if (!t) {
    if (!tileCv) { tileCv = document.createElement('canvas'); tileCv.width = TP; tileCv.height = TP; }
    const g = tileCv.getContext('2d', { willReadFrequently: true });
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TP, TP);
    const sc = TP / TD, X0 = tx + 180, Y0 = 90 - (ty + TD);
    g.setTransform(sc, 0, 0, sc, -X0 * sc, -Y0 * sc);
    g.fillStyle = '#000'; g.fill(regionPath(rings(), X0 - 0.1, Y0 - 0.1, X0 + TD + 0.1, Y0 + TD + 0.1));
    const d = g.getImageData(0, 0, TP, TP).data; t = new Uint8Array(TP * TP);
    for (let i = 0; i < t.length; i++) t[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    if (TILES.size > 30) TILES.delete(TILES.keys().next().value);
    TILES.set(key, t);
  }
  const sc = TP / TD, px = Math.min(TP - 1, Math.floor((lon - tx) * sc)), py = Math.min(TP - 1, Math.floor((ty + TD - lat) * sc));
  return t[py * TP + px] === 1;
}
if (typeof document !== 'undefined') setFineLand(fineLand);

// ---------- Kenney sprite'ları (CC0) ----------
const SPR = {};
const SRC = {
  kale: 'medievalStructure_02', ev: 'medievalStructure_06', cadir: 'medievalStructure_23', cadir2: 'medievalStructure_10', kulube: 'medievalStructure_18',
  degirmen: 'medievalStructure_14', tarla: 'medievalStructure_22', agac: 'medievalEnvironment_03', agac2: 'medievalEnvironment_02', kavak: 'medievalEnvironment_01',
  kutuk: 'medievalEnvironment_05', kaya: 'medievalEnvironment_08', altin: 'medievalEnvironment_11', ates: 'medievalEnvironment_20',
  asker: 'medievalUnit_02', dusman: 'medievalUnit_08', haydut: 'medievalUnit_11',
  tKum: 'medievalTile_01', tSu: 'medievalTile_27', tKar: 'medievalTile_29', tCim: 'medievalTile_57',
};
function loadSprites(onAll) {
  let left = 0;
  for (const [k, f] of Object.entries(SRC)) {
    if (SPR[k]) continue; left++;
    const im = new Image(); im.onload = () => { SPR[k] = im; if (--left === 0) onAll(); }; im.onerror = () => { if (--left === 0) onAll(); };
    im.src = `./kenney/${f}.png`;
  }
  if (!left) onAll();
}
const spr = (c, k, x, y, s, ay = 0.85) => { const im = SPR[k]; if (!im) return; const w = im.width * s, h = im.height * s; c.drawImage(im, x - w / 2, y - h * ay, w, h); };
const hsh = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
function badge(c, x, y, txt, col) {
  c.font = '800 13px "Baloo 2", sans-serif'; const w = c.measureText(txt).width + 14;
  c.fillStyle = col; c.strokeStyle = '#1a1030'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - w / 2, y - 10, w, 20, 10); c.fill(); c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, x, y + 1);
}
export const KMIN = 260;
const KMAX = 3200;

export default function WorldMap({ save, others = [], rallies = [], onPick, api, intro, onIntroDone, startView, limitKm }) {
  const cv = useRef(null), props = useRef({}); props.current = { save, others, rallies, onPick, limitKm };
  useEffect(() => {
    const c = cv.current, ctx = c.getContext('2d');
    const home = save.home;
    const S = { lat: home ? home.lat : 30, lon: home ? home.lon : 20, k: 1400, fly: null, ptr: new Map(), last: null, things: [], thingsKey: '', bg: null, free: !home || !!intro };
    if (intro) { S.lat = 28; S.lon = 30; S.k = 1.2; }
    if (startView) Object.assign(S, startView);
    if (api) api.current = {
      flyTo: (lat, lon, k, ms = 2200, cb) => { S.fly = { a: { lat: S.lat, lon: S.lon, k: S.k }, b: { lat, lon, k }, t0: performance.now(), ms, cb }; },
      home: () => { const h = props.current.save.home; if (h) api.current.flyTo(h.lat, h.lon, 1400, 900); },
      view: () => ({ lat: S.lat, lon: S.lon, k: S.k }),
    };
    let raf, ready = false;
    loadSprites(() => { ready = true; S.bg = null; });
    const cosOf = (lat) => Math.max(0.25, Math.cos((lat * Math.PI) / 180));
    const clamp = () => {
      S.lat = Math.max(-80, Math.min(84, S.lat)); S.lon = ((S.lon + 540) % 360) - 180;
      const h = props.current.save.home;
      if (S.free || !h || S.fly) return;
      S.k = Math.max(KMIN, Math.min(KMAX, S.k));
      const R = ((props.current.limitKm || 60) + 25) / 111, Rl = R / cosOf(h.lat);
      S.lat = Math.max(h.lat - R, Math.min(h.lat + R, S.lat)); S.lon = Math.max(h.lon - Rl, Math.min(h.lon + Rl, S.lon));
    };

    // ---- arka plan önbelleği (yakın görünüm) ----
    const renderBg = (W, H, dpr) => {
      const m = 0.5, cw = Math.round(W * (1 + 2 * m)), ch = Math.round(H * (1 + 2 * m));
      const b = S.bg || { cv: document.createElement('canvas') };
      if (b.cv.width !== Math.round(cw * dpr)) { b.cv.width = Math.round(cw * dpr); b.cv.height = Math.round(ch * dpr); }
      const g = b.cv.getContext('2d');
      const k = S.k, cos = cosOf(S.lat), kx = k * cos, ky = k;
      const lon0 = S.lon - cw / 2 / kx, lat1 = S.lat + ch / 2 / ky, lon1 = S.lon + cw / 2 / kx, lat0 = S.lat - ch / 2 / ky;
      const X = (lon) => (lon - lon0) * kx, Y = (lat) => (lat1 - lat) * ky;
      const geoT = () => g.setTransform(dpr * kx, 0, 0, dpr * ky, dpr * -(lon0 + 180) * kx, dpr * -(90 - lat1) * ky);
      const ts = 56; // ekranda bir karonun boyu (px)
      const pat = (key, fb) => { const im = SPR[key]; if (!im) return fb; const p = g.createPattern(im, 'repeat'); p.setTransform(new DOMMatrix().scale(ts / im.width)); return p; };
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = pat('tSu', '#4aa8e0'); g.fillRect(0, 0, cw, ch);
      const land = regionPath(rings(), lon0 + 180 - 0.2, 90 - lat1 - 0.2, lon1 + 180 + 0.2, 90 - lat0 + 0.2);
      // kıyı: köpük + kumsal
      g.save(); geoT(); g.lineJoin = 'round';
      g.lineWidth = 18 / k; g.strokeStyle = 'rgba(255,255,255,.4)'; g.stroke(land);
      g.lineWidth = 10 / k; g.strokeStyle = '#e8d29a'; g.stroke(land);
      g.clip(land);
      // kara: karolar (çim / kum / kar), kara içinde kırpılmış
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const grass = pat('tCim', '#6cbf5e'), sand = pat('tKum', '#e8d29a'), snow = pat('tKar', '#f0f6ff');
      g.fillStyle = grass; g.fillRect(0, 0, cw, ch);
      for (let y = 0; y < ch; y += ts) for (let x = 0; x < cw; x += ts) {
        const bi = biomeAt(lat1 - (y + ts / 2) / ky, lon0 + (x + ts / 2) / kx, true);
        if (bi === 'col') { g.fillStyle = sand; g.fillRect(x, y, ts, ts); } else if (bi === 'kar') { g.fillStyle = snow; g.fillRect(x, y, ts, ts); }
      }
      g.restore();
      g.save(); geoT();
      g.lineWidth = 3 / k; g.strokeStyle = '#3d6b2a'; g.stroke(land);
      const bp = regionPath(brd(), lon0 + 180, 90 - lat1, lon1 + 180, 90 - lat0);
      g.setLineDash([10 / k, 7 / k]); g.lineWidth = 3 / k; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke(bp);
      g.restore();
      // süs: ağaç, kaya (sabit tohumla)
      if (ready && k > 450) {
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const step = Math.max(0.004, 46 / k), sc = Math.min(0.42, k / 4200);
        for (let la = Math.floor(lat0 / step) * step; la < lat1; la += step) for (let lo2 = Math.floor(lon0 / step) * step; lo2 < lon1; lo2 += step) {
          const ia = Math.round(la / step), io = Math.round(lo2 / step), r = hsh(ia, io); if (r > 0.42) continue;
          const pla = la + hsh(io * 3, ia) * step, plo = lo2 + hsh(ia * 7, io) * step, bi = biomeAt(pla, plo);
          if (bi === 'deniz') continue;
          const key = bi === 'col' ? (r < 0.1 ? 'kaya' : null) : bi === 'kar' ? (r < 0.25 ? 'agac2' : null) : bi === 'orman' || bi === 'cangil' ? (r < 0.3 ? 'agac' : 'agac2') : r < 0.12 ? 'kavak' : r < 0.18 ? 'kaya' : r < 0.3 ? 'agac2' : null;
          if (key) spr(g, key, X(plo), Y(pla), sc);
        }
      }
      Object.assign(b, { lat: S.lat, lon: S.lon, k, cw, ch });
      S.bg = b;
    };

    const frame = (now) => {
      const dpr = Math.min(1.5, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
      if (W < 2 || H < 2) { raf = requestAnimationFrame(frame); return; }
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); S.bg = null; }
      const t = now / 1000;
      if (S.fly) {
        const f = S.fly, u = Math.min(1, (now - f.t0) / f.ms), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
        S.k = Math.exp(Math.log(f.a.k) + (Math.log(f.b.k) - Math.log(f.a.k)) * e); S.lat = f.a.lat + (f.b.lat - f.a.lat) * e; S.lon = f.a.lon + (f.b.lon - f.a.lon) * e;
        if (u >= 1) { const cb = f.cb; S.fly = null; if (intro && props.current.save.home) S.free = false; cb && cb(); }
      }
      clamp();
      const cos = cosOf(S.lat), kx = S.k * cos, ky = S.k;
      const X = (lon) => W / 2 + (lon - S.lon) * kx, Y = (lat) => H / 2 - (lat - S.lat) * ky;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const near = S.k >= KMIN * 0.9;
      if (near) {
        const b = S.bg, busy = S.ptr.size > 0 || !!S.fly;
        let need = !b;
        if (b) {
          const sc = S.k / b.k, dx = (S.lon - b.lon) * kx, dy = (b.lat - S.lat) * ky;
          need = Math.abs(dx) > W * 0.45 || Math.abs(dy) > H * 0.45 || sc < (busy ? 0.55 : 0.7) || sc > (busy ? 2 : 1.6) || (!busy && Math.abs(sc - 1) > 0.02);
        }
        if (need) renderBg(W, H, dpr);
        const bb = S.bg, sc = S.k / bb.k;
        ctx.fillStyle = '#4aa8e0'; ctx.fillRect(0, 0, W, H);
        const bx = W / 2 + (bb.lon - S.lon) * kx - (bb.cw / 2) * sc, by = H / 2 - (bb.lat - S.lat) * ky - (bb.ch / 2) * sc;
        ctx.drawImage(bb.cv, bx, by, bb.cw * sc, bb.ch * sc);
      } else {
        ctx.fillStyle = '#3d9ad8'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.setTransform(dpr * kx, 0, 0, dpr * ky, dpr * (W / 2 - (S.lon + 180) * kx), dpr * (H / 2 - (90 - S.lat) * ky));
        ctx.fillStyle = '#7cc95e'; ctx.fill(lo()); ctx.lineWidth = 2 / S.k; ctx.strokeStyle = '#3d6b2a'; ctx.stroke(lo()); ctx.restore();
        if (S.k > 2.5) {
          ctx.textAlign = 'center'; ctx.font = `800 ${Math.min(17, 10 + S.k / 6)}px "Baloo 2", sans-serif`;
          for (const [nm, lon, lat, area] of COUNTRIES) { if (area * S.k * S.k < 9000) continue; const x = X(lon), y = Y(lat); if (x < -60 || x > W + 60 || y < -20 || y > H + 20) continue; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,50,20,.6)'; ctx.strokeText(nm, x, y); ctx.fillStyle = '#fffbe8'; ctx.fillText(nm, x, y); }
        }
      }
      const { save: sv, others: oth, rallies: ral } = props.current, hm = sv.home;
      const hit = [];
      const minLon = S.lon - W / 2 / kx, maxLon = S.lon + W / 2 / kx, minLat = S.lat - H / 2 / ky, maxLat = S.lat + H / 2 / ky;
      const sc = Math.min(0.62, Math.max(0.3, S.k / 2600));
      if (near && ready && !(intro && S.fly)) {
        const onlyBig = S.k < 480;
        const key = [minLat, maxLat, minLon, maxLon].map((v) => (v * 40) | 0).join(',') + onlyBig;
        if (key !== S.thingsKey && !S.ptr.size) { S.thingsKey = key; S.things = thingsIn(minLat - 0.05, maxLat + 0.05, minLon - 0.05, maxLon + 0.05, hm, 260, onlyBig); if (hm) S.things.push(starterCamp(hm)); }
        for (const th of S.things) {
          if (onlyBig && th.kind !== 'kale' && th.id !== 'start') continue;
          const x = X(th.lon), y = Y(th.lat); if (x < -50 || x > W + 50 || y < -50 || y > H + 50) continue;
          const dead = sv.cleared && sv.cleared[th.id] > Date.now();
          ctx.globalAlpha = dead ? 0.4 : 1;
          ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 34 * sc, 11 * sc, 0, 0, 6.283); ctx.fill();
          if (th.kind === 'kamp') { spr(ctx, th.lv > 6 ? 'cadir2' : 'cadir', x - 10 * sc, y, sc); spr(ctx, 'ates', x + 26 * sc, y + 4 * sc, sc * 0.6); if (th.lv > 3) spr(ctx, 'haydut', x + 34 * sc, y - 12 * sc, sc * 0.8); }
          else if (th.kind === 'kaynak') { if (th.res === 'o') { spr(ctx, 'agac', x - 16 * sc, y, sc); spr(ctx, 'agac', x + 14 * sc, y + 4 * sc, sc); spr(ctx, 'kutuk', x, y + 10 * sc, sc); } else if (th.res === 'a') spr(ctx, 'altin', x, y, sc * 1.2); else { spr(ctx, 'tarla', x - 16 * sc, y + 6 * sc, sc * 0.8); spr(ctx, 'degirmen', x + 14 * sc, y, sc * 0.8); } }
          else { spr(ctx, 'kale', x, y, sc * 1.25); ctx.fillStyle = '#d02a2a'; ctx.beginPath(); ctx.moveTo(x, y - 110 * sc); ctx.lineTo(x + 30 * sc, y - 100 * sc + Math.sin(t * 4) * 2); ctx.lineTo(x, y - 90 * sc); ctx.fill(); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 110 * sc); ctx.lineTo(x, y - 80 * sc); ctx.stroke(); }
          ctx.globalAlpha = 1;
          if (S.k > 600 || th.kind === 'kale' || th.id === 'start') badge(ctx, x, y + 14, dead ? 'Yağmalandı' : th.kind === 'kaynak' ? `${th.resName} ${th.lv}` : `Sv ${th.lv}`, th.kind === 'kale' ? '#b02a3a' : th.kind === 'kaynak' ? '#2a8a5a' : '#8a4a2a');
          hit.push({ x, y: y - 14, r: 40 * sc + 16, th });
        }
      }
      for (const r of ral || []) { const x = X(r.lon), y = Y(r.lat); const p = (t * 1.2) % 1; ctx.strokeStyle = `rgba(255,210,63,${1 - p})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y - 10, 20 + p * 30, 0, 6.283); ctx.stroke(); }
      for (const o of oth) {
        const x = X(o.lon), y = Y(o.lat); if (x < -50 || x > W + 50 || y < -50 || y > H + 50) continue;
        if (!near || !ready) { ctx.fillStyle = '#3d7bff'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.283); ctx.fill(); continue; }
        spr(ctx, 'ev', x, y, sc * 1.1);
        badge(ctx, x, y + 16, `${o.n}${o.ally ? ' 🤝' : ''}`, o.ally ? '#1f9a55' : '#2a5ad0');
        hit.push({ x, y: y - 14, r: 40 * sc + 16, th: { ...o, kind: 'oyuncu' } });
      }
      const nowMs = Date.now();
      for (const m of sv.marches || []) {
        const back = m.phase === 'back', a = back ? m.to : m.from, b2 = back ? m.from : m.to, t0 = back ? m.backStart : m.start, t1 = back ? m.backEnd : m.arrive;
        const u = Math.max(0, Math.min(1, (nowMs - t0) / Math.max(1, t1 - t0)));
        const ax = X(a.lon), ay = Y(a.lat), bx = X(b2.lon), by = Y(b2.lat);
        ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 24; ctx.strokeStyle = back ? 'rgba(60,200,110,.95)' : 'rgba(255,240,170,.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
        const mx = ax + (bx - ax) * u, my = ay + (by - ay) * u;
        if (ready) for (let i = 0; i < 3; i++) spr(ctx, 'asker', mx + (i - 1) * 13, my - Math.abs(Math.sin(t * 8 + i)) * 3, 0.42);
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(mx + 22, my); ctx.lineTo(mx + 22, my - 34); ctx.stroke();
        ctx.fillStyle = back ? '#2ac06a' : '#ffd23f'; ctx.beginPath(); ctx.moveTo(mx + 22, my - 34); ctx.lineTo(mx + 40, my - 29 + Math.sin(t * 5) * 2); ctx.lineTo(mx + 22, my - 24); ctx.fill();
        const left = Math.max(0, Math.ceil((t1 - nowMs) / 1000));
        badge(ctx, mx, my + 16, m.phase === 'gather' ? `Topluyor ${Math.max(0, Math.ceil((m.gatherEnd - nowMs) / 1000))} sn` : m.phase === 'wait' ? 'Saldırıya hazır!' : `${back ? 'Dönüş' : 'Varış'} ${left} sn`, m.phase === 'wait' ? '#d02a2a' : '#3a2a6a');
        hit.push({ x: mx, y: my - 10, r: 32, th: { kind: 'sefer', m } });
      }
      if (hm) {
        const x = X(hm.lon), y = Y(hm.lat);
        if (!near || !ready) { const p = (t % 1.4) / 1.4; ctx.strokeStyle = `rgba(255,210,63,${1 - p})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 6 + p * 26, 0, 6.283); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.283); ctx.fill(); ctx.stroke(); }
        else {
          const p = (t % 2) / 2, hs = sc * 1.5; ctx.strokeStyle = `rgba(255,210,63,${0.9 - p * 0.9})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y, 50 * hs + p * 40, (50 * hs + p * 40) * 0.42, 0, 0, 6.283); ctx.stroke();
          spr(ctx, 'ev', x, y, hs);
          ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - 95 * hs); ctx.lineTo(x, y - 145 * hs); ctx.stroke();
          ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x, y - 145 * hs); ctx.lineTo(x + 40 * hs, y - 135 * hs + Math.sin(t * 4) * 3); ctx.lineTo(x, y - 125 * hs); ctx.fill(); ctx.stroke();
          badge(ctx, x, y + 18, sv.name + ' (sen)', '#c08a00');
          hit.push({ x, y: y - 30 * hs, r: 70 * hs, th: { kind: 'ev' } });
        }
      }
      S.hit = hit;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const zoomAt = (x, y, f) => {
      const W = c.clientWidth, H = c.clientHeight, cos = cosOf(S.lat);
      const lon0 = S.lon + (x - W / 2) / (S.k * cos), lat0 = S.lat - (y - H / 2) / S.k;
      S.k = Math.max(S.free ? 1.1 : KMIN, Math.min(KMAX, S.k * f));
      S.lon = lon0 - (x - W / 2) / (S.k * cosOf(S.lat)); S.lat = lat0 + (y - H / 2) / S.k;
    };
    const down = (e) => { c.setPointerCapture(e.pointerId); S.ptr.set(e.pointerId, pos(e)); S.last = { moved: 0, pd: null }; if (!intro) S.fly = null; };
    const move = (e) => {
      if (!S.ptr.has(e.pointerId)) return; const p = pos(e), q = S.ptr.get(e.pointerId); S.ptr.set(e.pointerId, p);
      if (S.ptr.size === 2) { const [a, b] = [...S.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (S.last.pd) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / S.last.pd); S.last.pd = d; S.last.moved = 99; return; }
      const dx = p[0] - q[0], dy = p[1] - q[1];
      S.lon -= dx / (S.k * cosOf(S.lat)); S.lat += dy / S.k; S.last.moved += Math.hypot(dx, dy);
    };
    const up = (e) => {
      const p = pos(e); S.ptr.delete(e.pointerId);
      if (S.last && S.last.moved < 10 && !S.ptr.size) {
        let best = null, bd = 1e9; for (const h of S.hit || []) { const d = Math.hypot(h.x - p[0], h.y - p[1]); if (d < h.r && d < bd) { bd = d; best = h; } }
        const W = c.clientWidth, H = c.clientHeight;
        props.current.onPick && props.current.onPick(best ? best.th : { kind: 'bos', lat: S.lat - (p[1] - H / 2) / S.k, lon: S.lon + (p[0] - W / 2) / (S.k * cosOf(S.lat)), k: S.k });
      }
    };
    const wheel = (e) => { e.preventDefault(); const p = pos(e); zoomAt(p[0], p[1], e.deltaY < 0 ? 1.15 : 0.87); };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', wheel, { passive: false });
    if (intro && home) setTimeout(() => api && api.current.flyTo(home.lat, home.lon, 1300, 3600, onIntroDone), 400);
    return () => { cancelAnimationFrame(raf); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); c.removeEventListener('wheel', wheel); };
  }, []);
  return <canvas ref={cv} className="wm-cv" />;
}
