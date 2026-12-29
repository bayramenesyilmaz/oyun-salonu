// Haftalık sıralama ve herkese açık profil. Veritabanına yalnız Sıralama açılınca bağlanır, kapanınca bağlantı da kapanır.
import { hafta, haftaBakildi, haftaOdul, gonderildi, kasa, seviye } from './kasa.js';
import { kimim } from './kimlik.js';
const N = () => import('../engine/oproom.js');
export const kart = () => { const k = kimim(), s = seviye(); return { n: k.ad || 'Oyuncu', r: k.renk, a: k.av || '', f: k.cr || '', u: k.ulke || '', b: k.bio || '', l: s.s, t: kasa().kupa }; };
export async function bagla() { const m = await N(), B = await m.baglan(); return { B, kapat: () => m.birak(B) }; }
export async function gonder(B) { const K = kasa(), h = K.h, p = kart(), ok = {}; const { b, t, ...o } = p; for (const g in K.hk) if (K.hk[g] !== K.hx[g] || K.hx.im !== JSON.stringify(p)) { await B.set(`sira/${h}/${g}/${B.uid}`, { ...o, k: K.hk[g], uk: (p.u || 'XX') + String(K.hk[g]).padStart(6, '0') }); ok[g] = K.hk[g]; } if (Object.keys(ok).length || K.hx.im !== JSON.stringify(p)) { await B.set(`profil/${B.uid}`, { ...o, b, t }); gonderildi({ ...ok, im: JSON.stringify(p) }); } }
// kullanıcı adı ve avatar değiştiyse profil kaydını günceller: kısa süre bağlanır, yazar, bağlantıyı kapatır
let yaz = 0; export async function profilYaz() { const p = kart(), im = [p.n, p.r, p.a, p.f, p.u, p.b].join('|'); if (yaz) return; try { if (localStorage.getItem('profil-im') === im) return; } catch { return; } yaz = 1; let b; try { b = await bagla(); await b.B.set('profil/' + b.B.uid, p); localStorage.setItem('profil-im', im); } catch { /* sonraki açılışta */ } finally { b?.kapat(); yaz = 0; } if (kart().n !== p.n) profilYaz(); }
export const liste = async (B, g, u, h = hafta(), n = 50) => { const v = await B.top(`sira/${h}/${g}`, u ? 'uk' : 'k', n, u ? [u, u + '\uf8ff'] : null); return Object.entries(v || {}).map(([id, x]) => ({ id, ...x })).sort((a, b) => b.k - a.k); };
export const profil = (B, uid) => B.get('profil/' + uid);
// geçen hafta ilk üçe girdiyse ödülü bir kez verir
export async function gecenHafta(B) { const h = hafta(Date.now() - 6048e5); if (haftaBakildi(h)) return null; const L = await liste(B, 'genel', '', h, 3), i = L.findIndex((x) => x.id === B.uid), o = haftaOdul(h, i); return o ? { yer: i + 1, o } : null; }
// istek, öneri, şikâyet: önce Telegram'a ileten adres, olmazsa veritabanı kutusu
export async function istek(o) { const v = { ...o, ad: kimim().ad || '', s: window.__app ? 'uygulama' : 'site', z: Date.now() }; try { const r = await fetch((window.__site || '') + '/api/istek', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }); if (r.ok) return true; } catch { /* kutuya düşer */ } let b; try { b = await bagla(); await b.B.set(`istek/${b.B.uid.slice(0, 40)}/${Date.now()}`, v); return true; } catch { return false; } finally { b?.kapat(); } }
