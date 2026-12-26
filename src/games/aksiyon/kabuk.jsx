// Aksiyon oyunlarının ortak ekranları: seçici (pist, harita, bölüm), sonuç, elmas ödülü.
import '../../parti/cevir.js';
import { useEffect, useRef } from 'react';
import { Ik, useBanner } from '../../parti/ui.jsx';
import { Odul } from '../../parti/Lig.jsx';
import { elmasEkle, mac } from '../../parti/kasa.js';
import { titre } from '../../parti/ayar.js';
import { FX } from '../masa/sfx.js';
import './aks.css';
export const saat = (t) => (t ? `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}` : '');
export const kayit = (ad) => ({ oku: () => { try { return JSON.parse(localStorage.getItem('ak-' + ad) || '{}'); } catch { return {}; } }, yaz(o) { try { localStorage.setItem('ak-' + ad, JSON.stringify({ ...this.oku(), ...o })); } catch { /* yok */ } } });
// sıra: 1 = kazandın. Elmas ve kupa verir, sonuç ekranına gösterilecek ödülü döner
export function odulVer(id, { sira = 1, n = 3, online = 0, ilk = 0 }) { const kz = sira === 1, em = (kz ? 14 : sira === 2 ? 7 : 3) + (ilk ? 16 : 0) + (online ? 6 : 0), kupa = mac(id, { kazandi: kz ? 1 : 0, n: Math.min(11, n), online: online ? 1 : 0 }); elmasEkle(em); titre(kz ? [40, 60, 90] : 50); if (kz) FX.win(); else FX.good(); return { altin: em, kupa }; }
export const Yildiz = ({ n }) => <span className="ak-yl" aria-label={`${n} yıldız`}>{[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 24 24" className={i < n ? 'd' : ''}><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg>)}</span>;
// L: [{ id, t, a, bg, kilit, yildiz, no }]
export function Secici({ b, L, v, on, renkler, renk, renkOn, basla, geri, bt = 'Başla', children }) {
  const r = useRef(null); useBanner(true); useEffect(() => { const e = r.current?.querySelector('.on'); if (e) r.current.scrollLeft = e.offsetLeft - (r.current.clientWidth - e.clientWidth) / 2; }, []);
  return <div className="pt ak-s"><header><button className="yv" onClick={geri} aria-label="Geri"><Ik n="geri" /></button><h2>{b}</h2></header>
    <div className="ak-k" ref={r}>{L.map((o) => <button key={o.id} className={(o.id === v ? 'on' : '') + (o.kilit ? ' kl' : '')} style={{ background: o.bg }} disabled={!!o.kilit} onClick={(e) => { FX.ui(); on(o.id); const k = e.currentTarget, p = r.current; p.scrollTo({ left: k.offsetLeft - (p.clientWidth - k.clientWidth) / 2, behavior: 'smooth' }); }}>{o.no ? <i>{o.no}</i> : null}{o.kilit ? <svg className="kt" viewBox="0 0 24 24"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3" /></svg> : null}<span><b>{o.t}</b><small>{o.a}</small>{o.yildiz !== undefined && !o.kilit ? <Yildiz n={o.yildiz} /> : null}</span></button>)}</div>
    <div className="ak-a">{renkler && <div className="ak-r">{renkler.map((c, i) => <button key={c} className={renk === i ? 'on' : ''} style={{ '--c': c }} onClick={() => { FX.ui(); renkOn(i); }} aria-label={`Renk ${i + 1}`} />)}</div>}{children}<button className="bt v" onClick={basla}>{bt}</button></div></div>;
}
// sonuç: L [{ ad, renk, ben, sag }]
export function Sonuc({ ust, b, L, od, yildiz, children }) { useBanner(true); return <div className="pt ak-o"><div><small>{ust}</small><h2>{b}</h2>{yildiz !== undefined && <Yildiz n={yildiz} />}{L && <ol>{L.map((o, i) => <li key={i} className={o.ben ? 'ben' : ''}>{o.nosuz ? null : <i>{i + 1}</i>}<u style={{ background: o.renk }} /><b>{o.ad}</b><em>{o.sag}</em></li>)}</ol>}<Odul o={od} /><div className="ak-d">{children}</div></div></div>; }
