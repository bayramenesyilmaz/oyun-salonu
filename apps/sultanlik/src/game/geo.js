// Gerçek dünya: çevredeki kamplar, kaynaklar, kaleler ve sefer hesapları (deterministik, sunucusuz)
import { distanceKm, bearingDeg, destination, isLand } from './geoMath.js';
import { T, genVillage } from './data.js';

export const CELL = 0.07; // ~7-8 km
let fine = null;
export const setFineLand = (f) => { fine = f; };
export const landAt = (lat, lon) => (fine ? fine(lat, lon) : isLand(lat, lon));
const h32 = (a, b, c = 0) => { let x = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177; x ^= x >>> 16; return (x >>> 0) / 4294967296; };

export function biomeAt(lat, lon, coarse) {
  if (!(coarse ? isLand(lat, lon) : landAt(lat, lon))) return 'deniz';
  const a = Math.abs(lat);
  if (a > 62) return 'kar';
  if (a > 46) return 'orman';
  if (a < 33 && a > 14) { const d = h32(Math.floor(lat), Math.floor(lon), 7); if (d < 0.7) return 'col'; }
  if (a <= 14) return 'cangil';
  return 'cayir';
}
export const BIOME = {
  deniz: { n: 'Deniz', slow: 99 }, kar: { n: 'Karlı dağlar', slow: 1.6 }, orman: { n: 'Orman', slow: 1.25 },
  col: { n: 'Çöl', slow: 1.4 }, cangil: { n: 'Cangıl', slow: 1.5 }, cayir: { n: 'Çayır', slow: 1 },
};

const CAMP_NAMES = ['Haydut kampı', 'Yağmacı obası', 'Kaçakçı ini', 'Asi bey çadırı', 'Kara Han öncüleri', 'Eşkıya mağarası', 'Kurt Sürüsü çetesi'];
const RES_KIND = [['o', 'Orman', 'Odun'], ['a', 'Altın damarı', 'Altın'], ['y', 'Bereketli tarla', 'Yemek']];

// Bir hücredeki nesne (yoksa null)
export function cellThing(cx, cy, home, onlyBig) {
  const r = h32(cx, cy, 1);
  if (r >= 0.6 || (onlyBig && r >= 0.012)) return null;
  const lat = (cy + 0.2 + h32(cx, cy, 2) * 0.6) * CELL, lon = (cx + 0.2 + h32(cx, cy, 3) * 0.6) * CELL;
  if (!landAt(lat, lon)) return null;
  const dist = home ? distanceKm(home.lat, home.lon, lat, lon) : 0;
  const id = `${cx}_${cy}`;
  if (r < 0.012) {
    const lv = Math.min(30, 6 + Math.floor(dist / 12) + Math.floor(h32(cx, cy, 4) * 4));
    return { id: 'k' + id, kind: 'kale', lat, lon, lv, name: 'Kara Han kalesi', rally: true };
  }
  if (r < 0.34) {
    const lv = Math.max(1, Math.min(28, 1 + Math.floor(dist / 9) + Math.floor(h32(cx, cy, 4) * 3)));
    return { id: 'c' + id, kind: 'kamp', lat, lon, lv, name: CAMP_NAMES[Math.floor(h32(cx, cy, 5) * CAMP_NAMES.length)] };
  }
  if (r < 0.6) {
    const k = RES_KIND[Math.floor(h32(cx, cy, 6) * 3)];
    const lv = Math.max(1, Math.min(10, 1 + Math.floor(dist / 15)));
    return { id: 'r' + id, kind: 'kaynak', res: k[0], lat, lon, lv, name: k[1], resName: k[2] };
  }
  return null;
}

// Görünen alandaki nesneler
export function thingsIn(minLat, maxLat, minLon, maxLon, home, max = 400, onlyBig = false) {
  const out = [];
  const y0 = Math.floor(minLat / CELL), y1 = Math.ceil(maxLat / CELL), x0 = Math.floor(minLon / CELL), x1 = Math.ceil(maxLon / CELL);
  if ((y1 - y0) * (x1 - x0) > 6000) return out;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const t = cellThing(x, y, home, onlyBig); if (t) { out.push(t); if (out.length >= max) return out; } }
  return out;
}

// Evin etrafında, ilk oyunda kolay bir kamp garanti et
export function starterCamp(home) {
  let p = destination(home.lat, home.lon, 60, 4.5);
  search: for (const km of [4.5, 3, 6, 2]) for (let a = 0; a < 360; a += 30) { const q = destination(home.lat, home.lon, 60 + a, km); if (landAt(q.lat, q.lon) && !planMarch(home, q, { piyade: 1 }).sea) { p = q; break search; } }
  return { id: 'start', kind: 'kamp', lat: p.lat, lon: p.lon, lv: 1, name: 'Değirmen yolu haydutları' };
}

// Hedefin savunma düzeni ve ganimeti
export function targetLayout(t) {
  const seed = Math.abs(Math.round(t.lat * 1000) * 31 + Math.round(t.lon * 1000));
  return genVillage(Math.min(30, t.kind === 'kale' ? t.lv + 4 : t.lv), seed);
}
export function targetLoot(t) {
  const p = t.lv;
  if (t.kind === 'kale') return { a: 900 + p * p * 60, o: 900 + p * p * 60, y: 700 + p * p * 40 };
  return { a: 150 + p * p * 26, o: 150 + p * p * 26, y: 120 + p * p * 18 };
}
export const gatherAmount = (t) => 400 + t.lv * 260;

// Sefer: yol kontrolü (deniz geçilemez), arazi yavaşlatması, süre ve erzak
export function planMarch(from, to, army) {
  const km = distanceKm(from.lat, from.lon, to.lat, to.lon);
  const brg = bearingDeg(from.lat, from.lon, to.lat, to.lon);
  const steps = Math.max(4, Math.ceil(km / 0.6));
  // kıyıdaki köyler için: 2,5 km'den kısa su geçişleri (dere, boğaz köprüsü, liman) engel sayılmaz
  let slowSum = 0, n = 0, sea = false, run = 0;
  const stepKm = km / steps;
  for (let i = 1; i < steps; i++) {
    const p = destination(from.lat, from.lon, brg, stepKm * i);
    const b = biomeAt(p.lat, p.lon);
    if (b === 'deniz') { run += stepKm; if (run > 2.5) { sea = true; break; } continue; }
    run = 0; slowSum += BIOME[b].slow; n++;
  }
  const slow = sea || !n ? 1 : slowSum / n;
  const kinds = Object.entries(army).filter(([, n]) => n > 0).map(([k]) => k);
  const sp = kinds.length ? Math.min(...kinds.map((k) => T[k].sp)) : 1;
  const secPerKm = (36 / sp) * slow;
  const units = Object.entries(army).reduce((a, [k, n]) => a + n * T[k].sz, 0);
  return { km, brg, sea, slow, sec: Math.max(8, Math.round(km * secPerKm)), food: Math.ceil(units * km * 0.6) };
}
export const maxRange = (konakLv) => 14 + konakLv * 9;
export { distanceKm, bearingDeg, destination, isLand };
