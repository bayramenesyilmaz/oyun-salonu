// Masa oyunlarının ortak 3B sahnesi: ışık, kamera, doku, parçacık, uyarlamalı kalite.
import { Kalite } from '../../engine/kalite.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
export { THREE };
export const COLORS = ['#ff5a5f', '#3d9bff', '#ffc22e', '#3ecf7a', '#b06bff', '#ff8f3d'];
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
export function wood(base = '#c98d52', dark = '#8a5429', w = 256, h = 256, rep, vertical) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); if (vertical) { g.translate(w, 0); g.rotate(Math.PI / 2); }
    const L = vertical ? h : w, H = vertical ? w : h;
    for (let i = 0; i < 70; i++) { g.strokeStyle = dark; g.globalAlpha = 0.05 + Math.random() * 0.16; g.lineWidth = 0.6 + Math.random() * 2.2; const y = Math.random() * H, a = Math.random() * 9; g.beginPath(); for (let x = 0; x <= L; x += 8) g.lineTo(x, y + Math.sin(x * 0.018 + a) * 5); g.stroke(); }
    g.globalAlpha = 1;
  }, rep);
}
const THEMES = {
  bar: { bg: '#1d1210', fog: ['#1d1210', 28, 70], hemi: ['#ffd9ac', '#3a1f16', 0.55], key: ['#ffe2bb', 2.1, [6, 17, 7]], env: 0.35 },
  neon: { bg: '#0d0b22', fog: ['#0d0b22', 34, 80], hemi: ['#b9c4ff', '#2a1748', 0.7], key: ['#ffffff', 1.8, [5, 18, 10]], env: 0.45 },
  day: { bg: '#9fd8f5', fog: ['#c5e8f3', 60, 170], hemi: ['#dff3ff', '#6b8a4a', 1.1], key: ['#fff1d2', 2.5, [-14, 26, 12]], env: 0.4 },
  sunset: { bg: '#f3a779', fog: ['#f0ad86', 50, 190], hemi: ['#ffd3b0', '#3c5a70', 0.9], key: ['#ffc995', 2.3, [-20, 14, -26]], env: 0.4 },
};
// yan ekranda isimler, bilgi ve ipucu solda bir sütunda durur; oyun alanı kalan yerin ortasına oturur
let slk; export const yanPay = () => { if (innerHeight >= innerWidth) return 0; if (!slk) { slk = document.createElement('i'); slk.style.cssText = 'position:fixed;visibility:hidden;width:env(safe-area-inset-left,0px)'; document.body.append(slk); } return 172 + (slk.offsetWidth || 0); };
export class Stage {
  constructor(canvas) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
    this.cv = canvas; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400); this.kl = new Kalite((q) => { if (this.key && this.kl.s > 2) this.key.castShadow = false; if (q !== this.q) this.resize(); }); this.look = new THREE.Vector3(); this.want = { p: new THREE.Vector3(0, 10, 10), l: new THREE.Vector3(), k: 5 }; this.parts = []; this.shake = 0;
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); this.ray = new THREE.Raycaster(); this.v2 = new THREE.Vector2(); this.onR = () => this.resize(); addEventListener('resize', this.onR); this.resize();
  }
  theme(name, span = 16) {
    const t = THEMES[name], s = this.scene; s.background = new THREE.Color(t.bg); s.fog = new THREE.Fog(...t.fog); s.environmentIntensity = t.env; const h = new THREE.HemisphereLight(...t.hemi), k = new THREE.DirectionalLight(t.key[0], t.key[1]); k.position.set(...t.key[2]); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 90 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; s.add(h, k, k.target); this.key = k; this.resize(); return k;
  }
  resize() { const w = innerWidth, h = innerHeight; this.q = this.kl.q; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(1.75, devicePixelRatio || 1) * this.q); this.r.setSize(w, h, false); const y = (this.pay = this.yan === 0 ? 0 : yanPay()); this.cam.aspect = w / h; if (y) this.cam.setViewOffset(w, h, -(y - (this.sag || 0)) / 2, 0, w, h); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); this.onResize?.(); }
  // istenen genişlik ve yüksekliği (dünya birimi) sığdıran uzaklık
  dist(w, h) { const t = Math.tan((this.cam.fov * Math.PI) / 360); return Math.max(h / (2 * t), w / (2 * t * ((this.W - this.pay - (this.pay ? this.sag || 0 : 0)) / this.H))); }
  aim(px, py, pz, lx, ly, lz, k = 5) { this.want.p.set(px, py, pz); this.want.l.set(lx, ly, lz); this.want.k = k; if (k === 0) { this.cam.position.copy(this.want.p); this.look.copy(this.want.l); } }
  mesh(geo, mat, x = 0, y = 0, z = 0, cast = true, recv = true, parent) { const m = new THREE.Mesh(geo, mat.isMaterial ? mat : new THREE.MeshStandardMaterial({ roughness: 0.6, ...mat })); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; (parent || this.scene).add(m); return m; }
  box(w, h, d, mat, x, y, z, p) { return this.mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, true, true, p); }
  pick(x, y, objs) { this.v2.set((x / this.W) * 2 - 1, -(y / this.H) * 2 + 1); this.ray.setFromCamera(this.v2, this.cam); return this.ray.intersectObjects(objs, false)[0]; }
  onPlane(x, y, n, c) { this.v2.set((x / this.W) * 2 - 1, -(y / this.H) * 2 + 1); this.ray.setFromCamera(this.v2, this.cam); const p = new THREE.Plane(n, -c), o = new THREE.Vector3(); return this.ray.ray.intersectPlane(p, o); }
  project(v) { const p = v.clone().project(this.cam); return [((p.x + 1) / 2) * this.W, ((1 - p.y) / 2) * this.H, p.z < 1]; }
  burst(x, y, z, n = 40, cols = COLORS, sp = 6, size = 0.12, g = 9) { this.pg ||= new THREE.BoxGeometry(1, 1, 0.25); for (let i = 0; i < n && this.parts.length < 160; i++) { const m = new THREE.Mesh(this.pg, new THREE.MeshBasicMaterial({ color: cols[i % cols.length], transparent: true })); m.position.set(x, y, z); m.scale.setScalar(size * (0.6 + Math.random())); const a = Math.random() * 6.3, u = Math.random(); this.scene.add(m); this.parts.push({ m, v: new THREE.Vector3(Math.cos(a) * sp * u, sp * (0.5 + Math.random() * 0.8), Math.sin(a) * sp * u), t: 1.1 + Math.random() * 0.8, g }); } }
  // yumuşak duman/ateş bulutu
  puff(x, y, z, n, cols, size, life = 1, rise = 1) { this.pt ||= canvasTex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.5, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.pt, color: cols[i % cols.length], transparent: true, depthWrite: false })); m.position.set(x + (Math.random() - 0.5) * size * 0.6, y + (Math.random() - 0.5) * size * 0.5, z + (Math.random() - 0.5) * size * 0.4); const s = size * (0.6 + Math.random() * 0.6); this.scene.add(m); this.parts.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 1.5, rise, 0), t: life * (0.7 + Math.random() * 0.5), g: 0, s, L: life }); } }
  frame(dt) {
    const w = this.want, k = w.k ? 1 - Math.exp(-dt * w.k) : 1; this.cam.position.lerp(w.p, k); this.look.lerp(w.l, k); this.shake = Math.max(0, this.shake - dt * 1.6); const s = this.shake * this.shake * 0.35; this.cam.lookAt(this.look.x + (Math.random() - 0.5) * s, this.look.y + (Math.random() - 0.5) * s, this.look.z);
    this.parts = this.parts.filter((p) => { p.t -= dt; p.v.y -= p.g * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 7; p.m.rotation.y += dt * 5; p.m.material.opacity = p.s ? Math.min(0.9, (p.t / p.L) * 1.3) : Math.min(1, p.t * 2); if (p.s) p.m.scale.setScalar(p.s * (1.5 - 0.9 * Math.min(1, p.t / p.L))); if (p.t <= 0) { this.scene.remove(p.m); p.m.material.dispose(); return false; } return true; });
    this.r.render(this.scene, this.cam); if (this.inset) { const i = this.inset, R = this.r; R.setScissorTest(true); const y = this.H - i.y - i.h; R.setViewport(i.x, y, i.w, i.h); R.setScissor(i.x, y, i.w, i.h); const a = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.render(this.scene, i.cam); R.shadowMap.autoUpdate = a; R.setScissorTest(false); R.setViewport(0, 0, this.W, this.H); } this.kl.kare();
  }
  dispose() { removeEventListener('resize', this.onR); this.scene.traverse((o) => { o.geometry?.dispose?.(); for (const m of [].concat(o.material || [])) { m.map?.dispose?.(); m.dispose?.(); } }); this.r.dispose(); }
}
// kenarı yumuşatılmış kutu
export function yuvar(w, h, d, r = 0.09) { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.98, bevelOffset: -r * 0.98, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * r) / 2); const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, m = Math.max(w, d, h); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (Math.abs(n.getY(i)) > 0.6) uv.setXY(i, d > w ? z / m : x / m, d > w ? x / m : z / m); else uv.setXY(i, (Math.abs(n.getX(i)) > 0.6 ? z : x) / m, y / m); } return g; }
