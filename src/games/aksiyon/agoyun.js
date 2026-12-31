// Kurucunun yönettiği 3B oyunların ortak gövdesi: zaman, ağ, isimler, mesajlar. Bot koltukları kurucunun telefonunda oynar.
// Alt sınıf verir: kur(S), adim(), gorunus(dt,t), kamera(hemen,dt), hudAl(), islem(istek) → olaylar, olayGoster(o), baslaD()
import { THREE, Cizici, Toz } from './dunya.js';
import { Kisi } from '../mesale/kisi.js';
export const DT = 1 / 60, kis = (v, a, b) => (v < a ? a : v > b ? b : v), ara = (a, b, k) => a + (b - a) * k, yv = (v, n = 2) => +v.toFixed(n);
export class AgOyun {
  constructor(cv, o, { poz = 1.05, toz = 420 } = {}) {
    this.o = o; this.cb = o.cb || {}; this.net = o.room || null; this.K = o.K; this.ben = o.ben || 0; const S = (this.cz = new Cizici(cv, {})).sahne, r = this.cz.r; this.S = S; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = poz; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; this.toz = new Toz(toz); S.add(this.toz.m);
    this.gir = { x: 0, z: 0 }; this.t = -3.6; this.ak = 0; this.sonS = 9; this.gon = 0; this.gonD = 0; this.kalpD = 0; this.hed = {}; this.hg = 0; this.msT = 0; this.sars = 0; this.kx = 0; this.kzz = 0; this.B2 = this.K.map(() => ({})); this.kur(S); this.D = o.D ? structuredClone(o.D) : this.baslaD(); this.cz.onBoy = () => this.kamera(1, 0.016); this.kamera(1, 0.016); r.compile?.(S, this.cz.kam);
  }
  kisiler(S, boy = 1.22) { return this.K.map((k, i) => { const v = new Kisi({ ...k.tip, bandana: k.renk }); v.k.scale.setScalar(boy); S.add(v.k); if (i !== this.ben) { v.et = this.etiket(k.ad, k.renk); S.add(v.et); } return v; }); }
  halka(a, b, c, op) { const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 36), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; this.S.add(m); return m; }
  etiket(ad, renk) { const c = document.createElement('canvas'); c.width = 256; c.height = 56; const g = c.getContext('2d'); g.font = '800 30px "Outfit Variable",sans-serif'; const w = Math.min(240, g.measureText(ad).width + 30); g.fillStyle = renk; g.beginPath(); g.roundRect(128 - w / 2, 4, w, 46, 23); g.fill(); g.textAlign = 'center'; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5; g.strokeText(ad, 128, 38, 220); g.fillStyle = '#fff'; g.fillText(ad, 128, 38, 220); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, fog: false })); s.scale.set(2.4, 0.525, 1); s.renderOrder = 9; return s; }
  // kişi hayalet ya da yarı saydam görünür
  saydam(v, a, renk = '#ffffff') { if (v._sy === a + renk) return; v._sy = a + renk; v.mal.transparent = v.mal2.transparent = a < 1; v.mal.opacity = v.mal2.opacity = a; v.mal.color.set(renk); v.g.traverse((o) => { if (o.isSkinnedMesh) o.castShadow = a >= 1; }); }
  sarsinti(dt) { this.sars = Math.max(0, this.sars - dt * 1.6); const s = this.sars * this.sars * 0.7; return () => (Math.random() - 0.5) * s; }
  host() { return !this.net || this.net.isHost; } bizim(i) { return i === this.ben || (this.host() && !!this.K[i].bot); }
  istek(o) { if (this.host()) this.olay(this.islem(o) || [], 1); else this.yolla(o); }
  olay(O, acil) { if (!O.length) return; this.dkd = 1; if (acil) this.gonD = 0; for (const o of O) this.olayGoster(o); if (this.net) this.bk = [...(this.bk || []), ...O]; }
  soyle(b, r = '', sn = 2) { this.ms = { b, r, k: (this.msN = (this.msN || 0) + 1) }; this.msT = sn; }
  sonla(r) { if (this.verdi) return; this.verdi = 1; if (this.host()) this.cb.son?.(r); }
  kare(dt) {
    if (this.kapandi) return; if (this.net) { const h = (this.net.B.saat() - this.o.bas) / 1000; if (Math.abs(h - this.t - this.ak) > 0.3) { this.t = h; this.ak = 0; } } this.ak = Math.min(0.15, this.ak + dt); while (this.ak >= DT) { this.ak -= DT; this.t += DT; this.adim(); }
    const t = this.t, s = Math.ceil(-t); if (s < this.sonS && s >= 0 && s <= 3) { this.sonS = s; this.cb.say?.(s); this.saySes?.(s); } else if (s < 0 && this.sonS > 0) { this.sonS = 0; this.cb.say?.(null); } if (this.msT > 0 && (this.msT -= dt) <= 0) this.ms = null; this.gonder(); this.gorunus(dt, t); this.kamera(0, dt); this.toz.m.material.uniforms.h.value = innerHeight; this.toz.ilerle(dt); this.cz.ciz(dt); this.hg -= dt; if (this.hg <= 0) { this.hg = 0.08; this.cb.hud?.(this.hudAl()); }
  }
  yolla(o) { this.net?.sendEv({ t: 'g', a: JSON.stringify({ ...o, m: this.o.mac }) }); }
  gonder() { const n = this.net; if (!n) return; const s = performance.now(); if (n.isHost && (this.dkd || this.bk?.length || s > this.kalpD) && s > this.gonD) { this.dkd = 0; this.kalpD = s + 1500; this.gonD = s + (n.dogrudan ? 60 : 130); this.yolla({ t: 'D', D: this.D, O: this.bk || [] }); this.bk = []; if (s > (this.metaT || 0)) { this.metaT = s + 9000; this.cb.kaydet?.(this.D); } } if (s < this.gon) return; this.gon = s + (n.dogrudan ? 40 : 80); const L = []; this.L.forEach((p, i) => { if (this.bizim(i)) L.push([i, yv(p.x), yv(p.z), yv(p.vx, 1), yv(p.vz, 1), yv(p.yon), ...(this.ekVer?.(p) || [])]); }); n.sendPos({ a: JSON.stringify({ m: this.o.mac, L }), x: 0, y: 0 }); }
  posAl(u, v) { let d; try { d = JSON.parse(v.a); } catch { return; } if (d.m !== this.o.mac) return; for (const q of d.L) { const i = q[0]; if (!this.L[i] || this.bizim(i)) continue; if (!this.K[i].bot && this.K[i].id !== u) continue; this.hed[i] = { al: performance.now(), q }; } }
  evAl(u, v) { let e; try { e = JSON.parse(v.a); } catch { return; } if (e.m !== this.o.mac) return; if (e.t === 'D') { if (!this.host()) { this.D = e.D; for (const o of e.O) this.olayGoster(o); } } else if (this.host() && (e.p === undefined || this.K[e.p]?.id === u)) this.istek(e); }
  durumAl(D) { if (!this.host() && D && this.t > 0 && this.D.no < D.no - 6) this.D = D; }
  uzak(p) { const h = this.hed[p.i]; if (!h) return; const q = h.q, g = Math.min(0.28, (performance.now() - h.al) / 1000 + (this.net?.gecikme?.() || 0.06)), X = q[1] + q[3] * g, Z = q[2] + q[4] * g, k = Math.hypot(X - p.x, Z - p.z) > 3.5 ? 1 : 0.15; p.vx = q[3]; p.vz = q[4]; p.x = ara(p.x + p.vx * DT, X, k); p.z = ara(p.z + p.vz * DT, Z, k); let d = q[5] - p.yon; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yon += d * 0.25; this.ekAl?.(p, q); }
  koltuk(K2, ben) { K2.forEach((k, i) => { const y = this.K[i]; if (y && y.id !== k.id) { this.K[i] = { ...y, ad: k.ad, id: k.id, bot: k.bot, us: k.us }; delete this.hed[i]; if (this.V[i].et) { this.S.remove(this.V[i].et); this.V[i].et = this.etiket(k.ad, k.renk); this.S.add(this.V[i].et); } } }); if (ben >= 0 && ben !== this.ben) this.ben = ben; this.dkd = 1; }
  kapat() { this.kapandi = 1; this.V.forEach((v) => v.kapat()); this.yerKapat?.(); this.cz.kapat(); this.cz.r.forceContextLoss(); }
}
