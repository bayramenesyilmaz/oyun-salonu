// Oyun kolu desteği: aynı ekranda iki kol iki oyuncu, tek kişilik ve online oyunda ilk kol sensin.
import { Kenar, kolOku, kollar } from '../kordamla/girdi.js';
const kis = (v, a, b) => Math.max(a, Math.min(b, v)), K = {};
export function kolSur(q, id, tusVar, dt) {
  const L = kollar(); if (!L.length || !q.g) return; const g = q.g, yerel = q.mode === 'local';
  L.slice(0, yerel ? 2 : 1).forEach((p, n) => {
    const o = (K[p.index] ||= new Kenar()).al(kolOku(p)), k = yerel ? n : q.side || 0, f = g.f || 1, sx = o.x, sy = -o.y, [a, b] = g.yan ? [sy * f, -sx * f] : [sx * f, sy * f], h = (q.kl ||= [{}, {}])[k];
    if (o.zipB) { const d = document.querySelector('.cn-o .cn-b'); if (d) { d.click(); return; } }
    if (tusVar) { for (const [t, v] of [[0, sx < -0.35], [1, sx > 0.35], [2, o.zip], [3, o.at]]) if (!!h[t] !== !!v) { h[t] = v; g.tus(k, t, v ? 1 : 0); } return; }
    if (id === 'hokey') { const m = g.m?.[k]; if (m && (a || b)) g.hed(k, m.tx + a * 21 * dt, m.ty + b * 21 * dt); } else if (id === 'langirt') { const c = g.c?.[k]; if (!c) return; if (a) c.ts = kis(c.ts + a * 4.2 * dt, -1, 1); if (Math.abs(b) > 0.3) { c.ta = kis(-b * (k ? -1 : 1) * 1.45, -1.45, 1.45); h.d = 1; c.bos = 0; } else if (h.d) { h.d = 0; c.bos = 1; } if (o.zipB || o.atB) c.vr = 0.2; } else if (id === 'sumo') { const s = g.p?.[k]; if (!s) return; const l = Math.hypot(sx, sy); if (l > 0.35) h.a = Math.atan2(sy * f, sx * f); if (h.a === undefined) return; if (o.zip || o.at) { h.g = Math.min(1, (h.g || 0.12) + dt * 1.15); s.a = h.a; s.ck = h.g; } else if (h.g) { s.ck = 0; g.at(k, h.a, h.g); h.g = 0; } }
  });
}
