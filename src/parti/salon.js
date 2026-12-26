// Salon: açık odalar, çevrim içi oyuncular ve oyun istekleri.
// Bağlantı, oyuncu Online bölümüne ya da bir oda ekranına girince kurulur; "çevrim içi görün" açıksa uygulama kapanana dek sürer.
import { ayar } from './ayar.js';
import { engelli } from './kimlik.js';
let S = null, say = 0, bekle = null, benimki = null; const D = new Set(), don = { odalar: null, kisiler: null, istek: null, hata: '', uid: null };
const yay = () => D.forEach((f) => f({ ...don })), ESKI = 3 * 36e5, izinYok = (e) => /permission/i.test(String(e?.code || e?.message || e));
export const salonDinle = (f) => { D.add(f); f({ ...don }); return () => D.delete(f); };
const kart0 = async () => (await import('./bulut.js')).kart();
async function ac() {
  const m = await import('../engine/oproom.js'), B = await m.baglan(), q = { B, m, u: [] }; don.uid = B.uid; don.hata = '';
  const iz = (p, f) => q.u.push(B.watch(p, f, (e) => { don.hata = izinYok(e) ? 'kural' : 'ag'; yay(); }));
  iz('acik', (v) => { const t = Date.now(); don.odalar = Object.entries(v || {}).map(([c, o]) => ({ c, ...o })).filter((o) => o.g && t - o.z < ESKI && !engelli(o.h)).sort((a, b) => b.z - a.z); yay(); });
  iz('cevrim', (v) => { don.kisiler = Object.entries(v || {}).map(([id, o]) => ({ id, ...o })).filter((o) => o.n && Date.now() - o.z < ESKI * 2 && !engelli(o.id)); yay(); });
  iz('davet/' + B.uid, (v) => { const L = Object.entries(v || {}).map(([id, o]) => ({ id, ...o })).filter((o) => Date.now() - o.z < 9e4 && !engelli(o.id)).sort((a, b) => b.z - a.z); don.istek = L[0] || null; yay(); });
  return q;
}
// oda ekranı ve Online sekmesi açıkken tutulur; bırakınca, çevrim içi görünmek istemiyorsa bağlantı kapanır
export function tut() { say++; clearTimeout(bekle); try { if (ayar().cevrim) sessionStorage.setItem('salon', '1'); } catch { /* yok */ } if (!S) { S = ac().then((q) => { gorun(); return q; }); S.catch((e) => { S = null; don.hata = izinYok(e) ? 'kural' : 'ag'; yay(); }); } let b = 0; return () => { if (b) return; b = 1; if (--say === 0) bekle = setTimeout(kapat, 900); }; }
async function kapat() { if (say > 0 || !S) return; const s = S; S = null; try { const q = await s; q.u.forEach((f) => f?.()); await q.B.remove('cevrim/' + q.B.uid).catch(() => {}); q.m.birak(q.B); } catch { /* yok */ } don.odalar = don.kisiler = don.istek = null; }
let ne = '', oda = '';
// herkese görünen durum: hangi oyunda, bekleyen odası var mı
export async function gorun(o) { if (o) { ne = o.g ?? ne; oda = o.c ?? oda; } if (!S) return; const q = await S.catch(() => null); if (!q) return; const p = 'cevrim/' + q.B.uid; if (!ayar().cevrim) { q.B.remove(p).catch(() => {}); return; } const { b, t, ...k } = await kart0(); void b; void t; q.B.onDisconnectRemove(p); q.B.set(p, { ...k, g: ne, c: oda, z: Date.now() }).catch(() => {}); }
export async function istekYolla(kime, g, c) { const q = await S; const { b, t, ...k } = await kart0(); void b; void t; await q.B.set(`davet/${kime}/${q.B.uid}`, { n: k.n, r: k.r, a: k.a, f: k.f, g, c, z: Date.now() }); }
export async function istekSil(id, red) { don.istek = null; yay(); if (!S) return; const q = await S; q.B.remove(`davet/${q.B.uid}/${id}`).catch(() => {}); if (red) { const k = await kart0(); q.B.set(`davet/${id}/${q.B.uid}`, { n: k.n, r: k.r, a: k.a, f: k.f, red: 1, z: Date.now() }).catch(() => {}); } }
// açık odayı listeye yaz / güncelle / kaldır
export async function odaIlan(kod, o) { const q = await S?.catch(() => null); if (!q) return; const p = 'acik/' + kod; if (!o) { if (benimki === kod) benimki = null; q.B.remove(p).catch(() => {}); return; } if (benimki !== kod) { benimki = kod; q.B.onDisconnectRemove(p); } const k = await kart0(); q.B.set(p, { h: q.B.uid, n: k.n, a: k.a, f: k.f, r: k.r, u: k.u, z: Date.now(), ...o }).catch((e) => { if (izinYok(e)) { don.hata = 'kural'; yay(); } }); }
// bu oturumda Online'a girildiyse sayfa değişince de çevrim içi kal (istek gelebilsin)
export const surdur = () => { try { if (ayar().cevrim && sessionStorage.getItem('salon')) return tut(); } catch { /* yok */ } return () => {}; };
