// Karakterler: sahnedeki boy figürü ve konuşma portresi. Hepsi kodla çizilir.
export const CAST = {
  aras:    { coat: '#33465f', in: '#d9cdb8', pants: '#20242d', hair: '#2b211c', skin: '#d9a27e', scarf: '#b04a38', hs: 'wavy', beard: 'stubble', len: 0.5 },
  defne:   { coat: '#7c2b3a', in: '#e9dcc4', pants: '#241c26', hair: '#3a221b', skin: '#e8b795', scarf: '#e3c98f', hs: 'long', len: 0.66, fem: 1, lips: '#a8433f' },
  cemal:   { coat: '#8b8f98', in: '#3a3d46', pants: '#2b2d35', hair: '#6d6a68', skin: '#cf9d7c', hs: 'back', beard: 'full', len: 0.74, tall: 1.05 },
  ela:     { coat: '#d6a23e', in: '#f2ead8', pants: '#4a5f7d', hair: '#4a2c20', skin: '#edc2a2', scarf: '#8fb7c9', hs: 'beanie', len: 0.44, tall: 0.62, fem: 1, child: 1 },
  tayfun:  { coat: '#c2452f', in: '#22252c', pants: '#23272f', hair: '#20222a', skin: '#d6a07b', hs: 'helmet', len: 0.36, fat: 1.08 },
  riza:    { coat: '#5f6b4a', in: '#efe6d2', pants: '#3a3430', hair: '#59524c', skin: '#cf9670', hs: 'cap', beard: 'mous', len: 0.4, fat: 1.24, apron: '#e8ddc6', tall: 0.95 },
  sukru:   { coat: '#2c3e5c', in: '#c7cfda', pants: '#1d2636', hair: '#8c8a88', skin: '#d19c78', hs: 'guard', beard: 'mous', len: 0.44, fat: 1.2, tall: 0.96, lamp: 1 },
  selim:   { coat: '#b89b6e', in: '#dfe4ea', pants: '#3b3a40', hair: '#1f1a19', skin: '#dba985', hs: 'short', glasses: 1, len: 0.62, bag: 1 },
  vural:   { coat: '#191b22', in: '#f0f0f0', pants: '#14161c', hair: '#15141a', skin: '#d9a883', hs: 'slick', len: 0.42, tie: '#a01f2d', fat: 1.08, tall: 1.03 },
  neriman: { coat: '#5b3a5c', in: '#d8c7dc', pants: '#2d2230', hair: '#d3d0d2', skin: '#dcb193', hs: 'bun', len: 0.7, fem: 1, tall: 0.86, old: 1, cane: 1 },
  sevgi:   { coat: '#5d9b9a', in: '#f2f7f6', pants: '#e8eeee', hair: '#2a1d1a', skin: '#e2b08c', hs: 'pony', len: 0.38, fem: 1, lips: '#a9524c' },
};
CAST.cemal2 = CAST.cemal;
CAST.y1 = { coat: '#4a4f63', in: '#ccc', pants: '#23252e', hair: '#1c1719', skin: '#d5a07c', hs: 'short', len: 0.6 };
CAST.y2 = { coat: '#6d4f3f', in: '#ddd', pants: '#2b2327', hair: '#4a2c1f', skin: '#e2b08c', hs: 'long', len: 0.68, fem: 1, tall: 0.95 };
CAST.y3 = { coat: '#3d5650', in: '#ddd', pants: '#2a2c33', hair: '#8b8785', skin: '#cf9d7c', hs: 'cap', len: 0.55, fat: 1.12, tall: 0.97 };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mul = (c, m, k = 1) => { const a = hex(c); return `rgb(${a.map((v, i) => Math.min(255, Math.round(v * m[i] * k)))})`; };
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// x,y: ayak noktası. s: ölçek (1 = 250 birim). amb: ışık çarpanı [r,g,b]
export function figure(g, who, x, y, o = {}) {
  const c = CAST[who], { dir = 1, walk = 0, ph = 0, amb = [1, 1, 1], rim = null, act = null, time = 0 } = o, s = (c.tall || 1) * (o.s || 1), f = c.fat || 1, C = (h, k = 1) => mul(h, amb, k);
  const run = o.run || 0, sw = walk * (0.4 + run * 0.5), bob = walk ? Math.abs(Math.sin(ph)) * 4 : Math.sin(time * 1.6 + x) * 1.1;
  g.save(); g.translate(x, y); g.scale(dir * s, s); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,8,.32)'; g.beginPath(); g.ellipse(0, 0, 42 * f, 7, 0, 0, 7); g.fill();
  const hip = -118 + bob, sh = -196 + bob, lean = (run * 0.22 + (c.old ? 0.13 : 0)) * 1;
  const leg = (a, k) => { const kx = Math.sin(a) * 58, ky = hip + Math.cos(a) * 58, b = a - Math.max(0, -Math.sin(ph + (k ? 0 : Math.PI))) * (0.7 + run) * walk; const fx = kx + Math.sin(b) * 56, fy = Math.min(-5, ky + Math.cos(b) * 56); g.strokeStyle = C(c.pants, k ? 1 : 0.7); g.lineWidth = 17 * (f > 1.1 ? 1.12 : 1); g.beginPath(); g.moveTo(k ? 4 : -4, hip); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke(); g.fillStyle = C('#171419', k ? 1.2 : 0.8); g.beginPath(); g.moveTo(fx - 9, fy - 6); g.lineTo(fx + 8, fy - 6); g.quadraticCurveTo(fx + 22, fy + 1, fx + 21, fy + 5); g.lineTo(fx - 10, fy + 5); g.fill(); };
  leg(-Math.sin(ph) * sw, 0); leg(Math.sin(ph) * sw + (walk ? 0 : 0.06), 1);
  g.rotate(lean);
  const arm = (a, k, bend = 0.25) => { const x0 = k ? 3 : -2, y0 = sh + 15, ex = x0 + Math.sin(a) * 44, ey = y0 + Math.cos(a) * 44, hx = ex + Math.sin(a + bend) * 42, hy = ey + Math.cos(a + bend) * 42; g.strokeStyle = C(c.coat, k ? 1.1 : 0.62); g.lineWidth = 18 * (f > 1.1 ? 1.1 : 1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.fillStyle = C(c.skin, k ? 1 : 0.7); g.beginPath(); g.arc(hx + Math.sin(a + bend) * 8, hy + Math.cos(a + bend) * 8, 7.5, 0, 7); g.fill(); return [hx, hy]; };
  const aA = Math.sin(ph) * sw * 0.9;
  if (act === 'keman') arm(1.15, 0, 1.3); else arm(aA - (run ? 0.3 : 0), 0, 0.3 + run * 1.1);
  if (c.hs === 'long') { g.fillStyle = C(c.hair, 0.75); g.beginPath(); g.moveTo(-16, sh - 40); g.quadraticCurveTo(-34 - walk * 8, sh, -24 - walk * 12, sh + 42); g.quadraticCurveTo(-6, sh + 30, 2, sh - 20); g.fill(); }
  // palto
  const L = hip + (c.len - 0.36) * 190, w = 25 * f, sway = Math.sin(ph) * walk * 5 - walk * 5;
  const coat = () => { g.beginPath(); g.moveTo(-10, sh - 6); g.quadraticCurveTo(-w - 2, sh, -w + 1, sh + 26); g.quadraticCurveTo(-w * (f > 1.1 ? 1.12 : 0.86), hip - 25, -w - 3 + sway, L); g.quadraticCurveTo(0, L + 7, w + 5 + sway * 0.4, L - 1); g.quadraticCurveTo(w * (f > 1.1 ? 1.35 : 0.86), hip - 28, w - 1, sh + 24); g.quadraticCurveTo(w, sh, 9, sh - 6); g.closePath(); };
  coat(); g.fillStyle = C(c.coat); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(0,0,15,.25)'; g.beginPath(); g.moveTo(-50, sh - 20); g.lineTo(-4, sh - 20); g.quadraticCurveTo(-14, hip, -6, L + 10); g.lineTo(-60, L + 10); g.fill();
  g.fillStyle = C(c.in, 0.9); g.beginPath(); g.moveTo(3, sh - 8); g.lineTo(18, sh - 8); g.lineTo(13, sh + 32); g.fill(); if (c.tie) { g.fillStyle = C(c.tie); g.fillRect(11, sh - 2, 5, 36); }
  if (c.apron) { g.fillStyle = C(c.apron); g.fillRect(-2, sh + 34, 60, 90); }
  g.strokeStyle = 'rgba(0,0,15,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(13, sh + 32); g.quadraticCurveTo(12, hip, 16, L); g.stroke(); g.restore();
  if (c.scarf) { g.fillStyle = C(c.scarf); g.beginPath(); g.roundRect(-14, sh - 17, 31, 16, 8); g.fill(); g.fillStyle = C(c.scarf, 0.8); g.beginPath(); g.moveTo(-9, sh - 6); g.lineTo(3, sh - 6); g.quadraticCurveTo(-6 - walk * 15, sh + 24, -4 - walk * 26, sh + 44 - walk * 14); g.lineTo(-15 - walk * 22, sh + 42 - walk * 14); g.fill(); }
  head(g, c, 1, sh - 33, C);
  if (act === 'keman') { g.save(); g.translate(20, sh - 6); g.rotate(-0.28); g.fillStyle = C('#8a4220'); g.beginPath(); g.ellipse(15, 0, 17, 9, 0, 0, 7); g.ellipse(33, 0, 12, 7.500, 0, 0, 7); g.fill(); g.strokeStyle = C('#2a1712'); g.lineWidth = 4; g.beginPath(); g.moveTo(40, 0); g.lineTo(74, 0); g.stroke(); g.restore(); const b = Math.sin(time * 3.2) * 13; g.strokeStyle = C('#e6d2a8'); g.lineWidth = 2; g.beginPath(); g.moveTo(24 + b, sh - 46); g.lineTo(46 + b * 0.2, sh + 34); g.stroke(); arm(0.95 + b * 0.012, 1, 0.9); }
  else { const [hx, hy] = arm(-aA + 0.05 + run * 0.4, 1, 0.22 + run * 1.2); if (c.bag) { g.fillStyle = C('#5a3a26'); g.beginPath(); g.roundRect(hx - 22, hy + 14, 50, 36, 5); g.fill(); g.strokeStyle = C('#2f1d14'); g.lineWidth = 3; g.stroke(); } if (c.cane) { g.strokeStyle = C('#3d2618'); g.lineWidth = 5; g.beginPath(); g.moveTo(hx + 4, hy + 8); g.lineTo(hx + 14, 0); g.stroke(); } if (c.lamp) { g.fillStyle = C('#22262e'); g.fillRect(hx - 5, hy + 8, 12, 20); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(hx + 1, hy + 24, 7, 0, 7); g.fill(); } }
  if (rim) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = rim; g.lineWidth = 2.6; g.beginPath(); g.moveTo(w - 1, sh + 24); g.quadraticCurveTo(w, sh, 11, sh - 5); g.stroke(); g.beginPath(); g.moveTo(w + 1, sh + 30); g.quadraticCurveTo(w * (f > 1.1 ? 1.35 : 0.9), hip - 26, w + 5, L); g.stroke(); g.beginPath(); g.arc(1, sh - 34, 21, -1.1, 0.35); g.stroke(); }
  g.restore();
}
function head(g, c, x, y, C) {
  g.save(); g.translate(x, y); if (c.child) g.scale(1.3, 1.3); g.fillStyle = C(c.skin, 0.8); g.fillRect(-6, 8, 13, 18);
  g.fillStyle = C(c.skin); g.beginPath(); g.moveTo(-14, -12); g.quadraticCurveTo(-4, -26, 12, -18); g.quadraticCurveTo(17, -10, 17, -4); g.lineTo(22.5, 4); g.lineTo(17, 7); g.quadraticCurveTo(18, 18, 8, 20); g.quadraticCurveTo(-8, 18, -14, 4); g.fill();
  g.fillStyle = C('#1a1318'); g.beginPath(); g.ellipse(11, -3, 1.700, 2.6, 0, 0, 7); g.fill(); if (c.glasses) { g.strokeStyle = C('#22202a'); g.lineWidth = 1.8; g.beginPath(); g.arc(11, -3, 6, 0, 7); g.moveTo(5, -3); g.lineTo(-7, -5); g.stroke(); }
  if (c.beard === 'full') { g.fillStyle = C(c.hair, 0.95); g.beginPath(); g.moveTo(-7, 2); g.quadraticCurveTo(4, 9, 17, 8); g.quadraticCurveTo(19, 20, 9, 23); g.quadraticCurveTo(-6, 20, -9, 4); g.fill(); } if (c.beard === 'mous') { g.fillStyle = C(c.hair, 0.8); g.beginPath(); g.ellipse(15, 8.500, 7.500, 3.2, -0.1, 0, 7); g.fill(); } if (c.beard === 'stubble') { g.fillStyle = 'rgba(40,28,26,.35)'; g.beginPath(); g.moveTo(-6, 6); g.quadraticCurveTo(6, 10, 17, 8); g.quadraticCurveTo(18, 18, 8, 20); g.quadraticCurveTo(-4, 18, -6, 6); g.fill(); }
  g.fillStyle = C(c.hair); const H = c.hs; g.beginPath();
  if (H === 'beanie') { g.fillStyle = C(c.scarf); g.arc(-1, -8, 19, Math.PI * 0.96, Math.PI * 2.02); g.fill(); g.fillStyle = C(c.scarf, 1.15); g.beginPath(); g.roundRect(-21, -12, 40, 9, 4); g.fill(); g.beginPath(); g.arc(-2, -29, 6, 0, 7); g.fill(); }
  else if (H === 'helmet') { g.fillStyle = C('#e8e3d8'); g.arc(-1, -4, 25, Math.PI * 0.75, Math.PI * 2.02); g.lineTo(-14, 16); g.fill(); g.fillStyle = C('#c2452f'); g.fillRect(-25, -9, 42, 6); }
  else { g.moveTo(-9, 10); g.quadraticCurveTo(-24, 0, -19, -14); g.quadraticCurveTo(-12, -31, 6, -27); g.quadraticCurveTo(17, -25, 17, -12); g.quadraticCurveTo(8, -18, 1, -13); g.quadraticCurveTo(-3, -4, -6, 0); g.closePath(); g.fill();
    if (H === 'wavy') { g.beginPath(); g.arc(8, -24, 8, 0, 7); g.arc(-6, -26, 8, 0, 7); g.arc(-17, -14, 7, 0, 7); g.fill(); } if (H === 'bun') { g.beginPath(); g.arc(-20, -17, 10, 0, 7); g.fill(); } if (H === 'pony') { g.beginPath(); g.moveTo(-15, -16); g.quadraticCurveTo(-37, -10, -27, 20); g.quadraticCurveTo(-20, 6, -14, 0); g.fill(); } if (H === 'long') { g.beginPath(); g.moveTo(-6, -4); g.quadraticCurveTo(-2, 20, -14, 40); g.quadraticCurveTo(-30, 26, -20, -12); g.fill(); }
    if (H === 'cap' || H === 'guard') { g.fillStyle = C(H === 'cap' ? '#4b443c' : '#22314b'); g.beginPath(); g.moveTo(-21, -11); g.quadraticCurveTo(-20, H === 'cap' ? -30 : -38, 6, H === 'cap' ? -30 : -36); g.quadraticCurveTo(18, -26, 17, -12); g.closePath(); g.fill(); g.fillStyle = C('#1a1a22'); g.beginPath(); g.moveTo(8, -14); g.quadraticCurveTo(28, -14, 30, -8); g.lineTo(8, -9); g.fill(); if (H === 'guard') { g.fillStyle = C('#d9b45c'); g.beginPath(); g.arc(13, -22, 4, 0, 7); g.fill(); } } }
  g.restore();
}

