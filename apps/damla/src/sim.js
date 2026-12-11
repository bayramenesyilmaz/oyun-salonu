// Damla: hücresel su / lav / buhar / buz / kum simülasyonu. Ekran yok, testte de çalışır.
export const GW = 144, GH = 256;
export const E = 0, DIRT = 1, ROCK = 2, WATER = 3, LAVA = 4, STEAM = 5, STONE = 6, SAND = 7, ICE = 8, MOSS = 9;
export const DIGGABLE = new Uint8Array(16); DIGGABLE[DIRT] = 1; DIGGABLE[SAND] = 1;
const MAT = { empty: E, dirt: DIRT, rock: ROCK, water: WATER, lava: LAVA, stone: STONE, sand: SAND, ice: ICE, moss: MOSS };

let seed = 1;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

export function createWorld(L, s = 7) {
  seed = s;
  const n = GW * GH;
  const W = { L, g: new Uint8Array(n), life: new Uint16Array(n), stamp: new Uint32Array(n), tone: new Uint8Array(n), frame: 1, t: 0,
    got: 0, need: L.goal.need, state: 'play', flowers: (L.flowers || []).map(([x, y]) => ({ x, y, bloom: 0, burnt: 0 })), goal: L.goal, events: [], moving: 0, idle: 0, dug: 0, poison: 0 };
  // yumuşak toprak deseni: kaba gürültü + ince gürültü
  const cs = 12, cw = Math.ceil(GW / cs) + 2, chh = Math.ceil(GH / cs) + 2, coarse = new Float32Array(cw * chh);
  for (let i = 0; i < coarse.length; i++) coarse[i] = rnd();
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const fx = x / cs, fy = y / cs, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = coarse[iy * cw + ix], b = coarse[iy * cw + ix + 1], c = coarse[(iy + 1) * cw + ix], d = coarse[(iy + 1) * cw + ix + 1];
    const v = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    W.tone[y * GW + x] = Math.min(250, Math.floor((v * 0.7 + rnd() * 0.3) * 250));
    if (rnd() < 0.012) W.tone[y * GW + x] = 253; // çakıl
  }
  for (const sh of L.map) paint(W, sh);
  // hedef odası her zaman boş
  const G = L.goal; fillRect(W, G.x - 2, G.y - 2, G.w + 4, G.h + 2, E);
  W.water0 = count(W, WATER) + count(W, ICE);
  return W;
}

const idx = (x, y) => y * GW + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH;
function fillRect(W, x, y, w, h, m) { for (let j = Math.max(0, y | 0); j < Math.min(GH, (y + h) | 0); j++) for (let i = Math.max(0, x | 0); i < Math.min(GW, (x + w) | 0); i++) W.g[idx(i, j)] = m; }
function fillCirc(W, cx, cy, r, m) { for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) if (inb(i, j) && (i - cx) ** 2 + (j - cy) ** 2 <= r * r) W.g[idx(i, j)] = m; }
function fillPoly(W, pts, m) {
  let y0 = GH, y1 = 0; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(GH - 1, Math.ceil(y1)); y++) {
    const xs = [];
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; if ((a[1] <= y + 0.5) !== (b[1] <= y + 0.5)) xs.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= Math.min(GW - 1, Math.floor(xs[k + 1] - 0.5)); x++) W.g[idx(x, y)] = m;
  }
}
// kalın çizgi (tünel/duvar)
function fillLine(W, pts, r, m) { for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let s = 0; s <= n; s++) fillCirc(W, ax + ((bx - ax) * s) / n, ay + ((by - ay) * s) / n, r, m); } }
function paint(W, sh) {
  const m = MAT[sh[0]], k = sh[1];
  if (k === 'all') fillRect(W, 0, 0, GW, GH, m);
  else if (k === 'rect') fillRect(W, sh[2], sh[3], sh[4], sh[5], m);
  else if (k === 'circ') fillCirc(W, sh[2], sh[3], sh[4], m);
  else if (k === 'poly') fillPoly(W, sh[2], m);
  else if (k === 'line') fillLine(W, sh[2], sh[3], m);
}
export function count(W, m) { let c = 0; for (let i = 0; i < W.g.length; i++) if (W.g[i] === m) c++; return c; }

