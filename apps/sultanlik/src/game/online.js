// Çevrimiçi: yakındaki oyuncular, bölge sohbeti, ittifak birleşik saldırıları (Firebase Realtime DB).
// İnternet ya da kurallar yoksa her çağrı sessizce başarısız olur; oyun telefonda devam eder.
import { cloud, withTimeout } from './cloud.js';

export const regionOf = (lat, lon) => `${Math.floor(lat / 2)}_${Math.floor(lon / 2)}`;
const neighbors = (lat, lon) => { const y = Math.floor(lat / 2), x = Math.floor(lon / 2), out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) out.push(`${y + dy}_${x + dx}`); return out; };
// Gizlilik: konum ~3 km'ye yuvarlanır ve oyuncuya özel sabit bir kayma eklenir
export function publicSpot(home, uid) {
  let h = 0; for (const ch of uid || 'x') h = (h * 31 + ch.charCodeAt(0)) | 0;
  const j = (n) => (((h >> n) & 255) / 255 - 0.5) * 0.03;
  return { lat: +(Math.round(home.lat / 0.025) * 0.025 + j(0)).toFixed(4), lon: +(Math.round(home.lon / 0.025) * 0.025 + j(8)).toFixed(4) };
}

export async function presence(save) {
  const F = await withTimeout(cloud(), 8000);
  const p = publicSpot(save.home, F.uid), reg = regionOf(save.home.lat, save.home.lon);
  await F.set(`sultan/geo/${reg}/${F.uid}`, { n: save.name.slice(0, 16), lat: p.lat, lon: p.lon, kl: save.kl || 1, tro: save.tro || 0, clan: save.clan ? save.clan.id : '', cn: save.clan ? save.clan.n : '', t: Date.now() });
  return F.uid;
}
export async function nearbyPlayers(home) {
  const F = await withTimeout(cloud(), 8000), out = [];
  const lists = await Promise.all(neighbors(home.lat, home.lon).map((c) => F.get(`sultan/geo/${c}`).catch(() => null)));
  for (const l of lists) if (l) for (const [id, v] of Object.entries(l)) if (id !== F.uid && Date.now() - (v.t || 0) < 14 * 864e5) out.push({ id, ...v });
  return { me: F.uid, list: out };
}
export async function nearChatLoad(home, onMsg) {
  const F = await withTimeout(cloud(), 8000), reg = regionOf(home.lat, home.lon);
  const off = F.onChild(`sultan/near/${reg}`, (k, v) => onMsg({ k, ...v }));
  return off;
}
export async function nearChatSend(home, name, x) {
  const F = await withTimeout(cloud(), 8000), reg = regionOf(home.lat, home.lon);
  await F.push(`sultan/near/${reg}`, { n: name.slice(0, 16), x: x.slice(0, 140), t: Date.now(), u: F.uid });
}

// ---------- birleşik saldırı ----------
export async function rallyCreate(clanId, me, target, army, mins = 5) {
  const F = await withTimeout(cloud(), 8000);
  const id = 'r' + Date.now().toString(36);
  await F.set(`sultan/rally/${clanId}/${id}`, { lead: F.uid, ln: me.slice(0, 16), tid: target.id, name: target.name, lat: target.lat, lon: target.lon, lv: target.lv, until: Date.now() + mins * 60000, t: Date.now(), troops: { [F.uid]: { n: me.slice(0, 16), army } } });
  return id;
}
export async function rallyJoin(clanId, rid, me, army) {
  const F = await withTimeout(cloud(), 8000);
  await F.set(`sultan/rally/${clanId}/${rid}/troops/${F.uid}`, { n: me.slice(0, 16), army });
}
export async function rallyList(clanId) {
  const F = await withTimeout(cloud(), 8000);
  const all = (await F.get(`sultan/rally/${clanId}`)) || {};
  return { me: F.uid, list: Object.entries(all).map(([id, v]) => ({ id, ...v })).filter((r) => Date.now() - r.t < 864e5).sort((a, b) => b.t - a.t) };
}
export async function rallyFinish(clanId, rid, result) {
  const F = await withTimeout(cloud(), 8000);
  const cur = await F.get(`sultan/rally/${clanId}/${rid}/done`);
  if (cur) return cur;
  await F.set(`sultan/rally/${clanId}/${rid}/done`, { ...result, by: F.uid, t: Date.now() });
  return null;
}
export function mergeArmies(troops) {
  const out = {};
  for (const v of Object.values(troops || {})) for (const [k, n] of Object.entries(v.army || {})) out[k] = (out[k] || 0) + (n | 0);
  return out;
}
export const armySize = (army, T) => Object.entries(army || {}).reduce((a, [k, n]) => a + n * (T[k] ? T[k].sz : 1), 0);
