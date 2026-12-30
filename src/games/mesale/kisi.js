// Yarışmacının görünen hâli: iskeletli gövde, takım bandanası, hareket geçişleri.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { boya, varlik } from './varlik.js';
import { Yapi } from './yapi.js';
export const OLCEK = 0.68, ORAN = 0.74;
let KL = null; const klip = (V) => (KL ||= Object.fromEntries(V.anim.map((a) => [a.name, a])));
const bandana = {}; const bant = (c) => (bandana[c] ||= (() => { const Y = new Yapi(), K = [], I = [], n = 22; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a); for (const [y, r] of [[-0.09, 0.528], [0, 0.556], [0.09, 0.53]]) K.push([x * r, y, z * r * 0.99, x, y * 3, z, 0, 0]); if (i < n) for (let j = 0; j < 2; j++) { const t = i * 3 + j; I.push(t, t + 1, t + 3, t + 1, t + 4, t + 3); } } Y.ham(K, I, c); for (const s of [-1, 1]) Y.kut(s * 0.09, -0.16, -0.58, 0.05, 0.16, 0.025, c, { rz: s * 0.4, rx: 0.3, yuvar: 0.02 }); Y.kut(0, 0, -0.55, 0.07, 0.07, 0.06, c, { yuvar: 0.03 }); return Y.orgu(); })());
export class Kisi {
  constructor(tip, { golge = 1 } = {}) {
    const V = varlik(), K = klip(V); this.tip = tip; this.k = new THREE.Group(); this.g = clone(V.kisi[tip.mod].scene); this.g.scale.setScalar(OLCEK * (tip.boy || 1)); this.k.add(this.g); this.dk = boya(tip.mod, tip); this.mal = new THREE.MeshLambertMaterial({ map: this.dk }); this.mal2 = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.g.traverse((o) => { if (o.isSkinnedMesh) { o.material = this.mal; o.castShadow = !!golge; o.frustumCulled = false; this.gv = o; } if (o.name === 'head') this.bas = o; if (o.name === 'handslot.r' || o.name === 'handslotr') this.el = o; if (o.name === 'chest') this.gogus = o; });
    if (this.bas && tip.bandana) { const b = new THREE.Mesh(bant(tip.bandana), this.mal2); b.position.y = tip.mod === 'b' ? 0.62 : 0.6; b.rotation.x = -0.08; if (tip.mod === 'b') b.scale.setScalar(1.0); this.bas.add(b); }
    this.mx = new THREE.AnimationMixer(this.g); this.a = {}; this.K = K; this.su = ''; this.kl = 0; this.egim = 0; this.oyna('Idle', 1, 0);
  }
  ak(ad) { return (this.a[ad] ||= this.mx.clipAction(this.K[ad])); }
  oyna(ad, hz = 1, gec = 0.14) { if (this.kl > 0) return; if (this.su === ad) { this.ak(ad).timeScale = hz; return; } const e = this.ak(this.su || ad), y = this.ak(ad); y.reset(); y.setLoop(THREE.LoopRepeat, Infinity); y.enabled = true; y.timeScale = hz; y.setEffectiveWeight(1); y.play(); if (e !== y) e.crossFadeTo(y, gec, false); this.su = ad; }
  yap(ad, hz = 1, sure = 0, don = 0) { const e = this.ak(this.su), y = this.ak(ad); y.reset(); y.setLoop(THREE.LoopOnce, 1); y.clampWhenFinished = true; y.enabled = true; y.timeScale = hz; y.setEffectiveWeight(1); y.play(); if (e !== y) e.crossFadeTo(y, 0.07, false); this.su = ad; this.kl = sure || this.K[ad].duration / hz; if (don) this.kl = 1e9; }
  // halata ya da bara asılı: kollar yukarıda, sırayla uzanır
  kollar(t) { if (!this.klr) { this.klr = []; this.g.traverse((o) => { if (/^upperarm\.?[lr]$/.test(o.name)) this.klr.push(o); }); } const s = Math.sin(t * 7); this.klr.forEach((o, i) => { o.parent.updateWorldMatrix(true, false); const q = o.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), y = new THREE.Vector3(((/l$/.test(o.name) ? 1 : -1) * 0.18), 1, (i ? s : -s) * 0.28).normalize(); y.applyQuaternion(this.k.quaternion).applyQuaternion(q); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), y); }); }
  birak() { this.kl = 0; }
  // hareket durumundan görünüş: p yalnız sayılardan oluşur (uzaktaki oyuncu da aynı)
  guncel(p, dt, t) {
    const h = Math.hypot(p.vx, p.vz); let d = p.yon - this.k.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.k.rotation.y += d * Math.min(1, dt * 14); this.k.position.set(p.x, p.y, p.z); if (this.kl > 0) this.kl -= dt; let eg = 0, yk = 0; this.asi = 0;
    if (p.ser > 0) { if (!this.svr) { this.svr = 1; this.kl = 0; this.yap('Hit_A', 1.2, 0.25); } eg = -0.9 * Math.min(1, p.ser * 3); } else { this.svr = 0;
      if (p.zip) { this.oyna('Jump_Idle', 1); this.asi = 1; } else if (p.yat && p.at <= 0) { this.oyna('Walking_C', h > 0.5 ? 1.7 : 0.2); eg = 1.12; yk = 0.22; } else if (p.at > 0 || p.sur > 0 && !p.yer) { this.kl = 0; this.oyna('Jump_Idle', 1.4, 0.06); eg = 1.2; yk = 0.3; } else if (p.agda) this.oyna('Walking_A', 1.9); else if (!p.yer) this.oyna(p.vy > 0 ? 'Jump_Idle' : 'Jump_Idle', 1, 0.09); else if (p.kat_kay) { this.oyna('Sit_Floor_Idle', 1); eg = -0.25; yk = 0.06; } else if (h > 0.7) this.oyna(p.el ? 'Running_B' : 'Running_A', Math.max(0.6, h / 5.2)); else this.oyna(p.sevin ? 'Cheer' : 'Idle', 1); }
    this.egim += (eg - this.egim) * Math.min(1, dt * 16); this.g.rotation.x = this.egim; this.g.position.y = yk * Math.min(1, Math.abs(this.egim)) ; this.mal.emissive?.setScalar(p.kor > 0.05 ? 0.07 + 0.07 * Math.sin(t * 26) : 0); this.k.visible = !(p.dis > 0) && !p.olu; if (this.k.visible) { this.mx.update(dt); if (this.bas) this.bas.scale.setScalar(ORAN); for (const b of this.bcK || []) b.scale.y = 1.12; if (this.asi) this.kollar(t); }
  }
  kapat() { this.dk.dispose(); this.mal.dispose(); this.mal2.dispose(); this.mx.stopAllAction(); this.k.parent?.remove(this.k); }
}
