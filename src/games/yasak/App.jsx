// Yasak Kelime: anlat, ama yasaklı kelimeleri söyleme. Tek telefonda iki takım ya da herkes kendi telefonunda.
// Online: anlatanın telefonu durumu yazar (pos kaydı), en büyük n geçerlidir. Rakip kartı görür ve "yasak" diyebilir.
import '../../parti/cevir.js';
import { useEffect, useRef, useState } from 'react';
import Cagri from '../../parti/Cagri.jsx';
import Oda, { Kapak, useAd, useBanner } from '../../parti/ui.jsx';
import { Odul, useOdul } from '../../parti/Lig.jsx';
import { FX, unlock, setSound } from '../masa/sfx.js';
import { deste, KART } from './kartlar.js';
import './yasak.css';
const QS = new URLSearchParams(location.search), COL = ['#ff5a5f', '#2f8cff', '#ffb11f', '#21b573'], pref = () => { try { return JSON.parse(localStorage.getItem('yasak') || '{}'); } catch { return {}; } };
const vib = (p) => { try { navigator.vibrate?.(p); } catch { /* yok */ } };
const fresh = (n, opt) => ({ n: n + 1, ph: 'hazir', t: 0, sc: Array(opt.units).fill(0), ci: 0, pas: 3, log: [], opt });
export default function App() {
  const p0 = pref(), [scr, setScr] = useState(QS.get('oda') || QS.get('hizli') || QS.get('cagir') ? 'lobby' : 'menu'), [nick, sor] = useAd(), [tn, setTn] = useState(p0.tn || ['', '']), [sec, setSec] = useState(p0.sec || 60), [rounds, setRounds] = useState(p0.rounds || 4), [snd, setSnd] = useState(p0.snd !== false), [msg, setMsg] = useState('');
  const [S, setS_] = useState(null), [left, setLeft] = useState(0), g = useRef({}), sr = useRef(null); const setS = (v) => { sr.current = v; setS_(v); };
  useEffect(() => { try { localStorage.setItem('yasak', JSON.stringify({ tn, sec, rounds, snd })); } catch { /* yok */ } setSound(snd); }, [tn, sec, rounds, snd]);
  useEffect(() => () => g.current.room?.leave?.(), []);
  const me = nick.trim() || 'Oyuncu', G = g.current, net = !!G.room;
  // birim: puan alan taraf (takım, oyuncu ya da 2 kişide ortak)
  const tellerOf = (s) => (net ? s.t % G.P.length : null), unitOf = (s) => (net ? (G.P.length === 4 ? s.t % 2 : G.P.length === 3 ? s.t % 3 : 0) : s.t % 2);
  const mine = S && (!net || G.P[tellerOf(S)].id === G.room.uid), rival = S && net && G.P.length === 4 && !mine && G.P.findIndex((p) => p.id === G.room.uid) % 2 !== unitOf(S);
  const unitName = (i) => (net ? (G.P.length === 4 ? `${G.P[i].n} ve ${G.P[i + 2].n}` : G.P.length === 3 ? G.P[i].n : 'Ortak puan') : tn[i].trim() || ['Kırmızılar', 'Maviler'][i]);
  const push = (s) => { s.n = (sr.current?.n || 0) + 1; setS(s); if (net) G.room.sendPos({ a: JSON.stringify({ s }), x: 0, y: 0 }); };
  const sync = (s) => { const old = sr.current; if (old && s.n <= old.n) return; if (s.ph === 'oyun' && old?.ph !== 'oyun') { G.end = performance.now() + s.opt.sec * 1000; FX.turn(); } if (s.ph === 'ozet' && old?.ph === 'oyun') FX.win(); if (s.log.length > (old?.log.length || 0) && s.ph === 'oyun') snap(s.log.at(-1)[1]); setS(s); };
  const snap = (r) => { if (r === 1) { FX.good(); vib(30); } else if (r === -1) { FX.bad(); vib([60, 40, 60]); } else FX.ui(); };
  const wire = (room, meta) => { G.room = room; G.P = meta.order.map((u) => ({ id: u, n: room.players[u]?.n || 'Oyuncu' })); G.deck = deste(meta.seed); const N = G.P.length; room.on('pos', (u, v) => { if (!v?.a) return; try { const m = JSON.parse(v.a); if (m.s) sync(m.s); else if (m.bz !== undefined) { const s = sr.current; if (s?.ph === 'oyun' && G.P[s.t % N].id === room.uid && s.ci === m.bz) act(-1, true); } } catch { /* bozuk kayıt */ } }); room.on('closed', () => leave('Kurucu odadan ayrıldı.')); room.on('players', (pl) => { const c = G.P.filter((p) => pl[p.id]).length; if (c < 2) leave('Arkadaşın ayrıldı.'); else if (sr.current && !pl[G.P[sr.current.t % N].id] && G.P.find((p) => pl[p.id])?.id === room.uid && sr.current.ph !== 'son') next(); }); sr.current = null; setS({ ...fresh(0, { units: N === 4 ? 2 : N === 3 ? 3 : 1, sec: meta.sec || 60, turns: (meta.rounds || 2) * N }) }); setScr('oyun'); };
  const local = () => { unlock(); G.room = null; G.P = null; G.deck = deste(1 + Math.floor(Math.random() * 1e6)); sr.current = null; setS(fresh(0, { units: 2, sec, turns: rounds * 2 })); setScr('oyun'); };
  const leave = (m) => { const had = sr.current?.ph === 'son'; G.room?.leave?.(); G.room = null; sr.current = null; setS_(null); setMsg(m || ''); setScr('menu'); if (QS.get('oda')) history.replaceState(null, '', location.pathname); if (had) window.__ads?.between?.(); };
  const cp = () => JSON.parse(JSON.stringify(sr.current));
  const start = () => { unlock(); FX.turn(); const s = cp(); s.ph = 'oyun'; s.pas = 3; s.log = []; G.end = performance.now() + s.opt.sec * 1000; push(s); };
  const act = (r, remote, who) => { const s = cp(); if (s.ph !== 'oyun' || (r === 0 && s.pas <= 0)) return; if (r === 0) s.pas--; const u = unitOf(s); s.sc[u] = s.sc[u] + r; if (r === 1 && who !== undefined) s.sc[who]++; s.log.push([G.deck[s.ci % KART.length], r]); s.ci++; snap(r); push(s); };
  const next = () => { const s = cp(); s.t++; s.ph = s.t >= s.opt.turns ? 'son' : 'hazir'; if (s.ph === 'son') FX.win(); s.log = []; push(s); };
  const buzz = () => { vib(60); FX.bad(); G.room.sendPos({ a: JSON.stringify({ bz: sr.current.ci, k: Math.random() }), x: 0, y: 0 }); };
  const again = () => { const s = fresh(sr.current.n, sr.current.opt); s.ci = sr.current.ci; push(s); window.__ads?.between?.(); };
  // süre
  useEffect(() => { if (S?.ph !== 'oyun') return; const id = setInterval(() => { const l = Math.max(0, Math.ceil((G.end - performance.now()) / 1000)); setLeft((o) => { if (o !== l && l <= 5 && l > 0) FX.knock(0.8); return l; }); if (l <= 0 && mine && sr.current.ph === 'oyun') { FX.crash(); vib([120, 60, 200]); const s = cp(); s.ph = 'ozet'; push(s); } }, 100); setLeft(S.opt.sec); return () => clearInterval(id); /* eslint-disable-next-line */ }, [S?.ph, S?.t]);
  if (import.meta.env.DEV) window.__y = { S: () => sr.current, act, start, next, mine, rival };
  const card = S && KART[G.deck[S.ci % KART.length]], u = S ? unitOf(S) : 0, tell = S && net ? G.P[tellerOf(S)].n : null, best = S ? Math.max(...S.sc) : 0, bi = net && S ? (S.sc.length === 1 ? 0 : S.sc.length === 2 ? G.P.findIndex((p) => p.id === G.room.uid) % 2 : G.P.findIndex((p) => p.id === G.room.uid)) : -1, od = useOdul(net && S?.ph === 'son', 'yasak', bi >= 0 && S.sc[bi] === best); useBanner(S?.ph === 'son');
  const Scores = () => <div className="yk-sc">{S.sc.map((v, i) => <div key={i} className={i === u && S.ph !== 'son' ? 'on' : ''} style={{ '--c': COL[i] }}><small>{unitName(i)}</small><b>{v}</b></div>)}</div>;
  return (
    <div className="yk" style={{ '--t': COL[u] }}>
      {scr === 'menu' && <Kapak id="yasak" s="Kelimeyi anlat, ama yasaklı kelimeleri sakın söyleme." msg={msg} snd={snd} setSnd={setSnd} how={['Üstteki kelimeyi takımına anlat.', 'Alttaki beş kelimeyi, kelimenin kendisini ve parçasını söylemek yasak.', 'Bilirlerse Doğru, yasaklıyı söylersen Yasak (bir puan gider). Üç pas hakkın var.', 'Kendi telefonlarınızda dört kişiyseniz rakip takım da kartı görür ve yasağı yakalar.']}><button className="bt kp-yr" onClick={() => { unlock(); FX.ui(); setScr('local'); }}>Tek telefonda, iki takım</button><button className="bt i2 kp-on" onClick={() => { unlock(); FX.ui(); setMsg(''); setScr('lobby'); }}>Herkes kendi telefonunda</button></Kapak>}
      {scr === 'local' && <div className="yk-menu"><h2>Takımlar</h2>{[0, 1].map((i) => <label key={i} style={{ '--c': COL[i] }}><i /><input value={tn[i]} maxLength={14} placeholder={['Kırmızılar', 'Maviler'][i]} onChange={(e) => setTn(tn.map((x, k) => (k === i ? e.target.value : x)))} /></label>)}<h3>Süre</h3><div className="yk-op">{[45, 60, 90].map((x) => <button key={x} className={sec === x ? 'on' : ''} onClick={() => setSec(x)}>{x} sn</button>)}</div><h3>Her takım kaç kez anlatsın?</h3><div className="yk-op">{[3, 4, 6].map((x) => <button key={x} className={rounds === x ? 'on' : ''} onClick={() => setRounds(x)}>{x}</button>)}</div><button className="yk-go" onClick={local}>Başla</button><button className="yk-pl" onClick={() => setScr('menu')}>Geri</button></div>}
      {scr === 'lobby' && <Oda path="/yasak" info={{ n: me }} maxPlayers={4} hostMeta={{ game: 'yasak' }} initialCode={QS.get('oda') || ''} buildStartMeta={() => ({ seed: 1 + Math.floor(Math.random() * 1e6), sec, rounds: 2 })} onStart={(room, host, meta) => wire(room, meta)} onBack={() => setScr('menu')} />}
      {scr === 'oyun' && S && <div className="yk-play">
        <div className="yk-top"><button onClick={() => leave()} aria-label="Çık">‹</button><Scores /></div>
        {S.ph === 'hazir' && <div className="yk-mid"><small>{Math.floor(S.t / (net ? G.P.length : 2)) + 1}. tur</small><h2>{net ? (mine ? 'Sen anlatıyorsun!' : `${tell} anlatıyor`) : `${unitName(u)} anlatıyor`}</h2><p>{net ? (mine ? 'Kartı yalnız sen göreceksin.' : rival ? 'Kartı sen de göreceksin. Yasaklı kelimeyi yakala!' : 'Sen bileceksin, kulağını dört aç.') : 'Telefonu anlatacak kişiye ver.'}</p>{mine ? <button className="yk-go" onClick={start}>Hazırım</button> : <p className="yk-wt">Başlaması bekleniyor…</p>}</div>}
        {S.ph === 'oyun' && <><div className={'yk-tm' + (left <= 10 ? ' az' : '')}><i style={{ transform: `scaleX(${left / S.opt.sec})` }} /><b>{left}</b></div>
          {mine || rival ? <div className="yk-card" key={S.ci}><h2>{card[0]}</h2><ul>{card[1].map((x) => <li key={x}>{x}</li>)}</ul></div> : <div className="yk-mid"><h2>{tell} anlatıyor</h2><p>Aklına geleni bağır!</p><div className="yk-lg">{S.log.slice(-4).map(([c, r], i) => <span key={S.ci + '-' + i} className={'r' + r}>{KART[c][0]}</span>)}</div></div>}
          {mine && (net && G.P.length === 3 ? <div className="yk-bt"><button className="n" onClick={() => act(-1)}>Yasak</button><button className="p" disabled={!S.pas} onClick={() => act(0)}>Pas {S.pas}</button>{G.P.map((p, i) => i !== S.t % 3 && <button key={p.id} className="y" onClick={() => act(1, 0, i)}>{p.n} bildi</button>)}</div> : <div className="yk-bt"><button className="n" onClick={() => act(-1)}>Yasak</button><button className="p" disabled={!S.pas} onClick={() => act(0)}>Pas {S.pas}</button><button className="y" onClick={() => act(1)}>Doğru</button></div>)}
          {rival && <div className="yk-bt"><button className="n w" onClick={buzz}>Yasak dedi!</button></div>}</>}
        {S.ph === 'ozet' && <div className="yk-mid oz"><small>Süre doldu</small><h2>{(() => { const t = S.log.reduce((a, x) => a + x[1], 0); return t > 0 ? `+${t} puan` : `${t} puan`; })()}</h2><ul>{S.log.map(([c, r], i) => <li key={i} className={'r' + r}>{KART[c][0]}<b>{r > 0 ? 'Doğru' : r < 0 ? 'Yasak' : 'Pas'}</b></li>)}</ul>{mine ? <button className="yk-go" onClick={next}>{S.t + 1 >= S.opt.turns ? 'Sonucu gör' : 'Sıradaki'}</button> : <p className="yk-wt">{tell} devam edecek</p>}</div>}
        {S.ph === 'son' && <div className="yk-mid"><small>Oyun bitti</small><h2>{S.sc.length === 1 ? `${S.sc[0]} puan topladınız!` : S.sc.filter((x) => x === best).length > 1 ? 'Berabere!' : `${unitName(S.sc.indexOf(best))} kazandı!`}</h2><Odul o={od} />{!net || G.room.isHost ? <button className="yk-go" onClick={again}>Yeniden</button> : <p className="yk-wt">Rövanşı kurucu başlatır</p>}<button className="yk-pl" onClick={() => leave()}>Menü</button></div>}
      </div>}
      {sor}<Cagri mesgul={scr === 'oyun'} />
    </div>
  );
}
