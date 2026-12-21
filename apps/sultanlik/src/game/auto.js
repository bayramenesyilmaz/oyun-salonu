// Otomatik savaş: birleşik saldırılar ve testler için (çizimsiz)
import { createBattle, deploy, stepBattle, canDeploy } from './world.js';
import { GRID } from './data.js';

export function autoBattle(layout, army, smith = 0) {
  const st = createBattle(layout, army, smith, 180);
  const spots = [];
  for (let i = -2; i < GRID + 2; i += 0.5) for (const [x, y] of [[i, -2], [i, GRID + 1.5], [-2, i], [GRID + 1.5, i]]) if (canDeploy(st, x, y)) spots.push([x, y]);
  let s = 0;
  // önce ağır birlikler, sonra diğerleri; dalgalar halinde
  const order = ['muhafiz', 'kocbasi', 'atli', 'piyade', 'okcu'];
  for (const k of order) while (st.army[k] > 0 && spots.length) { const [x, y] = spots[(s++ * 7) % spots.length]; deploy(st, k, x, y); }
  for (let i = 0; i < 180 * 20 && !st.over; i++) stepBattle(st, 0.05);
  if (!st.over) { st.over = true; }
  return { stars: st.stars, pct: st.pct, left: st.army, alive: st.units.filter((u) => u.hp > 0).length };
}
