// Her level: çözüm kazılarıyla kazanılıyor mu, hiçbir şey yapmadan kazanılmıyor mu?
import { createWorld, step, digLine, count, WATER } from '../src/sim.js';
import { LEVELS } from '../src/levels.js';
const only = process.argv[2] ? +process.argv[2] : null;
export function run(L, sol, maxT = 60) {
  const W = createWorld(L);
  const strokes = sol.map((s) => (Array.isArray(s) ? { t: 0.3, p: s } : s)).sort((a, b) => a.t - b.t);
  let k = 0;
  while (W.t < maxT && W.state === 'play') {
    while (k < strokes.length && W.t >= strokes[k].t) { const p = strokes[k].p; for (let i = 0; i + 1 < p.length; i++) digLine(W, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 6); if (p.length === 1) digLine(W, p[0][0], p[0][1], p[0][0], p[0][1], 6); k++; }
    step(W); W.events.length = 0;
  }
  return { st: W.state, why: W.reason || '', t: W.t.toFixed(1), got: W.got, need: W.need, w0: W.water0, fl: W.flowers.map((f) => (f.bloom ? '✿' : f.burnt ? 'x' : '.')).join('') };
}
let bad = 0;
for (const L of LEVELS) {
  if (only && L.n !== only) continue;
  const a = run(L, L.sol), b = run(L, [], 20);
  const ok = a.st === 'win' && b.st !== 'win';
  if (!ok || a.fl !== '✿✿✿') bad += ok ? 0 : 1;
  console.log(`${ok ? (a.fl === '✿✿✿' ? 'OK ' : 'ok~') : 'XX '} L${L.n} ${a.st}${a.why ? '(' + a.why + ')' : ''} t=${a.t} su ${a.got}/${a.need} (toplam ${a.w0}) çiçek ${a.fl} | boş:${b.st}`);
}
if (bad && !only) { console.log(bad + ' level sorunlu'); process.exit(1); }
