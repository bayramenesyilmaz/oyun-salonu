// Laf atma: online oyunlarda hazır sözler. Yazışma yok; dakikada bir gönderilir, sessize alınabilir, engellenen kişininki görünmez.
import { useEffect, useRef, useState } from 'react';
import { ayar } from './ayar.js';
import { c } from './dil.js';
import { engelli } from './kimlik.js';
import { gorevSay, sahip } from './kasa.js';
import { FX } from '../games/masa/sfx.js';
export const LAF = [
  { id: 'laf0', t: 'Klasik', f: 0, l: ['Hodri meydan!', 'Bu muydu?', 'Uyudun mu?', 'Şans işte', 'Eline sağlık', 'Rövanş isterim', 'Titre ve kendine gel', 'Az kaldı, dayan'] },
  { id: 'laf1', t: 'Mahalle ağzı', f: 300, l: ['Çayını iç de gel', 'Annen çağırıyor', 'Top benim, oynatmam', 'Torpil mi var sende?', 'Bizim kedi daha iyi oynar', 'Bir simidine var mısın?'] },
  { id: 'laf2', t: 'Racon', f: 500, l: ['Racon bende kesilir', 'Bu masa bana dar', 'Efendi gibi oyna', 'Defteri kapattım', 'Yolun yarısındasın aslanım', 'Hesabı sen ödersin'] },
  { id: 'laf3', t: 'Spiker', f: 500, l: ['İnanılmaz bir hamle!', 'Tribünler ayakta!', 'Hakem buna ne diyecek?', 'Tarih yazılıyor', 'Teknik direktör şaşkın', 'Maç burada koptu'] },
];
const HEP = LAF.flatMap((p) => p.l.map((x, i) => [p.id + '-' + i, x])), BEKLE = 60000; let son = 0;
export default function Laf({ room, adlar, kose = '' }) {
  const [ac, setAc] = useState(0), [L, setL] = useState([]), [, tik] = useState(0), no = useRef(0), kalan = Math.max(0, Math.ceil((BEKLE - (Date.now() - son)) / 1000));
  const goster = (ad, t, ben) => { const k = ++no.current; setL((o) => [...o, { k, ad, t, ben }].slice(-3)); setTimeout(() => setL((o) => o.filter((x) => x.k !== k)), 4200); };
  useEffect(() => { if (!room) return undefined; const eski = room.h.ev, gor = {}; room.on('ev', (u, e) => { if (e?.k !== 'laf') { eski?.(u, e); return; } const s = HEP.find((x) => x[0] === e.i); if (!s || !ayar().laf || engelli(u) || Date.now() - (gor[u] || 0) < BEKLE * 0.8) return; gor[u] = Date.now(); FX.turn(); goster(adlar(u), s[1]); }); return () => { room.h.ev = eski; }; /* eslint-disable-next-line */ }, [room]);
  useEffect(() => { if (!ac) return undefined; const t = setInterval(() => tik((x) => x + 1), 1000); return () => clearInterval(t); }, [ac]);
  if (!room || !ayar().laf) return null;
  const at = (i, t) => { if (Date.now() - son < BEKLE) return; son = Date.now(); room.sendEv({ k: 'laf', i }); goster('Sen', t, 1); gorevSay('laf'); setAc(0); FX.ui(); };
  return <div className={'laf ' + kose} onPointerDown={(e) => e.stopPropagation()}><div className="laf-b" aria-live="polite">{L.map((x) => <p key={x.k} className={x.ben ? 'ben' : ''}><small>{x.ad}</small>{x.t}</p>)}</div><button className="laf-d" onClick={() => setAc(!ac)} aria-label={c('Laf at')}><svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4zM8.500 9.500h7M8.500 12.500h4" /></svg></button>
    {ac ? <div className="laf-m"><header><b>{c('Laf at')}</b><span>{kalan ? c('{n} sn sonra', { n: kalan }) : c('Dakikada bir')}</span></header><div>{LAF.filter((p) => sahip(p.id)).flatMap((p) => p.l.map((x, i) => <button key={p.id + i} disabled={!!kalan} onClick={() => at(p.id + '-' + i, x)}>{x}</button>))}</div></div> : null}</div>;
}
