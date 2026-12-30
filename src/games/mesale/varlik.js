// Ortak malzemeler: karakterler, bitkiler, ahşap dokusu. Bir kez yüklenir, oyun boyunca paylaşılır.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
const Y = '/lib/ada/', resim = (ad) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(ad)); i.src = Y + ad; });
const doku = (im, srgb = 1, tekrar = 0) => { const t = new THREE.Texture(im); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; };
// renkli gürültüden gri ayrıntı dokusu (tek kanal): renk köşelerden gelir, bu yalnız damarı verir
const gri = (im, kn, a, b) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const v = 255 * Math.min(1, a + (b * p[i + kn]) / 255); p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; } g.putImageData(d, 0, 0); return doku(c, 1, 1); };
let V = null, S = null;
export const varlik = () => V;
// bitkiler ve yer dokuları: başka oyunlar da kullanır
let CV = null;
export function cevre(say = (p) => p) {
  return (CV ||= (async () => {
    const r = (a) => say(resim(a)), [bj, yp, pa, mu, eg, ci, [ka, ze]] = await Promise.all([say(fetch(Y + 'bitki.json').then((x) => x.json())), r('yaprak.webp'), r('palmiye.webp'), r('muz.webp'), r('egrelti.webp'), r('cicek.webp'), say(Promise.all([resim('kabuk.webp'), resim('zemin.webp')]))]);
    const bitki = {}; for (const k in bj) { const q = bj[k], G = new THREE.BufferGeometry(), N = q.p.length / 3; G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q.p.map((v) => v / 100)), 3)); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(q.n.map((v) => v / 20)), 3)); if (q.u.length) G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.u.map((v) => v / 200)), 2)); else G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2)); const cl = new Float32Array(N * 4), C = new THREE.Color(); for (let i = 0; i < N; i++) { C.setRGB(q.c[i * 4] / 255, q.c[i * 4 + 1] / 255, q.c[i * 4 + 2] / 255); cl.set([C.r, C.g, C.b, q.c[i * 4 + 3] / 255], i * 4); } G.setAttribute('color', new THREE.BufferAttribute(cl, 4)); { const I = q.i.length ? q.i : [...Array(N).keys()]; for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; G.setIndex(I); } if (k.startsWith('kaya')) for (let i = 0; i < N; i++) G.attributes.uv.setXY(i, (q.p[i * 3] + q.p[i * 3 + 2] * 0.6) / 260, q.p[i * 3 + 1] / 260); bitki[k] = G; }
    return { bitki, D: { yaprak: doku(yp), palmiye: doku(pa), muz: doku(mu), egrelti: doku(eg), cicek: doku(ci), ahsap: gri(ka, 1, 0.62, 0.5), kabuk: gri(ka, 0, 0.5, 0.6), kum: gri(ze, 2, 0.8, 0.28), cim: gri(ze, 1, 0.66, 0.5), kaya: gri(ze, 0, 0.62, 0.55) } };
  })().catch((e) => { CV = null; throw e; }));
}
export function yukle(ilerle) {
  return (S ||= (async () => {
    const gl = new GLTFLoader(); let n = 0; const T = 10, say = (p) => p.then((v) => { ilerle?.(++n / T); return v; }), g = (a) => say(gl.loadAsync(Y + a));
    const [a, b, c, q] = await Promise.all([g('kisi_a.glb'), g('kisi_b.glb'), g('kisi_c.glb'), cevre(say)]); V = { kisi: { a, b, c }, anim: a.animations, ...q };
    return V;
  })().catch((e) => { S = null; throw e; }));
}
// ---- karakter boyaları: hücre = "sütun,satır". ten, saç, üst (takım rengi), ikinci renk
const HUC = { a: { t: ['0,0', '5,2'], s: ['1,0'], u: ['0,1'], k: ['1,1'], e: ['5,0'], y: ['6,0'], p: ['7,1'], b: ['3,2'], g: ['2,0'], m: ['3,0'] }, b: { t: ['0,0', '1,1', '7,2'], s: ['1,0'], u: ['0,1'], k: ['7,0'], e: ['2,1'], y: ['6,0'], p: ['7,1'], b: ['3,2'], g: ['2,0'], m: ['3,0'] }, c: { t: ['0,0', '7,2'], s: ['1,0'], u: ['0,1'], k: ['3,0', '4,0'], e: ['5,0'], y: ['2,2', '0,2'], p: ['7,1', '1,1'], b: ['3,2'], g: ['2,0'], m: [] } };
const koyult = (c, k) => { const q = new THREE.Color(c); q.multiplyScalar(k); return '#' + q.getHexString(); };
export function boya(mod, r) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'), R = { t: r.ten, s: r.sac, u: r.ust, k: r.ikinci || '#fff1d6', e: r.kemer || '#f4ead4', y: '#7a5233', p: r.alt || '#33435c', b: r.bot || '#5a3d28', g: '#1c1714', m: '#d9b36a' }; g.fillStyle = '#c9b48f'; g.fillRect(0, 0, 128, 64);
  for (const k in R) for (const h of HUC[mod][k]) { const [x, y] = h.split(',').map(Number), q = g.createLinearGradient(0, y * 16, 0, y * 16 + 16); q.addColorStop(0.1, R[k]); q.addColorStop(0.95, koyult(R[k], k === 't' ? 0.78 : 0.6)); g.fillStyle = q; g.fillRect(x * 16, y * 16, 16, 16); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t;
}
