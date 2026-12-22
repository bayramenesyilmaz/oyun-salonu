// Derleme öncesi test: bina kendi durur, bilinen çözüm geçer, bombasız geçilmez.
import { readFileSync } from 'node:fs';
import { Sim } from '../src/sim.js';
import { LEVELS } from '../src/levels.js';
const H = JSON.parse(readFileSync(new URL('../src/hints.json', import.meta.url))); let bad = 0;
for (const L of LEVELS) {
  const a = new Sim(L); a.live = true; a.blocks.forEach((b) => b.body.setAwake(true)); for (let i = 0; i < 480; i++) a.step();
  const wob = Math.abs(a.height() - a.startH), idle = a.result().pass, s = new Sim(L); s.visual = true; for (const h of H[L.id]) s.place(...h); s.detonate(); let n = 0; while (!s.done && n++ < 2000) s.step();
  const r = s.result(), ok = wob < 0.4 && !idle && r.stars === 3 && s.done; if (!ok) bad++;
  console.log(ok ? 'OK ' : 'HATA', L.id, L.name[0], 'oynama', wob.toFixed(2), 'yıldız', r.stars, 'h', r.h.toFixed(2), '<=', L.line);
}
process.exit(bad ? 1 : 0);
