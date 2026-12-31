// Laf atma: hazır sözler, kodlu arkadaş odasında ayrıca kendi yazdığın. Hiçbiri saklanmaz; engellenen ya da susturulan kişininki görünmez.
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
const HEP = LAF.flatMap((p) => p.l.map((x, i) => [p.id + '-' + i, x])), ARA = 1200, UZ = 70; let son = 0;
// ağır küfürler yıldıza döner: harf arasına nokta, boşluk ya da rakam konsa da yakalanır
const KF = ['amk', 'aq', 'amına', 'amina', 'amcık', 'amcik', 'orospu', 'oruspu', 'piç', 'yarrak', 'yarak', 'sikt', 'sikim', 'siker', 'sikey', 'sikiş', 'sikis', 'sikiy', 'göt', 'ibne', 'kahpe', 'pezevenk', 'gavat', 'şerefsiz', 'yavşak', 'fuck', 'bitch', 'nigger', 'porno'], ES = { a: 'a4@', i: 'iı1!', ı: 'iı1!', o: 'o0', s: 's5$', e: 'e3', g: 'gğ', ö: 'öo0', ç: 'çc', ş: 'şs$', u: 'uü' };
const KFR = new RegExp('(^|[^a-zçğıöşü])(' + KF.map((k) => [...k].map((h) => `[${ES[h] || h}]+`).join('[\\s._*-]*')).join('|') + ')[a-zçğıöşü]*', 'gi');
export const temizle = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, UZ).replace(KFR, (m, b) => b + '***');
// bağlantı göstergesi: ping ve yol
const NEDEN = { acik: 'Açık odadasınız, veri sunucudan geçiyor. Kodla girilen odada ping düşer.', eski: 'Birinizde eski sürüm var. İkiniz de uygulamayı kapatıp açın, sonra Güncelle’ye basın.', dene: 'Telefonlar birbirine bağlanıyor…', olmadi: 'İnternetiniz doğrudan bağlantıya izin vermedi, veri sunucudan geçiyor. Ev internetiyle deneyin.', yok: 'Bu tarayıcı doğrudan bağlantıyı desteklemiyor.' };
export function Ping({ r }) { const [v, s] = useState(null), [ac, setAc] = useState(0); useEffect(() => { if (!ac) return undefined; const t = setTimeout(() => setAc(0), 6000); return () => clearTimeout(t); }, [ac]); useEffect(() => { const t = setInterval(() => { const g = r.hz && r.gecikme?.(); s(g ? { p: Math.round(g * 2000), d: r.dogrudan, k: r.neden?.() } : null); }, 900); return () => clearInterval(t); }, [r]); return v && <><button className="laf-pd" onPointerDown={(e) => e.stopPropagation()} onClick={() => setAc(!ac)} aria-label="Bağlantı bilgisi"><em className={'laf-p ' + (v.p < 90 ? 'iyi' : v.p < 220 ? 'orta' : 'kotu')} title={v.d ? 'Doğrudan bağlantı' : 'Sunucudan'}><i /><i /><i />{v.p}{v.d ? <svg viewBox="0 0 24 24"><path d="M13 2L5 13h6l-1 9 9-12h-6z" /></svg> : null}</em></button>{ac ? <p className="laf-pn" onClick={() => setAc(0)}><b>{v.p} ms</b>{v.d ? 'Telefonlar doğrudan bağlı. En hızlı yol bu.' : NEDEN[v.k] || NEDEN.dene}</p> : null}</>; }
export default function Laf({ room, adlar, kose = '' }) {
  const [ac, setAc] = useState(0), [L, setL] = useState([]), [yz, setYz] = useState(''), [sus, setSus] = useState(0), sR = useRef(0), no = useRef(0), ser = !!room?.meta?.gz; sR.current = sus;
  const goster = (ad, t, ben) => { const k = ++no.current; setL((o) => [...o, { k, ad, t, ben }].slice(-3)); setTimeout(() => setL((o) => o.filter((x) => x.k !== k)), 3800 + t.length * 45); };
  useEffect(() => { if (!room) return undefined; const eski = room.h.ev, gor = {}, f = (u, e) => { if (e?.k !== 'laf') { eski?.(u, e); return; } const t = e.y ? (room.meta?.gz ? temizle(e.y) : '') : HEP.find((x) => x[0] === e.i)?.[1]; if (!t || !ayar().laf || sR.current || engelli(u) || Date.now() - (gor[u] || 0) < ARA * 0.6) return; gor[u] = Date.now(); FX.turn(); goster(adlar(u), t); }; room.on('ev', f); return () => { if (room.h.ev === f) room.h.ev = eski; }; /* eslint-disable-next-line */ }, [room]);
  if (!room || !ayar().laf) return room ? <div className={'laf ' + kose}><Ping r={room} /></div> : null;
  const yolla = (o, t) => { if (Date.now() - son < ARA) return; son = Date.now(); room.sendEv({ k: 'laf', ...o }); goster('Sen', t, 1); gorevSay('laf'); setAc(0); FX.ui(); }, kendi = (e) => { e.preventDefault(); const t = temizle(yz); if (!t) return; setYz(''); yolla({ y: t }, t); };
  return <div className={'laf ' + kose} onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} onKeyUp={(e) => e.stopPropagation()}><div className="laf-b" aria-live="polite">{L.map((x) => <p key={x.k} className={x.ben ? 'ben' : ''}><small>{x.ad}</small>{x.t}</p>)}</div><button className="laf-d" onClick={() => setAc(!ac)} aria-label={c('Laf at')}><svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4zM8.500 9.500h7M8.500 12.500h4" /></svg></button><Ping r={room} />
    {ac ? <div className="laf-m"><header><b>{c('Laf at')}</b><button className="laf-s" onClick={() => setSus(sus ? 0 : 1)}>{sus ? 'Sesini aç' : 'Sustur'}</button></header>{ser && <form className="laf-y" onSubmit={kendi}><input value={yz} maxLength={UZ} placeholder="Kendin yaz" aria-label="Kendin yaz" enterKeyHint="send" autoComplete="off" onChange={(e) => setYz(e.target.value)} /><button disabled={!yz.trim()}>Yolla</button></form>}<div>{LAF.filter((p) => sahip(p.id)).flatMap((p) => p.l.map((x, i) => <button key={p.id + i} onClick={() => yolla({ i: p.id + '-' + i }, x)}>{x}</button>))}</div></div> : null}</div>;
}
