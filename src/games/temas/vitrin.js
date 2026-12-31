// Hazırlık ekranı: askerin elinde seçilen silah
import { THREE } from '../aksiyon/dunya.js';
import { Asker } from './asker.js';
export class Vitrin {
  constructor(cv, sil, tema) { const r = (this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true })), S = (this.S = new THREE.Scene()), k = (this.k = new THREE.PerspectiveCamera(26, 1, 0.1, 30)); this.cv = cv; r.toneMapping = THREE.ACESFilmicToneMapping; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); S.add(new THREE.HemisphereLight('#dfeaf2', '#6b5a48', 1.5)); const d = new THREE.DirectionalLight('#ffe4bd', 3.2), a = new THREE.DirectionalLight('#ff8a50', 2.2); d.position.set(2, 3, 3); a.position.set(-3, 2, -2.5); S.add(d, a); this._b = () => this.boy(); addEventListener('resize', this._b); this.koy(sil, tema); this.boy(); let t = performance.now(); const don = (n) => { if (this.kp) return; const dt = Math.min(0.05, (n - t) / 1000); t = n; this.t = (this.t || 0) + dt; this.a.guncel({ x: 0, y: 0, z: 0, vx: 0, vz: 0, yaw: Math.PI - 0.62 + Math.sin(this.t * 0.45) * 0.42, pit: Math.sin(this.t * 0.7) * 0.03, yer: 1, olu: 0 }, dt); r.render(S, k); requestAnimationFrame(don); }; requestAnimationFrame(don); void k; }
  boy() { const w = this.cv.clientWidth, h = this.cv.clientHeight; this.r.setSize(w, h, false); this.k.aspect = w / h; const z = w / h > 1.1 ? 4.1 : 4.6; this.k.position.set(0.05, 1.32, z); this.k.lookAt(0.05, 1.16, 0); this.k.updateProjectionMatrix(); }
  koy(sil, tema) { if (this.tm !== tema) { this.a?.kapat(); this.tm = tema; this.a = new Asker({ tema, ta: 0, renk: '#49b6ff', sil }); this.S.add(this.a.k); } this.a.silah(sil); this.a.tp = 1; }
  kapat() { this.kp = 1; removeEventListener('resize', this._b); this.a.kapat(); this.r.dispose(); this.r.forceContextLoss(); }
}
