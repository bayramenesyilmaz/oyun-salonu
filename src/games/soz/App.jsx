// Çiz Bakalım, Casus Kim?, İsim Şehir: ortak menü ve oda ekranı. Hangi oyun olduğu adresten gelir.
import '../../parti/cevir.js';
import { useEffect, useState } from 'react';
import Cagri from '../../parti/Cagri.jsx';
import Oda, { Kapak, useAd } from '../../parti/ui.jsx';
import { FX, unlock, setSound } from '../masa/sfx.js';
import { CizOnline, CizYerel } from './Ciz.jsx';
import Casus, { Tanit } from './Casus.jsx';
import Isim, { IsimKagit } from './Isim.jsx';
import '../yasak/yasak.css';
import './soz.css';
const LIST = {
  ciz: { s: 'Biri çizer, ötekiler ilk bilmek için yarışır.', bg: '#2f8cff', a: '#ffd21f', min: 2, yer: 'Tek telefonda, iki takım', how: ['Sıra kimdeyse üç kelimeden birini seçip çizer.', 'Ötekiler tahminini yazar. İlk bilen 10 puan, sonrakiler biraz daha az alır.', 'Bilen oldukça çizen de puan kazanır, o yüzden güzel çiz!', 'Süre azaldıkça harfler açılır. Harf ve yazı çizmek yok.'] },
  casus: { s: 'Herkes aynı yerde. Biri neresi olduğunu bilmiyor: casusu bulun!', bg: '#221a3b', a: '#ff4d5e', dk: 1, min: 3, yer: 'Tek telefonda, elden ele', how: [] },
  isim: { s: 'Harf gelir, herkes aynı anda yazar. Bitiren durdurur.', bg: '#12a16b', a: '#ffe14d', min: 2, yer: 'Kâğıtla, harfi telefon çeksin', how: ['Bir harf gelir. İsim, şehir, hayvan, bitki ve eşya yazarsın.', 'İlk bitiren düğmeye basar, ötekilerin 10 saniyesi kalır.', 'Tek bulan 15, farklı yazan 10, aynı yazan 5 puan alır.', 'Uydurma cevaba itiraz edilebilir. 5 tur oynanır.'] },
};
const id = location.pathname.split('/').filter(Boolean)[0] || 'ciz', G = LIST[id] || LIST.ciz, QS = new URLSearchParams(location.search), rd = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
export default function App() {
  const p0 = rd('soz'), [scr, setScr] = useState(QS.get('oda') || QS.get('hizli') || QS.get('cagir') ? 'lobby' : 'menu'), [nick, sor] = useAd(), [snd, setSnd] = useState(p0.snd !== false), [tan, setTan] = useState(null), [msg, setMsg] = useState(''), [g, setG] = useState(null), [cnt, setCnt] = useState(p0.cnt || 4), [names, setNames] = useState(p0.names || Array(8).fill(''));
  useEffect(() => { try { localStorage.setItem('soz', JSON.stringify({ snd, cnt, names })); } catch { /* yok */ } setSound(snd); }, [snd, cnt, names]);
  const leave = (m, ad) => { g?.net?.leave?.(); setG(null); setMsg(typeof m === 'string' ? m : ''); setScr('menu'); if (QS.get('oda')) history.replaceState(null, '', location.pathname); if (ad) window.__ads?.between?.(); }, seed = () => 1 + Math.floor(Math.random() * 1e6);
  const online = (room, host, meta) => { room.on('closed', () => leave('Kurucu odadan ayrıldı.')); setG({ net: room, P: meta.order.map((u) => ({ id: u, n: room.players[u]?.n || 'Oyuncu' })), meta }); setScr('oyun'); };
  const ilk = (f) => { unlock(); FX.ui(); let g1 = 1; try { g1 = localStorage.getItem('casus-gor'); } catch { /* yok */ } if (id === 'casus' && !g1) setTan(() => f); else f(); };
  const Y = () => { unlock(); FX.ui(); if (id === 'casus') setScr('kisi'); else { setG({ net: null }); setScr('oyun'); } };
  return <div className={'yk sz' + (G.dk ? ' dk' : '')} style={{ '--bg': G.bg, '--fg': G.dk || id !== 'x' ? '#fff' : '#2a1650', '--a': G.a }}>
    {scr === 'menu' && <Kapak id={id} s={G.s} msg={msg} how={G.how} snd={snd} setSnd={setSnd} nasil={id === 'casus' ? () => setTan(() => () => {}) : null}><button className="bt kp-on" onClick={() => ilk(() => { setMsg(''); setScr('lobby'); })}>Herkes kendi telefonunda</button><button className="bt i2 kp-yr" onClick={() => ilk(Y)}>{G.yer}</button></Kapak>}
    {scr === 'kisi' && <div className="yk-menu"><h2>Kaç kişisiniz?</h2><div className="yk-op">{[3, 4, 5, 6, 7, 8].map((x) => <button key={x} className={cnt === x ? 'on' : ''} onClick={() => setCnt(x)}>{x}</button>)}</div><div className="sz-g">{Array.from({ length: cnt }, (_, i) => <input key={i} value={names[i] || ''} maxLength={12} placeholder={i ? `${i + 1}. oyuncu` : nick || '1. oyuncu'} onChange={(e) => setNames(Array.from({ length: 8 }, (_x, k) => (k === i ? e.target.value : names[k] || '')))} />)}</div><button className="yk-go" onClick={() => { unlock(); setG({ net: null, P: Array.from({ length: cnt }, (_, i) => ({ n: (names[i] || '').trim() || (i ? `${i + 1}. oyuncu` : nick || '1. oyuncu') })), meta: { seed: seed() } }); setScr('oyun'); }}>Başla</button><button className="yk-pl" onClick={() => setScr('menu')}>Geri</button></div>}
    {scr === 'lobby' && <Oda path={'/' + id} info={{ n: nick || 'Oyuncu' }} minPlayers={G.min} maxPlayers={8} hostMeta={{ game: id, max: 8 }} initialCode={QS.get('oda') || ''} buildStartMeta={() => ({ seed: seed() })} onStart={online} onBack={() => setScr('menu')} />}
    {scr === 'oyun' && g && (id === 'casus' ? <Casus net={g.net} P={g.P} seed={g.meta.seed} leave={leave} /> : id === 'isim' ? (g.net ? <Isim {...g} leave={leave} /> : <IsimKagit leave={leave} />) : g.net ? <CizOnline {...g} leave={leave} /> : <CizYerel leave={leave} />)}
    {tan && <Tanit onTamam={() => { try { localStorage.setItem('casus-gor', '1'); } catch { /* yok */ } const f = tan; setTan(null); f(); }} />}{sor}<Cagri mesgul={scr === 'oyun'} />
  </div>;
}
