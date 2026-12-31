// Tek Kaldı: rengi ya da işareti tuttur, elini bitir, tek kartın kalınca TEK! de. 2-4 kişi, 108 kart.
// Kural kaynağı: aile kart oyununun resmî kuralları (ceza kartı üst üste binmez, +4 yalnız renk yokken atılır, tek kartta uyarmayan 2 çeker).
import { FX } from '../sfx.js';
import { titre } from '../../../parti/ayar.js';
import { Masa } from './kart.js';
const W = 1.8, H = 2.6, YZ = '"Outfit Variable",sans-serif';
export const RENK = [['#e8483c', '#b32a2c', 'Mercan'], ['#f6b52a', '#cf8310', 'Safran'], ['#12a08a', '#0a6d63', 'Deniz'], ['#6a4fd6', '#43309c', 'Mor']];
// 0..99 renkli (renk başına 25), 100-103 renk seç, 104-107 renk seç +4. v: 0-9, 10 dur, 11 ters, 12 +2, 13 renk, 14 +4
export const oku = (c) => { if (c >= 100) return { r: 4, v: c < 104 ? 13 : 14 }; const r = Math.floor(c / 25), k = c % 25; return { r, v: k === 0 ? 0 : k < 19 ? 1 + ((k - 1) >> 1) : 10 + ((k - 19) >> 1) }; };
export const deger = (c) => { const { v } = oku(c); return v < 10 ? v : v < 13 ? 20 : 50; };
const kar = (d, r = Math.random) => { for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
const tohum = (s) => { let q = (s * 48271 + 11) % 2147483647; const r = () => (q = (q * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) r(); return r; };
const HED = { t: 0, 200: 200, 500: 500 };
export const yasal = (g, i) => { const u = g.y.at(-1), L = g.h[i], { v } = oku(u), renkVar = L.some((c) => oku(c).r === g.rk); return L.filter((c) => { const k = oku(c); return k.v === 13 || (k.v === 14 ? !renkVar : k.r === g.rk || (k.v === v && v < 13)); }); };
const dagit = (n, bas, r) => { const d = kar(Array.from({ length: 108 }, (_, i) => i), r); while (oku(d[0]).v === 14) kar(d, r); const g = { y: [d.shift()], h: [], yon: 1, ph: 'oyna', ck: -1, et: -1, son: null }; for (let k = 0; k < n; k++) g.h.push(d.splice(0, 7)); g.d = d; g.rk = oku(g.y[0]).r; g.bas = bas; return g; };
const cek = (g, i, n) => { for (let k = 0; k < n; k++) { if (!g.d.length) { const u = g.y.pop(); g.d = kar(g.y); g.y = [u]; } if (!g.d.length) return; g.h[i].push(g.d.pop()); } };
// sıradaki koltuk: ayrılanlar atlanır
const adim = (S, M, k = 1, i = S.turn) => { const n = S.g.h.length; for (let a = 0; a < k; a++) for (let t = 0; t < n; t++) { i = (i + S.g.yon + n) % n; if (!M?.gone?.has(M.P[i].id)) break; } return i; };
// açılış kartı işaretliyse ilk oyuncuya uygulanır
const acilis = (S, M) => { const g = S.g, v = oku(g.y[0]).v; S.turn = g.bas; if (v === 13) { g.ph = 'renk'; g.son = { t: 'ac' }; } else if (v === 12) { cek(g, g.bas, 2); g.son = { t: 'ek', i: g.bas, n: 2 }; S.turn = adim(S, M); } else if (v === 10) { g.son = { t: 'dur', i: g.bas }; S.turn = adim(S, M); } else if (v === 11) { g.yon = -1; g.son = { t: 'ters' }; S.turn = adim(S, M); } return S; };
const LAF = { ek: ['Al bakalım!', 'Doyamadın mı?', 'İkram benden!'], ekR: ['Yapma be!', 'Elim doldu!', 'Hep bana mı?'], dur: ['Otur bakalım!', 'Bekle sen!'], tek: ['TEK!', 'Tek kaldı!'], ters: ['Geri dönüyoruz!'], bit: ['Eline sağlık bana!', 'Bitti gitti!'], ceza: ['Unuttum ya!', 'Dilim tutuldu!'] };
// ---------- kart yüzü
const sekil = (g, r, x, y, s) => { g.beginPath(); if (r === 0) g.arc(x, y, s, 0, 7); else if (r === 1) { g.moveTo(x, y - s * 1.1); g.lineTo(x + s * 1.05, y + s * 0.8); g.lineTo(x - s * 1.05, y + s * 0.8); g.closePath(); } else if (r === 2) g.roundRect(x - s * 0.88, y - s * 0.88, s * 1.76, s * 1.76, s * 0.25); else for (let k = 0; k < 10; k++) { const a = k * 0.6283 - 1.571, q = k % 2 ? s * 0.52 : s * 1.2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
const dort = (g, x, y, s) => { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, s, 0, 7); g.clip(); RENK.forEach(([c], k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, s * 1.1, k * 1.5708 - 2.2, k * 1.5708 - 0.63); g.fill(); }); g.restore(); };
const isaret = (g, v, s, kr) => { // ortadaki büyük işaret
  g.fillStyle = kr; g.strokeStyle = kr; g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center';
  if (v < 10) { g.font = `800 ${s * 1.75}px ${YZ}`; g.fillText(String(v), 0, s * 0.62); if (v === 6 || v === 9) { g.beginPath(); g.roundRect(-s * 0.34, s * 0.76, s * 0.68, s * 0.12, s * 0.06); g.fill(); } }
  else if (v === 10) { g.lineWidth = s * 0.21; g.beginPath(); g.arc(0, 0, s * 0.62, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-s * 0.42, s * 0.42); g.lineTo(s * 0.42, -s * 0.42); g.stroke(); }
  else if (v === 11) { g.lineWidth = s * 0.21; for (const a of [0, Math.PI]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-s * 0.58, s * 0.1); g.quadraticCurveTo(-s * 0.5, -s * 0.52, s * 0.3, -s * 0.4); g.stroke(); g.beginPath(); g.moveTo(s * 0.12, -s * 0.72); g.lineTo(s * 0.68, -s * 0.36); g.lineTo(s * 0.1, -s * 0.08); g.closePath(); g.fill(); g.restore(); } }
  else if (v === 12 || v === 14) { g.font = `800 ${s * 1.25}px ${YZ}`; g.fillText(v === 12 ? '+2' : '+4', -s * 0.03, s * 0.44); }
};
export function onCiz(g, c) {
  const { r, v } = oku(c), [a, b] = RENK[r] || ['#2b2f4a', '#14172b']; g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.roundRect(-W / 2 + 0.03, -H / 2 + 0.09, W, H, 0.26); g.fill(); g.fillStyle = b; g.beginPath(); g.roundRect(-W / 2, -H / 2 + 0.04, W, H, 0.26); g.fill();
  const u = g.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); u.addColorStop(0, a); u.addColorStop(1, r < 4 ? a : b); g.fillStyle = u; g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 0.26); g.fill(); g.save(); g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 0.26); g.clip();
  if (r < 4) { g.fillStyle = b; g.globalAlpha = 0.42; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) sekil(g, r, -0.9 + i * 0.46 + (j % 2) * 0.23, -1.35 + j * 0.45, 0.075); g.globalAlpha = 1; g.fillStyle = b; g.beginPath(); g.arc(0, 0.06, 0.8, 0, 7); g.fill(); g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(0, 0, 0.8, 0, 7); g.fill(); isaret(g, v, 0.62, a); }
  else { RENK.forEach(([k], i) => { g.fillStyle = k; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2.4, i * 1.5708 - 2.2, i * 1.5708 - 0.63); g.fill(); }); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(0, 0.06, 0.84, 0, 7); g.fill(); g.fillStyle = '#1c2038'; g.beginPath(); g.arc(0, 0, 0.82, 0, 7); g.fill(); if (v === 14) isaret(g, 14, 0.66, '#fff6e2'); else dort(g, 0, 0, 0.56); }
  g.restore(); const kose = () => { g.save(); g.translate(-W / 2 + 0.32, -H / 2 + 0.36); if (v < 10 || v === 12 || v === 14) { g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.font = `800 ${v < 10 ? 0.58 : 0.44}px ${YZ}`; g.fillText(v === 12 ? '+2' : v === 14 ? '+4' : v, 0, 0.2); } else if (v === 13) dort(g, 0, 0, 0.2); else isaret(g, v, 0.27, '#fff6e2'); if (r < 4) { g.fillStyle = '#fff6e2'; sekil(g, r, 0, 0.42, 0.1); } g.restore(); }; kose(); g.save(); g.rotate(Math.PI); kose(); g.restore();
}
function arkaCiz(g) {
  g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.roundRect(-W / 2 + 0.03, -H / 2 + 0.09, W, H, 0.26); g.fill(); g.fillStyle = '#fff6e2'; g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 0.26); g.fill(); g.save(); g.beginPath(); g.roundRect(-W / 2 + 0.1, -H / 2 + 0.1, W - 0.2, H - 0.2, 0.2); g.clip(); g.fillStyle = '#20244a'; g.fillRect(-1, -2, 2, 4); RENK.forEach(([c], i) => { g.fillStyle = c; g.save(); g.rotate(-0.6); g.fillRect(-3, -0.62 + i * 0.31, 6, 0.31); g.restore(); }); g.fillStyle = '#20244a'; g.beginPath(); g.arc(0, 0, 0.56, 0, 7); g.fill(); g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.font = `800 0.86px ${YZ}`; g.fillText('1', -0.03, 0.31); g.restore();
}
// ---------- kural
export const tek = {
  flat: 1, sessiz: 1, time: 25, hiz: 750,
  init: (n, seed, o) => ({ ...dagit(n, (seed || 0) % n, tohum(seed)), hed: HED[o?.k] ?? 0, z: o?.z ?? 1, el: 1 }),
  start: (S) => acilis(S),
  info: () => '', scoreText: (S, i) => (S.g.hed ? String(S.sc[i]) : S.over?.kl ? (i === S.over.rank[0] ? 'bitti' : `${S.over.kl[i]} puan`) : String(S.g.h[i].length)),
  // sıra geçişi ve kartın etkisi, TEK! penceresi kapandıktan sonra uygulanır
  gec(S, c, M) { const g = S.g, v = c < 0 ? 0 : oku(c).v, n = g.h.filter((_, k) => !M?.gone?.has(M.P[k].id)).length; g.ph = 'oyna'; g.et = -1; if (v === 11) { g.yon *= -1; g.son = { t: 'ters' }; S.turn = adim(S, M, n === 2 ? 2 : 1); } else if (v === 10) { g.son = { t: 'dur', i: adim(S, M) }; S.turn = adim(S, M, 2); } else if (v === 12 || v === 14) { const k = adim(S, M), q = v === 12 ? 2 : 4; cek(g, k, q); g.son = { t: 'ek', i: k, n: q, a: S.turn }; S.turn = adim(S, M, 2); } else S.turn = adim(S, M); return S; },
  rules(S, R, P, M) {
    const g = S.g, i = S.turn, L = g.h[i]; g.son = null;
    if (g.ph === 'renk') { g.rk = R.r; g.ph = 'oyna'; g.son = { t: 'renk' }; return S; }
    if (g.ph === 'tek') { if (!R.tk) { cek(g, i, 2); const c = g.et; this.gec(S, c, M); g.ceza = i; } else { g.ceza = -1; this.gec(S, g.et, M); } return S; }
    g.ceza = -1; if (R.cek) { const n = L.length; cek(g, i, 1); const c = g.h[i].at(-1); if (g.h[i].length > n && yasal(g, i).includes(c)) { g.ph = 'cek'; g.ck = c; return S; } return this.gec(S, -1, M); }
    if (R.sakla) return this.gec(S, -1, M);
    if (!yasal(g, i).includes(R.c) || (g.ph === 'cek' && R.c !== g.ck)) return S; g.h[i] = L.filter((c) => c !== R.c); g.y.push(R.c); const k = oku(R.c); g.rk = k.r < 4 ? k.r : R.r ?? 0;
    if (g.h[i].length === 1) { g.ph = 'tek'; g.et = R.c; return S; } if (g.h[i].length) return this.gec(S, R.c, M);
    // el bitti: son kart ceza kartıysa önce o çekilir, sonra puan sayılır
    if (k.v === 12 || k.v === 14) cek(g, adim(S, M), k.v === 12 ? 2 : 4); const kl = g.h.map((h) => h.reduce((a, c) => a + deger(c), 0)), top = kl.reduce((a, b) => a + b, 0); S.sc[i] += top; const oz = { i, top, kl, el: g.el };
    if (S.sc[i] >= g.hed) { S.over = { rank: g.hed ? S.sc.map((_, q) => q).sort((a, b) => S.sc[b] - S.sc[a]) : kl.map((_, q) => q).sort((a, b) => (a === i ? -1 : b === i ? 1 : kl[a] - kl[b])), kl, txt: g.hed ? `${g.el} el sürdü` : `Rakiplerin elinde ${top} puan kaldı` }; g.oz = oz; return S; }
    S.g = { ...dagit(P.length, adim(S, M, 1, g.bas), Math.random), hed: g.hed, z: g.z, el: g.el + 1, oz }; return acilis(S, M);
  },
  skip(S, M) { const g = S.g, i = S.turn, P = M.P; if (M.gone.has(P[i].id)) return this.gec(S, -1, M); if (g.ph === 'renk') return this.rules(S, { r: Math.floor(Math.random() * 4) }, P, M); if (g.ph === 'tek') return this.rules(S, { tk: 0 }, P, M); if (g.ph === 'cek') return this.rules(S, { sakla: 1 }, P, M); this.rules(S, { cek: 1 }, P, M); return S.g.ph === 'cek' ? this.rules(S, { sakla: 1 }, P, M) : S; },
  Game: class extends Masa {
    constructor(st, M) { super(st, M, { oda: ['#2b1f4e', '#0d0a1c'], cuha: ['#3c3480', '#1c1748'], ah: ['#c98a52', '#7c4a26', '#efbd84'] }); this.oynar = 1; this.halka = 0; }
    onYuz(g, c) { onCiz(g, c); } arkaYuz(g) { arkaCiz(g); }
    orta() { return this.dik ? [0.95, -0.35] : [1.35, -0.75]; }
    deste() { const [x, y] = this.orta(); return this.dik ? [x - 2.55, y] : [x - 3.1, y]; }
    // kalabalık el iki sıraya bölünür
    elDiz(L) {
      const n = L.length, es = new Map(this.el.map((e) => [e.c, e])), mx = this.dik ? 8 : 16, iki = n > mx, ust = iki ? Math.floor(n / 2) : 0, gen = this.w2 * 2 - (this.dik ? 2.5 : 6), y0 = this.yer(this.ben)[1] + (this.dik ? 0.75 : 0.1); this.iki = iki; if (this.dik) this.M.H.dgy = Math.round((iki ? 5.8 : 4.6) * this.z);
      this.el = L.map((c, i) => { const s = i < ust, m = s ? ust : n - ust, j = s ? i : i - ust, u = j - (m - 1) / 2, a = Math.min(1.66, gen / Math.max(1, m - 1)), yy = iki ? 0 : Math.min(0.05, 0.42 / Math.max(1, n)), e = es.get(c) || { c, x: this.deste()[0], y: this.deste()[1], r: 0 }; e.tx = u * a; e.ty = y0 + u * u * yy * 0.55 - (s ? 1.3 : 0) - (this.sec === c ? 0.62 : 0); e.tr = u * yy; e.a = a; return e; });
    }
    sira(L) { return [...L].sort((a, b) => { const x = oku(a), y = oku(b); return x.r - y.r || x.v - y.v || a - b; }); }
    load(g) {
      const O = this.g, M = this.M, yeni = !O || O.el !== g.el || (M.S.n > 0 && O.hn !== undefined && 0); this.g = g; this.uc = []; this.yg = null; this.rs = null; this.eksik = -1; this.Y = g.ph === 'oyna' ? yasal(g, M.S.turn) : g.ph === 'cek' ? [g.ck] : []; this.elDiz(this.sira(g.h[this.ben] || []));
      if (M.S.over) return; const de = this.deste(), eski = O && !yeni ? O.h : g.h.map(() => []);
      // yeni gelen kartlar desteden uçar
      M.P.forEach((_, i) => { const E = new Set(eski[i]), Q = g.h[i].filter((c) => !E.has(c)); Q.forEach((c, k) => { const ben = i === this.ben, e = ben && this.el.find((q) => q.c === c), b = ben ? [e?.tx || 0, e?.ty || 0] : this.yanEl(i).slice(0, 2); if (e) e.gizli = 1; else if (!ben) this.yol = (this.yol || 0); this.at({ c: ben ? c : -1, a: de, b, k0: 0.9, k1: ben ? 1.1 : 0.5, ac0: 0, ac1: ben ? 1 : 0, r1: ben ? e?.tr || 0 : 0, dl: (yeni ? (k * M.P.length + i) * 0.045 : k * 0.13) + (yeni && O ? 0.2 : 0), T: 0.28, h: 0.4, bas: () => FX.slide(), son: () => { if (e) { e.gizli = 0; e.x = e.tx; e.y = e.ty; } } }); }); });
      if (yeni && O && g.oz) { this.ozs = 5; this.his(g.oz.i, 1, 3, LAF.bit); FX.good(); }
      const s = g.son, yz = (i, t, c, b = 1.15) => { const [x, y] = i === this.ben ? [0, this.yer(i)[1] - 2] : this.yer(i); this.st.say(x * 0.72, y - 0.3, t, c, b); };
      if (g.ceza >= 0 && g.ceza !== undefined) { yz(g.ceza, 'TEK demedin! +2', '#ffb09a', 0.85); FX.bad(); this.his(g.ceza, 2, 2, LAF.ceza); if (g.ceza === this.ben) titre(60); }
      if (s?.t === 'ek') { yz(s.i, `+${s.n}`, '#ff8a75', 1.8); FX.thunk(); this.st.shake = s.n / 5; this.his(s.i, 3, 2.2, LAF.ekR); if (s.a !== undefined) this.his(s.a, 1, 1.8, LAF.ek); if (s.i === this.ben) titre([40, 30, 40]); } else if (s?.t === 'dur') { yz(s.i, 'Dur!', '#ffd98a', 1.2); FX.bad(); this.his(s.i, 3, 1.6); } else if (s?.t === 'ters') { this.donus = 1; FX.whoosh(); }
    }
    turn(t) {
      this.t = t; const g = this.g, m = t.mine; let dg = null, tip = null; this.oynar = m && (g.ph === 'oyna' || g.ph === 'cek'); this.tekT = 0; this.rs = null;
      if (m && g.ph === 'oyna') { dg = [{ k: 'cek', t: 'Kart çek', v: !this.Y.length }]; if (!this.Y.length) tip = 'Uyan kartın yok, bir kart çek'; else if (this.M.S.n < 5) tip = 'Aynı renk ya da aynı işaret at'; }
      else if (m && g.ph === 'cek') { dg = [{ k: 'oyna', t: 'Hemen at', v: 1 }, { k: 'sakla', t: 'Elinde tut' }]; } else if (m && g.ph === 'renk') { this.rs = { c: -1, t: 0 }; tip = 'Hangi renkle başlayalım?'; } else if (g.ph === 'tek') { this.tekT = this.tekM = 2.4; if (m) FX.turn(); }
      this.M.set({ dg, tip });
    }
    dugme(k) { if (!this.t?.mine || this.M.busy) return; if (k === 'cek') this.M.shoot({ cek: 1 }); else if (k === 'sakla') this.M.shoot({ sakla: 1 }); else this.oyna(this.g.ck); }
    olur(c) { return this.Y.includes(c); }
    neden(c) { const k = oku(c), g = this.g; if (g.ph === 'cek') return 'Yalnız yeni çektiğin kartı atabilirsin'; return k.v === 14 ? `Elinde ${RENK[g.rk][2]} varken +4 atamazsın` : `${RENK[g.rk][2]} ya da aynı işaret olmalı`; }
    oyna(c) { this.sec = -1; if (oku(c).r === 4) { this.rs = { c, t: 0 }; FX.ui(); this.elDiz(this.el.map((e) => e.c)); this.M.set({ tip: 'Yeni rengi seç', dg: null }); return; } this.M.shoot({ c }); }
    renkYer(k) { const a = k * 1.5708 - 2.356, r = 1.42; return [Math.cos(a) * r, this.orta()[1] + Math.sin(a) * r]; }
    down(X, Y) {
      if (this.ozs > 0 && this.ozs < 4.4) { this.ozs = 0; return; } const x = this.st.sx(X), y = this.st.sy(Y), m = this.t?.mine && !this.M.busy; if (!m) return;
      if (this.g.ph === 'tek') { if (Math.hypot(x, y - this.orta()[1]) < 3) { this.tekT = 0; this.M.shoot({ tk: 1 }); } return; }
      if (this.rs) { for (let k = 0; k < 4; k++) { const [a, b] = this.renkYer(k); if (Math.hypot(x - a, y - b) < 1.15) { const c = this.rs.c; this.rs = null; FX.good(); this.M.shoot(c < 0 ? { r: k } : { c, r: k }); return; } } if (this.rs.c >= 0) { this.rs = null; this.turn(this.t); } return; }
      const [dx, dy] = this.deste(); if (this.g.ph === 'oyna' && Math.abs(x - dx) < 1.1 && Math.abs(y - dy) < 1.5) { FX.ui(); this.M.shoot({ cek: 1 }); return; } super.down(X, Y);
    }
    tik(dt) { if (this.ozs > 0) this.ozs -= dt; if (this.rs) this.rs.t += dt; if (this.donus > 0) this.donus = Math.max(0, this.donus - dt * 1.4); this.halka += dt * this.g?.yon * (0.7 + (this.donus || 0) * 5); if (this.tekT > 0 && !this.M.busy) { this.tekT -= dt; if (this.tekT <= 0 && this.t?.mine) this.M.shoot({ tk: 0 }); } }
    egik(k) { return Math.sin(k * 2.7 + 1) * 0.22; }
    play(d) {
      this.M.set({ tip: null, dg: null }); this.rs = null; const i = this.M.S.turn, me = i === this.ben, g = this.g; this.ek = 0.05;
      if (d.c === undefined) { if (d.tk !== undefined) { if (d.tk) { const [x, y] = me ? [0, this.orta()[1]] : this.yer(i); this.st.say(x * 0.72, y - 0.4, 'TEK!', '#ffd23f', me ? 2.6 : 1.7); FX.perfect(); this.st.burst(x, y, 0, 26, [...RENK.map((r) => r[0]), '#fff'], 9, 0.24, 10); this.his(i, 1, 2, LAF.tek); } this.ek = 0.45; } else if (d.r !== undefined) { this.renkSac(d.r); this.ek = 0.5; } else FX.ui(); this.bit = () => this.M.done(d); return; }
      const [ox, oy] = this.orta(), e = this.el.find((q) => q.c === d.c), k = oku(d.c), n = g.y.length, a = me && e ? [e.x, e.y] : this.yanEl(i).slice(0, 2), r1 = this.egik(n), guclu = k.v > 9; if (me && e) { this.el = this.el.filter((q) => q !== e); this.elDiz(this.el.map((q) => q.c)); } this.eksik = me ? -1 : i;
      this.at({ c: d.c, a, b: [ox, oy], r0: me ? 0 : this.yanEl(i)[2], r1, k0: me ? 1.1 : 0.5, k1: 1.12, ac0: me ? 1 : 0, T: guclu ? 0.4 : 0.3, h: guclu ? 1.6 : 0.7, bas: () => FX.whoosh(), son: () => { this.yg = d.c; FX.click(1); if (k.r === 4) this.renkSac(d.r); else if (guclu) { FX.thunk(); this.st.burst(ox, oy, 0, 14, [RENK[k.r][0], '#fff'], 7, 0.2, 9); } if (g.h[i].length === 1) { FX.win(); this.st.shake = 0.8; this.st.burst(ox, oy, 0, 60, [...RENK.map((r) => r[0]), '#fff'], 12, 0.28, 11); this.his(i, 1, 3, LAF.bit); this.M.P.forEach((_, q) => q !== i && this.his(q, 2, 2.6)); } } }); this.ek = k.r === 4 ? 0.55 : g.h[i].length === 1 ? 0.7 : guclu ? 0.22 : 0.08; this.bit = () => { this.eksik = -1; this.M.done(d); };
    }
    renkSac(r) { const [ox, oy] = this.orta(); this.grk = r; FX.good(); this.st.burst(ox, oy, 0, 34, [RENK[r][0], RENK[r][0], '#fff'], 10, 0.26, 9); this.st.say(0, oy - 2.2, RENK[r][2], RENK[r][0] === '#6a4fd6' ? '#b9a8ff' : RENK[r][0], 1.3); }
    ortaCiz(g) {
      const G = this.g, s = this.st, T = this.T, [ox, oy] = this.orta(), [dx, dy] = this.deste(), m = this.t?.mine && !this.M.busy, rk = this.M.busy && this.grk !== undefined && this.yg >= 100 ? this.grk : G.rk;
      // geçerli renk ve oyun yönü: atılan kartın çevresinde dönen oklar
      if (rk < 4) { const c = RENK[rk][0]; g.save(); g.translate(ox, oy); const u = g.createRadialGradient(0, 0, 0.6, 0, 0, 2.5); u.addColorStop(0, c + 'cc'); u.addColorStop(0.7, c + '55'); u.addColorStop(1, c + '00'); g.fillStyle = u; g.beginPath(); g.arc(0, 0, 2.5, 0, 7); g.fill(); g.restore(); }
      const mx = (ox + dx) / 2, rx = this.dik ? 3 : 4, ry = this.dik ? 2.3 : 2.05; g.strokeStyle = g.fillStyle = rk < 4 ? RENK[rk][0] : '#fff'; g.globalAlpha = 0.5 + (this.donus || 0) * 0.5; g.lineWidth = 0.09; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const a0 = this.halka * 0.5 + k * 1.5708, y = G.yon; g.beginPath(); for (let q = 0; q <= 10; q++) { const a = a0 + y * q * 0.075; g.lineTo(mx + Math.cos(a) * rx, oy + Math.sin(a) * ry); } g.stroke(); const a = a0 + y * 0.86, tx = -Math.sin(a) * rx * y, ty = Math.cos(a) * ry * y, l = Math.hypot(tx, ty); g.save(); g.translate(mx + Math.cos(a) * rx, oy + Math.sin(a) * ry); g.rotate(Math.atan2(ty / l, tx / l)); g.beginPath(); g.moveTo(0.22, 0); g.lineTo(-0.16, -0.2); g.lineTo(-0.16, 0.2); g.fill(); g.restore(); } g.globalAlpha = 1;
      const dn = Math.min(6, Math.ceil(G.d.length / 14)); for (let k = 0; k < dn; k++) this.kart(g, -1, dx - k * 0.04, dy - k * 0.05, -0.05, 1, 0); if (!dn) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 0.06; g.beginPath(); g.roundRect(dx - W / 2, dy - H / 2, W, H, 0.26); g.stroke(); }
      if (m && G.ph === 'oyna' && !this.Y.length) { g.strokeStyle = `rgba(255,220,90,${0.65 + Math.sin(T * 6) * 0.35})`; g.lineWidth = 0.12; g.beginPath(); g.roundRect(dx - W / 2 - 0.3, dy - H / 2 - 0.38, W + 0.3, H + 0.4, 0.3); g.stroke(); }
      const L = [...G.y]; if (this.yg !== null && this.yg !== undefined && L.at(-1) !== this.yg) L.push(this.yg); L.slice(-6).forEach((c, k, A) => { const q = L.length - A.length + k; this.kart(g, c, ox, oy, this.egik(q), 1.12, 1); });
      const uc = {}; for (const o of this.uc) if (o.c < 0) uc[o.b.join()] = (uc[o.b.join()] || 0) + 1;
      this.M.P.forEach((_, i) => { const k = this.kol(i); if (!k) return; const [x, y] = this.yanEl(i), n = Math.max(0, G.h[i].length - (this.eksik === i ? 1 : 0) - (uc[[x, y].join()] || 0)); this.elOteki(g, i, n); if (!n) return; const X = k === 2 ? x + Math.min(1.3, n * 0.21) + 0.75 : x, Y = k === 2 ? y : y + 1.62, tk = n === 1; g.fillStyle = tk ? '#ff4a3d' : 'rgba(12,12,30,.86)'; g.beginPath(); g.arc(X, Y, 0.4 + (tk ? Math.sin(T * 8) * 0.05 : 0), 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 0.46px ${YZ}`; g.fillText(n, X, Y + 0.17); }); void s;
    }
    draw(g) {
      super.draw(g); if (!this.g) return; const T = this.T, oy = this.orta()[1], s = this.st;
      if (this.rs) { const u = Math.min(1, this.rs.t * 6); g.globalAlpha = u; g.fillStyle = 'rgba(8,8,24,.72)'; g.beginPath(); g.arc(0, oy, 3.15, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { const [x, y] = this.renkYer(k), b = u * (1 + Math.sin(T * 4 + k * 1.5) * 0.03); g.fillStyle = RENK[k][1]; g.beginPath(); g.arc(x, y + 0.08, 0.98 * b, 0, 7); g.fill(); g.fillStyle = RENK[k][0]; g.beginPath(); g.arc(x, y, 0.98 * b, 0, 7); g.fill(); g.fillStyle = '#fff6e2'; sekil(g, k, x, y, 0.42); } g.globalAlpha = 1; }
      if (this.g.ph === 'tek' && this.tekT > 0 && !this.M.busy) { const m = this.t?.mine, u = this.tekT / this.tekM; if (m) { const b = 1 + Math.sin(T * 14) * 0.05; g.fillStyle = 'rgba(8,8,24,.55)'; g.beginPath(); g.arc(0, oy, 2.75, 0, 7); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 0.26; g.lineCap = 'round'; g.beginPath(); g.arc(0, oy, 2.5, -1.571, -1.571 + u * 6.283); g.stroke(); g.save(); g.translate(0, oy); g.scale(b, b); g.fillStyle = '#a81f2b'; g.beginPath(); g.arc(0, 0.16, 2.05, 0, 7); g.fill(); g.fillStyle = '#ff4a3d'; g.beginPath(); g.arc(0, 0, 2.05, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 1.5px ${YZ}`; g.fillText('TEK!', 0, 0.42); g.font = `700 0.48px ${YZ}`; g.fillText('Hemen dokun', 0, 1.12); g.restore(); } }
      const o = this.g.oz; if (this.ozs > 0 && o && !this.M.S.over) { const P = this.M.P, S = this.M.S, a = Math.min(1, this.ozs * 3, (5 - this.ozs) * 4), w = Math.min(this.w2 * 2 - 0.8, 8.8), h = 1.7 + P.length * 1.05, x0 = -w / 2, y0 = oy - h / 2, yz = (t, x, y, b, c = '#fff', al = 'left') => { g.font = `700 ${b}px ${YZ}`; g.textAlign = al; g.fillStyle = c; g.fillText(t, x, y); }; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,8,30,.95)'; g.beginPath(); g.roundRect(x0, y0, w, h, 0.5); g.fill(); yz(`${P[o.i].n} bitirdi: +${o.top}`, 0, y0 + 0.92, 0.62, '#ffd98a', 'center'); P.forEach((p, i) => { const y = y0 + 1.32 + i * 1.05; g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.roundRect(x0 + 0.25, y, w - 0.5, 0.92, 0.28); g.fill(); g.fillStyle = p.c; g.beginPath(); g.arc(x0 + 0.7, y + 0.46, 0.18, 0, 7); g.fill(); yz(p.n, x0 + 1.1, y + 0.62, 0.46); yz(`${S.sc[i]} / ${this.g.hed}`, x0 + w - 0.55, y + 0.62, 0.48, '#8dffb4', 'right'); }); g.restore(); } void s;
    }
    idle() { super.idle(); this.rs = null; }
    bot() {
      if (this.ozs > 0.3 || this.uc.length > 3) { setTimeout(() => !this.M.dead && this.t?.bot && !this.M.busy && this.M.owner && this.bot(), 200); return; } const g = this.g, i = this.t.idx, z = g.z ?? 1, L = g.h[i], say = [0, 1, 2, 3].map((r) => L.filter((c) => oku(c).r === r).length), enk = say.indexOf(Math.max(...say));
      if (g.ph === 'renk') return this.M.shoot({ r: enk }); if (g.ph === 'tek') { const ok = Math.random() < [0.6, 0.85, 0.97][z]; setTimeout(() => !this.M.dead && this.g.ph === 'tek' && !this.M.busy && this.M.shoot({ tk: ok ? 1 : 0 }), ok ? 250 : 1300); return undefined; }
      const Y = g.ph === 'cek' ? [g.ck] : yasal(g, i); if (!Y.length) return this.M.shoot({ cek: 1 }); const sr = g.h[(i + g.yon + g.h.length) % g.h.length].length; let b = Y[0], m = -99; for (const c of Y) { const k = oku(c); let v = Math.random() * [6, 2, 0.6][z]; if (z) { v += k.r < 4 ? say[k.r] * 0.6 + deger(c) * 0.06 : -5 + (L.length < 4 ? 4 : 0); if (sr < 3 && (k.v === 10 || k.v === 12 || k.v === 14 || k.v === 11)) v += 6; if (k.v === 13 && L.length === 2) v += 5; } if (v > m) { m = v; b = c; } } return this.M.shoot(oku(b).r === 4 ? { c: b, r: L.length > 1 ? enk : 0 } : { c: b });
    }
  },
};
