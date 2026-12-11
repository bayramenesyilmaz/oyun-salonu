// Bir leveli belirli anlarda PPM olarak döker (hata ayıklama).
import { createWorld, step, digLine, GW, GH } from '../src/sim.js';
import { LEVELS } from '../src/levels.js';
import { writeFileSync } from 'fs';
const n = +process.argv[2], times = (process.argv[3] || '0,3,10').split(',').map(Number), useSol = process.argv[4] !== 'nosol';
const L = LEVELS[n - 1], W = createWorld(L);
const C = [[20, 20, 30], [150, 98, 60], [90, 90, 100], [60, 140, 255], [255, 110, 20], [230, 230, 230], [55, 55, 60], [230, 200, 110], [180, 235, 255], [60, 170, 70]];
const dump = (tag) => {
  const b = Buffer.alloc(GW * GH * 3);
  for (let i = 0; i < GW * GH; i++) { const c = C[W.g[i]] || [255, 0, 255]; b[i * 3] = c[0]; b[i * 3 + 1] = c[1]; b[i * 3 + 2] = c[2]; }
  for (const f of W.flowers) for (let d = -2; d <= 2; d++) { const i = f.y * GW + f.x + d, j = (f.y + d) * GW + f.x; for (const k of [i, j]) { b[k * 3] = f.bloom ? 255 : 255; b[k * 3 + 1] = f.bloom ? 80 : 255; b[k * 3 + 2] = f.bloom ? 200 : 0; } }
  const G = W.goal; for (let x = G.x; x < G.x + G.w; x++) { const k = (G.y + G.h) * GW + x; b[k * 3] = 0; b[k * 3 + 1] = 255; b[k * 3 + 2] = 0; }
  writeFileSync(`/tmp/snap_${n}_${tag}.ppm`, Buffer.concat([Buffer.from(`P6 ${GW} ${GH} 255\n`), b]));
};
let k = 0;
for (const T of times) {
  while (W.t < T) {
    if (useSol) for (const s of L.sol) { const st = Array.isArray(s) ? { t: 0.3, p: s } : s; if (!s.done && W.t >= st.t) { s.done = 1; const p = st.p; for (let i = 0; i + 1 < p.length; i++) digLine(W, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 6); } }
    step(W);
  }
  dump(T);
}
console.log('got', W.got, W.state);
