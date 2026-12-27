// Fıstık (kızıl panda yavrusu) ve bütün canlılar: iskelet, giysi yerleri, hareketler
import { THREE, Yapi, kure, yarim, kutu, sil, koni, kapsul, halka, levha, MK, MP, PI, TAU, lerp, clamp, yaklas } from './geo.js';
import { giysiTak, kolSil } from './giysi.js';
const G = () => new THREE.Group();
export const KURK = { fistik: { t: 'Kızıl', a: '#d8622b', k: '#a8401b', b: '#fff1dc', e: '#4a2a22' }, seker: { t: 'Pamuk şeker', a: '#f7a1c4', k: '#e0709f', b: '#fff6fa', e: '#8a4a78' }, buz: { t: 'Buz mavisi', a: '#7cc4ee', k: '#4c97cf', b: '#f4fbff', e: '#2f4a7a' }, bal: { t: 'Bal', a: '#f6bd45', k: '#d8902a', b: '#fff7de', e: '#6b431f' }, nane: { t: 'Nane', a: '#74d6a8', k: '#3fae80', b: '#f3fff6', e: '#24584a' }, lila: { t: 'Lila', a: '#a98bea', k: '#7d5fc6', b: '#f8f3ff', e: '#41307a' }, kutup: { t: 'Kutup', a: '#f3f6fb', k: '#cdd8e8', b: '#ffffff', e: '#5a6780' }, gece: { t: 'Gece', a: '#4a5078', k: '#31365a', b: '#dfe4ff', e: '#1d2140' } };
// göz: beyazı, bebeği ve parıltısı. Kırpma için grup ölçeği kullanılır.
function goz(r, renk = '#2a1a16') { const g = G(); g.add(new Yapi().e(kure(r, 16, 12), renk, [0, 0, 0], [0, 0, 0], [0.86, 1.08, 0.5]).e(kure(r * 0.7, 12, 8), '#5a3524', [0, -r * 0.25, r * 0.2], [0, 0, 0], [0.8, 0.72, 0.5]).mesh(MP, false), new Yapi().e(kure(r * 0.34, 10, 8), '#ffffff', [-r * 0.26, r * 0.36, r * 0.46], [0, 0, 0], [1, 1.1, 0.5]).e(kure(r * 0.17, 8, 6), '#ffffff', [r * 0.3, -r * 0.32, r * 0.48], [0, 0, 0], [1, 1, 0.5]).mesh(ISIK, false)); return g; }
const ISIK = new THREE.MeshBasicMaterial({ vertexColors: true });
const kapali = (r) => new Yapi().e(halka(r * 0.75, r * 0.15, 10, 6, PI), '#3a221c', [0, r * 0.25, 0.01], [0, 0, PI]).mesh(MK, false);

