// Kızma Birader: altı at, çık, dolan, eve gir. Üstüne gelen piyonunu evine yollar. 2-4 kişi.
// Klasik kural: 40 kare, çıkmak için 6, sahada piyon yokken üç deneme, 6 bir daha attırır, eve tam sayıyla girilir, çıkış karesi boşaltılır.
import { layer, clamp } from '../stage2.js';
import { FX } from '../sfx.js';
import { ahsap, kisi } from '../okey/masa.js';
import { balonUst, kimlik } from '../okey/karsi.js';
import { titre } from '../../../parti/ayar.js';
import { piyon, zar } from './kose.js';
const YZ = '"Outfit Variable",sans-serif', RNK = ['#ff5a5f', '#3d9bff', '#ffc22e', '#3ecf7a'];
const don = ([x, y], q) => { for (let i = 0; i < ((q % 4) + 4) % 4; i++) [x, y] = [-y, x]; return [x, y]; };
const KOL = [[-5, -1], [-4, -1], [-3, -1], [-2, -1], [-1, -1], [-1, -2], [-1, -3], [-1, -4], [-1, -5], [0, -5]];
const YOL = Array.from({ length: 40 }, (_, i) => don(KOL[i % 10], Math.floor(i / 10)));
const koltuk = (n) => (n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, n)), kare = (g, i, p) => (g.kol[i] * 10 + p) % 40;
const bosluk = (g, i) => g.ps[i].some((p) => p > 39 && [1, 2, 3].some((k) => p + k < 44 && !g.ps[i].includes(p + k)));
// sahada oynayacak piyon yoksa üç deneme
const hak = (g, i) => (g.ps[i].some((p) => p >= 0 && p < 40) || bosluk(g, i) ? 1 : 3);
export const gidis = (g, i, z) => {
  const L = g.ps[i], ev = L.some((p) => p < 0), dolu = L.includes(0); if (z === 6 && ev && !dolu) return [{ k: L.indexOf(-1), a: -1, b: 0 }];
  const Y = []; L.forEach((p, k) => { if (p < 0) return; const b = p + z; if (b > 43 || L.includes(b)) return; Y.push({ k, a: p, b }); }); const c = ev && dolu && Y.find((y) => y.a === 0); return c ? [c] : Y;
};
const kurban = (g, i, b) => { if (b > 39) return null; const h = kare(g, i, b); for (let j = 0; j < g.ps.length; j++) if (j !== i) { const k = g.ps[j].findIndex((p) => p >= 0 && p < 40 && kare(g, j, p) === h); if (k >= 0) return [j, k]; } return null; };
const ilerleme = (g, i) => g.ps[i].reduce((a, p) => a + (p < 0 ? 0 : p + 1), 0);
const LAF = { kir: ['Kızma birader!', 'Hadi evine!', 'Güle güle!', 'Çarptım, pardon!'], kirR: ['Kızdım işte!', 'Olamaz ya!', 'Bunu unutmam!'], alti: ['Altı! Bir daha!', 'Şansım açıldı!'], ev: ['Yuvaya döndüm!', 'Bir tane daha!'], cik: ['Açılın, geliyorum!'], yok: ['Bu zar bozuk!', 'Altı gelmiyor!'] };
export const kizma = {
  flat: 1, sessiz: 1, time: 20, hiz: 450, late: 9, renk: RNK,
  init: (n, seed, o) => { const hz = (o?.k || 'h') === 'h', pn = hz ? 2 : 4, g = { kol: koltuk(n), pn, ps: Array.from({ length: n }, () => Array.from({ length: pn }, (_, k) => (hz && !k ? 0 : -1))), z: 0, ph: 'zar', z2: o?.z ?? 1 }; g.hak = hak(g, (seed || 0) % n); return g; },
  info: () => '', scoreText: (S, i) => `${S.g.ps[i].filter((p) => p > 39).length} / ${S.g.pn}`,
  sonraki(S, M) { const n = S.g.ps.length; let i = S.turn; for (let t = 0; t < n; t++) { i = (i + 1) % n; if (!M?.gone?.has(M.P[i].id)) break; } S.turn = i; S.g.ph = 'zar'; S.g.hak = hak(S.g, i); return S; },
  rules(S, R, P, M) {
    const g = S.g, i = S.turn;
    if (g.ph === 'zar') { const z = R.z; if (!(z >= 1 && z <= 6)) return S; g.z = z; if (gidis(g, i, z).length) { g.ph = 'sec'; return S; } if (z === 6) { g.hak = 1; return S; } if (g.hak > 1) { g.hak--; return S; } return this.sonraki(S, M); }
    const y = gidis(g, i, g.z).find((q) => q.k === R.k); if (!y) return S; const v = kurban(g, i, y.b); if (v) g.ps[v[0]][v[1]] = -1; g.ps[i][y.k] = y.b;
    if (g.ps[i].every((p) => p > 39)) { S.sc = g.ps.map((L) => L.filter((p) => p > 39).length); S.over = { rank: g.ps.map((_, q) => q).sort((a, b) => (a === i ? -1 : b === i ? 1 : ilerleme(g, b) - ilerleme(g, a))), txt: 'Bütün piyonlarını eve soktu' }; g.ph = 'zar'; return S; }
    if (g.z === 6) { g.ph = 'zar'; g.hak = 1; return S; } return this.sonraki(S, M);
  },
  skip(S, M) { const g = S.g, i = S.turn; if (M.gone.has(M.P[i].id)) return this.sonraki(S, M); if (g.ph === 'zar') this.rules(S, { z: 1 + Math.floor(Math.random() * 6) }, M.P, M); if (S.g.ph === 'sec' && S.turn === i) this.rules(S, { k: gidis(g, i, g.z)[0].k }, M.P, M); return S; },
  Game: class {
    constructor(st, M) { this.st = st; this.M = M; this.T = 0; this.ben = Math.max(0, M.P.findIndex((p) => (M.room ? p.id === M.me : p.kind !== 'bot'))); this.ruh = M.P.map(() => ({ r: 0, t: 0, b: null })); this.zr = { z: 6, t: 9 }; st.draw = (g) => this.draw(g); st.onResize = () => { this.res = 0; this.fit(); }; this.fit(); }
    fit() { const s = this.st, d = (this.dik = s.H >= s.W), bo = 11.9, z = (this.z = d ? Math.min(s.W / bo, (s.H - 250) / bo) : Math.min((s.W - s.pay - 90) / bo, (s.H - 10) / bo)), ust = 104, cy = d ? ust + Math.max(0, (s.H - ust - 150 - bo * z) * 0.45) + (bo / 2) * z : s.H / 2; this.ky = d ? 0 : 1.4; s.aim(d ? 0 : this.ky - s.pay / 2 / z, (s.H / 2 - cy) / z, z, 0); const alt = d ? s.H - cy - (bo / 2) * z : 0; this.zy = d ? [0, bo / 2 + Math.max(1.15, (alt - 74) / z / 2)] : [bo / 2 + 1.5, 0]; this.M.H.dgy = d ? 16 : 14; }
    yon(p) { return don(p, 3 - (this.g?.kol[this.ben] ?? 0)); }
    ped(kol, k) { const u = 1.38, L = this.g.pn === 2 ? [[-u, u], [u, -u]] : [[-u, -u], [u, -u], [-u, u], [u, u]], [x, y] = L[k]; return this.yon(don([-3.5 + x, -3.5 + y], kol)); }
    yer(i, p, k) { const c = this.g.kol[i]; if (p < 0) return this.ped(c, k); if (p > 39) return this.yon(don([-4 + (p - 40), 0], c)); return this.yon(YOL[(c * 10 + p) % 40]); }
    load(g) { this.g = g; this.yy = null; this.uc = null; this.tp = g.ps.flatMap((L, i) => L.map((p, k) => { const [x, y] = this.yer(i, p, k); return { i, k, p, x, y, z: 0, r: 0, b: 1 }; })); const o = this.M.S.over; if (o) this.M.P.forEach((_, i) => this.his(i, i === o.rank[0] ? 1 : 2, 0, 99)); }
    his(i, r, laf, sn = 2) { const q = this.ruh[i]; q.r = r; q.t = sn; if (laf && this.M.P[i].kind === 'bot' && Math.random() < 0.7) { const L = LAF[laf]; q.b = { t: L[Math.floor(Math.random() * L.length)], a: 0, s: 2 }; } }
    turn(t) { this.t = t; const g = this.g, m = t.mine; this.Y = g.ph === 'sec' ? gidis(g, t.idx, g.z) : []; clearTimeout(this.ot); let tip = null; if (m && g.ph === 'sec') { if (this.Y.length === 1) { const n = this.M.S.n; this.ot = setTimeout(() => !this.M.dead && !this.M.busy && this.M.S.n === n && this.M.shoot({ k: this.Y[0].k }), 420); } else tip = 'Hangi piyon gitsin? Dokun'; } this.M.set({ dg: m && g.ph === 'zar' ? [{ k: 'zar', t: g.hak > 1 ? `Zar at · ${g.hak} hakkın var` : g.z === 6 && this.eskiT === t.idx ? 'Altı geldi, bir daha at' : 'Zar at', v: 1 }] : null, tip }); this.eskiT = t.idx; }
    idle() { this.t = null; this.Y = []; this.M.set({ dg: null, tip: null }); } cancel() { clearTimeout(this.ot); }
    dugme() { if (this.t?.mine && !this.M.busy && this.g.ph === 'zar') this.at(); }
    at() { this.M.shoot({ z: 1 + Math.floor(Math.random() * 6) }); }
    down(X, Y) { if (!this.t?.mine || this.M.busy) return; const x = this.st.sx(X), y = this.st.sy(Y); if (this.g.ph === 'zar') { if (Math.hypot(x - this.zy[0], y - this.zy[1]) < 1.7) this.at(); return; } let b = null, m = 1.15; for (const q of this.Y) for (const p of [q.a, q.b]) { const [a, c] = this.yer(this.t.idx, p, q.k), d = Math.hypot(a - x, c - 0.2 - y); if (d < m) { m = d; b = q; } } if (b) { clearTimeout(this.ot); this.M.shoot({ k: b.k }); } else FX.ui(); }
    play(d) {
      this.M.set({ dg: null, tip: null }); const i = this.M.S.turn, g = this.g; if (d.z) { this.zr = { z: d.z, t: 0 }; FX.knock(0.8); [200, 380, 560].forEach((x) => setTimeout(() => FX.knock(0.5), x)); const Y = gidis(g, i, d.z).length; this.son(0.95 + (Y ? 0 : 0.35), d); setTimeout(() => { if (this.M.dead) return; if (d.z === 6) { FX.good(); this.his(i, 1, 'alti', 1.6); this.st.burst(...this.zy, 0, 16, [this.M.P[i].c, '#fff', '#ffd23f'], 6, 0.18, 9); } else if (!Y) { if (g.hak < 2) { this.st.say(this.zy[0] * 0.8, this.zy[1] - 1.6, g.ps[i].every((p) => p < 0) ? 'Altı gelmedi' : 'Oynayacak yer yok', '#ffd98a', 0.72); FX.bad(); } this.his(i, 3, g.hak < 2 ? 'yok' : 0, 1.3); } }, 700); return; }
      const y = gidis(g, i, g.z).find((q) => q.k === d.k); if (!y) { this.son(0.1, d); return; } const t = this.tp.find((q) => q.i === i && q.k === y.k), L = []; if (y.a < 0) { L.push(0); this.his(i, 1, 'cik', 1.4); } else for (let p = y.a + 1; p <= y.b; p++) L.push(p); this.yy = { t, L, k: 0, u: 0, x: t.x, y: t.y, v: kurban(g, i, y.b), d, ev: y.b > 39 };
    }
    son(sn, d) { this.bek = { t: sn, d }; }
    vardi(q) {
      const i = q.t.i, s = this.st, P = this.M.P, [x, y] = [q.t.x, q.t.y]; let sn = 0.12; if (q.v) { const [j, k] = q.v, t = this.tp.find((a) => a.i === j && a.k === k), [ex, ey] = this.ped(this.g.kol[j], k); this.uc = { t, a: [x, y], b: [ex, ey], u: 0 }; FX.boom(); titre(j === this.ben || i === this.ben ? [50, 30, 70] : 20); s.shake = 0.9; s.burst(x, y, 0, 26, [P[j].c, '#fff', '#ffd23f'], 8, 0.22, 10); s.say(clamp(x, -2.4, 2.4), y - 1.3, 'Kızma birader!', '#ffd23f', 0.95); this.his(i, 1, 'kir', 2.6); this.his(j, Math.random() < 0.5 ? 3 : 2, 'kirR', 2.8); sn = 1.05; }
      else if (q.ev) { FX.perfect(); s.burst(x, y, 0, 24, [P[i].c, '#fff', '#ffd23f'], 7, 0.2, 9); this.his(i, 1, 'ev', 2); sn = 0.4; } this.son(sn, q.d);
    }
    update(dt) {
      this.T += dt; this.zr.t += dt; for (const q of this.ruh) { if ((q.t -= dt) <= 0) q.r = 0; if (q.b && (q.b.a += dt) > q.b.s) q.b = null; }
      const y = this.yy; if (y) { const T = y.L[0] === 0 && y.L.length === 1 ? 0.42 : y.L.length > 4 ? 0.15 : 0.18; y.u += dt / T; const [a, b] = this.yer(y.t.i, y.L[y.k], y.t.k), e = clamp(y.u, 0, 1); y.t.x = y.x + (a - y.x) * e; y.t.y = y.y + (b - y.y) * e; y.t.z = Math.sin(e * 3.14) * (T > 0.3 ? 1.4 : 0.42); y.t.b = 1 + Math.sin(e * 3.14) * 0.1; if (y.u >= 1) { y.t.p = y.L[y.k]; y.t.z = 0; y.t.b = 1; y.x = a; y.y = b; y.u = 0; FX.nota(Math.min(10, y.k)); if (++y.k >= y.L.length) { this.yy = null; this.vardi(y); } } }
      const u = this.uc; if (u) { u.u += dt / 0.85; const e = clamp(u.u, 0, 1), v = e * e * (3 - 2 * e); u.t.x = u.a[0] + (u.b[0] - u.a[0]) * v; u.t.y = u.a[1] + (u.b[1] - u.a[1]) * v; u.t.z = Math.sin(e * 3.14) * 3; u.t.r = e * 12.57; u.t.b = 1 + Math.sin(e * 3.14) * 0.5; if (e >= 1) { u.t.r = 0; u.t.b = 1; u.t.z = 0; this.uc = null; FX.thunk(); this.st.smoke(u.b[0], u.b[1] + 0.3, 6, ['#fff', '#e8dcc6'], 0.3, 0.6, 2, -1); } }
      if (this.bek && (this.bek.t -= dt) <= 0) { const d = this.bek.d; this.bek = null; this.M.done(d); }
    }
    hazirla() {
      const s = this.st, w = s.W / this.z + 1, h = s.H / this.z + 1, Q = Math.min(110, this.z * 2), P = this.M.P, rk = (c) => { const i = this.g.kol.indexOf(c); return i >= 0 ? P[i].c : '#8d93a8'; }, acik = (c, k) => { const n = parseInt(c.slice(1), 16), f = (q) => Math.round(((n >> q) & 255) * k + 255 * (1 - k)); return `rgb(${f(16)},${f(8)},${f(0)})`; }, koyu = (c, k) => { const n = parseInt(c.slice(1), 16), f = (q) => Math.round(((n >> q) & 255) * k); return `rgb(${f(16)},${f(8)},${f(0)})`; };
      s.temizle(); s.gok('#12324a'); s.katman('zemin', layer(w * 26, h * 26, (g, W, H) => { const u = g.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H / 2, Math.max(W, H) * 0.7); u.addColorStop(0, '#2f7fa3'); u.addColorStop(1, '#0f2a42'); g.fillStyle = u; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.045)'; for (let y = 0; y < H; y += 34) for (let x = (y / 34) % 2 ? 17 : 0; x < W; x += 34) { g.save(); g.translate(x, y); g.rotate(0.785); g.fillRect(-7, -7, 14, 14); g.restore(); } }), s.want.x - w / 2, s.want.y - h / 2, w, h);
      s.katman('tahta', layer(12.6 * Q, 12.6 * Q, (g) => {
        g.scale(Q, Q); g.translate(6.3, 6.3); const rr = (x, y, a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); }, da = (x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
        g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 0.35 * Q; g.shadowOffsetY = 0.16 * Q; rr(-5.92, -5.92, 11.84, 11.84, 0.75, '#6f3e20'); g.restore(); g.save(); g.beginPath(); g.roundRect(-5.92, -5.92, 11.84, 11.84, 0.75); g.clip(); ahsap(g, -5.92, -5.92, 11.84, 11.84, ['#b87a45', '#7c4a26', '#e0b077'], 5); g.restore(); rr(-5.6, -5.55, 11.2, 11.2, 0.5, 'rgba(60,25,5,.55)'); rr(-5.6, -5.6, 11.2, 11.2, 0.5, '#fff3da');
        for (let c = 0; c < 4; c++) { const [x, y] = this.yon(don([-3.5, -3.5], c)), r = rk(c); rr(x - 1.95, y - 1.9, 3.9, 3.9, 0.6, koyu(r, 0.72)); rr(x - 1.95, y - 1.98, 3.9, 3.9, 0.6, r); rr(x - 1.75, y - 1.78, 3.5, 3.5, 0.5, acik(r, 0.8)); for (let k = 0; k < this.g.pn; k++) { const [a, b] = this.ped(c, k); da(a, b + 0.05, 0.5, koyu(r, 0.6)); da(a, b, 0.48, '#fff8ea'); da(a, b, 0.36, acik(r, 0.45)); } da(x, y + 0.06, 1.16, koyu(r, 0.6)); da(x, y, 1.14, '#fff8ea'); da(x, y, 1.02, acik(r, 0.4)); }
        // yol çizgisi ve kareler
        g.strokeStyle = '#e3cfa6'; g.lineWidth = 0.24; g.lineJoin = 'round'; g.beginPath(); YOL.forEach((p, i) => { const [x, y] = this.yon(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.stroke();
        YOL.forEach((p, i) => { const [x, y] = this.yon(p), b = i % 10 === 0, r = b ? rk(i / 10) : '#fffdf6'; da(x, y + 0.06, 0.45, b ? koyu(r, 0.65) : '#d9c294'); da(x, y, 0.45, r); if (b) { const [a, c] = this.yon(don([1, 0], i / 10)); g.save(); g.translate(x, y); g.rotate(Math.atan2(c, a)); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0.27, 0); g.lineTo(-0.02, -0.25); g.lineTo(-0.02, -0.1); g.lineTo(-0.25, -0.1); g.lineTo(-0.25, 0.1); g.lineTo(-0.02, 0.1); g.lineTo(-0.02, 0.25); g.fill(); g.restore(); } else { g.strokeStyle = 'rgba(180,140,80,.35)'; g.lineWidth = 0.035; g.beginPath(); g.arc(x, y, 0.35, 0, 7); g.stroke(); } });
        for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) { const [x, y] = this.yon(don([-4 + k, 0], c)), r = rk(c); da(x, y + 0.06, 0.43, koyu(r, 0.65)); da(x, y, 0.43, r); da(x, y, 0.31, acik(r, 0.55)); }
        da(0, 0.05, 0.46, '#c9a96a'); da(0, 0, 0.45, '#ffd257'); g.fillStyle = '#fff8ea'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283 - 1.571, q = k % 2 ? 0.13 : 0.31; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill();
      }), -6.3, -6.3, 12.6, 12.6); this.res = 1;
    }
    kafa(g, i) { // evin ortasında oturan oyuncu
      const s = this.st, p = this.M.P[i], q = this.ruh[i], [x, y] = this.yon(don([-3.5, -3.5], this.g.kol[i])), on = i === this.M.S.turn && !this.M.S.over, T = this.T, r = q.r || (on ? 4 : 0), gz = (T * 0.31 + i * 0.37) % 1 > 0.035 ? 1 : 0, zip = r === 1 ? Math.abs(Math.sin(T * 9)) * 0.1 : 0; if (this.M.gone.has(p.id)) return;
      if (on) { g.strokeStyle = `rgba(255,255,255,${0.75 + Math.sin(T * 6) * 0.25})`; g.lineWidth = 0.13; g.beginPath(); g.arc(x, y, 1.14 + Math.sin(T * 6) * 0.03, 0, 7); g.stroke(); } g.save(); g.beginPath(); g.arc(x, y, 1.02, 0, 7); g.clip(); g.translate(x, y + 0.83 - zip); g.rotate(r === 1 ? Math.sin(T * 9) * 0.06 : r === 3 ? Math.sin(T * 40) * 0.02 : 0); const n = kimlik(p.n); s.kopya(`kz${n}${p.c}${gz}${r}`, 2.3, 3.6, (h) => { h.scale(0.98, 0.98); kisi(h, n, p.c, gz, r); }); g.restore();
      g.save(); g.translate(x, y + 1.02); g.font = `700 0.4px ${YZ}`; g.textAlign = 'center'; const w = Math.min(2.5, g.measureText(p.n).width + 0.4); g.fillStyle = 'rgba(14,18,36,.86)'; g.beginPath(); g.roundRect(-w / 2, -0.26, w, 0.54, 0.27); g.fill(); g.fillStyle = on ? '#ffd23f' : '#fff'; g.fillText(p.n, 0, 0.14, 2.2); g.restore();
    }
    draw(g) {
      if (!this.g) return; if (!this.res) { this.fit(); this.hazirla(); if (this.g) this.load(this.g); } const s = this.st, T = this.T, P = this.M.P, S = this.M.S, m = this.t?.mine && !this.M.busy; s.world(1); P.forEach((_, i) => this.kafa(g, i));
      if (m && this.g.ph === 'sec') for (const q of this.Y) { const [x, y] = this.yer(this.t.idx, q.b, q.k), v = kurban(this.g, this.t.idx, q.b); g.strokeStyle = v ? '#ff3b30' : P[this.t.idx].c; g.lineWidth = 0.1; g.setLineDash([0.22, 0.14]); g.lineDashOffset = -T * 0.8; g.beginPath(); g.arc(x, y, 0.56, 0, 7); g.stroke(); g.setLineDash([]); }
      const L = [...this.tp].sort((a, b) => (this.uc?.t === a ? 1 : this.uc?.t === b ? -1 : a.y - b.y)); for (const t of L) { const p = P[t.i], ok = m && this.g.ph === 'sec' && this.Y.some((q) => q.k === t.k) && t.i === this.t.idx, zp = ok ? Math.abs(Math.sin(T * 6)) * 0.22 : t.p > 39 && S.over ? Math.abs(Math.sin(T * 7 + t.k)) * 0.2 : 0, r = this.uc?.t === t ? 2 : t.p > 39 ? 1 : 0; if (this.M.gone.has(p.id) && t.p < 0) continue; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(t.x, t.y + 0.3, 0.36, 0.14, 0, 0, 7); g.fill(); if (ok) { g.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(T * 7) * 0.3})`; g.beginPath(); g.arc(t.x, t.y, 0.52, 0, 7); g.fill(); } g.save(); g.translate(t.x, t.y - 0.05 - t.z - zp); if (t.r) g.rotate(t.r); g.scale(t.b, t.b); const n = kimlik(p.n); s.kopya(`kp${n}${p.c}${r}`, 1.2, 1.9, (c) => { c.scale(1.72, 1.72); piyon(c, n, p.c, r); }); g.restore(); }
      this.zarCiz(g); P.forEach((p, i) => { const q = this.ruh[i]; if (!q.b) return; const [x, y] = this.yon(don([-3.5, -3.5], this.g.kol[i])); balonUst(g, s, x, y - 1.25, 0.52, q.b.t, Math.min(1, q.b.a * 7) * Math.min(1, (q.b.s - q.b.a) * 6)); }); s.drawParts();
    }
    zarCiz(g) { const z = this.zr, u = clamp(z.t / 0.7, 0, 1), e = 1 - (1 - u) ** 2, [X, Y] = this.zy, T = this.T, sr = this.M.S.turn, m = this.t?.mine && !this.M.busy && this.g.ph === 'zar', n = u < 0.85 ? 1 + ((Math.floor(z.t * 18) * 5 + 2) % 6) : z.z, x = X + (1 - e) * 2.2, y = Y - Math.abs(Math.cos(u * 7.8)) * (1 - u) * 1.6 - (m ? Math.abs(Math.sin(T * 4)) * 0.14 : 0), b = 1.7 * (m ? 1 + Math.sin(T * 4) * 0.03 : 1); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, Y + 0.78, 0.82, 0.24, 0, 0, 7); g.fill(); if (!this.M.S.over) { g.strokeStyle = this.M.P[sr].c; g.lineWidth = 0.12; g.beginPath(); g.arc(X, Y, 1.22, 0, 7); g.stroke(); } g.save(); g.translate(x, y); g.rotate((1 - e) * 10 + 0.08); g.scale(b, b); g.scale(0.6, 0.6); this.st.kopya('kzr' + n, 1.7, 1.7, (c) => { c.scale(1 / 0.6, 1 / 0.6); zar(c, n); }); g.restore(); }
    bot() {
      const g = this.g, i = this.t.idx; if (g.ph === 'zar') { this.at(); return; } const Y = this.Y, z = g.z2, teh = (p) => { if (p < 0 || p > 39) return 0; const h = kare(g, i, p); let r = 0; g.ps.forEach((L, j) => { if (j !== i) L.forEach((q) => { if (q < 0 || q > 39) return; const f = (h - kare(g, j, q) + 40) % 40; if (f > 0 && f < 7 && q + f < 40) r += 1; }); }); return r; }; let b = Y[0], m = -99; for (const y of Y) { const v0 = kurban(g, i, y.b); let v = Math.random() * [9, 2, 0.5][z]; if (z) { if (v0) v += 9 + g.ps[v0[0]][v0[1]] * 0.25; if (y.b > 39 && y.a < 40) v += 7; if (y.a > 39) v -= 2; v += (teh(y.a) - teh(y.b)) * (2 + y.a * 0.12) + y.b * 0.04; } if (v > m) { m = v; b = y; } } this.M.shoot({ k: b.k });
    }
    party() { return [0, 0, 0]; } dispose() { clearTimeout(this.ot); }
  },
};
