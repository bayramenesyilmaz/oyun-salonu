// Salon: açık odalar, çevrim içi oyuncular ve oyun istekleri.
// Bağlantı, oyuncu Online bölümüne ya da bir oda ekranına girince kurulur; "çevrim içi görün" açıksa uygulama kapanana dek sürer.
import { ayar } from './ayar.js';
import { engelli } from './kimlik.js';
let S = null, say = 0, bekle = null, benimki = null; let sonIlan = null, saat = () => Date.now(); const D = new Set(), silindi = new Set(), don = { odalar: null, kisiler: null, istek: null, hata: '', uid: null };
const yay = () => D.forEach((f) => f({ ...don })), ESKI = 6 * 36e5, NABIZ = 4e4, CANLI = 15e4, izinYok = (e) => /permission/i.test(String(e?.code || e?.message || e));
export const salonDinle = (f) => { D.add(f); f({ ...don }); return () => D.delete(f); };
const kart0 = async () => (await import('./bulut.js')).kart();
async function ac() {
  const m = await import('../engine/oproom.js'), B = await m.baglan(), q = { B, m, u: [] }; don.uid = B.uid; if (B.saat) saat = B.saat; don.hata = '';
  const iz = (p, f) => q.u.push(B.watch(p, f, (e) => { don.hata = izinYok(e) ? 'kural' : 'ag'; yay(); }));
  // yalnız nabzı atan odalar görünür; kurucusu gitmiş olanlar listeden ve sunucudan temizlenir
  let ham = {}; const suz = () => { const t = saat(), H = Object.entries(ham).map(([c, o]) => ({ c, ...o })); don.odalar = H.filter((o) => o.g && t - o.z < CANLI && !engelli(o.h)).sort((a, b) => b.z - a.z); yay(); for (const o of H) if (t - o.z >= CANLI && !silindi.has(o.c) && silindi.size < 30) { silindi.add(o.c); supur(B, o.c, o.h); } };
  iz('acik', (v) => { ham = v || {}; suz(); }); let n = 0; const sa = setInterval(() => { if (don.odalar) suz(); if (++n % 4 === 0) { gorun(); if (sonIlan) yazIlan(q); } }, NABIZ / 4); q.u.push(() => clearInterval(sa));
  iz('cevrim', (v) => { don.kisiler = Object.entries(v || {}).map(([id, o]) => ({ id, ...o })).filter((o) => o.n && saat() - o.z < ESKI && !engelli(o.id)); yay(); });
  iz('davet/' + B.uid, (v) => { const L = Object.entries(v || {}).map(([id, o]) => ({ id, ...o })).filter((o) => saat() - o.z < 9e4 && !engelli(o.id)).sort((a, b) => b.z - a.z); don.istek = L[0] || null; yay(); });
  return q;
}
// boş kalmış oda: içinde oyuncu yoksa önce oda, sonra ilanı silinir (kural başkasının dolu odasına izin vermez)
async function supur(B, c, h) { try { if (h !== B.uid) { const pl = await B.get(`ops/${c}/pl`); if (pl) return; await B.remove('ops/' + c); } await B.remove('acik/' + c); } catch { /* izin yoksa kurucusunundur */ } }
// oda ekranı ve Online sekmesi açıkken tutulur; bırakınca, çevrim içi görünmek istemiyorsa bağlantı kapanır
export function tut() { say++; clearTimeout(bekle); try { if (ayar().cevrim) sessionStorage.setItem('salon', '1'); } catch { /* yok */ } if (!S) { S = ac().then((q) => { gorun(); return q; }); S.catch((e) => { S = null; don.hata = izinYok(e) ? 'kural' : 'ag'; yay(); }); } let b = 0; return () => { if (b) return; b = 1; if (--say === 0) bekle = setTimeout(kapat, 900); }; }
async function kapat() { if (say > 0 || !S) return; const s = S; S = null; try { const q = await s; q.u.forEach((f) => f?.()); await q.B.remove('cevrim/' + q.B.uid).catch(() => {}); q.m.birak(q.B); } catch { /* yok */ } don.odalar = don.kisiler = don.istek = null; sonIlan = null; }
let ne = '', oda = '';
// herkese görünen durum: hangi oyunda, bekleyen odası var mı
export async function gorun(o) { if (o) { ne = o.g ?? ne; oda = o.c ?? oda; } if (!S) return; const q = await S.catch(() => null); if (!q) return; const p = 'cevrim/' + q.B.uid; if (!ayar().cevrim) { q.B.remove(p).catch(() => {}); return; } const { b, t, ...k } = await kart0(); void b; void t; q.B.onDisconnectRemove(p)?.catch?.(() => {}); q.B.set(p, { ...k, g: ne, c: oda, z: saat() }).catch(() => {}); }
export async function istekYolla(kime, g, c) { const q = await S; const { b, t, ...k } = await kart0(); void b; void t; await q.B.set(`davet/${kime}/${q.B.uid}`, { n: k.n, r: k.r, a: k.a, f: k.f, g, c, z: saat() }); }
// arkadaş eklenince karşıya küçük bir haber gider
export async function dostHaber(kime) { if (!S) return; const q = await S, k = await kart0(); await q.B.set(`davet/${kime}/${q.B.uid}`, { n: k.n, r: k.r, a: k.a, f: k.f, g: 'dost', z: saat() }).catch(() => {}); }
export async function istekSil(id, red) { don.istek = null; yay(); if (!S) return; const q = await S; q.B.remove(`davet/${q.B.uid}/${id}`).catch(() => {}); if (red) { const k = await kart0(); q.B.set(`davet/${id}/${q.B.uid}`, { n: k.n, r: k.r, a: k.a, f: k.f, red: 1, z: saat() }).catch(() => {}); } }
// açık odayı listeye yaz / güncelle / kaldır
export async function odaIlan(kod, o) { const q = await S?.catch(() => null); if (!q) return; if (!o) { if (benimki === kod) { benimki = null; sonIlan = null; } q.B.remove('acik/' + kod).catch(() => {}); return; } benimki = kod; sonIlan = { kod, o }; return yazIlan(q); }
// 'bağlantı koparsa sil' emri kayıt yazıldıktan SONRA verilir: sunucu, henüz olmayan kaydı silme emrini reddeder. Kopup dönünce de her nabızda yenilenir.
async function yazIlan(q) { const { kod, o } = sonIlan, p = 'acik/' + kod; try { const k = await kart0(); if (sonIlan?.kod !== kod) return; await q.B.set(p, { h: q.B.uid, n: k.n, a: k.a, f: k.f, r: k.r, u: k.u, z: saat(), ...o }); if (sonIlan?.kod === kod) await q.B.onDisconnectRemove(p); } catch (e) { if (izinYok(e)) { if (sonIlan?.kod === kod && sonIlan.o === o && sonIlan.yazildi) sonIlan = null; else { don.hata = 'kural'; yay(); } } return; } if (sonIlan?.kod === kod) sonIlan.yazildi = 1; }
// bu oturumda Online'a girildiyse sayfa değişince de çevrim içi kal (istek gelebilsin)
export const surdur = () => { try { if (ayar().cevrim && sessionStorage.getItem('salon')) return tut(); } catch { /* yok */ } return () => {}; };
