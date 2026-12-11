import { createGame, step, act, ropeEnds } from '../src/sim.js';
import { LEVELS } from '../src/levels.js';
const L = LEVELS[+process.argv[2] - 1]; const T = +(process.argv[3] || 8);
const G = createGame(L); const q = L.sol.slice(); let last = '';
let guard = 0; while (G.t < T && guard++ < 3000) {
  while (q.length && G.t >= q[0].t) { const s = q.shift(); let x, y; if (s.id) { const o = G.byId[s.id]; x = o.body.position.x; y = o.body.position.y; } else { const r = G.ropes.find((z) => z.id === s.rope); const e = ropeEnds(r); x = (e[0] + e[2]) / 2; y = (e[1] + e[3]) / 2; } act(G, s.tool, x, y); }
  step(G, 1 / 60);
  const ev = G.events.splice(0).join(','); if (ev) console.log(G.t.toFixed(2), ev, G.state, G.reason);
  if (guard % 45 === 0) console.log(G.t.toFixed(1), G.objs.filter(o=>o.body).map(o => `${o.id}${o.alive ? '' : '✗'}@${o.body.position.x|0},${o.body.position.y|0}${o.fire ? 'F' + o.fire.toFixed(1) : ''}${o.heat ? 'H' : ''}`).join(' '), G.ropes.map(r => r.id + (r.alive ? (r.fire ? 'F' : '') : '✗')).join(' '));
}
