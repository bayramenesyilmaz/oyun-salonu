// Akıllı görüntü kalitesi: bütün oyunlar aynı yerden yönetilir. Kareler gecikirse önce parlama hafifler, sonra çözünürlük iner.
// Telefon kendini saniyede 30 kareye kilitlemişse (iPhone Düşük Güç Modu) kalite düşürmek işe yaramaz: bir kez denenir, fark etmezse görüntü eski haline döner.
import { ayar } from '../parti/ayar.js';
const Q = [1, 1, 0.8, 0.65, 0.52], SON = Q.length - 1, N = 60, GUN = 3 * 864e5;
const oku = () => { try { return JSON.parse(localStorage.getItem('kalite') || '{}'); } catch { return {}; } };
const oturum = (v) => { try { if (v !== undefined) sessionStorage.setItem('otuz', v ? '1' : ''); return !!sessionStorage.getItem('otuz'); } catch { return false; } };
export const hizlar = oku;
export const hizSil = () => { try { localStorage.removeItem('kalite'); } catch { /* yok */ } oturum(0); };
// sıralı kare sürelerinden özet
export const ozet = (L) => { const s = [...L].sort((a, b) => a - b), k = (u) => s[Math.min(s.length - 1, Math.floor(s.length * u))]; return { ort: L.reduce((a, b) => a + b, 0) / L.length, med: k(0.5), d: k(0.88) - k(0.12) }; };
export const kilitli = (o) => o.med > 31 && o.med < 36 && o.d < 5;
export class Kalite {
  constructor(uygula, ad = location.pathname.split('/')[1] || 'ana') {
    this.uygula = uygula; this.ad = ad; this.mod = ayar().goruntu || 'oto'; const e = oku()[ad]; this.s = this.mod === 'akici' ? 2 : this.mod === 'oto' && e && Date.now() - e.z < GUN ? Math.min(SON, e.s || 0) : 0; this.L = []; this.atla = 50; this.son = 0; this.ol = 0; this.dene = null; this.otuz = oturum();
  }
  get q() { return Q[this.s]; }
  get hafif() { return this.s > 0; }
  sec(s) { if (s === this.s) return; this.s = s; this.L = []; this.atla = 25; this.uygula?.(this.q, this.hafif); }
  // her çizimden sonra bir kez çağrılır
  kare(n = performance.now()) {
    const d = n - this.son; this.son = n; if (!(d > 2 && d < 220)) { this.atla = Math.max(this.atla, 12); return; } if (this.atla > 0) { this.atla--; return; } this.L.push(d); if (this.L.length < N) return; const o = ozet(this.L); this.L = []; this.f = Math.round(1000 / o.ort); if (++this.ol % 4 === 1) this.yaz();
    if (this.mod === 'guzel') return; const yavas = o.ort > (this.otuz ? 39 : 21);
    if (this.dene) { const { s, ms } = this.dene; this.dene = null; if (o.ort > ms * 0.88) { this.otuz = oturum(1); this.sec(s); this.yaz(); return; } if (!yavas) { this.geri = 3; this.sec(1); return; } }
    // yalnız parlamayı kapatmak yettiyse çözünürlük tam kalır
    if (this.geri) { const g = this.geri; this.geri = 0; if (yavas) this.sec(g); this.yaz(); return; }
    if (!yavas) return; if (kilitli(o) && !this.otuz && this.s < 3) { this.dene = { s: this.s, ms: o.ort }; this.sec(3); return; } if (this.s < SON) { this.sec(this.s + 1); this.yaz(); }
  }
  yaz() { if (this.dene) return; try { const K = oku(); K[this.ad] = { s: this.s, f: this.f || 0, o: this.otuz ? 1 : 0, z: Date.now() }; localStorage.setItem('kalite', JSON.stringify(K)); } catch { /* yok */ } }
}
// hafif kipte parlak karışım ve gölge bulanıklığı atlanır: iPhone'da en pahalı iki 2B işlem
const P = typeof CanvasRenderingContext2D === 'undefined' ? null : CanvasRenderingContext2D.prototype;
export function hafifCizim(g, acik) { if (!P) return; if (!g.__hf) { const h = (g.__hf = { v: false }); for (const [ad, yok] of [['globalCompositeOperation', (v) => (v === 'lighter' ? 'source-over' : v)], ['shadowBlur', () => 0]]) { const o = Object.getOwnPropertyDescriptor(P, ad); if (!o?.set) continue; Object.defineProperty(g, ad, { configurable: true, get() { return o.get.call(this); }, set(v) { o.set.call(this, h.v ? yok(v) : v); } }); } } g.__hf.v = !!acik; }
