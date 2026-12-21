// Gerçek dünya ölçüsünde mesafe ve yön hesapları (küresel Dünya, R = 6371 km)
import { MASK_B64, MASK_RES } from '../data/landMask.js';

export const EARTH_R = 6371;
const toRad = (d) => (d * Math.PI) / 180;
const toDeg = (r) => (r * 180) / Math.PI;
export const normLon = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;
export const norm360 = (d) => ((d % 360) + 360) % 360;

// Haversine: iki nokta arası büyük çember mesafesi (km)
export function distanceKm(lat1, lon1, lat2, lon2) {
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(a)));
}

// Başlangıç yönü (pusula açısı, 0 = kuzey, saat yönünde)
export function bearingDeg(lat1, lon1, lat2, lon2) {
  const φ1 = toRad(lat1), φ2 = toRad(lat2), Δλ = toRad(lon2 - lon1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return norm360(toDeg(Math.atan2(y, x)));
}

// Bir noktadan verilen yönde ve mesafede gidilen yeni nokta
export function destination(lat, lon, brg, km) {
  const δ = km / EARTH_R, θ = toRad(brg), φ1 = toRad(lat), λ1 = toRad(lon);
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ));
  const λ2 = λ1 + Math.atan2(Math.sin(θ) * Math.sin(δ) * Math.cos(φ1), Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2));
  return { lat: Math.max(-89.9, Math.min(89.9, toDeg(φ2))), lon: normLon(toDeg(λ2)) };
}

const DIRS = { tr: ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'], en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] };
export const compassLabel = (deg, lang = 'tr') => DIRS[lang === 'tr' ? 'tr' : 'en'][Math.round(norm360(deg) / 45) % 8];

// ---- kara/deniz maskesi (0.25°) ----
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
let MASK = null;
function decode() {
  const s = MASK_B64.replace(/=+$/, ''), out = new Uint8Array(Math.floor((s.length * 3) / 4));
  let o = 0, buf = 0, bits = 0;
  for (let i = 0; i < s.length; i++) {
    buf = (buf << 6) | B64.indexOf(s[i]); bits += 6;
    if (bits >= 8) { bits -= 8; out[o++] = (buf >> bits) & 255; }
  }
  return out;
}
export function isLand(lat, lon) {
  if (!MASK) MASK = decode();
  const W = 360 * MASK_RES, H = 180 * MASK_RES;
  const r = Math.min(H - 1, Math.max(0, Math.floor((90 - lat) * MASK_RES)));
  const c = Math.min(W - 1, Math.max(0, Math.floor((normLon(lon) + 180) * MASK_RES)));
  const i = r * W + c;
  return ((MASK[i >> 3] >> (i & 7)) & 1) === 1;
}
// Yakında deniz var mı? (kıyı kontrolü, ~25 km)
export function nearSea(lat, lon) {
  for (let b = 0; b < 360; b += 45) { const p = destination(lat, lon, b, 25); if (!isLand(p.lat, p.lon)) return true; }
  return false;
}
// Harita koordinatı (SVG): x = boylam + 180, y = 90 - enlem
export const toXY = (lat, lon) => ({ x: lon + 180, y: 90 - lat });
