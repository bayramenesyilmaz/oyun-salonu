// Oyun mantığını Node'da hızlıca dener: her başlangıçtan basit bir bot oynar
import fs from 'fs'; import path from 'path'; import os from 'os';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sf-'));
fs.cpSync(new URL('../src', import.meta.url), path.join(tmp, 'src'), { recursive: true });
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const fix = (f, a) => { const p = path.join(tmp, f); let s = fs.readFileSync(p, 'utf8'); for (const [x, y] of a) s = s.replace(x, y); fs.writeFileSync(p, s); };
fix('src/game/engine.js', [["'../data/events.json';", "'../data/events.json' with { type: 'json' };"], ["'../utils/geoMath'", "'../utils/geoMath.js'"], ["'../data/places'", "'../data/places.js'"]]);
fix('src/utils/geoMath.js', [["'../data/landMask'", "'../data/landMask.js'"]]);
const G = await import(path.join(tmp, 'src/game/engine.js')); const { STARTS } = await import(path.join(tmp, 'src/data/places.js'));
let total = 0;
for (const st of STARTS) {
  let won = 0;
  for (let run = 0; run < 12; run++) {
    const s = G.newGame(st.id); let ct = 0;
    for (let i = 0; i < 500 && s.status === 'play'; i++) {
      if (s.event) { const ev = G.eventDef(s.event.id); let idx = ev.choices.findIndex((c) => G.canChoose(s, c)); if (s.event.id === 'coast') idx = ct++ % 4 === 3 ? 2 : 0; if (G.isCritical(s)) G.rewardEmergency(s); if (s.event) G.choose(s, idx); continue; }
      if (s.res.hp < 50) G.useMedkit(s);
      s.heading = Math.round(s.est.bearing);
      if (s.vehicle === 'foot' && s.owned.car) G.switchVehicle(s, 'car');
      if ((s.vehicle === 'car' || s.vehicle === 'boat') && s.res.fuel < 12 && G.terrainHere(s) === 'land') { G.scavenge(s); continue; }
      if ((s.res.water < 5 || s.res.food < 4) && G.terrainHere(s) === 'land') { G.scavenge(s); continue; }
      const r = G.travel(s);
      if (r && r.stop === 'nofuel' && s.vehicle === 'car') s.vehicle = 'foot';
      if (r && r.stop === 'inland') s.heading = (s.heading + 90) % 360;
    }
    if (s.status === 'won') won++;
  }
  total += won; console.log(st.id.padEnd(4), 'kazanılan', won, '/ 12');
}
if (total < 30) { console.error('Denge sorunu: çok az kazanım'); process.exit(1); }
