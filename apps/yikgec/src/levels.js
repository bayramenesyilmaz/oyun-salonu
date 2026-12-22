// Mahalle dünyası: 10 bölüm. Binalar kolon + döşeme + pencere panellerinden kurulur.
const SH = 0.4; // döşeme kalınlığı
function build(o) {
  const out = [], cw = o.cw || 0.55, fh = o.fh || 2.3, X = [];
  let w = o.bays.reduce((a, b) => a + b, 0), x = (o.x || 0) - w / 2; X.push(x);
  for (const b of o.bays) { x += b; X.push(x); }
  let y = o.y || 0; const pick = (v, f, i) => (typeof v === 'function' ? v(f, i) : v);
  for (let f = 0; f < o.floors; f++) {
    const h = pick(fh, f);
    X.forEach((cx, i) => { const m = pick(o.col, f, i); if (m) out.push({ k: 'col', m, x: cx, y: y + h / 2, w: cw, h, c: o.c }); });
    if (o.panel !== null) for (let i = 0; i < o.bays.length; i++) {
      const st = pick(o.panel ?? ((f, i) => (f === 0 && i === 0 ? 'door' : 'win')), f, i); if (!st) continue;
      const pw = o.bays[i] - cw - 0.12, ph = h - 0.1;
      out.push({ k: 'panel', m: 'panel', st, x: (X[i] + X[i + 1]) / 2, y: y + ph / 2, w: pw, h: ph, c: o.c, v: (f * 3 + i * 5) % 4 });
    }
    y += h;
    const sm = pick(o.slab, f, 0);
    if (o.long && o.long(f)) out.push({ k: 'slab', m: sm, x: (X[0] + X[X.length - 1]) / 2, y: y + SH / 2, w: w + cw + 0.3, h: SH, c: o.c });
    else for (let i = 0; i < o.bays.length; i++) {
      const a = X[i] - (i === 0 ? cw / 2 + 0.15 : 0), b = X[i + 1] + (i === o.bays.length - 1 ? cw / 2 + 0.15 : 0);
      out.push({ k: 'slab', m: pick(o.slab, f, i), x: (a + b) / 2, y: y + SH / 2, w: b - a - 0.01, h: SH, c: o.c });
    }
    y += SH;
  }
  const cx = (X[0] + X[X.length - 1]) / 2;
  if (o.roof === 'gable') {
    const rw = w + cw + 0.9, rh = Math.min(1.9, rw * 0.36);
    out.push({ k: 'roof', m: 'roof', x: cx, y: y + rh / 2, w: rw, h: rh, poly: [[-rw / 2, -rh / 2], [rw / 2, -rh / 2], [0, rh / 2]], c: o.c });
  }
  if (o.roof === 'tank') { out.push({ k: 'tank', m: 'tank', x: cx + (o.tx || 0), y: y + 0.8, w: 2, h: 1.6, c: o.c }); }
  if (o.roof === 'bigtank') { out.push({ k: 'tank', m: 'tank', x: cx, y: y + 1.3, w: Math.min(4.2, w + 0.6), h: 2.6, c: o.c }); }
  return out;
}
const B = (d, t = 0) => ({ dyn: d, timed: t });
export const LEVELS = [
  { id: 1, name: ['Eski Kulübe', 'Old Cabin'], bombs: B(1), par: 1, line: 2.8, gold: 2.4,
    blocks: build({ bays: [3.2], floors: 1, col: 'wood', slab: 'wood', roof: 'gable', c: 0 }) },
  { id: 2, name: ['İki Katlı Ev', 'Two-Storey House'], bombs: B(2), par: 1, line: 4.6, gold: 3.2,
    blocks: build({ bays: [2.7, 2.7], floors: 2, col: 'wood', slab: 'wood', roof: 'gable', c: 1 }) },
  { id: 3, name: ['İnce Apartman', 'Skinny Flats'], bombs: B(2), par: 1, line: 3.8, gold: 3,
    blocks: build({ bays: [3], floors: 5, col: 'brick', slab: 'brick', roof: 'tank', c: 2 }) },
  { id: 4, name: ['Köşe Apartmanı', 'Corner Block'], bombs: B(3), par: 2, line: 5.4, gold: 4.4,
    blocks: build({ bays: [2.6, 2.6, 2.6], floors: 4, col: 'brick', slab: 'brick', roof: 'tank', tx: -2.4, c: 3 }) },
  { id: 5, name: ['Çay Ocağına Dikkat', 'Mind the Tea House'], bombs: B(2), par: 1, line: 4.6, gold: 4,
    neighbors: [{ x: 5.4, w: 3.4, h: 2.7, st: 'tea', hp: 28 }],
    blocks: build({ x: -0.6, bays: [3], floors: 5, col: 'brick', slab: 'brick', roof: 'tank', c: 4 }) },
  { id: 6, name: ['Gecikmeli Sürpriz', 'Delayed Surprise'], bombs: B(1, 1), par: 1, line: 6, gold: 4.9,
    blocks: build({ bays: [2.8, 2.8], floors: 5, col: (f, i) => (i === 1 && f < 2 ? 'conc' : 'brick'), slab: 'brick', roof: 'gable', c: 0 }) },
  { id: 7, name: ['Su Kulesi', 'Water Tower'], bombs: B(1, 1), par: 1, line: 3.6, gold: 2.9,
    neighbors: [{ x: -6.2, w: 3, h: 2.6, st: 'house', hp: 28 }],
    blocks: build({ bays: [2.8], floors: 4, fh: 2.8, col: (f) => (f < 2 ? 'conc' : 'brick'), slab: 'brick', panel: () => null, roof: 'bigtank', c: 1 }) },
  { id: 8, name: ['İkiz Bloklar', 'Twin Blocks'], bombs: B(1, 1), par: 1, line: 6.4, gold: 5,
    blocks: [...build({ x: -3.9, bays: [2.8], floors: 6, col: 'brick', slab: 'brick', roof: 'tank', c: 2 }), ...build({ x: 3, bays: [2.8], floors: 4, col: 'brick', slab: 'brick', roof: 'gable', c: 3 })] },
  { id: 9, name: ['Arada Kalan', 'Squeezed In'], bombs: B(1, 1), par: 2, line: 5.7, gold: 4.6,
    neighbors: [{ x: -7, w: 3.2, h: 2.7, st: 'tea', hp: 70 }, { x: 7, w: 3.2, h: 2.6, st: 'house', hp: 70 }],
    blocks: build({ bays: [2.6, 2.6], floors: 6, col: (f) => (f < 2 ? 'conc' : 'brick'), slab: 'brick', roof: 'tank', c: 4 }) },
  { id: 10, boss: true, name: ['PATRON: Dev Apartman', 'BOSS: Giant Block'], bombs: B(2, 1), par: 2, line: 6.6, gold: 5,
    neighbors: [{ x: 8.4, w: 3.2, h: 2.7, st: 'tea', hp: 80 }],
    blocks: build({ bays: [2.7, 2.7, 2.7], floors: 8, col: (f, i) => (f === 0 || (f < 4 && (i === 1 || i === 2)) ? 'conc' : 'brick'), slab: (f) => (f === 3 ? 'conc' : 'brick'), long: (f) => f === 3, roof: 'bigtank', c: 5 }) },
];
