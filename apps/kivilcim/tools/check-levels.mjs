// Her levelin doğru çözümle kazanıldığını ve hiçbir şey yapmadan kazanılmadığını kontrol eder.
import { createGame, step, act, ropeEnds } from '../src/sim.js';
import { LEVELS } from '../src/levels.js';
const only = process.argv[2] ? +process.argv[2] : null;
let bad = 0;
export function run(L, sol, maxT = 25) {
  const G = createGame(L); const q = sol.slice(); let used = [];
  while (G.t < maxT && G.state === 'play') {
    while (q.length && G.t >= q[0].t) {
      const s = q.shift(); let x, y;
      if (s.id) { const o = G.byId[s.id]; if (!o || !o.alive) { used.push('yok:' + s.id); continue; } x = o.body.position.x; y = o.body.position.y; }
      else if (s.rope) { const r = G.ropes.find((z) => z.id === s.rope); const e = ropeEnds(r); x = (e[0] + e[2]) / 2; y = (e[1] + e[3]) / 2; }
      else { x = s.x; y = s.y; }
      used.push(s.tool + (act(G, s.tool, x, y) ? '+' : '-'));
    }
    step(G, 1 / 60);
  }
  return { st: G.state, why: G.reason, t: G.t.toFixed(1), used: used.join(' ') };
}
for (const L of LEVELS) {
  if (only && L.n !== only) continue;
  const a = run(L, L.sol), b = run(L, [], 10);
  const wrong = (L.bad || []).map((s) => run(L, s).st);
  const ok = a.st === 'win' && b.st !== 'win' && !wrong.includes('win');
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'XX '} L${L.n} çözüm:${a.st}${a.why ? '(' + a.why + ')' : ''} t=${a.t} [${a.used}]  boş:${b.st}${wrong.length ? ' yanlış:' + wrong.join(',') : ''}`);
}
if (bad && !only) { console.log(bad + ' level sorunlu'); process.exit(1); }
