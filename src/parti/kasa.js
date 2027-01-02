// Kasa: elmas, kupa, günlük görevler, alınan süsler. Bu telefonda saklanır; sıralamaya yalnız kupa ve isim gider (bulut.js).
// Elmas gerçek parayla alınmaz, başkasına aktarılmaz, bahis konmaz: yalnız oynayarak ya da isteyerek izlenen reklamla kazanılır.
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } }, yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* yok */ } }, D = new Set();
export const gun = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// hafta pazartesi 00.00 (Türkiye saati) başlar, herkes için aynıdır
const PZT = Date.UTC(2024, 0, 1) - 3 * 36e5, HF = 6048e5; export const hafta = (t = Date.now()) => 'h' + Math.floor((t - PZT) / HF), haftaBiter = () => PZT + (Math.floor((Date.now() - PZT) / HF) + 1) * HF;
const taze = () => ({ e: 60, kupa: 0, h: hafta(), hk: {}, hx: {}, d: '', dk: {}, g: {}, al: [], seri: 0, sd: '', rs: 0, rn: 0, sahip: ['kedi', 'tilki', 'ayi', 'tavsan', 'c0', 'laf0'], maç: 0, gal: 0 });
let K = null;
const kur = () => { if (!K) { K = { ...taze(), ...oku('kasa', {}) }; const a = oku('kapis-altin', 0); if (a > 0) { K.e += a; try { localStorage.removeItem('kapis-altin'); } catch { /* yok */ } } } const b = gun(), h = hafta(); if (K.h !== h) { K.ho = K.h; K.h = h; K.hk = {}; K.hx = {}; } if (K.d !== b) { K.d = b; K.dk = {}; K.g = {}; K.al = []; K.rn = 0; } return K; };
const kay = () => { yaz('kasa', K); D.forEach((f) => f()); };
export const kasa = () => kur(), kasaDinle = (f) => { D.add(f); return () => D.delete(f); };
export const elmas = () => kur().e, elmasEkle = (n) => { kur(); K.e = Math.max(0, Math.round(K.e + n)); kay(); };
export const harca = (n) => { if (kur().e < n) return false; elmasEkle(-n); return true; };
export const reklamsiz = () => kur().rs > Date.now(), reklamsizEkle = (gn) => { kur(); K.rs = Math.max(Date.now(), K.rs) + gn * 864e5; kay(); };
export const sahip = (id) => kur().sahip.includes(id), satinAl = (id, f) => { if (sahip(id)) return true; if (!harca(f)) return false; K.sahip.push(id); kay(); return true; };
// ---- kupa. Her oyunun bir ağırlığı var: uzun ve ustalık isteyen oyun daha çok kupa verir
export const DEGER = { ucus: 4, vurus: 2.5, yergok: 4, kordamla: 4, pinpon: 2.5, langirt: 2.5, vampir: 4, papaz: 2, dama: 2.5, mangala: 2, domino: 2, saklan: 3.5, ates: 3, tek: 2, kizma: 2, bomba: 2.5, temas: 3, mutfak: 3, bil: 2, zirve: 4, oyuncak: 3, park: 2.5, yuzbir: 4, okey: 3, tombala: 2, vagon: 3, satranc: 3, tavla: 2.5, pisti: 2, batak: 3, amiral: 2, hafiza: 1.5, sudoku: 1.5, kose: 3, ikimiz: 1.5, bilardo: 2.5, kostebek: 2.5, denge: 2, misket: 2, golf: 2, okculuk: 2, dart: 1.5, halisaha: 2, mesale: 3, viraj: 3, ferman: 3, hat: 3, kafa: 1.5, hokey: 1.5, yokus: 1.5, sumo: 1.5, yasak: 1.5, ciz: 1.5, casus: 1.5, isim: 1.5, kutu: 1.2, sos: 1, xox: 0.6, sekme: 1.2, lokum: 1, isik: 1.2, kayak: 1.2, renk: 2.5, yildiz: 1.2, ikibin: 1, gezegen: 2.5, golgedovus: 2, bulutyaris: 2, boya: 2, kanat: 1.5, evsahibi: 1.5 };
let pz = 0; export const puanGit = (ms = 2500) => { clearTimeout(pz); pz = setTimeout(() => import('./bulut.js').then((m) => m.puanYolla()).catch(() => {}), ms); };
const TAVAN = 400; // bir oyundan günde en çok
export function kupaEkle(id, n) { kur(); const v = Math.max(0, Math.min(Math.round(n), TAVAN - (K.dk[id] || 0))); if (v) { K.dk[id] = (K.dk[id] || 0) + v; K.hk[id] = (K.hk[id] || 0) + v; K.hk.genel = (K.hk.genel || 0) + v; K.kupa += v; kay(); puanGit(); } return v; }
// bir maç ya da bölüm bitti. n: rakip/bölüm zorluğu 0-11, eski: daha önce geçilmişti
export function mac(id, { online, kazandi, n = 0, eski, bolum }) { kur(); K.maç++; if (kazandi) K.gal++; const w = DEGER[id] || 1; ilerle('oyna', 1); if (kazandi) ilerle('kazan', 1); if (online) ilerle('online', 1); if (bolum && kazandi) ilerle('bolum', 1); K.g.liste ||= []; if (!K.g.liste.includes(id)) { K.g.liste.push(id); ilerle('farkli', 1); } kay(); return kupaEkle(id, 10 * w * (online ? (kazandi ? 1.6 : 0.4) : kazandi ? (1 + n * 0.08) * (eski ? 0.35 : 1) : 0.12)); }
export const seviye = (k = kur().kupa) => { const s = Math.floor(Math.sqrt(k / 45)) + 1; return { s, o: (k - 45 * (s - 1) ** 2) / (45 * (2 * s - 1)), t: s < 4 ? 'Çaylak' : s < 9 ? 'Oyuncu' : s < 16 ? 'Kurt' : s < 26 ? 'Usta' : 'Efsane' }; };
// ---- günlük
const GOREV = [['oyna', 3, '3 maç ya da bölüm oyna'], ['kazan', 2, '2 kez kazan'], ['farkli', 3, '3 farklı oyun dene'], ['online', 1, 'Bir arkadaşınla online oyna'], ['bolum', 3, '3 bulmaca bölümü geç'], ['oyna', 6, '6 maç ya da bölüm oyna'], ['kazan', 4, '4 kez kazan'], ['laf', 1, 'Bir rakibine laf at'], ['bolum', 6, '6 bulmaca bölümü geç']];
const ilerle = (k, n) => { K.g[k] = (K.g[k] || 0) + n; };
export const gorevSay = (k, n = 1) => { kur(); ilerle(k, n); kay(); };
export const GOREV_E = 50, HEPSI_E = 80;
export function gorevler() { kur(); let s = [...K.d].reduce((a, x) => (a * 31 + x.charCodeAt(0)) % 99991, 7); const L = [], h = GOREV.map((_, i) => i); while (L.length < 3) { s = (s * 48271 + 11) % 99991; const i = h.splice(s % h.length, 1)[0]; if (!L.some((x) => x.k === GOREV[i][0])) L.push({ k: GOREV[i][0], n: GOREV[i][1], t: GOREV[i][2] }); } return L.map((x, i) => ({ ...x, v: Math.min(x.n, K.g[x.k] || 0), al: K.al.includes(i) })); }
export function gorevAl(i) { const L = gorevler(), g = L[i]; if (!g || g.al || g.v < g.n) return 0; K.al.push(i); let e = GOREV_E; if (K.al.length === 3) e += HEPSI_E; elmasEkle(e); return e; }
export const SERI = [20, 30, 40, 50, 60, 80, 150];
export const gunluk = () => { kur(); const dun = gun(Date.now() - 864e5), s = K.sd === K.d ? K.seri : K.sd === dun ? K.seri % 7 : 0; return { acik: K.sd !== K.d, i: K.sd === K.d ? s - 1 : s }; };
export function gunlukAl() { const g = gunluk(); if (!g.acik) return 0; K.seri = g.i + 1; K.sd = K.d; elmasEkle(SERI[g.i]); return SERI[g.i]; }
// ---- ödüllü reklam: günde en çok 6, yalnız oyuncu isterse
export const REKLAM_E = 60, REKLAM_G = 6; export const reklamKalan = () => Math.max(0, REKLAM_G - kur().rn);
export async function reklamIzle() { if (!window.__ads?.odul || !reklamKalan()) return 0; const t = await window.__ads.odul(); if (!t) return 0; kur(); K.rn++; elmasEkle(REKLAM_E); return REKLAM_E; }
// geçen haftanın ilk üçü: elmas ve reklamsız gün
export const HAFTA_ODUL = [[500, 7], [300, 3], [150, 1]];
export function haftaOdul(h, yer) { kur(); const k = 'ho-' + h; if (K[k] !== undefined) return null; K[k] = yer; const o = HAFTA_ODUL[yer]; if (o) { K.rs = Math.max(Date.now(), K.rs) + o[1] * 864e5; K.e += o[0]; } kay(); return o || null; }
export const haftaBakildi = (h) => kur()['ho-' + h] !== undefined;
export const gonderildi = (o) => { kur(); K.hx = { ...K.hx, ...o }; kay(); };
