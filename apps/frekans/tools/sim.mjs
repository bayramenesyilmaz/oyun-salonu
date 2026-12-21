// Oyun mantığını Node'da dener: her başlangıçtan basit bir bot oynar (mini oyunlar %60 kazanılır)
import fs from 'fs'; import path from 'path'; import os from 'os';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-'));
fs.cpSync(new URL('../src', import.meta.url), path.join(tmp, 'src'), { recursive: true });
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const p = path.join(tmp, 'src/game/engine.js');
fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace("'../data/events.json';", "'../data/events.json' with { type: 'json' };"));
const G = await import(p); const { STARTS } = await import(path.join(tmp, 'src/data/places.js'));
let total = 0, quests = 0, games = 0;
for (const st of STARTS) {
  let won = 0; const days = [];
  for (let run = 0; run < 12; run++) {
    const s = G.newGame(st.id); let ct = 0;
    for (let i = 0; i < 500 && s.status === 'play'; i++) {
      if (s.event) {
        const ev = G.eventDef(s.event.id); let idx = ev.choices.findIndex((c) => G.canChoose(s, c));
        if (s.event.id === 'coast') idx = ct++ % 4 === 3 ? 2 : 0;
        if (G.isCritical(s)) G.rewardEmergency(s);
        if (s.event) { if (ev.choices[idx].game) games++; G.choose(s, idx, Math.random() < 0.6); }
        continue;
      }
      if (s.res.hp < 50) G.useMedkit(s);
      s.heading = Math.round(s.quests.length && G.questDistance(s, s.quests[0]) < 500 ? G.questBearing(s, s.quests[0]) : s.est.bearing);
      if (s.vehicle === 'foot' && s.owned.car) G.switchVehicle(s, 'car');
      if ((s.vehicle === 'car' || s.vehicle === 'boat') && s.res.fuel < 12 && G.terrainHere(s) === 'land') { G.scavenge(s); continue; }
      if ((s.res.water < 5 || s.res.food < 4) && G.terrainHere(s) === 'land') { G.scavenge(s); continue; }
      const r = G.travel(s);
      if (r && r.stop === 'nofuel' && s.vehicle === 'car') s.vehicle = 'foot';
      if (r && r.stop === 'inland') s.heading = (s.heading + 90) % 360;
    }
    quests += s.qdone.length;
    if (s.status === 'won') { won++; days.push(s.day); }
  }
  total += won; days.sort((a, b) => a - b); console.log(st.id.padEnd(4), 'kazanılan', won, '/ 12', 'gün medyan', days[days.length >> 1]);
}
console.log('tamamlanan görev', quests, 'mini oyun', games);
if (total < 30) { console.error('Denge sorunu'); process.exit(1); }
