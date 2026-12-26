// Macera ekranı: sıradaki rakip, açılan eşyalar, elmasla güçlenme. Bütün aksiyon oyunları aynı ekranı kullanır.
import { useEffect, useState } from 'react';
import { FIYAT, ENCOK, LIG, altin, altinEkle, lig, ligYaz, odul } from './lig.js';
import { OYUN } from './liste.js';
import { Ik } from './ui.jsx';
import { Elmas, KupaIk } from './avatar.jsx';
export const Altin = Elmas;
export default function Lig({ id, onOyna, onGeri }) {
  const L = LIG[id], o = OYUN.find((x) => x.id === id), [v, setV] = useState(() => lig(id)), [a, setA] = useState(altin), [s, setS] = useState(Math.min(v.k, L.ad.length - 1)), bitti = v.k >= L.ad.length, od = L.esya.find((e) => e.n === s + 1);
  const sec = (k) => { const n = { ...v }; if (n.sec.includes(k)) { if (n.sec.length > 1) n.sec = n.sec.filter((x) => x !== k); } else n.sec = [...n.sec, k].slice(-L.yer); ligYaz(id, n); setV(n); }, al = (k) => { const q = v.guc[k] || 0, f = FIYAT(q); if (a < f || q >= ENCOK) return; altinEkle(-f); setA(altin()); const n = { ...v, guc: { ...v.guc, [k]: q + 1 } }; ligYaz(id, n); setV(n); };
  return <div className="pt kp lg" style={{ '--k': o.k }}><div className="kp-u"><button className="yv" onClick={onGeri} aria-label="Geri"><Ik n="geri" /></button><Altin n={a} /></div><div className="lg-i">
    <section><h2>{bitti ? 'Hepsini yendin!' : 'Sıradaki rakip'}</h2><div className="lg-r"><div><b>{L.ad[s]}</b><small>{s + 1}. rakip{(s + 1) % 4 === 0 ? ', zorlu' : ''}{s === v.k && od ? ` · ödül: ${od.t}` : ''}</small></div><button className="bt v lg-bas" onClick={() => onOyna(s)}>Başla</button></div><div className="lg-y">{L.ad.map((n, i) => <button key={n} disabled={i > v.k} className={(i < v.k ? 'g' : '') + (i === s ? ' on' : '')} onClick={() => setS(i)} aria-label={`${i + 1}. rakip ${n}`}>{i + 1}</button>)}</div></section>
    {L.ek && <p className="lg-ek">{L.ek}</p>}{L.guc.length > 0 && <section><h2>Güçlen</h2><div className="lg-g">{L.guc.map((g) => { const q = v.guc[g.k] || 0, f = FIYAT(q); return <div key={g.k}><span><b>{g.t}</b><small>{g.a}</small><i>{Array.from({ length: ENCOK }, (_, i) => <u key={i} className={i < q ? 'd' : ''} />)}</i></span>{q >= ENCOK ? <em>Tam</em> : <button disabled={a < f} onClick={() => al(g.k)}><Altin n={f} /></button>}</div>; })}</div></section>}
    {L.esya.length > 0 && <section><h2>{L.tur}</h2>{L.yer > 1 && <p>{L.yer} tane seçebilirsin.</p>}<div className="lg-e">{L.esya.map((e) => { const ac = e.n <= v.k; return <button key={e.k} disabled={!ac || !L.yer} className={(ac ? '' : 'kl') + (v.sec.includes(e.k) && L.yer ? ' on' : '')} onClick={() => sec(e.k)}><b>{e.t}</b><small>{ac ? e.a : `${e.n}. rakibi yenince açılır`}</small></button>; })}</div></section>}</div></div>;
}
// sözlü oyunlarda maç bitince ödülü bir kez yazar
export function useOdul(bitti, id, kazandi) { const [o, setO] = useState(null); useEffect(() => { setO(bitti ? odul(id, { kazandi: !!kazandi, online: 1 }) : null); /* eslint-disable-next-line */ }, [bitti]); return o; }
// sonuç ekranındaki ödül satırı; reklam yalnız oyuncu isterse
export function Odul({ o }) { const [iki, setIki] = useState(0); if (!o) return null; const izle = async () => { setIki(1); const t = await window.__ads.odul(); if (t) { altinEkle(o.altin); setIki(2); } else setIki(0); }; return <div className="lg-o">{o.esya && <b>Yeni: {o.esya.t}</b>}<span><Altin n={'+' + o.altin * (iki === 2 ? 2 : 1)} />{o.kupa > 0 && <span className="lg-a"><KupaIk />+{o.kupa}</span>}{window.__ads?.odul && iki < 2 && <button disabled={iki === 1} onClick={izle}>{iki ? 'Açılıyor…' : 'Reklam izle, ikiye katla'}</button>}</span></div>; }