/* ---- portre: üç çeyrek yüz, yandan ışık ---- */
const P = {}; // yüz ayarları
P.def = { fw: 74, jaw: 52, chin: 118, eye: 0, brow: 0, nose: 1 };
P.defne = { fw: 68, jaw: 40, chin: 108, soft: 1 }; P.ela = { fw: 74, jaw: 50, chin: 92, soft: 1, big: 1.25 }; P.sevgi = { fw: 69, jaw: 44, chin: 106, soft: 1 }; P.neriman = { fw: 70, jaw: 48, chin: 104, soft: 1, wr: 1 };
P.cemal = P.cemal2 = { fw: 72, jaw: 54, chin: 124, wr: 1, tired: 1 }; P.riza = { fw: 82, jaw: 70, chin: 110, wr: 1 }; P.sukru = { fw: 82, jaw: 68, chin: 112, wr: 1 }; P.vural = { fw: 74, jaw: 58, chin: 120, smirk: 1 }; P.tayfun = { fw: 76, jaw: 58, chin: 112, big: 1.08 }; P.selim = { fw: 68, jaw: 44, chin: 116 }; P.aras = { fw: 72, jaw: 52, chin: 118, tired: 1 };
const cache = {};
export function bust(who, warm, dpr = 2) { // 380x470
  const key = who + warm + dpr; if (cache[key]) return cache[key]; const cv = document.createElement('canvas'); cv.width = 380 * dpr; cv.height = 470 * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr); g.translate(190, 190); g.lineJoin = g.lineCap = 'round';
  const c = CAST[who], p = { ...P.def, ...P[who] }, key1 = warm ? '#ffc98a' : '#bcd3ff', sk = c.skin, dk = mix(sk, '#3b1f3a', 0.5), lt = mix(sk, key1, 0.4), hair = c.hair, f = c.fat || 1, kid = c.child;
  const lg = (x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => q.addColorStop(i / (st.length - 1), s)); return q; };
  // arka saç
  g.fillStyle = mix(hair, '#0a0814', 0.45); if (c.hs === 'long') { g.beginPath(); g.moveTo(-70, -40); g.bezierCurveTo(-125, 40, -100, 150, -112, 215); g.quadraticCurveTo(-40, 240, 30, 200); g.bezierCurveTo(90, 190, 84, 60, 66, -30); g.fill(); } if (c.hs === 'pony') { g.beginPath(); g.moveTo(-50, -70); g.bezierCurveTo(-140, -50, -115, 60, -128, 130); g.bezierCurveTo(-90, 110, -70, 40, -52, 0); g.fill(); } if (c.hs === 'bun') { g.beginPath(); g.arc(-62, -88, 38, 0, 7); g.fill(); }
  // gövde
  const bw = (kid ? 112 : c.fem ? 132 : 158) * (f > 1.1 ? 1.12 : 1), by = kid ? 112 : 122;
  g.fillStyle = lg(-60, 90, 50, 100, mix(sk, '#2a1430', 0.62), dk, sk); g.beginPath(); g.moveTo(-34, 60); g.lineTo(-40, by + 30); g.lineTo(44, by + 30); g.lineTo(36, 60); g.fill();
  const body = () => { g.beginPath(); g.moveTo(-38, by - 6); g.bezierCurveTo(-70, by + 12, -bw + 6, by + 20, -bw, by + 90); g.lineTo(-bw - 10, 290); g.lineTo(bw + 10, 290); g.lineTo(bw, by + 90); g.bezierCurveTo(bw - 6, by + 20, 70, by + 12, 40, by - 6); g.closePath(); };
  body(); g.fillStyle = lg(-bw, 0, bw, 60, mix(c.coat, '#07060f', 0.66), mix(c.coat, '#0a0814', 0.28), c.coat, mix(c.coat, key1, 0.3)); g.fill(); g.save(); g.clip();
  g.fillStyle = lg(-30, 0, 40, 0, mix(c.in, '#1a1530', 0.55), c.in); g.beginPath(); g.moveTo(-32, by - 12); g.lineTo(6, by + 122); g.lineTo(44, by - 12); g.fill(); if (c.tie) { g.fillStyle = c.tie; g.beginPath(); g.moveTo(-6, by + 6); g.lineTo(18, by + 6); g.lineTo(13, by + 26); g.lineTo(22, by + 130); g.lineTo(-4, by + 130); g.lineTo(1, by + 26); g.fill(); }
  for (const d of [-1, 1]) { g.fillStyle = d < 0 ? mix(c.coat, '#07060f', 0.5) : mix(c.coat, key1, 0.16); g.beginPath(); g.moveTo(d * 36 + 2, by - 18); g.lineTo(d * 82, by + 26); g.lineTo(d * 58, by + 52); g.lineTo(d * 72, by + 64); g.lineTo(6, by + 145); g.closePath(); g.fill(); g.strokeStyle = 'rgba(5,3,15,.35)'; g.lineWidth = 2; g.stroke(); }
  if (c.apron) { g.fillStyle = mix(c.apron, '#2a2438', 0.25); g.fillRect(-70, by + 70, 160, 200); } g.restore();
  if (c.scarf && !kid) { for (const [yy, w, k] of [[by + 8, 74, 0.35], [by - 12, 62, 0]]) { g.fillStyle = lg(-w, 0, w, 0, mix(c.scarf, '#0d0818', 0.62), mix(c.scarf, '#0d0818', k), mix(c.scarf, key1, 0.2)); g.beginPath(); g.ellipse(2, yy, w, 26, 0.04, 0, 7); g.fill(); } g.fillStyle = mix(c.scarf, '#0d0818', 0.2); g.beginPath(); g.moveTo(24, by + 16); g.lineTo(66, by + 12); g.lineTo(78, by + 132); g.lineTo(38, by + 138); g.fill(); g.strokeStyle = 'rgba(10,5,20,.25)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(34 + i * 11, by + 26); g.lineTo(45 + i * 11, by + 132); g.stroke(); } }
  // yüz
  const { fw, jaw, chin } = p, face = () => { g.beginPath(); g.moveTo(-fw + 6, -40); g.bezierCurveTo(-fw - 2, 10, -fw + 2, 40, -jaw - 2, 70); g.bezierCurveTo(-jaw + 14, chin - 14, -8, chin, 12, chin); g.bezierCurveTo(34, chin - 2, jaw + 6, chin - 26, jaw + 10, 66); g.bezierCurveTo(fw + 2, 34, fw + 2, 0, fw - 6, -40); g.bezierCurveTo(fw - 10, -120, -fw + 6, -122, -fw + 6, -40); g.closePath(); };
  g.fillStyle = mix(sk, '#2c1230', 0.5); g.beginPath(); g.ellipse(-fw + 4, 12, 13, 22, 0.1, 0, 7); g.fill(); // kulak
  face(); g.fillStyle = lg(-fw, 10, fw, -10, mix(sk, '#2c1230', 0.52), mix(sk, '#4a2038', 0.22), sk, lt); g.fill(); g.save(); g.clip();
  g.fillStyle = 'rgba(48,16,48,.2)'; g.beginPath(); g.moveTo(-fw - 10, -60); g.bezierCurveTo(-34, -30, -26, 30, -40, 62); g.bezierCurveTo(-20, 96, -14, 110, 0, chin + 6); g.lineTo(-fw - 10, chin + 6); g.fill(); // gölge düzlemi
  if (p.soft) { g.fillStyle = 'rgba(224,96,86,.17)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(12 + d * 38, 42, 19, 13, 0, 0, 7); g.fill(); } }
  if (c.beard === 'full' || c.beard === 'stubble') { g.fillStyle = c.beard === 'full' ? lg(-60, 0, 60, 0, mix(hair, '#0a0814', 0.45), hair, mix(hair, key1, 0.25)) : 'rgba(44,28,34,.33)'; g.beginPath(); g.moveTo(-fw - 4, 22); g.bezierCurveTo(-48, 48, -34, 58, -20, 54); g.quadraticCurveTo(12, 40, 42, 54); g.bezierCurveTo(54, 54, 60, 44, fw + 6, 20); g.lineTo(fw + 6, chin + 10); g.lineTo(-fw - 6, chin + 10); g.fill(); } g.restore();
  // gözler
  const es = p.big || 1, ey = kid ? 12 : 2, ex = kid ? 34 : 31; for (const d of [-1, 1]) { g.save(); g.translate(13 + d * ex, ey); g.scale(es * (d > 0 ? 0.95 : 1), es);
    if (p.tired || p.wr) { g.strokeStyle = 'rgba(70,28,50,.3)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 4, 15, 0.5, 2.6); g.stroke(); }
    g.beginPath(); g.moveTo(-17, 2); g.quadraticCurveTo(-3, -13, 16, -1); g.quadraticCurveTo(4, 10, -17, 2); g.fillStyle = d < 0 ? '#cfc3c6' : '#f5ede6'; g.fill(); g.save(); g.clip(); g.fillStyle = kid ? '#4d6b3a' : who === 'defne' || who === 'aras' ? '#5b4a2c' : '#3a2a26'; g.beginPath(); g.arc(2, -1, 8, 0, 7); g.fill(); g.fillStyle = '#120a12'; g.beginPath(); g.arc(2, -1, 4.2, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(5, -4, 2.2, 0, 7); g.fill(); g.restore();
    g.strokeStyle = '#24131c'; g.lineWidth = p.soft ? 4 : 3.2; g.beginPath(); g.moveTo(-18, 2); g.quadraticCurveTo(-3, -14, 17, -2); g.stroke(); if (p.soft && !p.wr) { g.lineWidth = 2.6; g.beginPath(); const o = d; g.moveTo(o * 16, -2); g.lineTo(o * 23, -7); g.stroke(); }
    if (p.tired) { g.fillStyle = mix(sk, '#4a2038', 0.3); g.beginPath(); g.moveTo(-18, -1); g.quadraticCurveTo(-3, -16, 17, -5); g.quadraticCurveTo(-1, -7, -18, -1); g.fill(); }
    g.strokeStyle = mix(c.hs === 'beanie' || c.hs === 'helmet' ? '#3a2420' : hair, '#120a12', 0.3); g.lineWidth = p.soft ? 4.5 : 7.5; g.beginPath(); const sad = who.startsWith('cemal') || who === 'selim' || kid ? 5 : 0, ang = p.smirk ? -4 : 0; g.moveTo(-19, -20 + (d < 0 ? sad : -sad / 2) + (d < 0 ? 0 : -ang)); g.quadraticCurveTo(0, -30, 19, -20 + (d > 0 ? sad : -sad / 2) + (d < 0 ? -ang : 0)); g.stroke(); g.restore(); }
  // burun ve ağız
  const ny = kid ? 40 : 40; g.strokeStyle = 'rgba(82,30,46,.5)'; g.lineWidth = 3; g.beginPath(); if (!kid) { g.moveTo(8, 4); g.quadraticCurveTo(4, 24, 3, ny - 5); } g.moveTo(3, ny - 6); g.quadraticCurveTo(2, ny + 4, 14, ny + 4); g.quadraticCurveTo(24, ny + 4, 26, ny - 3); g.stroke(); g.fillStyle = 'rgba(255,240,220,.32)'; g.beginPath(); g.ellipse(19, ny - 10, 5, 13, 0.15, 0, 7); g.fill();
  const my = kid ? 64 : p.soft ? 70 : 74; if (c.beard === 'mous') { g.fillStyle = lg(-30, 0, 60, 0, mix(hair, '#0a0814', 0.5), mix(hair, key1, 0.15)); g.beginPath(); g.moveTo(14, ny + 10); g.bezierCurveTo(44, ny + 6, 56, ny + 22, 64, ny + 34); g.bezierCurveTo(44, ny + 38, 26, ny + 32, 14, ny + 27); g.bezierCurveTo(0, ny + 34, -20, ny + 38, -38, ny + 32); g.bezierCurveTo(-28, ny + 18, -12, ny + 6, 14, ny + 10); g.fill(); g.strokeStyle = 'rgba(80,25,40,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(2, my + 12); g.quadraticCurveTo(14, my + 17, 28, my + 11); g.stroke(); }
  else { if (c.lips) { g.fillStyle = c.lips; g.beginPath(); g.moveTo(-10, my); g.quadraticCurveTo(4, my - 9, 14, my - 5); g.quadraticCurveTo(24, my - 9, 37, my - 1); g.quadraticCurveTo(14, my + 17, -10, my); g.fill(); } g.strokeStyle = 'rgba(80,24,40,.75)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-10, my); if (p.smirk) g.quadraticCurveTo(18, my + 8, 42, my - 8); else if (kid || who === 'tayfun') g.quadraticCurveTo(14, my + 13, 38, my - 3); else g.quadraticCurveTo(14, my + 4, 36, my); g.stroke(); if (!c.lips) { g.strokeStyle = 'rgba(80,24,40,.25)'; g.beginPath(); g.moveTo(4, my + 12); g.lineTo(24, my + 12); g.stroke(); } }
  if (p.wr) { g.strokeStyle = 'rgba(80,30,50,.28)'; g.lineWidth = 2.4; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(14 + d * 25, ny + 4); g.quadraticCurveTo(14 + d * 36, ny + 14, 14 + d * 34, ny + 30); g.stroke(); } g.beginPath(); g.moveTo(-14, -48); g.quadraticCurveTo(14, -54, 42, -48); g.stroke(); }
  if (c.glasses) { g.strokeStyle = '#1f1a22'; g.lineWidth = 4; for (const d of [-1, 1]) { g.beginPath(); g.roundRect(13 + d * 32 - 25, -18, 50, 38, 15); g.fillStyle = 'rgba(200,225,255,.13)'; g.fill(); g.stroke(); } g.beginPath(); g.moveTo(6, -2); g.quadraticCurveTo(13, -7, 20, -2); g.moveTo(-44, -4); g.lineTo(-fw, 2); g.stroke(); }
  // saç
  const hg = lg(-90, -60, 90, -110, mix(hair, '#07050f', 0.6), hair, mix(hair, key1, 0.32)); g.fillStyle = hg; const H = c.hs;
  if (H === 'beanie' || H === 'helmet' || H === 'cap' || H === 'guard') {
    if (H !== 'helmet') { g.beginPath(); g.moveTo(-fw, -40); g.lineTo(-fw + 14, -40); g.lineTo(-fw + 12, kid ? 60 : 10); g.quadraticCurveTo(-fw - 10, kid ? 70 : 10, -fw - 6, -20); g.fill(); if (kid) { g.beginPath(); g.moveTo(fw - 14, -40); g.quadraticCurveTo(fw + 2, 10, fw - 6, 58); g.lineTo(fw + 8, 50); g.quadraticCurveTo(fw + 12, 0, fw, -44); g.fill(); g.beginPath(); g.moveTo(-40, -52); g.quadraticCurveTo(0, -22, 50, -52); g.fill(); } }
    const col = H === 'beanie' ? c.scarf : H === 'helmet' ? '#e8e3d8' : H === 'cap' ? '#57503f' : '#263a5a', top = H === 'guard' ? -158 : H === 'cap' ? -128 : -140; g.fillStyle = lg(-90, 0, 90, -60, mix(col, '#080612', 0.6), col, mix(col, key1, 0.35));
    g.beginPath(); g.moveTo(-fw - 12, H === 'helmet' ? 30 : -44); g.bezierCurveTo(-fw - 26, top, H === 'guard' ? -60 : -40, top - 12, 6, top - 8); g.bezierCurveTo(fw - 6, top - 2, fw + 22, top + 26, fw + 12, H === 'helmet' ? 20 : -46); if (H === 'helmet') { g.quadraticCurveTo(fw - 4, -42, 12, -46); g.quadraticCurveTo(-fw + 12, -42, -fw + 6, 34); } else g.quadraticCurveTo(0, -66, -fw - 12, -44); g.fill();
    if (H === 'beanie') { g.fillStyle = lg(-90, 0, 90, 0, mix(col, '#080612', 0.45), mix(col, '#ffffff', 0.25)); g.beginPath(); g.moveTo(-fw - 14, -46); g.quadraticCurveTo(4, -70, fw + 14, -48); g.lineTo(fw + 12, -76); g.quadraticCurveTo(4, -98, -fw - 12, -74); g.fill(); g.beginPath(); g.arc(6, -158, 22, 0, 7); g.fill(); g.strokeStyle = 'rgba(20,30,50,.18)'; g.lineWidth = 3; for (let i = -5; i < 6; i++) { g.beginPath(); g.moveTo(i * 15 + 4, -58); g.lineTo(i * 15 + 4, -82); g.stroke(); } }
    if (H === 'helmet') { g.fillStyle = '#b63d2a'; g.beginPath(); g.moveTo(-fw - 16, -70); g.quadraticCurveTo(0, -106, fw + 16, -70); g.lineTo(fw + 14, -54); g.quadraticCurveTo(0, -88, -fw - 14, -52); g.fill(); g.strokeStyle = '#1c1820'; g.lineWidth = 6; g.beginPath(); g.moveTo(-fw + 2, 34); g.quadraticCurveTo(-20, chin + 12, 12, chin + 6); g.quadraticCurveTo(46, chin, fw - 4, 26); g.stroke(); }
    if (H === 'cap' || H === 'guard') { g.fillStyle = lg(-60, 0, 90, 0, '#0c0a14', mix('#22202c', key1, 0.25)); g.beginPath(); g.moveTo(-54, -54); g.quadraticCurveTo(20, -84, fw + 14, -50); g.quadraticCurveTo(fw + 24, -34, fw + 10, -30); g.quadraticCurveTo(20, -56, -50, -40); g.fill(); if (H === 'guard') { g.fillStyle = '#e0bd62'; g.beginPath(); g.arc(14, -98, 13, 0, 7); g.fill(); g.strokeStyle = '#8a6a26'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#c79f42'; g.fillRect(-fw - 4, -70, fw * 2 + 12, 7); } }
  } else {
    g.beginPath(); g.moveTo(-fw + 8, 20); g.bezierCurveTo(-fw - 18, -10, -fw - 22, -80, -44, -116); g.bezierCurveTo(-10, -146, 56, -136, fw + 2, -84); g.bezierCurveTo(fw + 14, -58, fw + 6, -26, fw - 2, H === 'long' ? 30 : -6);
    if (H === 'slick' || H === 'back' || H === 'bun') { g.bezierCurveTo(fw - 10, -50, 48, -84, 14, -82); g.bezierCurveTo(-24, -84, -50, -60, -fw + 18, -10); }
    else if (H === 'long') { g.bezierCurveTo(fw - 6, -30, 50, -66, 22, -84); g.bezierCurveTo(0, -50, -40, -44, -fw + 14, -6); }
    else if (H === 'pony') { g.bezierCurveTo(fw - 8, -40, 56, -58, 38, -74); g.bezierCurveTo(4, -48, -40, -52, -fw + 16, -14); }
    else { g.bezierCurveTo(fw - 4, -40, 54, -60, 46, -70); g.bezierCurveTo(24, -56, 0, -74, -10, -66); g.bezierCurveTo(-34, -58, -44, -46, -fw + 17, -18); }
    g.closePath(); g.fill(); if (H === 'wavy') { for (const [x, y, r] of [[-52, -104, 26], [-20, -126, 28], [18, -130, 27], [50, -110, 24], [36, -84, 17], [-70, -66, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    if (H === 'long') { g.beginPath(); g.moveTo(-fw + 14, -30); g.bezierCurveTo(-fw + 2, 30, -58, 90, -74, 160); g.bezierCurveTo(-112, 130, -98, 30, -fw - 8, -40); g.fill(); g.beginPath(); g.moveTo(fw - 4, -20); g.bezierCurveTo(fw + 6, 40, 62, 90, 80, 150); g.bezierCurveTo(108, 100, 98, 0, fw + 2, -60); g.fill(); }
    g.save(); g.globalAlpha = 0.33; g.strokeStyle = mix(hair, key1, 0.65); g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-10 + i * 11, -128 + i * 3); g.quadraticCurveTo(24 + i * 9, -118 + i * 5, 48 + i * 6, -84 + i * 8); g.stroke(); } g.restore();
  }
  // kenar ışığı ve alttan karartma
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(0, 90, 0, 280, 'rgba(8,8,20,0)', 'rgba(8,8,20,.25)', 'rgba(8,8,20,.92)'); g.fillRect(-190, -190, 380, 470); g.fillStyle = lg(-190, 0, 190, 0, 'rgba(18,20,54,.38)', 'rgba(18,20,54,0)', warm ? 'rgba(255,170,90,.12)' : 'rgba(150,190,255,.14)'); g.fillRect(-190, -190, 380, 470);
  return (cache[key] = cv);
}