export function dig(W, cx, cy, r = 6) {
  if (W.state !== 'play') return 0;
  let n = 0;
  for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) {
    if (!inb(i, j) || (i - cx) ** 2 + (j - cy) ** 2 > r * r) continue;
    const k = idx(i, j); if (DIGGABLE[W.g[k]]) { W.g[k] = E; n++; }
  }
  if (n) { W.dug += n; W.idle = 0; W.events.push(['dig', n, cx, cy]); }
  return n;
}
export function digLine(W, ax, ay, bx, by, r = 6) { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2)); let c = 0; for (let s = 0; s <= n; s++) c += dig(W, ax + ((bx - ax) * s) / n, ay + ((by - ay) * s) / n, r); return c; }

function swap(W, a, b) { const g = W.g, t = g[a]; g[a] = g[b]; g[b] = t; const l = W.life[a]; W.life[a] = W.life[b]; W.life[b] = l; W.stamp[a] = W.stamp[b] = W.frame; }
const empty = (W, x, y) => inb(x, y) && W.g[idx(x, y)] === E;
const isFluidOrEmpty = (W, x, y, self) => { if (!inb(x, y)) return false; const v = W.g[idx(x, y)]; return v === E || (self === SAND && (v === WATER || v === STEAM)); };

function react(W, x, y, i) {
  // komşuluk tepkimeleri
  const g = W.g, v = g[i];
  for (let d = 0; d < 4; d++) {
    const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0);
    if (!inb(nx, ny)) continue;
    const j = idx(nx, ny), u = g[j];
    if (v === WATER && u === LAVA) { g[j] = STONE; g[i] = STEAM; W.life[i] = 80 + ((rnd() * 60) | 0); W.events.push(['hiss', nx, ny]); return; }
    if (v === LAVA && u === ICE) { g[j] = WATER; if (rnd() < 0.3) { g[i] = STONE; } W.events.push(['hiss', nx, ny]); return; }
    if (v === LAVA && u === MOSS) { g[j] = E; return; }
    if (v === WATER && u === ICE && rnd() < 0.03) { g[j] = WATER; continue; } // eriyen buz çevresini de eritir
    if (v === WATER && u === MOSS && rnd() < 0.08) {
      // yosun suyu içip yukarı büyür
      g[i] = E;
      for (let k = 0; k < 6; k++) { const gx = nx + ((rnd() * 3) | 0) - 1, gy = ny - 1 - ((rnd() * 2) | 0); if (inb(gx, gy) && g[idx(gx, gy)] === E) { g[idx(gx, gy)] = MOSS; break; } }
      return;
    }
  }
}