export class Fistik {
  constructor(o = {}) {
    this.g = G(); this.i = G(); this.g.add(this.i); this.T = Math.random() * 9; this.ani = 'dur'; this.hiz = 0; this.kir = 2; this.egim = 0; this.duygu = 'mutlu'; this.kur(o.kurk || 'fistik', o.giy || {});
  }
  kur(kurk, giy) {
    this.i.clear(); const K = KURK[kurk] || KURK.fistik, y = () => new Yapi(); this.K = K;
    // gövde
    const gv = (this.gv = G()); gv.position.y = 0.42; this.i.add(gv);
    this.gvM = y().e(kure(0.33, 20, 16), K.a, [0, 0.1, 0], [0, 0, 0], [1, 1.12, 0.94]).mesh(MK); this.gbM = y().e(kure(0.27, 26, 20), K.b, [0, 0.06, 0.15], [-0.08, 0, 0], [0.86, 1, 0.68]).mesh(MK, false); this.gvM.add(this.gbM); gv.add(this.gvM);
    // kollar
    const kol = (t) => { const g = G(); g.position.set(t * 0.27, 0.27, 0.02); const m = y().e(kapsul(0.092, 0.19), K.e, [0, -0.13, 0]).e(kure(0.108, 12, 10), K.e, [0, -0.26, 0.015]).e(kure(0.05, 8, 6), '#f3a9a0', [0, -0.3, 0.075], [0, 0, 0], [1.1, 0.9, 0.5]).mesh(MK); g.add(m); g.rotation.z = t * 0.32; gv.add(g); return g; }; this.kl = kol(-1); this.kr = kol(1);
    const bac = (t) => { const g = G(); g.position.set(t * 0.155, 0.36, 0); g.add(y().e(kapsul(0.12, 0.1), K.e, [0, -0.14, 0]).e(kure(0.135, 14, 10), K.e, [0, -0.275, 0.05], [0, 0, 0], [0.95, 0.62, 1.3]).e(kure(0.06, 8, 6), '#f3a9a0', [0, -0.3, 0.17], [0, 0, 0], [1.1, 0.5, 0.6]).mesh(MK)); this.i.add(g); return g; }; this.bl = bac(-1); this.br = bac(1);
    // kuyruk: üç halkalı parça
    this.kv = []; let ust = gv; for (let n = 0; n < 4; n++) { const g = G(); if (!n) g.position.set(0, -0.06, -0.27); else g.position.set(0, 0, -0.2); const r = [0.15, 0.185, 0.19, 0.14][n]; g.add(y().e(kure(r, 14, 10), n % 2 ? K.b : K.a, [0, 0, -0.1], [0, 0, 0], [1, 1, 1.05]).e(kure(r * 0.985, 12, 8), n === 3 ? K.e : n % 2 ? K.a : K.k, [0, 0, -0.17], [0, 0, 0], [0.95, 0.95, 0.7]).mesh(MK)); ust.add(g); ust = g; this.kv.push(g); } this.kv[0].rotation.x = 0.55;
    // kafa
    const kf = (this.kf = G()); kf.position.y = 0.44; gv.add(kf); const kk = (this.kk = G()); kk.position.y = 0.25; kf.add(kk);
    kk.add(y().e(kure(0.41, 24, 18), K.a, [0, 0, 0], [0, 0, 0], [1.1, 0.95, 0.96])
      .e(kure(0.2, 16, 12), K.b, [-0.255, -0.12, 0.2], [0, 0.5, 0.35], [1.05, 0.86, 0.72]).e(kure(0.2, 16, 12), K.b, [0.255, -0.12, 0.2], [0, -0.5, -0.35], [1.05, 0.86, 0.72])
      .e(kure(0.175, 16, 12), K.b, [0, -0.115, 0.31], [0, 0, 0], [1.12, 0.8, 0.82])
      .e(kure(0.075, 12, 8), K.b, [-0.17, 0.2, 0.31], [-0.5, -0.4, 0.4], [1.15, 0.75, 0.4]).e(kure(0.075, 12, 8), K.b, [0.17, 0.2, 0.31], [-0.5, 0.4, -0.4], [1.15, 0.75, 0.4])
      .e(kure(0.12, 12, 8), K.k, [0, 0.27, 0.2], [0.6, 0, 0], [0.5, 1.2, 0.8]).mesh(MK));
    kk.add(y().e(kure(0.058, 12, 10), '#3a221c', [0, -0.055, 0.452], [0, 0, 0], [1.25, 0.86, 0.7]).mesh(MP, false));
    this.ya = y().e(kure(0.055, 10, 8), '#ff9a8d', [-0.27, -0.11, 0.345], [0, -0.6, 0], [1.1, 0.7, 0.3]).e(kure(0.055, 10, 8), '#ff9a8d', [0.27, -0.11, 0.345], [0, 0.6, 0], [1.1, 0.7, 0.3]).mesh(MK, false); kk.add(this.ya);
    // ağız: gülen ve açık
    this.ag = y().e(halka(0.045, 0.011, 8, 6, PI), '#5a2c22', [-0.043, -0.122, 0.452], [0, 0, PI]).e(halka(0.045, 0.011, 8, 6, PI), '#5a2c22', [0.043, -0.122, 0.452], [0, 0, PI]).mesh(MK, false); this.ac = y().e(kure(0.07, 12, 10), '#7a2630', [0, 0, 0], [0, 0, 0], [1, 1, 0.4]).e(kure(0.045, 10, 8), '#ff8a90', [0, -0.03, 0.012], [0, 0, 0], [1, 0.6, 0.45]).mesh(MK, false); this.ac.position.set(0, -0.155, 0.435); kk.add(this.ag, this.ac);
    this.gz = [-1, 1].map((t) => { const g = goz(0.085); g.position.set(t * 0.158, 0.045, 0.372); g.rotation.set(-0.08, t * 0.34, 0); kk.add(g); const k = kapali(0.085); k.position.copy(g.position).add(new THREE.Vector3(0, -0.01, 0.03)); k.rotation.copy(g.rotation); k.visible = false; kk.add(k); return [g, k]; });
    this.kq = [-1, 1].map((t) => { const g = G(); g.position.set(t * 0.29, 0.24, -0.02); g.rotation.set(-0.1, t * 0.35, t * -0.55); g.add(y().e(kure(0.17, 16, 12), K.k, [0, 0.07, 0], [0, 0, 0], [0.95, 1.05, 0.55]).e(kure(0.125, 14, 10), K.b, [0, 0.065, 0.055], [0, 0, 0], [0.9, 1, 0.45]).e(kure(0.075, 10, 8), '#f7b8a8', [0, 0.05, 0.095], [0, 0, 0], [0.8, 1, 0.4]).mesh(MK)); kk.add(g); return g; });
    // giysi yerleri
    this.yer = { sapka: G(), yuz: G(), boyun: G(), sirt: G(), ust: G() }; this.yer.sapka.position.set(0, 0.33, 0); this.yer.yuz.position.set(0, 0.03, 0.4); kk.add(this.yer.sapka, this.yer.yuz); this.yer.boyun.position.set(0, 0.36, 0.02); this.yer.sirt.position.set(0, 0.24, -0.29); gv.add(this.yer.boyun, this.yer.sirt, this.yer.ust); this.giydir(giy);
  }
  giydir(giy) { this.giy = giy; this.gbM.visible = !giy.ust; for (const k of Object.keys(this.yer)) { this.yer[k].clear(); if (giy[k]) giysiTak(this, k, giy[k]); } if (!giy.ust) kolSil(this); if (!giy.sirt) { this.pelerin = null; this.don3 = null; } }
  oynat(a, bitince) { if (this.ani === a && !bitince) return; this.ani = a; this.at = 0; this.bitince = bitince; }
  gozler(v) { this.gz.forEach(([g, k]) => { g.visible = !v; k.visible = v; }); }
  // vy düşey hız, hiz yatay hız: hepsi yumuşak geçişli
  adim(dt, o = {}) {
    this.T += dt; this.at = (this.at || 0) + dt; const T = this.T, a = this.ani, s = Math.sin, c = Math.cos, h = clamp(this.hiz / 6.5, 0, 1.3), f = (this.faz = (this.faz || 0) + dt * (5.5 + h * 9.5));
    const P = { gy: 0.42, gx: 0, gz: 0, gr: 0, kx: 0, ky: 0, kz: 0, lx: 0, lz: -0.32, rx: 0, rz: 0.32, bl: 0, br: 0, by: 0, ks: 0, kk: 0.55, e: 1, yy: 0, dn: 0 }; let ac = 0, uyu = false;
    if (a === 'dur') { P.gy += s(T * 2.3) * 0.008; P.e = 1 + s(T * 2.3) * 0.018; P.kz = s(T * 0.7) * 0.05; P.ky = s(T * 0.43) * 0.22; P.lx = P.rx = s(T * 2.3) * 0.06; P.ks = s(T * 1.6) * 0.3; }
    else if (a === 'kos') { const y = s(f); P.bl = y * (0.5 + h * 0.55); P.br = -P.bl; P.lx = -y * (0.4 + h * 0.7); P.rx = -P.lx; P.lz = -0.42 - h * 0.15; P.rz = -P.lz; P.gy += Math.abs(c(f)) * 0.07 * h; P.gx = 0.1 + h * 0.16; P.kx = -0.08 - h * 0.1; P.gz = y * 0.05; P.ks = s(f) * 0.35; P.kk = 0.25 - h * 0.35; }
    else if (a === 'zipla') { P.lz = -2.3; P.rz = 2.3; P.bl = -0.5; P.br = 0.35; P.kk = -0.5; P.kx = -0.12; ac = 0.6; }
    else if (a === 'takla') { P.dn = Math.min(1, this.at / 0.42) * TAU; P.bl = P.br = -1.1; P.lx = P.rx = -1; P.kk = 0.9; }
    else if (a === 'dus') { P.lz = -1.7 + s(T * 17) * 0.35; P.rz = 1.7 - s(T * 17) * 0.35; P.bl = 0.3; P.br = -0.2; P.kk = 0.95; P.kx = 0.15; }
    else if (a === 'suzul') { P.lz = -1.55; P.rz = 1.55; P.gx = 0.35; P.bl = P.br = 0.4; P.kk = 0.1 + s(T * 22) * 0.2; P.ks = s(T * 30) * 1.2; }
    else if (a === 'don') { P.yy = (this.at / 0.4) * TAU * 1.5; P.lz = -1.5; P.rz = 1.5; P.kk = -0.1; }
    else if (a === 'cak') { P.gx = 0.1; P.bl = P.br = -1.2; P.lz = -2.6; P.rz = 2.6; P.kk = 1.2; ac = 0.4; }
    else if (a === 'sevin') { P.gy += Math.abs(s(T * 7)) * 0.22; P.by = Math.abs(s(T * 7)) * 0.22; P.lz = -2.5 + s(T * 14) * 0.2; P.rz = 2.5 - s(T * 14) * 0.2; ac = 1; P.kz = s(T * 7) * 0.12; P.ks = s(T * 14) * 0.6; }
    else if (a === 'salla') { P.rz = 2.4 + s(T * 11) * 0.35; P.kz = 0.12; ac = 0.5; P.ks = s(T * 6) * 0.4; }
    else if (a === 'otur') { P.gy = 0.27; P.bl = P.br = -1.35; P.kk = 0.95; P.lx = P.rx = -0.35; P.kz = s(T * 0.8) * 0.06; P.by = -0.13; P.ks = s(T * 1.8) * 0.3; }
    else if (a === 'uyu') { P.gx = -PI / 2 + 0.12; P.gy = 0.3; P.by = 0.02; P.bl = P.br = -1.35; P.e = 1 + s(T * 1.5) * 0.045; uyu = true; P.lz = -0.6; P.rz = 0.6; P.kk = 0.4; }
    else if (a === 'ye') { P.lx = P.rx = -1.5; P.lz = 0.25; P.rz = -0.25; ac = 0.5 + s(T * 16) * 0.5; P.kx = s(T * 16) * 0.04; }
    else if (a === 'gidik') { P.kz = s(T * 13) * 0.12; P.gz = -s(T * 13) * 0.07; P.lx = P.rx = -0.9; P.lz = 0.1; P.rz = -0.1; ac = 0.9; uyu = true; P.ks = s(T * 18) * 0.7; }
    else if (a === 'uzgun') { P.kx = 0.32; P.lz = -0.12; P.rz = 0.12; P.kk = 1.05; P.gy -= 0.02; }
    else if (a === 'vur') { P.gx = -0.4; P.lz = -1.4; P.rz = 1.4; P.bl = 0.6; P.br = 0.3; ac = 0.7; }
    else if (a === 'yuz') { P.gx = 1.05; P.kx = -0.85; P.gy = 0.36; P.lx = -1.4 + s(T * 7) * 0.9; P.rx = -1.4 - s(T * 7) * 0.9; P.bl = 0.7 + s(T * 10) * 0.4; P.br = 0.7 - s(T * 10) * 0.4; P.by = s(T * 3) * 0.05; P.kk = -0.6; }
    else if (a === 'bak') { P.kx = -0.25; P.ky = s(T * 1.2) * 0.5; P.rz = 2.1; P.rx = -0.7; }
    else if (a === 'dans') { const b = s(T * 6.5); P.gz = b * 0.16; P.kz = -b * 0.2; P.lz = -1.4 - b * 0.9; P.rz = 1.4 - b * 0.9; P.gy += Math.abs(b) * 0.05; P.bl = b * 0.35; P.br = -b * 0.35; P.ks = b * 0.8; ac = 0.4; P.yy = s(T * 1.6) * 0.5; }
    if (this.konus > 0) { this.konus -= dt; ac = Math.max(ac, 0.3 + Math.abs(s(T * 15)) * 0.7); P.kx += s(T * 9) * 0.04; }
    const k = 1 - Math.exp(-dt * (a === 'kos' ? 26 : 13)), q = (ob, e, v) => (ob[e] = lerp(ob[e], v, k)); q(this.gv.position, 'y', P.gy + P.by * 0); q(this.gv.rotation, 'x', P.gx); q(this.gv.rotation, 'z', P.gz + this.egim); q(this.kf.rotation, 'x', P.kx + (o.bx || 0)); q(this.kf.rotation, 'y', P.ky + (o.by || 0)); q(this.kf.rotation, 'z', P.kz); q(this.kl.rotation, 'x', P.lx); q(this.kl.rotation, 'z', P.lz); q(this.kr.rotation, 'x', P.rx); q(this.kr.rotation, 'z', P.rz); q(this.bl.rotation, 'x', P.bl); q(this.br.rotation, 'x', P.br); q(this.i.position, 'y', P.by); const by = 0.36 + (a === 'otur' ? -0.13 : 0); q(this.bl.position, 'y', by); q(this.br.position, 'y', by);
    if (a === 'don' || a === 'dans') this.i.rotation.y = P.yy; else this.i.rotation.y *= 1 - k; if (a === 'takla') { this.i.rotation.x = P.dn; this.i.position.y = s(P.dn / 2) * 0.5; } else this.i.rotation.x = 0;
    q(this.kv[0].rotation, 'x', P.kk); this.kv.forEach((g, n) => { g.rotation.y = lerp(g.rotation.y, P.ks * (0.35 + n * 0.12), k); if (n) g.rotation.x = lerp(g.rotation.x, a === 'uyu' ? 0 : 0.22 + s(T * 2 - n * 0.7) * 0.09, k); });
    this.gvM.scale.set(1 / Math.sqrt(P.e), P.e, P.e); this.ez = yaklas(this.ez || 0, this.ezH || 0, 16, dt); this.ezH = (this.ezH || 0) * Math.exp(-dt * 9); this.i.scale.set(1 - this.ez * 0.5, 1 + this.ez, 1 - this.ez * 0.5);
    const e = lerp(this.ac.scale.y, ac, k); this.ac.scale.set(0.75 + e * 0.35, Math.max(0.01, e), 1); this.ac.visible = e > 0.08; this.ag.visible = e <= 0.16;
    this.kir -= dt; if (this.kir < -0.12) this.kir = 1.6 + Math.random() * 3; this.gozler(uyu || this.kir < 0 || this.zorKapa); this.kq.forEach((g, n) => (g.rotation.x = -0.1 + s(T * 1.9 + n) * 0.05 + (a === 'kos' ? s(f * 2) * 0.12 : 0) + (a === 'uzgun' ? 0.4 : 0)));
    if (this.pelerin) this.pelerin.rotation.x = lerp(this.pelerin.rotation.x, 0.12 + h * (a === 'kos' ? 0.8 : 0) + (a === 'dus' || a === 'suzul' ? 1.4 : 0) + s(T * 5) * 0.05 * (1 + h * 2), k * 0.6); this.don3?.(dt, T);
    if (this.bitince && this.at > (o.sure || 0.42)) { const b = this.bitince; this.bitince = null; b(); }
  }
}

