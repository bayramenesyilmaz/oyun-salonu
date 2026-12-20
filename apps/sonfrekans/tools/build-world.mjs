// Dünya kara şekillerini SVG yoluna ve 0.5° kara/deniz maskesine çevirir (bir kez çalıştırılır).
import fs from 'fs';
import { feature } from 'topojson-client';
const load = (f) => JSON.parse(fs.readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url)));
const proj = ([lon, lat]) => [+(lon + 180).toFixed(2), +(90 - lat).toFixed(2)];
// çizim: 50m kıyılar, hafifçe sadeleştirilmiş
const land50 = feature(load('land-50m.json'), load('land-50m.json').objects.land);
let d = '';
const rings50 = [];
for (const poly of land50.features[0].geometry.coordinates) for (const ring of poly) {
  rings50.push(ring);
  let last = null, out = [];
  for (const p of ring) { const q = proj(p); if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 0.22) continue; out.push(q); last = q; }
  if (out.length < 3) continue;
  d += 'M' + out.map((q) => q[0] + ' ' + q[1]).join('L') + 'Z';
}
// maske: 0.25° çözünürlük, tarama çizgisi ile
const RES = 4, W = 360 * RES, H = 180 * RES, bits = new Uint8Array(Math.ceil(W * H / 8));
for (let r = 0; r < H; r++) {
  const lat = 90 - (r + 0.5) / RES, xs = [];
  for (const ring of rings50) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[i], [x2, y2] = ring[j];
    if ((y1 > lat) !== (y2 > lat)) xs.push(x1 + (lat - y1) / (y2 - y1) * (x2 - x1));
  }
  xs.sort((a, b) => a - b);
  for (let k = 0; k + 1 < xs.length; k += 2) {
    const c0 = Math.max(0, Math.ceil((xs[k] + 180) * RES - 0.5)), c1 = Math.min(W - 1, Math.floor((xs[k + 1] + 180) * RES - 0.5));
    for (let c = c0; c <= c1; c++) { const i = r * W + c; bits[i >> 3] |= 1 << (i & 7); }
  }
}
fs.writeFileSync(new URL('../src/data/worldPath.js', import.meta.url), `// Natural Earth 1:50m kara (kamu malı). x = boylam+180, y = 90-enlem\nexport const LAND_PATH = '${d}';\n`);
fs.writeFileSync(new URL('../src/data/landMask.js', import.meta.url), `// 0.25° kara maskesi (1 = kara). ${W}x${H}\nexport const MASK_RES = ${RES};\nexport const MASK_B64 = '${Buffer.from(bits).toString('base64')}';\n`);
console.log('yol', (d.length / 1024).toFixed(0), 'KB, maske', (bits.length / 1024).toFixed(0), 'KB');
