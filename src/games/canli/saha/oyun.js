// Halı Saha'nın ekranı ve ağı. Kurucunun telefonu hakemdir. Herkes kendi oyuncusunu ve kendi vuruşunu beklemeden oynatır,
// yerini ve vurduğu topu hakeme bildirir; ötekiler ve top hakemin son görüntüsüne yumuşakça uyar.
import { clamp, lerp } from '../../masa/stage2.js';
import { FX } from '../../masa/sfx.js';
import { adim, bos, bot, diz, DT, kur, R, B, DER } from './cekirdek.js';
import { SAHA, zemin } from './zemin.js';
export const TK = ['#ff4d57', '#2f86ff'];
const r2 = (v) => Math.round(v * 100) / 100;
export default class {
  constructor(st, o) {
    this.st = st; this.o = o; this.net = o.room; this.P = o.P; this.ben = o.ben; this.k = this.ben % 2; this.mac = 0; this.sn = 0; this.gs = 0; this.uz = {}; this.vk = 0; this.vkS = {}; this.H = {}; this.iz = []; this.kn = 0; this.el = { x: 0, y: 0 }; this.basik = 0; this.don = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    st.draw = (g) => this.ciz(g); st.onResize = () => { this.im = null; this.kamera(0); }; this.sifir(); this.kamera(0); this.hud({ say: 1 });
  }
  get hakem() { return !this.net || this.net.isHost; }
  hud(x = {}) { const S = this.S; this.o.hud({ sc: S.sc, t: Math.ceil(S.t), alt: S.altin, ...x }); }
  sifir() { const o = this.o; this.S = kur(o.n, { sure: o.sure, zemin: o.zemin, basla: (o.seed + this.mac) % 2 }); this.G = this.S.p.map(bos); this.H = {}; this.vkS = {}; this.acc = 0; this.gt = 0; this.ts = 9; if (o.guc) { const p = this.S.p[this.ben]; p.h = 1 + (o.guc.hiz || 0) * 0.018; p.s = 1 + (o.guc.sut || 0) * 0.025; } if (o.lig !== undefined) for (const p of this.S.p) if (p.k !== this.k) { p.h = 0.8 + this.z() * 0.24; p.s = 0.86 + this.z() * 0.2; } }
  z() { return this.o.lig === undefined ? 0.55 : this.o.lig / 11; }
  zor(p) { return this.o.lig === undefined ? 0.62 : p.k === this.k ? 0.6 : 0.04 + this.z() * 0.94; }
  // koltuk değişti: gidenin yerine bilgisayar, gelene bilgisayarın yeri
  koltuk(P, ben) { this.P = P; if (ben >= 0 && ben !== this.ben) { this.ben = ben; this.k = ben % 2; this.im = null; } P.forEach((p, i) => { if (p.bot) { delete this.uz[i]; } }); this.hud(); }
  // ---- giriş: yön ekrana göredir, sahaya çevrilir
  yon(x, y) { this.el = { x, y }; } vur(v) { if (v && !this.basik) this.kn++; this.basik = v ? 1 : 0; }
  // ---- görüş
  aci() { return (this.dik ? -Math.PI / 2 : 0) + (this.k ? Math.PI : 0); }
  cev(x, y) { const a = this.a, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
  kamera(k) {
    const s = this.st, S = this.S; const dik = s.H > s.W * 1.05; if (dik !== this.dik || this.a === undefined) { this.dik = dik; this.im = null; } this.a = this.aci(); const L = S.X + DER + 0.5;
    if (dik) { const z = Math.min(s.W / (2 * (S.Y + 1.2)), 24), [, ty] = this.cev(S.top.x, S.top.y), me = S.p[this.ben], [, py] = this.cev(me.x, me.y), u = -L + (s.H / 2 - 76) / z, a = L - (s.H / 2 - Math.min(210, s.H * 0.25)) / z, y = u > a ? (u + a) / 2 : clamp(ty * 0.68 + py * 0.32, u, a); s.aim(0, y, z, k); }
    else { const z = Math.min(s.W / (2 * L), (s.H - 66) / (2 * (S.Y + 0.55))); s.aim(0, -29 / z, z, k); }
  }
  // ---- ağ
  al(u, d) {
    const S = this.S, i = this.P.findIndex((p) => p.id === u); if (i < 0) return;
    if (d.i) { // oyuncudan hakeme
      if (!this.hakem || d.m !== this.mac) return; const p = S.p[i], q = this.G[i]; [q.x, q.y, q.v] = d.i; this.uz[i] = performance.now(); if (S.dur <= 0 && !this.gt) { const e = Math.hypot(p.x - d.p[0], p.y - d.p[1]), w = e > 4 ? 1 : 0.55; p.x = lerp(p.x, d.p[0] + d.p[2] * 0.04, w); p.y = lerp(p.y, d.p[1] + d.p[3] * 0.04, w); p.vx = lerp(p.vx, d.p[2], 0.7); p.vy = lerp(p.vy, d.p[3], 0.7); }
      if (this.vkS[i] === undefined) this.vkS[i] = d.v; else if (d.v > this.vkS[i]) { this.vkS[i] = d.v; const T = S.top, b = d.b; if (b && S.dur <= 0 && !this.gt && Math.hypot(T.x - b[0], T.y - b[1]) < 5) { T.x = clamp(b[0], -S.X + B, S.X - B); T.y = clamp(b[1], -S.Y + B, S.Y - B); const V = Math.hypot(b[2], b[3]), h = V > 36 ? 36 / V : 1; T.vx = b[2] * h; T.vy = b[3] * h; if (T.son !== i) { T.on = T.son; T.son = i; } T.sv = i; T.st = 2.5; S.bas = -1; S.ev.push({ t: 'vur', i, x: T.x, y: T.y, g: 0.3 }); } }
      return;
    }
    if (this.hakem || !d.p || d.k <= this.sn || d.m < this.mac) return; this.sn = d.k; if (d.m > this.mac) { this.mac = d.m; this.sifir(); this.o.over(null); this.hud({ say: this.mac + 1 }); }
    const S2 = this.S, T = S2.top, gol = d.sc[0] + d.sc[1] !== S2.sc[0] + S2.sc[1], yeni = d.du > 0 && S2.dur <= 0, L = 0.07; this.sonAl = performance.now();
    S2.bas = d.bs; S2.dur = d.du; const o = Math.ceil(S2.t); S2.t = d.t; if (Math.ceil(d.t) !== o) this.hud(); if (d.al && !S2.altin) { S2.altin = 1; this.hud({ yazi: 'Altın gol!' }); }
    { const q = d.T, e = Math.hypot(T.x - q[0], T.y - q[1]), bekle = performance.now() < (this.topB || 0) && e < 7, w = yeni || e > 6 ? 1 : bekle ? 0 : e > 2.5 ? 0.5 : 0.28; T.x = lerp(T.x, q[0] + q[2] * L, w); T.y = clamp(lerp(T.y, q[1] + q[3] * L, w), -S2.Y + B, S2.Y - B); if (!bekle) { T.vx = lerp(T.vx, q[2], w > 0.9 ? 1 : 0.6); T.vy = lerp(T.vy, q[3], w > 0.9 ? 1 : 0.6); } T.son = q[4]; }
    d.p.forEach((v, j) => { const p = S2.p[j]; if (!p) return; p.gs = v[7]; const e = Math.hypot(p.x - v[0], p.y - v[1]); if (j === this.ben) { if (yeni || d.du > 0 || e > 5) { p.x = v[0]; p.y = v[1]; p.vx = v[2]; p.vy = v[3]; } return; } const w = yeni || e > 5 ? 1 : 0.35; p.x = lerp(p.x, v[0] + v[2] * L, w); p.y = lerp(p.y, v[1] + v[3] * L, w); p.vx = lerp(p.vx, v[2], 0.6); p.vy = lerp(p.vy, v[3], 0.6); const q = this.G[j]; q.x = v[4]; q.y = v[5]; q.v = v[6]; if (this.vkS[j] !== undefined && v[8] > this.vkS[j]) this.olay({ t: 'vur', i: j, x: T.x, y: T.y, g: 0.3 }); this.vkS[j] = v[8]; });
    if (gol) { S2.sc = d.sc; this.golFx(d.sg); } this.gt = d.gt; if (d.bt && !S2.bit) { S2.bit = d.bt; this.son(); }
  }
  yolla(z) {
    const n = this.net; if (!n || n.closed || (!z && performance.now() - this.gs < (n.dogrudan ? 32 : 52))) return; this.gs = performance.now(); const S = this.S, T = S.top; let d;
    if (this.hakem) d = { m: this.mac, k: ++this.sn, T: [r2(T.x), r2(T.y), r2(T.vx), r2(T.vy), T.son], p: S.p.map((p, i) => { const q = this.G[i]; return [r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), r2(q.x), r2(q.y), q.v, p.gs, p.vk || 0]; }), sc: S.sc, sg: S.sg || 0, t: r2(S.t), du: r2(Math.max(0, S.dur)), gt: r2(this.gt), bs: S.bas, al: S.altin, bt: S.bit };
    else { const p = S.p[this.ben], q = this.G[this.ben]; d = { m: this.mac, i: [r2(q.x), r2(q.y), q.v], p: [r2(p.x), r2(p.y), r2(p.vx), r2(p.vy)], v: this.vk, b: this.vb || 0 }; }
    n.sendPos({ a: JSON.stringify(d), x: 0, y: 0 });
  }
  // kurucu değişince yeni hakem kaldığı yerden sürdürür
  devral() { this.sn += 1000; this.vkS = {}; this.yolla(1); }
  // ---- olaylar
  par(x, y, n, c, sp, s, gr = 0) { const [a, b] = this.cev(x, y); this.st.burst(a, b, 0, n, c, sp, s, gr); }
  olay(e) {
    const T = this.st; if (e.t === 'vur') { const p = this.S.p[e.i]; p.vz = 1; p.vk = (p.vk || 0) + 1; FX.thunk(); this.par(e.x, e.y, 5 + e.g * 9, ['#fff', this.iz_(e.i)[0]], 5 + e.g * 4, 0.2); if (e.g > 0.6) T.shake = Math.max(T.shake, 0.35 + e.g * 0.2); if (e.i === this.ben) { this.o.titre?.(e.g > 0.6 ? 22 : 10); if (this.net && !this.hakem) { const t = this.S.top; this.vk++; this.vb = [r2(t.x), r2(t.y), r2(t.vx), r2(t.vy)]; this.topB = performance.now() + 330; this.yolla(1); } } }
    else if (e.t === 'dok') FX.knock(0.25 + e.g * 0.5); else if (e.t === 'duvar') { FX.rail(0.4 + e.g * 0.8); if (e.g > 0.5) this.par(e.x, e.y, 5, ['#fff'], 4, 0.14); } else if (e.t === 'direk') { FX.tin(0.5 + e.g * 0.6); T.shake = Math.max(T.shake, 0.4); this.par(e.x, e.y, 8, ['#fff', '#ffe08a'], 6, 0.16); } else if (e.t === 'tik') FX.knock(0.6); else if (e.t === 'altin') this.hud({ yazi: 'Altın gol!' }); else if (e.t === 'gol') this.golFx({ w: e.w, i: e.i, kendi: e.kendi }); else if (e.t === 'bitti') this.son();
  }
  golFx(g) { const S = this.S, w = g?.w ?? 0, s = w ? -1 : 1, p = this.P[g?.i]; FX.good(); FX.boom(); this.st.shake = 1.1; this.gt = 1.7; for (const y of [-S.G * 0.7, 0, S.G * 0.7]) this.par(s * S.X, y, 26, [TK[w], '#fff', '#ffd23f'], 13, 0.34, 3); this.hud({ gol: w, kim: p ? (g.kendi ? `${p.n} kendi kalesine attı` : g.i === this.ben ? 'Golü sen attın!' : `${p.n} attı`) : '' }); }
  son() { const S = this.S; this.hud({ yazi: 'Maç bitti!' }); FX.win(); clearTimeout(this.tm); this.tm = setTimeout(() => !this.dead && this.o.over({ w: S.bit - 1, gs: S.p.map((p) => p.gs) }), 1700); }
  rovans(P) { this.mac++; if (P) this.koltuk(P.P, P.ben); this.sifir(); this.o.over(null); this.hud({ say: this.mac + 1 }); this.yolla(1); }
  // ---- döngü
  update(dt) {
    const S = this.S, q = this.G[this.ben], [x, y] = this.ters(this.el.x, this.el.y); q.x = x; q.y = y; q.v = this.basik; q.n = this.kn;
    if (S.bit) { this.yolla(); return; } const sn = performance.now();
    if (this.hakem) for (const p of S.p) { if (this.P[p.i].bot) bot(S, p, this.G[p.i], this.zor(p), dt, this.H); else if (p.i !== this.ben && sn - (this.uz[p.i] || 0) > 1500) { const g = this.G[p.i]; g.x = g.y = g.v = 0; } }
    else if (sn - (this.sonAl || sn) > 900) { for (const g of this.G) if (g !== q) g.x = g.y = 0; }
    this.acc = Math.min(0.07, this.acc + dt); const op = this.hakem ? { uzak: (i) => i !== this.ben && !this.P[i].bot, golsuz: this.gt > 0 } : { uzak: (i) => i !== this.ben, golsuz: 1 };
    while (this.acc >= DT) { this.acc -= DT; if (this.gt > 0) { this.gt -= DT; op.golsuz = 1; op.uzak = () => true; const T = S.top; if (Math.abs(T.x) > S.X) { T.vx *= 0.985; T.vy *= 0.985; if (Math.abs(T.x) < S.X + B) T.x = Math.sign(T.x) * (S.X + B); } if (this.gt <= 0 && this.hakem) { this.gt = 0; diz(S, 1 - S.sg.w); S.dur = 1; this.iz = []; this.yolla(1); break; } } const bx = S.top.x, by = S.top.y; adim(S, this.G, op); this.yuvarla(S.top.x - bx, S.top.y - by); if (S.ev.some((e) => e.t === 'gol')) this.gt = 1.7; if (S.bit) break; }
    for (const e of S.ev) this.olay(e); S.ev.length = 0; if (Math.ceil(S.t) !== this.ts) { this.ts = Math.ceil(S.t); this.hud(); } this.iz.push([S.top.x, S.top.y]); if (this.iz.length > 14) this.iz.shift(); this.kamera(5); this.yolla(S.bit ? 1 : 0);
  }
  ters(x, y) { const a = -this.a, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
  // top gerçekten yuvarlanır: dönüş, gittiği yola dik eksendedir
  yuvarla(dx, dy) { const d = Math.hypot(dx, dy); if (d < 1e-5 || d > 2) return; const t = d / B, c = Math.cos(t), s = Math.sin(t), ux = -dy / d, uy = dx / d; this.don = this.don.map(([x, y, z]) => { const n = ux * x + uy * y, cx = uy * z, cy = -ux * z, cz = ux * y - uy * x; return [x * c + cx * s + ux * n * (1 - c), y * c + cy * s + uy * n * (1 - c), z * c + cz * s]; }); }
  dispose() { this.dead = 1; clearTimeout(this.tm); }
  // ---- çizim
  iz_(i) { return IZ[this.P[i]?.e] || IZ.toz; }
  ciz(g) {
    const st = this.st, S = this.S, T = S.top, t = st.T, a = this.a; if (!this.im) { this.im = zemin(S, S.zn, a, TK); st.temizle(); st.gok(SAHA[S.zn].d); st.katman('saha', this.im.im, -this.im.W / 2, -this.im.H / 2, this.im.W, this.im.H); }
    st.world(1); const kd = (x, y, f) => { const [u, v] = this.cev(x, y); g.save(); g.translate(u, v); f(); g.restore(); };
    // topun izi, son vuranın iz süsüyle
    const V = Math.hypot(T.vx, T.vy), iz = this.iz_(T.son); if (V > 6) this.iz.forEach(([x, y], i) => { const k = i / this.iz.length, [u, v] = this.cev(x, y); g.globalAlpha = k * Math.min(0.55, V / 40); g.fillStyle = iz[i % iz.length]; g.beginPath(); g.arc(u, v, B * (0.25 + k * 0.7), 0, 7); g.fill(); }); g.globalAlpha = 1;
    // başlama vuruşu: sıradaki takımın halkası atar
    if (S.bas >= 0 && S.dur <= 0) { g.strokeStyle = TK[S.bas]; g.globalAlpha = 0.45 + Math.sin(t * 7) * 0.3; g.lineWidth = 0.3; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = 'rgba(0,12,20,.26)'; for (const p of S.p) { const [u, v] = this.cev(p.x, p.y); g.beginPath(); g.arc(u + 0.14, v + 0.26, R, 0, 7); g.fill(); } { const [u, v] = this.cev(T.x, T.y); g.beginPath(); g.arc(u + 0.12, v + 0.2, B, 0, 7); g.fill(); }
    for (const p of S.p) kd(p.x, p.y, () => this.oyuncu(g, p, t)); kd(T.x, T.y, () => this.top(g)); 
    // kendi oyuncunun oku ve isimler
    for (const p of S.p) { const [u, v] = this.cev(p.x, p.y), b = p.i === this.ben; g.save(); g.translate(u, v + R + 0.62); st.kopya('ad' + this.P[p.i].n + (b ? 1 : 0), 7, 1.1, (h) => { h.font = `${b ? 800 : 600} .82px "Outfit Variable",sans-serif`; h.textAlign = 'center'; h.textBaseline = 'middle'; h.lineWidth = 0.17; h.lineJoin = 'round'; h.strokeStyle = 'rgba(8,16,28,.7)'; const n = b ? 'Sen' : this.P[p.i].n; h.strokeText(n, 0, 0.04); h.fillStyle = b ? '#ffe27a' : '#fff'; h.fillText(n, 0, 0.04); }); g.restore(); }
    { const p = S.p[this.ben], [u, v] = this.cev(p.x, p.y), y = v - R - 0.75 + Math.sin(t * 5) * 0.12; g.fillStyle = '#ffe27a'; g.strokeStyle = 'rgba(8,16,28,.6)'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(u - 0.42, y - 0.42); g.lineTo(u + 0.42, y - 0.42); g.lineTo(u, y + 0.14); g.closePath(); g.stroke(); g.fill(); }
    // top ekranın dışındaysa yönünü gösterir
    if (this.dik) { const [, v] = this.cev(T.x, T.y), h = st.H / 2 / st.c.z, u = v - st.c.y; if (Math.abs(u) > h) { const [x] = this.cev(T.x, T.y); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, st.c.y + Math.sign(u) * (h - 4), 0.35, 0, 7); g.fill(); } }
    st.drawParts();
  }
  oyuncu(g, p, t) {
    const P = this.P[p.i], c = TK[p.k], im = this.o.yuz(P.bot ? 'robot' : P.a), ok = im && im.complete && im.naturalWidth > 0, kz = this.S.bit === p.k + 1 ? Math.abs(Math.sin(t * 7 + p.i)) * 0.18 : 0; g.scale(1 + kz, 1 + kz);
    if (p.vz > 0) { g.strokeStyle = '#fff'; g.globalAlpha = p.vz; g.lineWidth = 0.22; g.beginPath(); g.arc(0, 0, R + (1 - p.vz) * 0.95, 0, 7); g.stroke(); g.globalAlpha = 1; }
    this.st.kopya(`o${p.k}${P.bot ? 'robot' : P.a || P.n[0]}${ok ? 1 : 0}`, 2.4, 2.4, (h) => { h.fillStyle = '#fff'; h.beginPath(); h.arc(0, 0, R, 0, 7); h.fill(); h.fillStyle = c; h.beginPath(); h.arc(0, 0, R - 0.08, 0, 7); h.fill(); const q = h.createRadialGradient(-0.25, -0.35, 0.05, 0, 0, R * 0.8); q.addColorStop(0, p.k ? '#d3e6ff' : '#ffd9d6'); q.addColorStop(1, p.k ? '#8fbdff' : '#ff9f9f'); h.fillStyle = q; h.beginPath(); h.arc(0, 0, R * 0.76, 0, 7); h.fill(); if (ok) { h.save(); h.beginPath(); h.arc(0, 0, R * 0.92, 0, 7); h.clip(); h.drawImage(im, -0.86, -0.9, 1.72, 1.72); h.restore(); } else { h.fillStyle = '#13203a'; h.font = '800 1.1px "Outfit Variable",sans-serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText((P.n || '?')[0].toLocaleUpperCase('tr'), 0, 0.07); } });
    if (p.ch > 0.08) { g.strokeStyle = p.ch >= 1 ? '#ff7a2b' : '#ffd23f'; g.lineWidth = 0.24; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R + 0.22, -Math.PI / 2, -Math.PI / 2 + p.ch * 6.283); g.stroke(); }
  }
  top(g) {
    const M = this.don; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, B, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#1c2540'; const s = 1;
    for (const [x, y, z] of BES) { const X = M[0][0] * x + M[1][0] * y + M[2][0] * z, Y = M[0][1] * x + M[1][1] * y + M[2][1] * z, Z = M[0][2] * x + M[1][2] * y + M[2][2] * z; if (Z < -0.12) continue; const [u, v] = this.cev(X * B, Y * B), d = Math.hypot(u, v), q = Math.max(0.22, Z); g.save(); g.translate(u, v); g.rotate(Math.atan2(v, u)); g.scale(q, 1); g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(Math.cos(k * 1.2566) * B * 0.36 * s, Math.sin(k * 1.2566) * B * 0.36 * s); g.fill(); g.restore(); void d; }
    g.restore(); this.st.kopya('par', B * 2.2, B * 2.2, (h) => { const q = h.createRadialGradient(-0.22, -0.26, 0.04, 0, 0, B); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(0.55, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(10,20,50,.4)'); h.fillStyle = q; h.beginPath(); h.arc(0, 0, B, 0, 7); h.fill(); });
  }
}
const F = (1 + Math.sqrt(5)) / 2, U = Math.hypot(1, F), BES = [[0, 1, F], [0, 1, -F], [0, -1, F], [0, -1, -F], [1, F, 0], [1, -F, 0], [-1, F, 0], [-1, -F, 0], [F, 0, 1], [F, 0, -1], [-F, 0, 1], [-F, 0, -1]].map((v) => v.map((x) => x / U));
export const IZ = { toz: ['#ffffff'], alev: ['#ffd25a', '#ff8a2b', '#e8452c'], buz: ['#dff7ff', '#8fe0ff', '#4fb8ff'], cim: ['#9be15d', '#4fbf5a'], seker: ['#ff8ad4', '#ffd1f0', '#b98aff'], gok: ['#ff5a5f', '#ffb11f', '#4fd67f', '#2f8cff', '#a45bff'], altin: ['#fff3b0', '#ffc83d', '#e09a12'] };
