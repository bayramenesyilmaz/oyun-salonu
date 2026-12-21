// Ülke sınırları + kara şekli (Natural Earth, kamu malı) → eşdikdörtgen koordinatlı SVG yolları
import fs from 'fs';
import { feature, mesh } from 'topojson-client';
const L = (f) => JSON.parse(fs.readFileSync(new URL(`../node_modules/world-atlas/${f}`, import.meta.url)));
const P = ([lon, lat]) => `${(lon + 180).toFixed(2)} ${(90 - lat).toFixed(2)}`;
function pathOf(geoms, tol) {
  let d = '';
  const ring = (r0, close) => { let last = null, out = [], off = 0, prev = null; const r = r0.map((q) => { if (prev !== null) { const d = q[0] + off - prev; if (d > 180) off -= 360; else if (d < -180) off += 360; } prev = q[0] + off; return [q[0] + off, q[1]]; }); for (const p of r) { if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < tol) continue; out.push(p); last = p; } if (out.length < 2) return; d += 'M' + out.map(P).join('L') + (close ? 'Z' : ''); };
  for (const g of geoms) {
    if (g.type === 'Polygon') g.coordinates.forEach((r) => ring(r, true));
    else if (g.type === 'MultiPolygon') g.coordinates.forEach((pp) => pp.forEach((r) => ring(r, true)));
    else if (g.type === 'MultiLineString') g.coordinates.forEach((r) => ring(r, false));
    else if (g.type === 'LineString') ring(g.coordinates, false);
  }
  return d;
}
const c50 = L('countries-50m.json');
const land = feature(c50, c50.objects.land);
const borders = mesh(c50, c50.objects.countries, (a, b) => a !== b);
const LAND = pathOf(land.features.map((f) => f.geometry), 0.06);
const BORD = pathOf([borders], 0.06);
const c110 = L('countries-110m.json');
const LAND_LO = pathOf(feature(c110, c110.objects.land).features.map((f) => f.geometry), 0.3);
// ülke adları + merkezleri (etiket için)
const names = feature(c50, c50.objects.countries).features.map((f) => {
  let best = null, area = 0;
  const polys = f.geometry ? (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) : [];
  for (const p of polys) { const r = p[0]; let a = 0, cx = 0, cy = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const k = r[j][0] * r[i][1] - r[i][0] * r[j][1]; a += k; cx += (r[j][0] + r[i][0]) * k; cy += (r[j][1] + r[i][1]) * k; } a /= 2; if (Math.abs(a) > area) { area = Math.abs(a); best = [cx / (6 * a), cy / (6 * a)]; } }
  return best ? [f.properties.name, +best[0].toFixed(2), +best[1].toFixed(2), Math.round(area)] : null;
}).filter((x) => x && x[3] > 2);
fs.writeFileSync(new URL('../src/data/worldGeo.js', import.meta.url), `// Natural Earth (kamu malı). x = boylam+180, y = 90-enlem\nexport const LAND = '${LAND}';\nexport const LAND_LO = '${LAND_LO}';\nexport const BORDERS = '${BORD}';\nexport const COUNTRIES = ${JSON.stringify(names)};\n`);
console.log('kara', (LAND.length / 1024) | 0, 'KB · düşük', (LAND_LO.length / 1024) | 0, 'KB · sınır', (BORD.length / 1024) | 0, 'KB · ülke', names.length);
