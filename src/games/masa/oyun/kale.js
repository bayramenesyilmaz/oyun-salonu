// Kale Yıkmaca: sırayla rakibin kalesine mancınık atılır. Kral ve dört asker düşünce kale düşer. Yıkım turdan tura kalır.
import { THREE, canvasTex, clamp, COLORS, wood } from '../stage.js';
import { FX } from '../sfx.js';
import S0, { AMMO } from './sapan.js';
const Base = S0.Game, B = 0.75;
const H = { kng: 1.2, sld: 1.1, stn: 0.9, wal: 0.55, box: 0.9, tnt: 0.72 };
const plans = [
  () => { const o = [], a = (t, x, y, z = 0) => (o.push([t, x, +y.toFixed(3), z, 0]), y + H[t]); for (const s of [-1, 1]) { let y = B; y = a('stn', s * 2.7, y); y = a('stn', s * 2.7, y); y = a('stn', s * 2.7, y); a('sld', s * 2.7, y); y = a('stn', s * 0.85, B); a('stn', s * 0.85, y); } const y = a('wal', 0, B + 1.8); a('kng', 0, y); a('box', 0, B, 0.1); for (const s of [-1, 1]) a('sld', s * 1.78, B); return o; },
  () => { const o = [], a = (t, x, y, z = 0) => (o.push([t, x, +y.toFixed(3), z, 0]), y + H[t]); for (let i = -2; i <= 2; i++) a('stn', i * 0.93, B); let y = B + 0.9; for (const x of [-1.08, 1.08]) a('wal', x, y); y += 0.55; for (const x of [-0.5, 0.5]) a('stn', x, y); a('sld', -1.62, y); a('sld', 1.62, y); a('kng', 0, a('wal', 0, y + 0.9)); for (const s of [-1, 1]) a('sld', s * 2.95, B); return o; },
  () => { const o = [], a = (t, x, y, z = 0) => (o.push([t, x, +y.toFixed(3), z, 0]), y + H[t]); for (const s of [-1, 1]) { let y = a('stn', s * 2.4, B); y = a('wal', s * 2.4, y); a('sld', s * 2.4, y); a('box', s * 1.05, B); } a('stn', 0, B); let y = B + 0.9; y = a('wal', 0, y + 0.0); for (const x of [-0.6, 0.6]) a('stn', x, y); y = a('wal', 0, y + 0.9); a('kng', 0, y); for (const s of [-1, 1]) a('sld', s * 3.2, B, 0.2); return o; },
];
const rng = (a, b) => { const q = Math.sin(a * 12.99 + b * 78.23) * 43758.55; return q - Math.floor(q); };
const target = (g, i) => { for (let k = 1; k < g.hp.length; k++) { const j = (i + k) % g.hp.length; if (g.hp[j] > 0) return j; } return i; };
export default {
  time: 40, late: 12, scoreText: (S, i) => (S.g.hp[i] ? `♟ ${S.g.hp[i]}` : 'Yıkıldı'),
  init: (n, seed) => ({ pl: seed % plans.length, sd: seed, c: Array(n).fill(null), hp: Array(n).fill(5), out: [], q: 0 }),
  info: (S, P) => `Hedef: ${P[target(S.g, S.turn)].n} kalesi · ${AMMO[ammo(S.g)][0]}`,
  rules(S, R, P, M) {
    const g = S.g, me = S.turn, t = target(g, me), L = plans[g.pl](), was = g.hp[t], king = L.findIndex((o) => o[0] === 'kng'), kb = g.c[t] ? g.c[t][king][0] === 1 : true; g.c[t] = R.o; g.hp[t] = L.filter((o, i) => (o[0] === 'kng' || o[0] === 'sld') && R.o[i][0] === 1).length; g.q++;
    if (!g.hp[t]) { g.out.push(t); M.toast(`${P[t].n} kalesi düştü!`, 2400); FX.good(); } else if (kb && R.o[king][0] !== 1) { M.toast('Kral düştü!'); FX.good(); } else if (g.hp[t] < was) { M.toast('Asker düştü!'); FX.good(); } else M.toast('Kale ayakta'); P.forEach((p, i) => { if (M.gone.has(p.id) && g.hp[i] > 0) { g.hp[i] = 0; g.out.push(i); } });
    const al = g.hp.map((h, i) => (h > 0 ? i : -1)).filter((i) => i >= 0); if (al.length <= 1) { S.over = { rank: [...al, ...[...g.out].reverse().filter((i) => !al.includes(i))], txt: 'Son ayakta kalan kale' }; return S; } for (let k = 0; k < P.length; k++) { M.next(S); if (g.hp[S.turn] > 0) break; } return S;
  },
  skip(S, M) { const g = S.g; M.P.forEach((p, i) => { if (M.gone.has(p.id) && g.hp[i] > 0) { g.hp[i] = 0; g.out.push(i); } }); g.q++; const al = g.hp.map((h, i) => (h > 0 ? i : -1)).filter((i) => i >= 0); if (al.length <= 1) { S.over = { rank: [...al, ...[...g.out].reverse()], txt: 'Rakip ayrıldı' }; return S; } for (let k = 0; k < M.P.length; k++) { M.next(S); if (g.hp[S.turn] > 0) break; } return S; },
  Game: class extends Base {
    assets() {
      const a = super.assets(), M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o }), st = (c) => canvasTex(128, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.09)'; g.fillRect(Math.random() * 128, Math.random() * 128, 5, 4); } g.strokeStyle = 'rgba(40,36,48,.6)'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(9, 118); g.lineTo(9, 9); g.lineTo(118, 9); g.stroke(); });
      a.stn = [new THREE.BoxGeometry(0.9, 0.9, 0.9), M({ map: st('#a9a4b4') })]; a.wal = [new THREE.BoxGeometry(2.1, 0.55, 0.9), M({ map: st('#8f8a9d') })]; const body = (h) => new THREE.CylinderGeometry(0.19, 0.29, h * 0.62, 14).translate(0, -h * 0.19, 0); a.kng = [body(1.2), M({ color: '#7a3ff2' })]; a.sld = [body(1.1), M({ color: '#9aa3ad' })]; a.pm = M({ map: st('#8c9a62') }); a.head = new THREE.SphereGeometry(0.2, 16, 12); a.skin = M({ color: '#f0bd94', roughness: 0.6 }); a.gold = a.gold; a.cg = new THREE.CylinderGeometry(0.21, 0.17, 0.17, 7, 1, true); a.cm = M({ color: '#ffcb3d', metalness: 0.85, roughness: 0.25, side: 2 }); a.hg = new THREE.SphereGeometry(0.225, 14, 8, 0, 6.3, 0, 1.5); a.hm = M({ color: '#c3cad2', metalness: 0.8, roughness: 0.3 }); a.eye = new THREE.SphereGeometry(0.032, 6, 6); a.em = M({ color: '#20161c' }); return a;
    }
    deco(t, m) { if (t !== 'kng' && t !== 'sld') return; const a = this.mk, k = t === 'kng', h = H[t], add = (g, mt, x, y, z) => { const q = new THREE.Mesh(g, mt); q.position.set(x, y, z); q.castShadow = true; m.add(q); return q; }; if (this.tc) m.material = this.tc[k ? 0 : 1]; const y = h * 0.29; add(a.head, a.skin, 0, y, 0); for (const s of [-1, 1]) add(a.eye, a.em, s * 0.075, y + 0.03, 0.185); if (k) { add(a.cg, a.cm, 0, y + 0.22, 0); add(new THREE.SphereGeometry(0.13, 10, 8), a.hm, 0, y - 0.13, 0.12).scale.set(1, 0.9, 0.6); } else { add(a.hg, a.hm, 0, y + 0.02, 0); const s = add(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), a.lg, 0.3, 0, 0.05); s.castShadow = false; } }
    scenery(st) {
      st.scene.background = new THREE.Color('#ffc98f'); st.scene.fog = new THREE.Fog('#ffd9ae', 40, 130); const gr = canvasTex(256, 256, (g) => { g.fillStyle = '#86a84a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 3600; i++) { g.fillStyle = ['#94b857', '#76983d', '#a6c766', '#6b8c37'][i % 4]; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 5); } }, [30, 30]); st.mesh(new THREE.PlaneGeometry(200, 200), { map: gr, roughness: 1 }, 0, 0, -40, false).rotation.x = -Math.PI / 2; const bg = (this.bg = new THREE.Group()); st.scene.add(bg);
      for (let i = 0; i < 15; i++) { const m = st.mesh(new THREE.ConeGeometry(9 + (i % 4) * 4, 9 + (i * 7) % 13, 6), { color: ['#c98a6a', '#b97a72', '#d99c76'][i % 3], flatShading: true, roughness: 1 }, -54 + i * 7.6, 2, -36 - (i % 3) * 7, false, false, bg); m.rotation.y = i * 1.3; } for (const [x, z, c] of [[-7.5, -5, '#e2493f'], [7.8, -5.5, '#3178c9'], [-11, -9, '#e9b03a'], [11.5, -9, '#8b52c9']]) { st.mesh(new THREE.ConeGeometry(1.9, 2.6, 8), { color: c, flatShading: true, roughness: 1 }, x, 1.3, z, true, true, bg); st.mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 5), { color: '#5a3a22' }, x, 3, z, false, false, bg); const f = st.mesh(new THREE.PlaneGeometry(0.8, 0.45), { color: '#fff', side: 2 }, x + 0.42, 3.4, z, false, false, bg); this.cl.push(f); } st.mesh(new THREE.SphereGeometry(5, 20, 16), new THREE.MeshBasicMaterial({ color: '#fff0c2', fog: false }), 14, 20, -55, false, false, bg); for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (6 + (i * 1.7) % 11), z = 14 - i * 1.4; st.mesh(new THREE.IcosahedronGeometry(0.5 + (i % 3) * 0.25, 0), { color: ['#6f8f3a', '#839f45', '#b8b0a0'][i % 3], flatShading: true, roughness: 1 }, x, 0.25, z, false, true, bg); }
    }
    get bk() { return 0.5; }
    lvl(g, S) { const t = target(g, S.turn); this.tc = [new THREE.MeshStandardMaterial({ color: COLORS[t], roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: new THREE.Color(COLORS[t]).lerp(new THREE.Color('#ffffff'), 0.35), roughness: 0.7 })]; this.tg = t; const w = +((rng(g.sd, g.q) - 0.5) * 5).toFixed(1); return { n: g.q, d: 27, o: plans[g.pl](), pl: [[0, B, 7, 2.6]], wind: w, mv: 0, am: [ammo(g)], see: 0.42 }; }
    saved(g) { return g.c[this.tg]; }
    load(g, S) { g.k = 0; super.load(g, S); }
    turn(t) { super.turn(t); this.M.set({ tip: t.mine ? 'Geri çek, nişan al, bırak. Kralı ve askerleri düşür!' : null }); }
    pickT() { const o = this.O.filter((x) => x.st === 1 && (x.t === 'kng' || x.t === 'sld')); return o[Math.floor(Math.random() * o.length)] || this.O[0]; }
  },
};
const ammo = (g) => { const v = rng(g.sd + 5, g.q * 3 + 1); return v < 0.34 ? 'd' : v < 0.68 ? 'n' : v < 0.9 ? 'u' : 'b'; };
void FX; void clamp; void wood;