export function step(W) {
  W.frame++; W.t += 1 / 60;
  const g = W.g, st = W.stamp, fr = W.frame, ltr = fr & 1;
  let moving = 0;
  for (let y = GH - 1; y >= 0; y--) {
    for (let q = 0; q < GW; q++) {
      const x = ltr ? q : GW - 1 - q, i = idx(x, y), v = g[i];
      if (v === E || v === DIRT || v === ROCK || v === STONE || st[i] === fr) continue;
      if (v === WATER || v === LAVA) {
        if (v === LAVA) {
          // ısı: yakındaki buzu yavaşça eritir (toprağın içinden bile)
          if (rnd() < 0.12) { const hx = x + ((rnd() * 15) | 0) - 7, hy = y + ((rnd() * 15) | 0) - 9; if (inb(hx, hy) && g[idx(hx, hy)] === ICE) { g[idx(hx, hy)] = WATER; W.events.push(['melt', hx, hy]); } }
          if ((fr + x) % 3 === 0) continue; // lav yavaş
        }
        react(W, x, y, i); if (g[i] !== v) continue;
        if (empty(W, x, y + 1)) { swap(W, i, idx(x, y + 1)); moving++; continue; }
        const dl = empty(W, x - 1, y + 1), dr = empty(W, x + 1, y + 1);
        if (dl || dr) { const dx = dl && dr ? (rnd() < 0.5 ? -1 : 1) : dl ? -1 : 1; swap(W, i, idx(x + dx, y + 1)); moving++; continue; }
        const dir = rnd() < 0.5 ? -1 : 1, spread = v === WATER ? 4 : 1;
        let moved = false;
        for (const d of [dir, -dir]) {
          let nx = x, k = 0;
          while (k < spread && empty(W, nx + d, y)) { nx += d; k++; if (empty(W, nx, y + 1)) break; }
          if (nx !== x) { swap(W, i, idx(nx, y)); moved = true; break; }
        }
        if (moved) moving++;
      } else if (v === SAND) {
        if (isFluidOrEmpty(W, x, y + 1, SAND)) { swap(W, i, idx(x, y + 1)); moving++; continue; }
        const dx = rnd() < 0.5 ? -1 : 1;
        if (isFluidOrEmpty(W, x + dx, y + 1, SAND) && isFluidOrEmpty(W, x + dx, y, SAND)) { swap(W, i, idx(x + dx, y + 1)); moving++; }
        else if (isFluidOrEmpty(W, x - dx, y + 1, SAND) && isFluidOrEmpty(W, x - dx, y, SAND)) { swap(W, i, idx(x - dx, y + 1)); moving++; }
      } else if (v === STEAM) {
        if (W.life[i] > 0) W.life[i]--;
        if (W.life[i] === 0) { g[i] = rnd() < 0.35 ? WATER : E; continue; }
        // buhar buza değince eritir
        for (const [ax, ay] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { if (inb(x + ax, y + ay) && g[idx(x + ax, y + ay)] === ICE) { g[idx(x + ax, y + ay)] = WATER; g[i] = E; W.events.push(['hiss', x, y]); break; } }
        if (g[i] !== STEAM) continue;
        const dx = ((rnd() * 3) | 0) - 1;
        if (empty(W, x + dx, y - 1)) { swap(W, i, idx(x + dx, y - 1)); moving++; }
        else if (empty(W, x + dx, y)) swap(W, i, idx(x + dx, y));
      }
    }
  }
  W.moving = moving;
  // hedef: su içilir, lav zehirler
  const G = W.goal;
  for (let y = G.y; y < G.y + G.h; y++) for (let x = G.x; x < G.x + G.w; x++) {
    const i = idx(x, y);
    if (g[i] === WATER) { g[i] = E; W.got++; W.drink = 6; }
    else if (g[i] === LAVA && W.state === 'play') { W.poison++; g[i] = STONE; }
    else if (g[i] === SAND) g[i] = E;
  }
  if (W.drink) W.drink--;
  // çiçekler
  for (const f of W.flowers) {
    if (f.bloom || f.burnt) continue;
    for (let j = f.y - 4; j <= f.y + 4 && !f.bloom && !f.burnt; j++) for (let i = f.x - 4; i <= f.x + 4; i++) {
      if (!inb(i, j)) continue; const u = g[idx(i, j)];
      if (u === WATER) { f.bloom = 1; W.events.push(['bloom', f.x, f.y]); break; }
      if (u === LAVA) { f.burnt = 1; W.events.push(['burn', f.x, f.y]); break; }
    }
  }
  // durum
  if (W.state === 'play') {
    if (W.poison > 6) { W.state = 'fail'; W.reason = 'lava'; W.events.push(['fail']); }
    else if (W.got >= W.need) { W.state = 'win'; W.events.push(['win']); }
    else {
      W.idle = moving < 3 ? W.idle + 1 : 0;
      if ((fr & 31) === 0) {
        const left = count(W, WATER) + count(W, ICE) + count(W, STEAM);
        if (W.got + left < W.need) { W.state = 'fail'; W.reason = 'su'; W.events.push(['fail']); }
      }
    }
  }
}

export function stars(W) { return 1 + W.flowers.filter((f) => f.bloom).length; }
export function starsMax(W) { return 1 + W.flowers.length; }