// Küçük dostlar: aynı tombul gövde, türüne göre kulak, gaga, boynuz
export const DOST = {
  pitir: { n: 'Pıtır', t: 'tavşan', a: '#fff4ea', b: '#ffffff', k: '#f3b9b0', kulak: 'uzun' }, vak: { n: 'Vakvak', t: 'ördek', a: '#ffd84a', b: '#ffeb95', k: '#ff9a2e', gaga: 1, tuy: 1 }, dikdik: { n: 'Dikdik', t: 'kirpi', a: '#a9795a', b: '#ffe9cf', k: '#6b4632', diken: 1, kulak: 'kucuk' },
  yengo: { n: 'Yengo', t: 'yengeç', a: '#ff7a5a', b: '#ffb199', k: '#e0503a', kiskac: 1 }, foki: { n: 'Foki', t: 'fok', a: '#9fb8cf', b: '#eef6fc', k: '#6f8dab', yuzgec: 1 }, kapla: { n: 'Kapla', t: 'kaplumbağa', a: '#8fd07a', b: '#e6f5c0', k: '#5a9a55', kabuk: 1 },
  pengo: { n: 'Pengo', t: 'penguen', a: '#3f4f78', b: '#ffffff', k: '#ff9a2e', gaga: 1, kanat: 1 }, kutup: { n: 'Kutup', t: 'ayıcık', a: '#f7fbff', b: '#ffffff', k: '#c9d9ea', kulak: 'yuvar' }, geyo: { n: 'Geyo', t: 'geyik', a: '#c98d5a', b: '#ffeeda', k: '#8a5a34', boynuz: 1, kulak: 'kucuk' },
  mu: { n: 'Mumu', t: 'inek', a: '#fff7f2', b: '#ffd9e2', k: '#e58ab0', kulak: 'kucuk', leke: '#f7a8c6' }, unik: { n: 'Uni', t: 'tekboynuz', a: '#ffe6f5', b: '#ffffff', k: '#b98cf0', tek: 1, kulak: 'kucuk' }, kurba: { n: 'Zıpzıp', t: 'kurbağa', a: '#7fdc8a', b: '#e9ffd0', k: '#4cab62', kurb: 1 },
  bayku: { n: 'Uhu', t: 'baykuş', a: '#8a78c9', b: '#efe8ff', k: '#5d4c9c', gaga: 1, kulak: 'sivri', kanat: 1 }, yara: { n: 'Pırpır', t: 'yarasa', a: '#6a5a9a', b: '#d9cdf5', k: '#48397a', kulak: 'sivri', kanat: 1 }, ates: { n: 'Işıl', t: 'ateş böceği', a: '#ffe46a', b: '#fff9cf', k: '#7a5ad0', anten: 1, isik: 1 },
};
export class Dost {
  constructor(id, o = {}) {
    const D = (this.D = DOST[id]); this.id = id; this.g = G(); this.T = Math.random() * 9; this.ani = 'dur'; const y = new Yapi(), i = (this.i = G()); this.g.add(i); y.e(kure(0.34, 18, 14), D.a, [0, 0.36, 0], [0, 0, 0], [1, 1.02, 0.95]).e(kure(0.27, 16, 12), D.b, [0, 0.3, 0.1], [0, 0, 0], [0.95, 0.92, 0.88]);
    for (const t of [-1, 1]) y.e(kure(0.1, 10, 8), D.gaga || D.kanat ? D.k : D.a, [t * 0.14, 0.06, 0.08], [0, 0, 0], [1, 0.6, 1.35]).e(kure(0.05, 8, 6), '#ff9a8d', [t * 0.235, 0.36, 0.24], [0, t * 0.7, 0], [1.1, 0.7, 0.4]);
    if (D.leke) y.e(kure(0.15, 10, 8), D.leke, [0.2, 0.52, 0.02], [0, 0, 0], [0.8, 0.8, 0.9]).e(kure(0.13, 10, 8), D.leke, [-0.24, 0.3, -0.12]); if (D.kabuk) y.e(kure(0.33, 16, 12), ['#3f7f4a', '#6cb868'], [0, 0.38, -0.12], [0, 0, 0], [1.02, 1, 0.8]); if (D.diken) for (let n = 0; n < 34; n++) { const a = n * 2.4, r = Math.sqrt(n / 34), q = r * 1.7; y.e(koni(0.055, 0.2, 6), [D.k, '#d9b48a'], [Math.sin(q) * Math.cos(a) * 0.33, 0.42 + Math.sin(q) * Math.sin(a) * 0.3, -0.05 - Math.cos(q) * 0.3], [-PI / 2 - Math.sin(q) * Math.sin(a) * -1.2, 0, -Math.sin(q) * Math.cos(a) * 1.2]); }
    if (D.kulak === 'uzun') for (const t of [-1, 1]) y.e(kapsul(0.075, 0.3), D.a, [t * 0.13, 0.83, -0.02], [0, 0, -t * 0.16]).e(kapsul(0.042, 0.24), D.k, [t * 0.135, 0.83, 0.04], [0, 0, -t * 0.16]); if (D.kulak === 'yuvar') for (const t of [-1, 1]) y.e(kure(0.11, 12, 8), D.a, [t * 0.23, 0.66, 0], [0, 0, 0], [1, 1, 0.6]).e(kure(0.065, 10, 8), D.k, [t * 0.23, 0.66, 0.05], [0, 0, 0], [1, 1, 0.5]); if (D.kulak === 'kucuk') for (const t of [-1, 1]) y.e(kure(0.08, 10, 8), D.a, [t * 0.3, 0.6, 0], [0, 0, t * 0.7], [1.3, 0.6, 0.5]); if (D.kulak === 'sivri') for (const t of [-1, 1]) y.e(koni(0.1, 0.24, 10), D.k, [t * 0.2, 0.72, 0], [0, 0, -t * 0.4]);
    if (D.boynuz) for (const t of [-1, 1]) y.e(boynuzG(), '#8a5a34', [t * 0.13, 0.66, 0], [0, 0, -t * 0.4]).e(kapsul(0.025, 0.1), '#8a5a34', [t * 0.26, 0.84, 0], [0, 0, -t * 1.1]); if (D.tek) { y.e(koni(0.07, 0.32, 10), ['#ffd86b', '#fff3c4'], [0, 0.82, 0.12], [0.3, 0, 0]); for (let n = 0; n < 5; n++) y.e(kure(0.09, 10, 8), ['#ff9ad0', '#b98cf0', '#7ad3ff', '#8ff0b8', '#ffe07a'][n], [0, 0.72 - n * 0.1, -0.16 - Math.sin(n * 0.7) * 0.14], [0, 0, 0], [0.7, 1, 1]); }
    if (D.gaga) y.e(koni(0.085, 0.16, 10), D.gaga && D.k !== '#5d4c9c' ? D.k : '#ffb03a', [0, 0.4, 0.37], [PI / 2, 0, 0], [1.2, 1, 0.7]); else if (!D.kurb) y.e(kure(0.035, 8, 6), '#4a2c2a', [0, 0.42, 0.345], [0, 0, 0], [1.3, 0.9, 0.8]); if (D.tuy) for (let n = 0; n < 3; n++) y.e(kure(0.05, 8, 6), D.a, [(n - 1) * 0.06, 0.73 + (n === 1) * 0.05, 0], [0, 0, (1 - n) * 0.5], [0.6, 1.6, 0.6]); if (D.anten) for (const t of [-1, 1]) y.e(kapsul(0.014, 0.18, 6), D.k, [t * 0.12, 0.76, 0.06], [0.3, 0, -t * 0.4]).e(kure(0.05, 10, 8), '#ffb03a', [t * 0.17, 0.88, 0.1]);
    if (D.isik) y.e(kure(0.2, 14, 10), '#fff9a0', [0, 0.24, -0.26]); if (D.kurb) for (const t of [-1, 1]) y.e(kure(0.12, 12, 10), D.a, [t * 0.17, 0.68, 0.08]); this.gv = y.mesh(MK); i.add(this.gv);
    this.kol = [-1, 1].map((t) => { const g = G(), q = new Yapi(); g.position.set(t * 0.31, 0.38, 0.04); if (D.kiskac) q.e(kapsul(0.05, 0.12), D.k, [t * 0.08, 0, 0], [0, 0, t * 1.2]).e(kure(0.13, 12, 8), D.a, [t * 0.22, 0.06, 0.02], [0, 0, 0], [1, 1.15, 0.6]).e(koni(0.05, 0.14, 8), D.k, [t * 0.17, 0.21, 0.02]).e(koni(0.05, 0.14, 8), D.k, [t * 0.28, 0.2, 0.02]); else if (D.kanat || D.yuzgec || D.tuy) q.e(kure(0.15, 12, 8), D.kanat && D.kulak !== 'sivri' ? D.a : D.k, [t * 0.05, -0.08, 0], [0, 0, t * 0.35], [0.4, 1.15, 0.8]); else q.e(kure(0.085, 10, 8), D.a, [t * 0.04, -0.07, 0.04], [0, 0, 0], [0.8, 1.2, 0.9]); g.add(q.mesh(MK)); i.add(g); return g; });
    const gy = D.kurb ? 0.7 : 0.48, gz = D.kurb ? 0.17 : 0.295; this.gz = [-1, 1].map((t) => { const g = goz(0.068); g.position.set(t * (D.kurb ? 0.17 : 0.13), gy, gz); g.rotation.y = t * 0.3; i.add(g); const k = kapali(0.068); k.position.copy(g.position); k.position.z += 0.025; k.rotation.y = t * 0.3; k.visible = false; i.add(k); return [g, k]; });
    this.ag = new Yapi().e(halka(0.045, 0.012, 8, 6, PI), '#7a3a30', [0, 0.385, 0.35], [0, 0, PI]).mesh(MK, false); if (!D.gaga) i.add(this.ag); if (o.s) this.g.scale.setScalar(o.s); this.kir = 1;
  }
  adim(dt) {
    this.T += dt; const T = this.T, s = Math.sin, a = this.ani; let z = 0, k = 0.1, e = 1 + s(T * 3) * 0.025, r = 0; if (a === 'sevin') { z = Math.abs(s(T * 8)) * 0.3; k = 2.2 + s(T * 16) * 0.4; e = 1 + s(T * 16) * 0.08; } else if (a === 'yuru') { z = Math.abs(s(T * 10)) * 0.09; r = s(T * 10) * 0.12; k = 0.4; } else if (a === 'uzgun') { e = 0.96 + s(T * 2) * 0.02; k = -0.1; } else if (a === 'salla') k = 1.8 + s(T * 10) * 0.5; else if (a === 'uyu') { e = 0.92 + s(T * 1.5) * 0.04; } if (this.konus > 0) { this.konus -= dt; e += s(T * 22) * 0.03; } this.i.position.y = z; this.i.rotation.z = r; this.i.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e)); this.kol[0].rotation.z = -k; this.kol[1].rotation.z = a === 'salla' ? 0.1 : k; if (a === 'salla') this.kol[1].rotation.z = k;
    this.kir -= dt; if (this.kir < -0.12) this.kir = 1.5 + Math.random() * 3; const u = this.kir < 0 || a === 'uyu'; this.gz.forEach(([g, q]) => { g.visible = !u; q.visible = u; });
  }
}
const boynuzG = () => kapsul(0.032, 0.26);
