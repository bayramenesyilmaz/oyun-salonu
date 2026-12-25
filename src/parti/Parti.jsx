// Kapışalım: arkadaş oyunlarının ana ekranı. Sitede /parti, uygulamada açılış ekranı. Veritabanına bağlanmaz.
import { useEffect, useState } from 'react';
import { OYUN, BOLUM } from './liste.js';
import { AdSor, Av, RENK, kapak, useAd } from './ui.jsx';
const app = !!window.__app, ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), inst = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone;
const Kart = ({ o }) => <a href={'/' + o.id} style={{ '--c': o.c }}><div className="ev-k"><img src={kapak(o.id)} alt="" loading="lazy" /></div><b>{o.t}</b><small>{o.a}</small></a>;
export default function Parti() {
  const [ad, sor, k, setK] = useAd(), [duz, setDuz] = useState(false), [pr, setPr] = useState(null), [ip, setIp] = useState(false), bas = OYUN[new Date().getDate() % 4];
  useEffect(() => {
    if (!app) { try { sessionStorage.setItem('parti', '1'); } catch { /* yok */ } document.title = 'Kapışalım'; const m = document.querySelector('link[rel=manifest]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'manifest' })); m.href = '/parti.webmanifest'; const a = document.querySelector('link[rel=apple-touch-icon]'); if (a) a.href = '/icons-kapis/apple-touch-icon.png'; const t = document.querySelector('meta[name=apple-mobile-web-app-title]'); if (t) t.content = 'Kapışalım'; const f = (e) => { e.preventDefault(); setPr(e); }; addEventListener('beforeinstallprompt', f); return () => removeEventListener('beforeinstallprompt', f); }
    return undefined;
  }, []);
  useEffect(() => { if (app && ad) window.__ads?.banner?.(true); }, [ad]);
  return <div className={'pt ev' + (app ? ' ap' : '')}>
    <header><h1>Kapışalım<i>.</i></h1>{ad && <button className="ev-ad" onClick={() => setDuz(true)} aria-label="Adını değiştir"><Av n={ad} c={RENK[k.renk]} /><span>{ad}</span></button>}</header>
    <a className="bas" href={'/' + bas.id} style={{ '--c': bas.k }}><div className="ev-k"><img src={kapak(bas.id)} alt="" /><div><b>{bas.t}</b><small>{bas.a}</small></div></div></a>
    {BOLUM.map(([b, t]) => <section key={b}><h2>{t}</h2><div className="ev-g">{OYUN.filter((o) => o.b === b).map((o) => <Kart key={o.id} o={o} />)}</div></section>)}
    {!app && !inst && (pr || ios) && <button className="ev-e" onClick={async () => { if (pr) { pr.prompt(); await pr.userChoice; setPr(null); } else setIp(!ip); }}>Telefonuna ekle{ip && <small>Safari’de alttaki Paylaş düğmesine bas, “Ana Ekrana Ekle”yi seç.</small>}</button>}
    {sor}{duz && <AdSor onTamam={(y) => { setK(y); setDuz(false); }} />}
  </div>;
}
