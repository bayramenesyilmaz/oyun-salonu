// Dünya ve savaş mantığı testi
const G = await import('../src/game/geo.js');
const A = await import('../src/game/auto.js');
const home = { lat: 41.01, lon: 28.97 };
const th = G.thingsIn(home.lat - 0.3, home.lat + 0.3, home.lon - 0.4, home.lon + 0.4, home);
const cnt = th.reduce((a, t) => ((a[t.kind] = (a[t.kind] || 0) + 1), a), {});
console.log('İstanbul çevresi (±0.3°):', cnt);
const camp = G.starterCamp(home);
const pl = G.planMarch(home, camp, { piyade: 10 });
console.log('başlangıç kampı', pl.km.toFixed(1), 'km', pl.sec, 'sn', 'erzak', pl.food, 'deniz', pl.sea);
const asia = { lat: 41.0, lon: 29.1 }; console.log('Boğaz geçişi denizli mi:', G.planMarch(home, { lat: 41.02, lon: 29.3 }, { piyade: 1 }).sea);
let ok = 0; for (let lv = 1; lv <= 10; lv++) { const r = A.autoBattle(G.targetLayout({ kind: 'kamp', lv, lat: 41 + lv * 0.01, lon: 29 }), { piyade: 10 + lv * 4, okcu: lv * 2, atli: Math.max(0, lv - 3) }); console.log('kamp', lv, 'yıldız', r.stars, '%' + r.pct, 'hayatta', r.alive); if (r.stars) ok++; }
if (ok < 5) { console.error('denge sorunu'); process.exit(1); }
