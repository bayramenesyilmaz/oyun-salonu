// Arkadaşlar: bu telefonda saklanan liste, kullanıcı adıyla arama ve çağırma satırları. Online sekmesi ve oda ekranı birlikte kullanır.
import { useEffect, useRef, useState } from 'react';
import { Av } from './avatar.jsx';
import { OYUN } from './liste.js';
import { engelli, ulkeAd } from './kimlik.js';
const D = new Set(), oku = () => { try { return JSON.parse(localStorage.getItem('dost') || '[]'); } catch { return []; } }, yaz = (L) => { try { localStorage.setItem('dost', JSON.stringify(L.slice(0, 200))); } catch { /* yok */ } D.forEach((f) => f()); };
export const dostlar = oku, dostMu = (id) => oku().some((x) => x.id === id);
export const dostEkle = (k) => { const { id, n, a = '', f = '', r = 0, u = '' } = k; if (!id || dostMu(id)) return; yaz([{ id, n, a, f, r, u }, ...oku()]); import('./salon.js').then((m) => m.dostHaber?.(id)).catch(() => {}); };
export const dostSil = (id) => yaz(oku().filter((x) => x.id !== id));
export const useDost = () => { const [, f] = useState(0); useEffect(() => { const g = () => f((x) => x + 1); D.add(g); return () => D.delete(g); }, []); return oku(); };
// Türkçe harf farkı gözetmeden ada göre arama anahtarı
export const anahtar = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' })[c]).replace(/[^a-z0-9]/g, '');
const RENK = ['#ff5a5f', '#3d8bff', '#f5a300', '#1fae74', '#a45bff', '#ff6fb5', '#10a9b8', '#8d6e4f'];
const Yildiz = ({ d }) => <svg viewBox="0 0 24 24" className={d ? 'd' : ''} aria-hidden="true"><path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900L12 16.900l-5.300 2.800 1.100-5.900L3.500 9.700l5.900-.8z" /></svg>;
// kisiler: çevrim içi liste. dugme(k, on): satırın sağındaki düğme
export default function Dostlar({ kisiler = [], uid, dugme, kisiAc, haric = {}, sade }) {
  const L = useDost(), [q, setQ] = useState(''), [bul, setBul] = useState(null), t = useRef(0), on = new Map(kisiler.map((x) => [x.id, x])), a = anahtar(q);
  useEffect(() => { clearTimeout(t.current); if (a.length < 2) { setBul(null); return undefined; } setBul('ara'); let ol = 0; t.current = setTimeout(async () => { try { const m = await import('./bulut.js'); const r = await m.adAra(a); if (!ol) setBul(r); } catch { if (!ol) setBul('hata'); } }, 450); return () => { ol = 1; clearTimeout(t.current); }; }, [a]);
  const Satir = (k) => { const c = on.get(k.id), p = c || k, ds = L.some((x) => x.id === k.id); return <div key={k.id} className="os"><span className={'ds-a' + (c ? ' on' : '')}><Av n={p.n} a={p.a} f={p.f} c={RENK[p.r || 0]} /></span><span onClick={() => kisiAc?.(p)}><b>{p.n}</b><small>{c ? (c.g ? `${OYUN.find((o) => o.id === c.g)?.t || ''} oynuyor` : 'Çevrim içi') : ds ? 'Şu an kapalı' : ulkeAd(p.u) && p.u !== 'XX' ? ulkeAd(p.u) : 'Şu an kapalı'}</small></span><button className="ds-y" onClick={() => (ds ? dostSil(k.id) : dostEkle(p))} aria-label={ds ? 'Arkadaşlıktan çıkar' : 'Arkadaş ekle'}><Yildiz d={ds} /></button>{dugme(p, !!c)}</div>; };
  const uygun = (k) => k.id !== uid && !haric[k.id] && !engelli(k.id), dl = L.filter(uygun).sort((x, y) => (on.has(y.id) ? 1 : 0) - (on.has(x.id) ? 1 : 0)), ote = kisiler.filter((k) => uygun(k) && !L.some((x) => x.id === k.id)), son = Array.isArray(bul) ? bul.filter(uygun) : null;
  return <div className={'ds ' + (sade ? 'sd' : 'kt0')}><label className="ds-q"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18a7 7 0 100-14 7 7 0 000 14zM16.200 16.200L21 21" /></svg><input value={q} maxLength={14} placeholder="Kullanıcı adıyla ara" aria-label="Kullanıcı adıyla ara" autoComplete="off" autoCorrect="off" spellCheck={false} onChange={(e) => setQ(e.target.value)} />{q && <button onClick={() => setQ('')} aria-label="Temizle">×</button>}</label>
    {bul === 'ara' ? <p className="ds-b">Aranıyor…</p> : bul === 'hata' ? <p className="ds-b">Arama yapılamadı, internetini kontrol et.</p> : son ? (son.length ? <div className="osl">{son.map(Satir)}</div> : <p className="ds-b">Bu adla kimse bulunamadı. Arkadaşın bir kez Hodri’yi açmış olmalı.</p>) : <>
      <h3>Arkadaşların</h3>{dl.length ? <div className="osl">{dl.slice(0, 60).map(Satir)}</div> : <p className="ds-b">Henüz arkadaşın yok. Adıyla ara ya da aşağıdan yıldıza dokunup ekle.</p>}
      <h3>Şu an Hodri’de{ote.length ? <em>{ote.length}</em> : null}</h3>{ote.length ? <div className="osl">{ote.slice(0, 40).map(Satir)}</div> : <p className="ds-b">Başka kimse yok gibi. Arkadaşlarına haber ver!</p>}</>}</div>;
}
