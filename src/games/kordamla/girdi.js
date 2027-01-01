// Girdi: USB ya da Bluetooth oyun kolları, iki klavye takımı, telefonda dokunma. Her oyuncu bir aygıta bağlanır.
const ANA = 'kd-kol', oku = () => { try { return JSON.parse(localStorage.getItem(ANA) || '{}'); } catch { return {}; } };
let HR = oku(); export const haritaYaz = (id, m) => { HR = { ...HR, [id]: m }; try { localStorage.setItem(ANA, JSON.stringify(HR)); } catch { /* yok */ } };
export const ISLER = [['zip', 'Zıpla'], ['at', 'Ateş et'], ['ozel', 'Buhar']];
// klavye takımları: fiziksel tuş yeri kullanılır, Türkçe klavyede de aynı yerdedir
export const KLV = { k1: { ad: 'Klavye sol', a: 'W A S D, boşluk, F, G', sol: ['KeyA'], sag: ['KeyD'], ust: ['KeyW'], alt: ['KeyS'], zip: ['Space'], at: ['KeyF'], ozel: ['KeyG'] }, k2: { ad: 'Klavye sağ', a: 'Oklar, J, K, L', sol: ['ArrowLeft'], sag: ['ArrowRight'], ust: ['ArrowUp'], alt: ['ArrowDown'], zip: ['KeyJ', 'Enter', 'Numpad0'], at: ['KeyK', 'Numpad1'], ozel: ['KeyL', 'Numpad2'] } };
const B = new Set(); let kurulu = 0, baglan = new Set(); const yay = () => baglan.forEach((f) => f());
const ins = (e) => { if (e.target?.tagName === 'INPUT') return; if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); B.add(e.code); }, cik = (e) => B.delete(e.code), bos = () => B.clear();
export function girdiAc() { if (kurulu++) return; addEventListener('keydown', ins, { passive: false }); addEventListener('keyup', cik); addEventListener('blur', bos); addEventListener('gamepadconnected', yay); addEventListener('gamepaddisconnected', yay); }
export function girdiKapa() { if (--kurulu) return; removeEventListener('keydown', ins); removeEventListener('keyup', cik); removeEventListener('blur', bos); removeEventListener('gamepadconnected', yay); removeEventListener('gamepaddisconnected', yay); B.clear(); }
export const kolDinle = (f) => { baglan.add(f); return () => baglan.delete(f); };
export const kollar = () => { try { return [...(navigator.getGamepads?.() || [])].filter((g) => g && g.connected !== false && g.buttons.length > 3); } catch { return []; } };
const bs = (g, n) => { const b = g.buttons[n]; return b ? b.pressed || b.value > 0.45 : false; };
// ucuz kollarda yön tuşu dokuzuncu eksende tek sayı olarak gelir
const SAP = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
export function kolOku(g) {
  const o = { x: 0, y: 0 }, st = g.mapping === 'standard', m = HR[g.id] || (st ? { zip: [0], at: [2, 1, 7], ozel: [3, 4, 5, 6] } : { zip: [2, 0], at: [3, 1, 7], ozel: [4, 5, 6] }), ax = g.axes[0] || 0, ay = g.axes[1] || 0; if (Math.abs(ax) > 0.28) o.x = Math.max(-1, Math.min(1, ax * 1.15)); if (Math.abs(ay) > 0.3) o.y = -ay;
  if (st) { if (bs(g, 14)) o.x = -1; if (bs(g, 15)) o.x = 1; if (bs(g, 12)) o.y = 1; if (bs(g, 13)) o.y = -1; } else { const h = g.axes[9]; if (h !== undefined && h >= -1.01 && h <= 1.01 && g.axes.length > 9) { const k = SAP[Math.round(((h + 1) * 7) / 2)]; if (k && Math.abs(h) > 0.001) { o.x = k[0] || o.x; o.y = k[1] || o.y; } } for (const [a, b] of [[12, [0, 1]], [13, [0, -1]], [14, [-1, 0]], [15, [1, 0]]]) if (bs(g, a)) { o.x = b[0] || o.x; o.y = b[1] || o.y; } }
  for (const k of ['zip', 'at', 'ozel']) o[k] = [].concat(m[k]).some((n) => bs(g, n)); o.dur = bs(g, 9); return o;
}
export const ilkTus = (g) => g.buttons.findIndex((b) => b.pressed || b.value > 0.5);
const klv = (k) => { const q = KLV[k], v = (L) => L.some((c) => B.has(c)); return { x: (v(q.sag) ? 1 : 0) - (v(q.sol) ? 1 : 0), y: (v(q.ust) ? 1 : 0) - (v(q.alt) ? 1 : 0), zip: v(q.zip), at: v(q.at), ozel: v(q.ozel), dur: B.has('Escape') }; };
export const DOK = { x: 0, y: 0, zip: 0, at: 0, ozel: 0 };
// aygıt: { t: 'kol', i } | { t: 'k1' } | { t: 'k2' } | { t: 'dok' }
export function aygitOku(a) { if (!a) return { x: 0, y: 0 }; if (a.t === 'kol') { const g = kollar().find((q) => q.index === a.i); return g ? kolOku(g) : { x: 0, y: 0, yok: 1 }; } if (a.t === 'dok') return { ...DOK }; const o = klv(a.t); return o; }
export const ayni = (a, b) => !!a && !!b && a.t === b.t && a.i === b.i;
export const aygitAd = (a) => { if (!a) return ''; if (a.t === 'kol') return `Oyun kolu ${kollar().findIndex((g) => g.index === a.i) + 1 || ''}`.trim(); if (a.t === 'dok') return 'Ekran'; return KLV[a.t].ad; };
// basılan herhangi bir aygıt: oyuna katılmak için
export function basan() { for (const g of kollar()) if (ilkTus(g) >= 0) return { t: 'kol', i: g.index }; for (const k of ['k1', 'k2']) { const o = klv(k); if (o.zip || o.at || o.ozel) return { t: k }; } return null; }
export function titret(a, g = 0.5, ms = 140) { if (a?.t !== 'kol') return; const p = kollar().find((q) => q.index === a.i); try { p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: g, weakMagnitude: Math.min(1, g * 1.4) })?.catch?.(() => {}); } catch { /* titreşim yok */ } }
// basıldığı anı ayıklar
export class Kenar { constructor() { this.o = {}; } al(g) { const r = { ...g }; for (const k of ['zip', 'at', 'ozel', 'dur']) { r[k + 'B'] = g[k] && !this.o[k]; } const d = Math.abs(g.x) > 0.55 ? (g.x > 0 ? 'sag' : 'sol') : Math.abs(g.y) > 0.55 ? (g.y > 0 ? 'ust' : 'alt') : ''; r.yonB = d && d !== this.o.d ? d : ''; this.o = { zip: g.zip, at: g.at, ozel: g.ozel, dur: g.dur, d }; return r; } }
