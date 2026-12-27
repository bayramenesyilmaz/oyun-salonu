// Son Vagon'un sahnesi: yandan görünen tren, yürüyen oyuncu, dokunulacak şeyler, saklanma ve kovalama.
import { clamp, lerp } from '../masa/stage2.js';
import { figure } from './kisiler.js';
import { AGAC, ALT, DAG, DIREK, E, GECE, KAR, PPU, UST, ZEMIN, vagon } from './cizim.js';
import { VAGON } from './hikaye.js';
import * as Ses from './ses.js';
import { titre } from '../../parti/ayar.js';
import { layer } from '../masa/stage2.js';
const HIZ = 2.35;
export class Sahne {
  constructor(st, ui) { this.st = st; this.ui = ui; this.f = new Set(); this.d = []; this.no = 0; this.yon = 0; this.mesgul = 0; this.t = 0; this.yol = 0; this.v = 1; this.k = {}; this.isik = 1; st.draw = (g) => this.ciz(g); st.onResize = () => this.kam(1); }
  // ---- hikâyenin kullandığı komutlar
  var(k) { return this.f.has(k) || this.d.includes(k); }
  isle(k) { if (!this.f.has(k)) { this.f.add(k); this.ui.kaydet(this); } this.amac(); }
  async al(k) { if (this.d.includes(k)) return; this.d.push(k); this.ui.kaydet(this); Ses.FX.learn(); titre(20); await this.ui.al(k); this.amac(); }
  soyle(kim, ...L) { return this.sira(L, (t) => this.ui.soyle(kim, t)); } dus(...L) { return this.sira(L, (t) => this.ui.soyle('demir', t, 1)); } kur0() { this.V.kur?.(this); }
  async sira(L, f) { this.konus = 1; try { for (const t of L) { if (this.bitti) return; await f(t); } } finally { this.konus = 0; } }
  sec(...L) { return this.ui.sec(L); } bulmaca(k, o) { return this.ui.bulmaca(k, o); }
  bekle(s) { return new Promise((r) => setTimeout(r, s * 1000)); }
  async kararma(f, t = 0.5) { this.ui.kara(1); await this.bekle(t); await f?.(); await this.bekle(0.15); this.ui.kara(0); await this.bekle(0.3); }
  kisi(k) { return this.K.find((x) => x.id === k); }
  yuru(k, x) { return new Promise((r) => { const q = k === 'demir' ? this.p : this.kisi(k); if (!q) { r(); return; } q.hd = x; q.hr = r; }); }
  amac() { this.ui.amac(this.V?.amac?.(this) || ''); }
  async yap(f) { if (this.mesgul || this.bitti) return; this.mesgul = 1; this.yon = 0; this.p.hd = null; this.hed = null; this.ui.mesgul(1); try { await f(); } finally { this.mesgul = 0; this.ui.mesgul(0); this.amac(); } }
  // ---- vagona giriş
  // sahneyi kurar, açılışı oynatacak işlevi geri verir
  gir(no) {
    this.no = no; const V = (this.V = VAGON[no]); this.O = V.yer.map((o) => ({ ...o })); this.K = (V.kisi || []).map((k) => ({ dir: 1, ph: 0, ...k })); this.p = { x: V.bas || 1, dir: 1, ph: 0, w: 0 }; this.sak = null; this.yakin = null; this.g = null; this.isik = 1; this.v = V.hiz ?? 1; this.kur(); this.kam(1); Ses.setMood(V.muzik); Ses.tren(this.v, V.dis); this.ui.vagon(no); this.gizli = 0; this.say = 0; this.sunaG = 0; V.kur?.(this); this.amac(); return () => this.yap(async () => { if (!this.f.has('g' + no)) { await V.gir?.(this); this.isle('g' + no); } });
  }
  kur() {
    const s = this.st, V = this.V; s.temizle(); s.gok('#0b1430'); s.katman('gok', GECE(V.dis ? 1 : 0), 0, 0, 1, 1, 1, { sabit: 1 }); this.D ||= { dag: DAG(), agac: AGAC(), direk: DIREK(), kar: KAR(), zemin: ZEMIN() };
    const D = this.D; s.katman('dag', D.dag, 0, -5.2, 28, 6, 0); s.katman('agac', D.agac, 0, -2.75, 22, 3.3, 0); if (!V.dis) s.katman('direk', D.direk, 0, -3.7, 30, 3.8, 0); s.katman('kar', D.kar, 0, -7.4, 18, 10.4, 0); s.katman('zemin', D.zemin, 0, 1.02, 20, 5.6, 0); if (V.dis) V.katman(s, this); else s.katman('ic', vagon(this.no, V.L, V.pen, V.lam, (g, r) => V.esya(g, r, this)), -0.6, -UST / 100, V.L + 1.2, (UST + ALT) / 100);
    s.katman('kose', layer(64, 128, (g, w, h) => { const q = g.createRadialGradient(w / 2, h * 0.46, h * 0.22, w / 2, h * 0.5, h * 0.72); q.addColorStop(0, 'rgba(4,6,20,0)'); q.addColorStop(1, 'rgba(4,6,20,.72)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }), 0, 0, 1, 1, 1, { sabit: 1, on: 1 });
    this.on = {}; if (V.on) for (const [k, q] of Object.entries(V.on(this))) this.on[k] = { ...q, im: layer(q.w * PPU, q.h * PPU, (g) => { g.scale(PPU / 100, PPU / 100); g.translate(q.ox ?? 0, q.h * 100); q.f(g); }) };
    if (V.karanlik) this.sis = layer(512, 512, (g) => { const q = g.createRadialGradient(256, 256, 22, 256, 256, 256); q.addColorStop(0, 'rgba(3,4,14,0)'); q.addColorStop(0.3, 'rgba(3,4,14,.3)'); q.addColorStop(0.62, 'rgba(3,4,14,.9)'); q.addColorStop(1, 'rgba(3,4,14,.965)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); });
  }
  tazele() { if (this.V.dis) return; const V = this.V, k = this.st.K.get('ic'); if (!k) return; const im = vagon(this.no, V.L, V.pen, V.lam, (g, r) => V.esya(g, r, this)), c = k.im.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, im.width, im.height); c.drawImage(im, 0, 0); }
  kam(h) { if (!this.V) return; const s = this.st, yan = s.W > s.H, z = yan ? s.H / 5.35 : Math.min(s.W / 4.1, s.H / 7.6), y = yan ? -1.75 : -s.H / z * 0.105, hw = s.W / 2 / z, L = this.V.L, x = this.p.x + this.p.dir * 0.35; s.aim(hw * 2 > L + 1.6 ? L / 2 : clamp(x, hw - 0.75, L - hw + 0.75), y, z, h ? 0 : 3.4); }
  // ---- girdi
  dugme(d) { this.yon = d; if (d) { this.hed = null; this.p.hd = null; } }
  dokun(X, Y) { if (this.mesgul || this.sak) return; const x = this.st.sx(X), y = this.st.sy(Y); let b = null, m = 0.75; for (const o of this.acik()) { const d = Math.hypot((o.x - x) * 1, Math.max(0, Math.abs((o.y ?? -1.6) - y) - 1) * 0.8); if (d < m) { m = d; b = o; } } this.hed = b ? { x: b.x, o: b } : y < 1.2 && y > -4.2 ? { x: clamp(x, 0.4, this.V.L - 0.4) } : null; }
  acik() { return this.O.filter((o) => !o.c || o.c(this)); }
  eylem() { if (this.bitti) return; if (this.sak) { this.sak = null; Ses.FX.swing(); this.ui.eylem(null); return; } const o = this.yakin; if (!o || this.mesgul) return; Ses.FX.tap(); titre(10); this.hed = null; if (o.anlik) { o.f(this); return; } this.gor(o); }
  gor(o) { const k = this.no + ':' + o.id; this.k[k] = 1; if (Math.abs(o.x - this.p.x) > 0.12 && !o.anlik) this.p.dir = Math.sign(o.x - this.p.x) || 1; const n = this.K.find((q) => Math.abs(q.x - o.x) < 0.42 && (!q.c || q.c(this)) && !q.on); return this.yap(async () => { if (n && o.id !== 'masa') { const d = Math.sign(this.p.x - n.x) || -1, h = clamp(n.x + d * 0.86, 0.4, this.V.L - 0.4); if (Math.abs(this.p.x - n.x) < 0.7) { await this.yuru('demir', h); } this.p.dir = -d; if (!n.y && !n.dans) n.dir = d; } await o.f(this); }); }
  // ---- döngü
  update(dt) {
    this.t += dt; const V = this.V; if (!V) return; this.yol += dt * this.v; Ses.teker(dt * this.v); const p = this.p; let d = 0; if (p.hd != null) { d = Math.sign(p.hd - p.x); if (Math.abs(p.hd - p.x) < 0.06) { d = 0; p.hd = null; p.hr?.(); p.hr = null; } } else if (!this.mesgul && !this.sak && !this.bitti) { if (this.yon) d = this.yon; else if (this.hed) { const h = this.hed, u = h.x - p.x; if (Math.abs(u) < (h.o ? 0.3 : 0.07)) { this.hed = null; if (h.o) { this.yakin = h.o; this.eylem(); } } else d = Math.sign(u); } }
    this.it = null; if (d) { p.dir = d; let n = p.x + d * HIZ * (p.hd != null ? 0.85 : 1) * dt; if (V.engel) n = V.engel(this, n, d, dt); n = clamp(n, 0.35, V.L - 0.35); p.w = lerp(p.w, Math.abs(n - p.x) > 0.0005 ? 1 : 0.2, Math.min(1, dt * 12)); p.x = n; const e = Math.floor(p.ph / Math.PI); p.ph += dt * 8.6; if (Math.floor(p.ph / Math.PI) !== e) Ses.FX.step(); } else p.w = lerp(p.w, 0, Math.min(1, dt * 12));
    for (const k of this.K) { if (k.hd != null) { const u = k.hd - k.x; if (Math.abs(u) < 0.05) { k.hd = null; k.w = 0; k.hr?.(); k.hr = null; } else { k.dir = Math.sign(u); k.x += k.dir * 1.7 * dt; k.ph += dt * 8; k.w = 0.9; } } else if (k.dans) { k.ph += dt * 3.2; } }
    V.dongu?.(this, dt); let b = null, m = 0.62; if (!this.mesgul && !this.sak) for (const o of this.acik()) { const u = Math.abs(o.x - p.x); if (u < (o.g || m) && u < m + 0.001) { m = Math.min(m, u); b = o; } } if (b !== this.yakin || this.sak !== this.sk0) { this.yakin = b; this.sk0 = this.sak; this.ui.eylem(this.sak ? 'Çık' : b ? b.t : null); } this.kam();
  }
  ciz(g) {
    const s = this.st, V = this.V; if (!V) return; const T = this.t, z = s.c.z, sol = -s.W / 2 / z; s.c.y += Math.sin(T * 5.1) * 0.0016 * this.v;
    // dışarısı kayar: katman iki kopya genişliğinde, bir kopya dolunca başa sarar
    for (const [k, w, h, y] of [['dag', 14, 0.25, -5.2], ['agac', 11, 4.4, -2.75], ['direk', 15, 13, -3.7], ['kar', 9, 0, -7.4], ['zemin', 10, 9.5, 1.02]]) { const q = s.K.get(k); if (!q) continue; const o = k === 'kar' ? this.yol * 7.5 + T * 1.1 : this.yol * h, p = k === 'dag' ? 0.12 : k === 'kar' ? 0.5 : 1; const x = -(((o + s.c.x * p) % w) + w) % w; q.x = sol + x - (k === 'direk' ? 0 : 0); q.y = y - s.c.y; if (k === 'kar') q.y += Math.sin(T * 0.7) * 0.15; if (q.w / 2 - s.W / z < 0) q.w = q.w; }
    s.world(1); const A = V.karanlik && !this.f.has('isik') ? [0.62, 0.68, 0.95] : V.amb || [1, 1, 1], fig = (k, x, y, o) => { g.save(); g.translate(x, y); g.scale(0.01, 0.01); figure(g, k, 0, 0, { amb: A, time: T, ...o }); g.restore(); };
    // tekerler
    if (!V.dis) for (const x of [0.75, 1.85, V.L - 1.85, V.L - 0.75]) { if (Math.abs(x - s.c.x) > s.W / 2 / z + 0.6) continue; g.save(); g.translate(x, 0.76); g.rotate(this.yol * 9); g.fillStyle = '#3a3d48'; g.beginPath(); g.arc(0, 0, 0.33, 0, 7); g.fill(); g.strokeStyle = '#8d96a6'; g.lineWidth = 0.045; g.beginPath(); g.arc(0, 0, 0.3, 0, 7); for (let i = 0; i < 6; i++) { g.moveTo(0, 0); g.lineTo(Math.cos(i * 1.047) * 0.29, Math.sin(i * 1.047) * 0.29); } g.stroke(); g.fillStyle = '#c79a45'; g.beginPath(); g.arc(0, 0, 0.07, 0, 7); g.fill(); g.restore(); }
    V.arka?.(this, g, fig, T); for (const k of this.K) if (!k.c || k.c(this)) { if (k.on) continue; const ot = k.y > 0.1; if (ot) { g.save(); g.beginPath(); g.rect(k.x - 2, -5, 4, 4.94); g.clip(); } fig(k.kim || k.id, k.x, k.y || 0, { dir: k.dir, ph: k.ph, walk: k.w || 0, act: k.act, s: k.s, ...(k.dans ? { walk: 0.32 } : {}) }); if (ot) g.restore(); }
    for (const q of Object.values(this.on)) if (!q.c || q.c(this)) g.drawImage(q.im, q.x, q.y ?? -q.h, q.w, q.h);
    for (const k of this.K) if (k.on && (!k.c || k.c(this))) fig(k.kim || k.id, k.x, k.y || 0, { dir: k.dir, ph: k.ph, walk: k.w || 0, s: k.s, ...(k.kosu ? { run: 1 } : {}) });
    if (!this.sak && !this.gizli) fig('demir', this.p.x, 0, { dir: this.p.dir, ph: this.p.ph, walk: this.p.w, s: 1 }); V.ust?.(this, g, fig, T);
    // karanlık: ışık oyuncunun çevresinde
    if (this.sis && !this.f.has('isik')) { const r = this.sak ? 3.4 : 5.6, x = this.sak ? this.sak.x : this.p.x, y = -1.5; g.fillStyle = 'rgba(3,4,14,.965)'; const X0 = s.c.x + sol - 1, X1 = s.c.x - sol + 1, Y0 = s.c.y - s.H / 2 / z - 1, Y1 = s.c.y + s.H / 2 / z + 1; g.beginPath(); g.rect(X0, Y0, X1 - X0, y - r - Y0 + 0.01); g.rect(X0, y + r - 0.01, X1 - X0, Math.max(0, Y1 - y - r)); g.rect(X0, y - r, Math.max(0, x - r - X0) + 0.01, 2 * r); g.rect(x + r - 0.01, y - r, Math.max(0, X1 - x - r), 2 * r); g.fill(); g.drawImage(this.sis, x - r, y - r, r * 2, r * 2); }
    V.enust?.(this, g, fig, T); s.drawParts();
    // işaretler
    if (!this.mesgul && !this.sak && !this.bitti) for (const o of this.acik()) { const u = Math.abs(o.x - this.p.x), y = (o.y ?? -1.9) + Math.sin(T * 3 + o.x) * 0.05, yk = o === this.yakin, yeni = !this.k[this.no + ':' + o.id] || o.hep?.(this); if (u > 4.6) continue; if (this.sis && !this.f.has('isik') && u > 2.7) continue; g.globalAlpha = yk ? 1 : yeni ? 0.92 : 0.4; g.fillStyle = yk ? '#ffd36a' : '#fff'; g.beginPath(); const r = yk ? 0.13 : yeni ? 0.095 : 0.06; g.moveTo(o.x, y - r * 1.25); g.lineTo(o.x + r, y); g.lineTo(o.x, y + r * 1.25); g.lineTo(o.x - r, y); g.fill(); g.strokeStyle = 'rgba(8,10,30,.75)'; g.lineWidth = 0.03; g.stroke(); g.globalAlpha = 1; }
  }
  dispose() { this.bitti = 1; Ses.kapat(); }
}
