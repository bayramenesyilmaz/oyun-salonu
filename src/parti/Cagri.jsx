// Oyun isteği: hangi sayfada olursan ol gelir; online maçtayken gösterilmez.
import { useEffect, useState } from 'react';
import { Av } from './avatar.jsx';
import { RENK } from './ui.jsx';
import { OYUN } from './liste.js';
import { istekSil, salonDinle, surdur } from './salon.js';
import { titre } from './ayar.js';
import { dostEkle, dostMu } from './dost.jsx';
import { FX } from '../games/masa/sfx.js';
export default function Cagri({ mesgul }) {
  const [i, setI] = useState(null); useEffect(() => { const b = surdur(), d = salonDinle((s) => setI(s.istek && !s.istek.red ? s.istek : null)); return () => { d(); b(); }; }, []);
  useEffect(() => { if (!i || mesgul) return undefined; FX.turn(); titre([30, 60, 30]); const t = setTimeout(() => istekSil(i.id), 40000); return () => clearTimeout(t); }, [i?.id, i?.z]);
  if (i?.g === 'dost' && !mesgul) return dostMu(i.id) ? null : <div className="pt cgk" role="alertdialog" aria-label="Arkadaşlık"><Av n={i.n} a={i.a} f={i.f} c={RENK[i.r || 0]} /><p><b>{i.n}</b> seni arkadaş ekledi</p><button onClick={() => istekSil(i.id)}>Tamam</button><button className="ev0" onClick={() => { dostEkle(i); istekSil(i.id); }}>Sen de ekle</button></div>;
  const o = i && OYUN.find((x) => x.id === i.g); if (!o || mesgul) return null;
  return <div className="pt cgk" role="alertdialog" aria-label="Oyun isteği"><Av n={i.n} a={i.a} f={i.f} c={RENK[i.r || 0]} /><p><b>{i.n}</b> seni {o.t} oynamaya çağırıyor</p><button onClick={() => istekSil(i.id, 1)}>Şimdi değil</button><button className="ev0" onClick={() => { istekSil(i.id); location.href = `/${i.g}?oda=${i.c}`; }}>Oyna</button></div>;
}
