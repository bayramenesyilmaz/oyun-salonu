// Kenney "RTS Medieval" sprite'ları (CC0, www.kenney.nl). Tek yerden yüklenir, harita ve köy paylaşır.
export const SPR = {};
const S = (n) => `medievalStructure_${n}`, E = (n) => `medievalEnvironment_${n}`, U = (n) => `medievalUnit_${n}`, T = (n) => `medievalTile_${n}`;
const SRC = {
  kale: S('02'), ev: S('06'), cadir: S('23'), cadir2: S('10'), kulube: S('18'), degirmen: S('14'), tarla: S('22'),
  kuleK: S('01'), kisla: S('05'), anit: S('12'), degirmen2: S('13'), ev2: S('17'), ambar: S('19'), demirci: S('20'), oduncu: S('21'),
  agac: E('03'), agac2: E('02'), kavak: E('01'), kutuk: E('05'), kaya: E('08'), kaya0: E('07'), kaya2: E('09'), altin: E('11'), ates: E('20'),
  asker: U('02'), dusman: U('08'), haydut: U('11'),
  uPiyade: U('08'), uOkcu: U('14'), uAtli: U('10'), uKoc: U('22'), uMuhafiz: U('21'),
  tKum: T('01'), tSu: T('27'), tKar: T('29'), tCim: T('57'), tToprak: T('13'), tTas: T('15'),
};
let waiting = null;
// Saydam kenarları kırp: her sprite gerçek boyutuyla çizilsin
function trim(im) {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return im;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}
export function loadSprites(onAll) {
  if (Object.keys(SPR).length === Object.keys(SRC).length) { onAll && onAll(); return; }
  if (waiting) { if (onAll) waiting.push(onAll); return; }
  waiting = onAll ? [onAll] : [];
  let left = Object.keys(SRC).length;
  const done = () => { if (--left === 0) { const w = waiting; waiting = null; w.forEach((f) => f()); } };
  for (const [k, f] of Object.entries(SRC)) { const im = new Image(); im.onload = () => { SPR[k] = k[0] === 't' && k[1] === k[1].toUpperCase() ? im : trim(im); done(); }; im.onerror = done; im.src = `./kenney/${f}.png`; }
}
// x,y: tabanın ortası; s: ölçek; ay: dikey bağlantı noktası (1 = alt kenar)
export const spr = (c, k, x, y, s, ay = 0.85) => { const im = SPR[k]; if (!im) return; const w = im.width * s, h = im.height * s; c.drawImage(im, x - w / 2, y - h * ay, w, h); };
