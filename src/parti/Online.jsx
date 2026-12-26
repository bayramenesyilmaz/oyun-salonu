// Online sekmesi: hemen oyna, bütün oyunların açık odaları, çevrim içi oyuncular.
import { useEffect, useState } from 'react';
import { OYUN } from './liste.js';
import { Av } from './avatar.jsx';
import { RENK, OdaSatir, kapak } from './ui.jsx';
import { gorun, salonDinle, tut } from './salon.js';
import { ayar, ayarla } from './ayar.js';
import { ulkeAd } from './kimlik.js';
import { c } from './dil.js';
const ON = OYUN.filter((o) => !o.tk), OZ = ['okey', 'yuzbir', 'satranc', 'kostebek', 'okculuk', 'tavla', 'hokey', 'kafa', 'bilardo', 'sumo'];
export default function Online({ kisiAc }) {
  const [s, setS] = useState({}), [f, setF] = useState(''), [k, setK] = useState(null), [cv, setCv] = useState(ayar().cevrim); useEffect(() => { const b = tut(), d = salonDinle(setS); gorun({ g: '', c: '' }); return () => { d(); b(); }; }, []);
  const hepsi = (s.odalar || []).filter((x) => x.h !== s.uid && x.k < x.m && (!x.s || x.b > 0) && ON.some((o) => o.id === x.g)), L = f ? hepsi.filter((x) => x.g === f) : hepsi, T = [...new Set(hepsi.map((x) => x.g))], P = (s.kisiler || []).filter((x) => x.id !== s.uid), yuk = !s.odalar && !s.hata;
  return <div className="uy on0"><section className="pn"><h2>{c('Hemen oyna')}</h2><p className="pn-a">{c('Dokun, bekleyen biri varsa eşleş. Kimse yoksa botlarla başla, gelen onların yerine otursun.')}</p><div className="hz0">{OZ.map((id, i) => { const o = ON.find((x) => x.id === id); return <a key={id} href={`/${id}?hizli=1`} style={{ '--c': o.c, '--i': i }}><img src={kapak(id)} alt="" loading="lazy" /><b>{o.t}</b></a>; })}</div></section>
    <section className="pn"><h2>{c('Açık odalar')}{L.length > 0 && <em className="say0">{L.length}</em>}</h2>{T.length > 1 && <div className="sz2"><button className={!f ? 'on' : ''} onClick={() => setF('')}>{c('Hepsi')}</button>{T.map((g) => <button key={g} className={f === g ? 'on' : ''} onClick={() => setF(g)}>{ON.find((o) => o.id === g).t}</button>)}</div>}
      {s.hata === 'kural' ? <p className="bs">{c('Açık odalar çok yakında açılıyor. Şimdilik oda kurup kodunu gönderebilirsin.')}</p> : s.hata ? <p className="bs">{c('Bağlantı kurulamadı. İnternetini kontrol et.')}</p> : yuk ? <p className="bs"><i className="dn" /></p> : L.length ? <div className="osl kt0">{L.map((x) => <OdaSatir key={x.c} o={x} oyunlu git={() => { location.href = `/${x.g}?oda=${x.c}`; }} />)}</div> : <p className="bs">{c('Şu an bekleyen oda yok. Üstten bir oyun seç, ilk masayı sen kur!')}</p>}</section>
    <section className="pn"><h2>{c('Çevrim içi')}{P.length > 0 && <em className="say0 y">{P.length}</em>}</h2>{!s.hata && (P.length ? <div className="osl kt0">{P.slice(0, 40).map((x) => <div key={x.id} className="os"><Av n={x.n} a={x.a} f={x.f} c={RENK[x.r || 0]} /><span onClick={() => kisiAc(x)}><b>{x.n}</b><small>{x.g ? `${OYUN.find((o) => o.id === x.g)?.t || ''} ${c('oynuyor')}` : ulkeAd(x.u) && x.u !== 'XX' ? ulkeAd(x.u) : c('Oyun bakıyor')}</small></span><button className="cgr" onClick={() => setK(x)}>{c('Çağır')}</button></div>)}</div> : !yuk && <p className="bs">{c('Senden başka kimse yok gibi. Arkadaşlarına haber ver!')}</p>)}
      <button className="an0" role="switch" aria-checked={!!cv} onClick={() => { ayarla({ cevrim: cv ? 0 : 1 }); setCv(cv ? 0 : 1); gorun(); }}><span><b>{c('Çevrim içi görün')}</b><small>{c('Açıkken ötekiler seni görür ve oyuna çağırabilir')}</small></span><i className={cv ? 'on' : ''} /></button></section>
    {k && <div className="ns pt cgs" onClick={() => setK(null)}><div onClick={(e) => e.stopPropagation()}><h2>{k.n} {c('ile ne oynayalım?')}</h2><div className="cgo">{ON.filter((o) => !['casus'].includes(o.id)).map((o) => <a key={o.id} href={`/${o.id}?cagir=${encodeURIComponent(k.id)}&ad=${encodeURIComponent(k.n)}`}><img src={kapak(o.id)} alt="" loading="lazy" /><b>{o.t}</b></a>)}</div></div></div>}</div>;
}
