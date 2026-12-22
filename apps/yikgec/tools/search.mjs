// Test robotu: rastgele bomba yerleşimleri dener, geçme oranını ve en iyi çözümü bulur.
import { Sim, DT } from '../src/sim.js';
import { LEVELS } from '../src/levels.js';
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',').map(Number) : null, N = +(process.argv[3] || 60);
let seed = 7; const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const hints = {};
for (const L of LEVELS) {
  if (only && !only.includes(L.id)) continue;
  const s0 = new Sim(L), H = s0.startH; s0.live = true; s0.blocks.forEach((b) => b.body.setAwake(true));
  for (let i = 0; i < 480; i++) s0.step();
  const wob = Math.abs(s0.height() - H);
  let pass = 0, three = 0, best = null, hs = []; const t0 = Date.now(); let parPass = 0, parN = 0;
  const types = [...Array(L.bombs.dyn).fill('dyn'), ...Array(L.bombs.timed).fill('timed')];
  for (let n = 0; n < N; n++) {
    const s = new Sim(L), usePar = n % 2 === 0, k = usePar ? L.par : types.length;
    const pool = [...types].sort(() => R() - 0.5).slice(0, k), sol = [];
    for (const t of pool) {
      const low = s.blocks.filter((b) => b.k !== 'panel' && b.y < H * (R() < 0.7 ? 0.45 : 1)), b = low[Math.floor(R() * low.length)];
      const x = +(b.x + (R() - 0.5) * b.w).toFixed(2), y = +(b.y + (R() - 0.5) * b.h).toFixed(2), d = t === 'timed' ? 1 + Math.floor(R() * 3) : 0;
      if (s.place(t, x, y, d)) sol.push([t, x, y, d]);
    }
    s.detonate(); while (!s.done) s.step();
    const r = s.result(); hs.push(r.h); if (r.pass) pass++; if (r.stars === 3) three++; if (usePar) { parN++; if (r.pass) parPass++; }
    if (!best || r.stars > best.stars || (r.stars === best.stars && r.h < best.h)) best = { stars: r.stars, h: r.h, sol };
  }
  hs.sort((a, b) => a - b); hints[L.id] = best.sol;
  console.log(`B${L.id} blok=${L.blocks.length} H=${H.toFixed(1)} oynama=${wob.toFixed(2)} geç=%${Math.round(100 * pass / N)} (par %${Math.round(100 * parPass / parN)}) 3yıldız=%${Math.round(100 * three / N)} h[10/50/90]=${[.1, .5, .9].map((q) => hs[Math.floor(q * N)].toFixed(1)).join('/')} ${((Date.now() - t0) / N).toFixed(0)}ms best=${best.stars}* ${JSON.stringify(best.sol)}`);
}
if (process.argv[4]) (await import('node:fs')).writeFileSync(process.argv[4], JSON.stringify(hints, null, 1));
