// Oyun mantığı: saf fonksiyonlar, arayüzden bağımsız (test edilebilir)
import { distanceKm, bearingDeg, destination, isLand, nearSea, norm360 } from './geoMath.js';
import { STARTS, ELA_STARTS, VAULT, ELA_SPEED_KM } from '../data/places.js';
import EVENTS from '../data/events.json';
export const QUESTS = EVENTS.quests;

export const VEHICLES = {
  foot: { km: 45, fuelPerKm: 0, terrain: 'land', icon: '🚶' },
  car: { km: 400, fuelPerKm: 0.05, terrain: 'land', icon: '🚙' },
  raft: { km: 115, fuelPerKm: 0, terrain: 'sea', icon: '🛶' },
  boat: { km: 320, fuelPerKm: 0.045, terrain: 'sea', icon: '🚤' },
};
export const MAX = { water: 20, food: 20, fuel: 100, hp: 100 };
const WEATHERS = ['clear', 'clear', 'cloud', 'rain', 'storm', 'snow', 'fog'];
const WMUL = { clear: 1, cloud: 1, rain: 0.85, storm: 0.55, snow: 0.6, fog: 0.8 };
const WSIG = { clear: 0, cloud: -4, rain: -10, storm: -28, snow: -12, fog: -8 };

const rand = (s) => { s.seed = (s.seed * 1664525 + 1013904223) % 4294967296; return s.seed / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function newGame(startId, lang = 'tr') {
  const st = STARTS.find((s) => s.id === startId) || STARTS[0];
  let ela = ELA_STARTS[0], far = -1;
  for (const e of ELA_STARTS) { const d = distanceKm(st.lat, st.lon, e.lat, e.lon); if (d > far && d < 5200) { far = d; ela = e; } }
  const s = {
    v: 1, lang, seed: Math.floor(Math.random() * 1e9), day: 1, startId,
    pos: { lat: st.lat, lon: st.lon }, trail: [{ lat: st.lat, lon: st.lon }],
    ela: { lat: ela.lat, lon: ela.lon, arrived: false },
    heading: 0, vehicle: 'car', owned: { car: 70, boat: 0, raft: 0 },
    res: { water: 14, food: 12, fuel: 60, hp: 100 },
    items: { medkit: 1, tools: 1, map: 0 },
    weather: 'clear', signal: 40, est: null, reveal: 0, clues: 0,
    marks: [], log: [], event: null, status: 'play', usedFree: 0, quests: [], qdone: [],
  };
  s.heading = Math.round(bearingDeg(st.lat, st.lon, ela.lat, ela.lon) / 5) * 5;
  newWeather(s); updateSignal(s);
  return s;
}

export const elaDistance = (s) => distanceKm(s.pos.lat, s.pos.lon, s.ela.lat, s.ela.lon);

function newWeather(s) {
  let w = WEATHERS[Math.floor(rand(s) * WEATHERS.length)];
  if (w === 'snow' && Math.abs(s.pos.lat) < 35) w = 'rain';
  if (Math.abs(s.pos.lat) > 62 && rand(s) < 0.4) w = 'snow';
  s.weather = w;
}

// Sinyal gücü ve tahmini yön (sinyal zayıfsa yön sapar)
export function updateSignal(s, boost = 0) {
  const d = elaDistance(s);
  const base = 100 - Math.log10(1 + d) * 17;
  s.boost = Math.max(0, (s.boost || 0) * 0.5 + boost);
  s.signal = Math.round(clamp(base + WSIG[s.weather] + s.boost + (rand(s) - 0.5) * 10, 3, 99));
  const trueB = bearingDeg(s.pos.lat, s.pos.lon, s.ela.lat, s.ela.lon);
  const exact = s.reveal > 0;
  const err = exact ? 0 : (rand(s) - 0.5) * 2 * (100 - s.signal) * 0.35;
  const dErr = exact ? 1 : 1 + (rand(s) - 0.5) * (100 - s.signal) / 110;
  s.est = { bearing: norm360(trueB + err), km: Math.max(5, d * dErr), spread: exact ? 0.02 : (100 - s.signal) / 100, exact };
}

function moveEla(s, days) {
  if (s.ela.arrived) return;
  const d = distanceKm(s.ela.lat, s.ela.lon, VAULT.lat, VAULT.lon), step = ELA_SPEED_KM * days;
  if (d <= step) { s.ela = { lat: VAULT.lat, lon: VAULT.lon, arrived: true }; return; }
  const p = destination(s.ela.lat, s.ela.lon, bearingDeg(s.ela.lat, s.ela.lon, VAULT.lat, VAULT.lon), step);
  s.ela = { ...s.ela, ...p };
}

function passDays(s, n, { consume = true } = {}) {
  for (let i = 0; i < n; i++) {
    s.day++;
    if (consume) {
      s.res.water -= s.weather === 'rain' || s.weather === 'storm' ? 0 : 1; s.res.food -= i % 2 ? 0 : 1;
      if (s.res.water < 0) { s.res.hp -= 15; s.res.water = 0; }
      if (s.res.food < 0) { s.res.hp -= 8; s.res.food = 0; }
    }
    moveEla(s, 1); newWeather(s);
    if (s.reveal > 0) s.reveal--;
  }
  updateSignal(s);
  checkEnd(s);
}

function checkEnd(s) {
  if (s.res.hp <= 0) { s.res.hp = 0; s.status = 'dead'; }
  else if (elaDistance(s) < 40) s.status = 'won';
}

export const terrainHere = (s) => (isLand(s.pos.lat, s.pos.lon) ? 'land' : 'sea');

// Bir günlük yolculuk. Sonuç: { km, stop: null|'coast'|'shore'|'nofuel', path }
export function travel(s, { free = false } = {}) {
  if (s.status !== 'play' || s.event) return null;
  const V = VEHICLES[s.vehicle];
  let km = V.km * WMUL[s.weather];
  if (s.vehicle === 'car') km *= 0.5 + 0.5 * (s.owned.car / 100);
  if (V.fuelPerKm > 0 && !free) km = Math.min(km, s.res.fuel / V.fuelPerKm);
  let stop = null;
  if (km < 5) stop = 'nofuel';
  const path = [{ ...s.pos }];
  let done = 0, p = { ...s.pos };
  let wet = !isLand(p.lat, p.lon);
  while (!stop && done < km) {
    const step = Math.min(10, km - done), q = destination(p.lat, p.lon, s.heading, step), land = isLand(q.lat, q.lon);
    if (V.terrain === 'land' && !land) { stop = 'coast'; break; }
    if (V.terrain === 'sea') {
      if (!land) wet = true;
      else if (wet) { p = q; done += step; stop = 'shore'; break; }
      else if (done >= 30) { stop = 'inland'; break; }
    }
    p = q; done += step;
    if (done % 50 < 10) path.push({ ...p });
    if (distanceKm(p.lat, p.lon, s.ela.lat, s.ela.lon) < 35) break;
  }
  path.push({ ...p });
  s.pos = p;
  s.trail.push({ ...p }); if (s.trail.length > 400) s.trail.splice(1, 1);
  if (V.fuelPerKm > 0 && !free) s.res.fuel = Math.max(0, +(s.res.fuel - done * V.fuelPerKm).toFixed(1));
  if (s.vehicle === 'raft' && s.weather === 'storm') s.owned.raft = Math.max(0, s.owned.raft - 20);
  if (stop === 'shore') { s.owned.boat = 0; s.owned.raft = 0; s.vehicle = 'foot'; s.landed = true; }
  passDays(s, 1, { consume: !free });
  checkQuests(s);
  if (s.status === 'play') {
    if (stop === 'coast') s.event = makeEvent(s, 'coast');
    else if (done > 5 && rand(s) < 0.55) s.event = makeEvent(s, terrainHere(s));
  }
  return { km: Math.round(done), stop, path };
}

export function rest(s) {
  if (s.status !== 'play' || s.event) return;
  const rain = s.weather === 'rain' || s.weather === 'storm';
  passDays(s, 1);
  s.res.hp = Math.min(MAX.hp, s.res.hp + 12);
  if (rain) s.res.water = Math.min(MAX.water, s.res.water + 4);
  return rain;
}

export function scavenge(s) {
  if (s.status !== 'play' || s.event) return null;
  passDays(s, 1);
  const sea = terrainHere(s) === 'sea', r = rand(s), got = {};
  if (sea) { got.food = r < 0.6 ? 3 : 1; if (s.weather === 'rain') got.water = 3; }
  else { got.water = 2 + Math.floor(rand(s) * 4); got.food = 1 + Math.floor(rand(s) * 4); got.fuel = rand(s) < 0.65 ? Math.floor(8 + rand(s) * 18) : 0; }
  if (!sea && s.vehicle === 'foot' && rand(s) < 0.3) got.gainCar = 1;
  applyEffects(s, got);
  if (s.status === 'play' && rand(s) < 0.35) s.event = makeEvent(s, sea ? 'sea' : 'land');
  return got;
}

export function useMedkit(s) {
  if (s.items.medkit <= 0 || s.res.hp >= MAX.hp) return false;
  s.items.medkit--; s.res.hp = Math.min(MAX.hp, s.res.hp + 40); return true;
}

export function switchVehicle(s, v) {
  const land = terrainHere(s) === 'land', want = VEHICLES[v];
  if (v === 'foot') { if (!land) return false; s.vehicle = 'foot'; return true; }
  if (!s.owned[v]) return false;
  if (want.terrain === 'land' && !land) return false;
  if (want.terrain === 'sea' && land && !nearSea(s.pos.lat, s.pos.lon)) return false;
  s.vehicle = v; return true;
}

function makeEvent(s, terrain) {
  if (terrain === 'coast') return { id: 'coast' };
  const pool = EVENTS.events.filter((e) => e.weight > 0 && (e.terrain === terrain || e.terrain === 'any') && (!e.minDay || s.day >= e.minDay) && (!e.needVehicle || e.needVehicle === s.vehicle) && e.id !== s.lastEvent);
  let tot = pool.reduce((a, e) => a + e.weight, 0), r = rand(s) * tot;
  for (const e of pool) { r -= e.weight; if (r <= 0) { s.lastEvent = e.id; return { id: e.id }; } }
  return null;
}
export const eventDef = (id) => EVENTS.events.find((e) => e.id === id);

export function canChoose(s, ch) {
  const n = ch.need || {};
  for (const k of ['water', 'food', 'fuel']) if (n[k] && s.res[k] < n[k]) return false;
  if (n.item && !s.items[n.item]) return false;
  return true;
}

export function choose(s, idx, win) {
  const ev = eventDef(s.event.id), ch = ev.choices[idx];
  if (!canChoose(s, ch)) return null;
  let out;
  if (ch.game) out = { ...(win ? ch.win : ch.lose), win: !!win };
  else { let r = rand(s); out = ch.outcomes[ch.outcomes.length - 1]; for (const o of ch.outcomes) { r -= o.chance; if (r <= 0) { out = o; break; } } }
  s.event = null;
  applyEffects(s, out.effects);
  s.marks.push({ lat: s.pos.lat, lon: s.pos.lon, icon: ev.icon }); if (s.marks.length > 60) s.marks.shift();
  s.log.unshift({ day: s.day, icon: ev.icon, text: out.text }); if (s.log.length > 40) s.log.pop();
  return out;
}

export function addQuest(s, id) {
  const Q = QUESTS[id]; if (!Q || s.quests.some((q) => q.id === id)) return;
  let p = null;
  for (let i = 0; i < 30 && !p; i++) {
    const b = s.heading + (rand(s) - 0.5) * 70, d = 140 + rand(s) * 260, c = destination(s.pos.lat, s.pos.lon, b, d);
    if (Q.terrain === 'any' || isLand(c.lat, c.lon)) p = c;
  }
  if (!p) p = destination(s.pos.lat, s.pos.lon, s.heading, 200);
  s.quests.push({ id, lat: p.lat, lon: p.lon, day: s.day });
}
function checkQuests(s) {
  for (const q of s.quests.slice()) {
    if (distanceKm(s.pos.lat, s.pos.lon, q.lat, q.lon) < 70) {
      s.quests = s.quests.filter((x) => x !== q); s.qdone.push(q.id);
      applyEffects(s, QUESTS[q.id].reward);
      s.log.unshift({ day: s.day, icon: QUESTS[q.id].icon, text: QUESTS[q.id].done });
    }
  }
}
export const questDistance = (s, q) => distanceKm(s.pos.lat, s.pos.lon, q.lat, q.lon);
export const questBearing = (s, q) => bearingDeg(s.pos.lat, s.pos.lon, q.lat, q.lon);

export function applyEffects(s, e) {
  for (const k of ['water', 'food', 'fuel', 'hp']) if (e[k]) s.res[k] = clamp(+(s.res[k] + e[k]).toFixed(1), 0, MAX[k]);
  if (e.carHp && s.owned.car) { s.owned.car = clamp(s.owned.car + e.carHp, 0, 100); if (!s.owned.car && s.vehicle === 'car') s.vehicle = 'foot'; }
  if (e.boatHp) { const k = s.vehicle === 'raft' ? 'raft' : 'boat'; if (s.owned[k]) { s.owned[k] = clamp(s.owned[k] + e.boatHp, 0, 100); if (!s.owned[k]) { s.res.hp -= 30; s.owned.boat = 0; s.owned.raft = 30; s.vehicle = 'raft'; } } }
  if (e.item) for (const [k, v] of Object.entries(e.item)) s.items[k] = (s.items[k] || 0) + v;
  if (e.gainCar) { s.owned.car = 80; if (terrainHere(s) === 'land') s.vehicle = 'car'; }
  if (e.gainRaft) { s.owned.raft = 70; s.owned.car = 0; s.vehicle = 'raft'; }
  if (e.gainBoat) { s.owned.boat = 90; s.owned.car = 0; s.vehicle = 'boat'; s.res.fuel = Math.max(s.res.fuel, 30); }
  if (e.loseVehicle) { s.owned[s.vehicle] = 0; s.vehicle = 'foot'; }
  if (e.clue) s.clues += e.clue;
  if (e.quest) addQuest(s, e.quest);
  if (e.reveal) s.reveal = Math.max(s.reveal, e.reveal);
  if (e.advance) { s.pos = destination(s.pos.lat, s.pos.lon, s.heading, e.advance); s.trail.push({ ...s.pos }); checkQuests(s); }
  if (e.days) passDays(s, e.days);
  updateSignal(s, e.signalBoost || 0);
  checkEnd(s);
}

// ---- ödüllü reklam karşılıkları ----
export function rewardEmergency(s) { applyEffects(s, { fuel: 20, water: 8, food: 8 }); if (s.event && s.event.id !== 'coast') s.event = null; }
export function rewardClearFreq(s) { s.reveal = Math.max(s.reveal, 3); updateSignal(s, 30); }
export function rewardFastTravel(s) { const a = travel(s, { free: true }); if (a && !a.stop && s.status === 'play' && !s.event) { const b = travel(s, { free: true }); return [a, b]; } return [a]; }

export const isCritical = (s) => s.res.water <= 3 || s.res.food <= 2 || (s.vehicle === 'car' || s.vehicle === 'boat' ? s.res.fuel <= 6 : false) || s.res.hp <= 25;
