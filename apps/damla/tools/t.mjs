import { createWorld, step, digLine, GW, GH } from '../src/sim.js';
import { LEVELS } from '../src/levels.js';
const L = LEVELS[6], W = createWorld(L);
for (const s of L.sol) for (let i = 0; i + 1 < s.length; i++) digLine(W, s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], 6);
for (let f = 0; f < 600; f++) step(W);
let c = 0;
for (let y = 0; y < GH - 1; y++) for (let x = 0; x < GW; x++) if (W.g[y * GW + x] === 3 && W.g[(y + 1) * GW + x] === 0) { if (c++ < 5) console.log('yüzen su', x, y, 'stamp', W.stamp[y * GW + x], W.stamp[(y + 1) * GW + x], W.frame); }
console.log('toplam yüzen', c, 'state', W.state, W.idle, W.moving);
const col = 80; let s = '';
for (let y = 30; y < 200; y += 5) s += W.g[y * GW + col];
console.log('x=80 sütunu', s);
let w = 0; for (let i = 0; i < W.g.length; i++) if (W.g[i] === 3) w++; console.log('su', w, 'got', W.got);
