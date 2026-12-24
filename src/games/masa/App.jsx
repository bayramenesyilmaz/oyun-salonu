// Arkadaşla oynanan masa oyunları: her oyun kendi adresinde ayrı oyundur, menü ve oda ekranı ortaktır.
import { useEffect, useRef, useState } from 'react';
import RoomLobby from '../../engine/RoomLobby.jsx';
import { Stage, COLORS } from './stage.js';
import { Match } from './match.js';
import { FX, unlock, setSound } from './sfx.js';
import './masa.css';
const LIST = {
  denge: { t: ['DENGE', 'KULESİ'], s: 'Bloğu çek, en üste koy. Kuleyi deviren kaybeder!', c: ['#ffb347', '#7a3d14'], load: () => import('./oyun/kule.js'), how: ['Kuleden gevşek görünen bir bloğa dokun ve yavaşça çek.', 'Boş yerde sürükleyince kule döner, oklarla yukarı aşağı bakarsın.', 'Çıkardığın bloğu en üste taşı, gerekirse çevir, BIRAK’a bas.', 'Kule kimin sırasında yıkılırsa o kaybeder.'] },
  bilardo: { t: ['MAHALLE', 'BİLARDO'], s: 'Topları deliğe gönder, siyahı en sona sakla.', c: ['#2fd08a', '#0b4a35'], load: () => import('./oyun/bilardo.js'), how: ['Masada sürükleyerek nişan al. Sarı çizgi topun gideceği yönü gösterir.', 'Sağdaki çubuğu aşağı çekip bırak: ne kadar çekersen o kadar sert vurur.', 'Soldaki beyaz toptan falso ver: üstte ileri gider, altta geri gelir, yanlar banttan saptırır.', '2 ve 4 kişide: düz ya da çizgili topların hepsini sok, sonra siyahı. 4 kişide 1 ve 3 takım, 2 ve 4 takım.', '3 kişide: her top 1 puan, en çok sokan kazanır.'] },
  bowling: { t: ['GECE', 'BOWLİNG'], s: 'Falsolu at, on lobutu birden devir.', c: ['#ff5fc8', '#3b1672'], load: () => import('./oyun/bowling.js'), how: ['Topu sağa sola kaydırıp yerini seç.', 'Parmağını ileri doğru hızlıca çekip bırak. Hızın gücü belirler.', 'Kavisli çekersen top falso alır.', '5 el oynanır. Strike ve spare sonraki atışları da ekler.'] },
  dart: { t: ['SON', 'DART'], s: '301’den geriye say, tam sıfırda bitir.', c: ['#ff5a5a', '#5a1420'], load: () => import('./oyun/dart.js'), how: ['Basılı tut, hedefi parmağının biraz üstünde göreceksin.', 'Halka açılıp kapanır. Küçülüp yeşil olunca bırak.', 'Her turda 3 ok atarsın. Dış ince halka 2 kat, içteki 3 kat puan.', 'Tam sıfıra inmelisin. Fazla gelirse o tur sayılmaz.'] },
  okculuk: { t: ['USTA', 'OKÇU'], s: 'Rüzgârı hesapla, uzağı vur, balonu kaçırma.', c: ['#7fdc5a', '#1f5a34'], load: () => import('./oyun/okcu.js'), how: ['Basılı tutunca yay gerilir. Kaydırarak nişan al, bırak.', 'Ok yere doğru düşer: uzak hedefte biraz yukarı nişan al.', 'Rüzgâr oku iter. Üstteki oka bak.', '4 tur, her turda 3 ok. Balonu vurursan 12 puan!'] },
  misket: { t: ['TOPRAK', 'MİSKET'], s: 'Daireden en çok misketi çıkaran kazanır.', c: ['#ffc24a', '#8a4a1a'], load: () => import('./oyun/misket.js'), how: ['Büyük misketi geriye doğru çek, sapan gibi nişan al.', 'Yana kaydırarak çizgide yerini değiştirebilirsin.', 'Daireden çıkardığın her misket senin olur ve bir daha atarsın.', 'Misketler bitince en çok toplayan kazanır.'] },
  tassektir: { t: ['TAŞ', 'SEKTİR'], s: 'Gölde en uzağa sektiren kazanır.', c: ['#ffa07a', '#31586e'], load: () => import('./oyun/tas.js'), how: ['Basılı tut, güç çubuğu dolunca bırak.', 'Taş suya tam değerken ekrana dokun: enerjisi korunur.', 'Yeşil parlarsa mükemmel vuruştur.', '3 atış yaparsın, en uzak atışın sayılır.'] },
};
LIST.sapan = { t: ['SAPAN', 'USTASI'], s: 'Uzaktan at: teneke devir, şişe kır, karpuz patlat!', c: ['#ff8a3d', '#23566e'], solo: 40, load: () => import('./oyun/sapan.js'), how: ['Taşı parmağınla geri çek, noktalar taşın yolunu gösterir. Bırakınca atar.', 'Aşağı çektikçe daha yükseğe, sola çektikçe sağa gider.', 'Bölümler ilerledikçe hedef uzaklaşır, rüzgâr çıkar, tezgâh hareket eder, noktalar kısalır.', 'Demir bilye ağırdır, torpil patlar, üçlü yayılır. Çiçekli saksıyı kırma!', 'Arkadaşla: 5 tur, her turda 3 atış. Hepsini devirirsen +3.'] };
LIST.golf = { t: ['MİNİ', 'GOLF'], s: 'Çarklara, kuma, suya takılma. En az vuruş kazanır!', c: ['#5ee06a', '#176b3f'], solo: 12, load: () => import('./oyun/golf.js'), how: ['Topu parmağınla geri çek, noktalar yönü ve gücü gösterir. Bırakınca vurur.', 'Pembe tamponlar sektirir, kum yavaşlatır, turuncu oklar iter.', 'Suya düşersen bir vuruş ceza yersin, top eski yerine döner.', 'Arkadaşla: 6 delik oynanır, toplamda en az vuruş yapan kazanır.'] };
LIST.penalti = { t: ['PENALTI', 'KAPIŞMASI'], s: 'Biri vurur, biri atlar. Köşeyi doğru bil!', c: ['#ffd21f', '#12305e'], load: () => import('./oyun/penalti.js'), how: ['Önce kaleci atlayacağı yere dokunur. Aynı telefondaysanız vuran bakmasın!', 'Sonra vuran topu parmağıyla kaleye doğru fırlatır, bıraktığı yere gider.', 'Hızlı çekersen şut sert olur ama şaşabilir. Kavisli çekersen top falso alır.', 'Beşer penaltı atılır, eşitlikte uzatmaya gidilir.'] };
LIST.kale = { t: ['KALE', 'YIKMACA'], s: 'Rakibin kralını tahtından indir!', c: ['#ff9a4d', '#5b2a4a'], load: () => import('./oyun/kale.js'), how: ['Herkesin bir kalesi var: bir kral, dört asker.', 'Sıran gelince sıradaki rakibin kalesine atış yaparsın. Geri çek, nişan al, bırak.', 'Demir bilye taşları iter, torpil patlar, üçlü yayılır. Cephane her tur değişir.', 'Yıkılan yıkık kalır. Beşi de düşen kale kaybeder, son kalan kazanır.'] };
const id = location.pathname.split('/').filter(Boolean)[0] || 'denge', G = LIST[id] || LIST.denge, QS = new URLSearchParams(location.search);
const pref = () => { try { return JSON.parse(localStorage.getItem('masa') || '{}'); } catch { return {}; } };
const BOTS = ['Kaptan', 'Zeynep', 'Usta'];

export default function App() {
  const cv = useRef(null), eng = useRef({}), [scr, setScr] = useState(QS.get('oda') ? 'lobby' : 'menu'), [nick, setNick] = useState(pref().nick || ''), [snd, setSnd] = useState(pref().snd !== false), [h, setH] = useState(null), [over, setOver] = useState(null), [msg, setMsg] = useState(''), [names, setNames] = useState(pref().names || ['', '', '', '']), [cnt, setCnt] = useState(2), [how, setHow] = useState(false), [busy, setBusy] = useState(false), [call, setCall] = useState(null);
  useEffect(() => { try { localStorage.setItem('masa', JSON.stringify({ nick, snd, names })); } catch { /* yok */ } setSound(snd); }, [nick, snd, names]);
  useEffect(() => { document.documentElement.style.setProperty('--a', G.c[0]); document.documentElement.style.setProperty('--b', G.c[1]); return () => stop(); /* eslint-disable-next-line */ }, []);
  const me = nick.trim() || 'Oyuncu';
  const stop = () => { const e = eng.current; cancelAnimationFrame(e.raf); e.match?.dispose(); e.stage?.dispose(); eng.current = {}; };
  const play = async (players, room, meta, opt) => {
    stop(); setBusy(true); setOver(null); setH(null); setMsg(''); setScr('play'); unlock(); await new Promise((r) => setTimeout(r, 30));
    try {
      const def = (await G.load()).default, old = cv.current, c = old.cloneNode(); old.replaceWith(c); cv.current = c; const stage = new Stage(c); let lastTurn = -1;
      const M = new Match({ stage, def, players, room, me: room?.uid, opt, seed: meta?.seed || Math.floor(Math.random() * 9999) + 1, onHud: (x) => { setH(x); }, onOver: (o) => { if (o.stars) setStars(saveStar(o.lv, o.stars)); setTimeout(() => !M.dead && setOver(o), o.stars === undefined ? 1500 : 1000); } }); void lastTurn; const e = (eng.current = { stage, match: M });
      M.onClosed = () => { stop(); setScr('menu'); setMsg('Kurucu odadan ayrıldı.'); }; const beg = M.begin.bind(M); M.begin = () => { setOver(null); beg(); const s = M.S; if (!s.over && s.turn !== M.lt) { M.lt = s.turn; if (players.length > 1 && !opt) { setCall({ n: M.cur.n, c: M.cur.c, me: M.mine && !!room, k: s.n }); clearTimeout(M.ct); M.ct = setTimeout(() => setCall(null), 1300); } } };
      await M.start(); let t = performance.now(); const loop = (n) => { if (eng.current !== e) return; const dt = Math.min(0.05, (n - t) / 1000); t = n; if (!window.__hold) { M.update(dt); if (eng.current === e) stage.frame(dt); } e.raf = requestAnimationFrame(loop); }; e.raf = requestAnimationFrame(loop); if (import.meta.env.DEV) window.__m = M;
    } catch (x) { console.error(x); stop(); setScr('menu'); setMsg('Oyun açılamadı. Sayfayı yenileyip tekrar dene.'); }
    setBusy(false);
  };
  const [stars, setStars] = useState(readStars); const solo = (lv) => play([{ id: 'ben', n: me, kind: 'me', c: COLORS[0] }], null, {}, { lv });
  const again = (d) => { window.__ads?.between?.(); const m = eng.current.match, lv = Math.min(G.solo, m.opt.lv + d); setOver(null); m.opt.lv = lv; m.rematch(); };
  if (import.meta.env.DEV) { window.__play = play; window.__solo = solo; }
  const local = () => play(Array.from({ length: cnt }, (_, i) => ({ id: 'y' + i, n: names[i].trim() || `${i + 1}. Oyuncu`, kind: 'local', c: COLORS[i] })));
  const bot = () => play([{ id: 'ben', n: me, kind: 'me', c: COLORS[0] }, { id: 'bot', n: BOTS[Math.floor(Math.random() * 3)], kind: 'bot', c: COLORS[1] }]);
  const online = (room, host, meta) => { const pl = room.players; play(meta.order.map((u, i) => ({ id: u, n: pl[u]?.n || 'Oyuncu', kind: u === room.uid ? 'me' : 'remote', c: COLORS[i] })), room, meta); };
  const ptr = (f) => (e) => { const g = eng.current.match?.game; if (!g || eng.current.match.dead) return; if (f === 'down') { unlock(); e.currentTarget.setPointerCapture?.(e.pointerId); eng.current.pid = e.pointerId; } else if (eng.current.pid !== e.pointerId) return; g[f]?.(e.clientX, e.clientY); if (f === 'up') eng.current.pid = null; };
  const quit = () => { if (over) window.__ads?.between?.(); stop(); setOver(null); setH(null); setScr('menu'); if (QS.get('oda')) history.replaceState(null, '', location.pathname); };
  const g = () => eng.current.match?.game, M = eng.current.match, sc = (i) => (M?.def.scoreText ? M.def.scoreText(M.S, i) : h.sc[i] + (M?.def.unit || ''));
  return (
    <div className="ms">
      <canvas ref={cv} className="ms-cv" />
      {scr === 'play' && <div className="ms-touch" onPointerDown={ptr('down')} onPointerMove={ptr('move')} onPointerUp={ptr('up')} onPointerCancel={ptr('up')} />}
      {scr === 'play' && busy && !h && <div className="ms-load">Hazırlanıyor…</div>}
      {scr === 'play' && h && !over && (
        <>
          <div className="ms-top">
            <button className="ms-x" onClick={quit} aria-label="Çık"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
            <div className="ms-ps">{M?.opt?.lv ? <div className="ms-p on solo"><small>Bölüm</small><b>{M.opt.lv}</b></div> : h.P.map((p, i) => <div key={p.id} className={'ms-p' + (i === h.turn ? ' on' : '') + (h.gone.includes(p.id) ? ' gone' : '')} style={{ '--c': p.c }}><small>{p.n}</small><b>{sc(i)}</b></div>)}</div>
            {h.left > 0 && h.left <= 15 && <div className="ms-time">{h.left}</div>}
          </div>
          <div className="ms-info">{h.info}</div>
          {h.wind != null && <div className="ms-wind"><i style={{ transform: `rotate(${h.wind < 0 ? 180 : 0}deg)`, opacity: Math.abs(h.wind) < 0.2 ? 0.25 : 1 }}>➜</i><b>{Math.abs(h.wind).toFixed(1)}</b><small>rüzgâr</small></div>}
          {h.scope > 0 && !h.busy && <div className="ms-scope" style={{ width: h.scope, height: h.scope }}><small>Hedef</small></div>}
          {h.ammo && !h.busy && <div className="ms-ammo">{h.ammo.map((a, i) => <span key={i} className={i ? '' : 'on'}><i style={{ background: h.names[a][1] }} />{i ? '' : h.names[a][0]}</span>)}</div>}
          {h.toast && <div className="ms-toast" key={h.tk}>{h.toast}</div>}
          {call && <div className="ms-call" key={'c' + call.k} style={{ '--c': call.c }}><small>SIRA</small><b>{call.me ? 'SENDE!' : call.n}</b></div>}
          {h.tip && !h.busy && (h.rot || h.keep || M.S.n < 6) && <div className={'ms-tip' + (h.ctl === 'power' ? ' sp' : h.ammo ? ' up' : '')}>{h.tip}</div>}{h.tip && h.busy && id === 'tassektir' && <div className="ms-tip">{h.tip}</div>}
          {!h.mine && !h.busy && M?.room && <div className="ms-tip wait">{h.P[h.turn].n} oynuyor…</div>}
          {h.ctl === 'power' && !h.busy && <><Power g={g} /><Spin key={M.S.n} g={g} /></>}
          {h.pots && <div className="ms-pots">{h.pots.map((L, i) => <div key={i}>{L.map((k) => <i key={k} className={k > 8 ? 's' : ''} style={{ '--c': h.pcol[k > 8 ? k - 8 : k] }}>{k}</i>)}</div>)}</div>}
          {h.sway != null && <div className="ms-sway"><small>Sallantı</small><u><i style={{ width: `${8 + h.sway * 92}%`, background: h.sway > 0.6 ? '#ff5147' : h.sway > 0.3 ? '#ffc22e' : '#4fd67f' }} /></u></div>}
          {h.aim && id === 'okculuk' && <div className="ms-dot" />}
          {h.bar != null && <div className="ms-bar"><i style={{ width: h.bar * 100 + '%', background: h.bar > 0.9 ? '#5dff9a' : h.bar > 0.6 ? '#ffd23f' : '#ff8a5a' }} /></div>}
          {h.up && !h.rot && !h.busy && <div className="ms-ud"><button onClick={() => { const q = g(); q.zy = Math.min(q.ty, q.zy + 1.8); q.view(5); }}>▲</button><button onClick={() => { const q = g(); q.zy = Math.max(1.5, q.zy - 1.8); q.view(5); }}>▼</button></div>}
          {h.rot && !h.busy && h.mine && h.P[h.turn].kind !== 'bot' && <div className="ms-act"><button className="w" onClick={() => g().rotate()}>Çevir</button><button onClick={() => g().release()}>BIRAK</button></div>}
        </>
      )}
      {scr === 'menu' && (
        <div className="ms-menu">
          <a className="ms-back" href={window.__home || '/'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>{window.__home ? 'Oyunlar' : 'Salon'}</a>
          <h1>{G.t[0]}<span>{G.t[1]}</span></h1><p>{G.s}</p>{msg && <p className="ms-err">{msg}</p>}
          <label className="ms-nick">Adın<input value={nick} maxLength={12} placeholder="Oyuncu" onChange={(e) => setNick(e.target.value)} /></label>
          {G.solo && <button className="ms-go" onClick={() => { FX.ui(); unlock(); setScr('levels'); }}>Bölümler<small>{Object.values(stars).reduce((a, b) => a + b, 0)} / {G.solo * 3} yıldız</small></button>}
          <button className={G.solo ? 'ms-go alt' : 'ms-go'} onClick={() => { FX.ui(); setMsg(''); setScr('lobby'); }}>Arkadaşınla online<small>2-4 kişi, oda koduyla</small></button>
          <div className="ms-two"><button onClick={() => setScr('local')}>Aynı telefonda<small>sırayla oynayın</small></button><button onClick={bot}>Bota karşı<small>tek başına</small></button></div>
          <div className="ms-lnk"><button onClick={() => setHow(true)}>Nasıl oynanır?</button><button onClick={() => setSnd(!snd)}>Ses: {snd ? 'açık' : 'kapalı'}</button></div>
        </div>
      )}
      {scr === 'levels' && (() => { let open = 1; while (open < G.solo && stars[open]) open++; return <div className="ms-menu lv"><h2>Bölümler</h2><div className="ms-lv">{Array.from({ length: G.solo }, (_, i) => i + 1).map((n) => <button key={n} disabled={n > open} className={n === open ? 'on' : ''} onClick={() => solo(n)}>{n > open ? <svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z" /></svg> : <b>{n}</b>}<Stars n={n > open ? -1 : stars[n] || 0} /></button>)}</div><button className="ms-plain" onClick={() => setScr('menu')}>Geri</button></div>; })()}
      {scr === 'local' && (
        <div className="ms-menu"><h2>Kaç kişisiniz?</h2><div className="ms-cnt">{[2, 3, 4].map((n) => <button key={n} className={cnt === n ? 'on' : ''} onClick={() => setCnt(n)}>{n}</button>)}</div>
          {Array.from({ length: cnt }).map((_, i) => <label key={i} className="ms-nick" style={{ '--c': COLORS[i] }}><i />{i + 1}.<input value={names[i]} maxLength={12} placeholder={`${i + 1}. Oyuncu`} onChange={(e) => setNames(names.map((x, k) => (k === i ? e.target.value : x)))} /></label>)}
          <button className="ms-go" onClick={local}>Başla</button><button className="ms-plain" onClick={() => setScr('menu')}>Geri</button></div>
      )}
      {scr === 'lobby' && <RoomLobby path={'/' + id} title={G.t.join(' ')} info={{ n: me }} hostMeta={{ game: id }} initialCode={QS.get('oda') || ''} buildStartMeta={() => ({ seed: 1 + Math.floor(Math.random() * 9999) })} guestNote={(m) => { if (m?.game && LIST[m.game] && m.game !== id) return `Bu oda "${LIST[m.game].t.join(' ')}" oyununa ait. O oyundan katıl.`; return ''; }} onStart={online} onBack={() => setScr('menu')} />}
      {how && <div className="ms-how" onClick={() => setHow(false)}><div><h2>Nasıl oynanır?</h2><ol>{G.how.map((x) => <li key={x}>{x}</li>)}</ol><button className="ms-go">Anladım</button></div></div>}
      {over && h && over.stars !== undefined && (
        <div className="ms-over"><small>{over.txt}</small><h2>{over.stars ? 'Bölüm geçildi!' : 'Bu sefer olmadı'}</h2><Stars n={over.stars} big />
          {over.stars > 0 && over.lv < G.solo && <button className="ms-go" onClick={() => again(1)}>Sonraki bölüm</button>}<button className={over.stars ? 'ms-go alt' : 'ms-go'} onClick={() => again(0)}>Tekrar oyna</button><button className="ms-plain" onClick={() => { quit(); setScr('levels'); }}>Bölümler</button></div>
      )}
      {over && h && over.stars === undefined && (
        <div className="ms-over"><small>{over.txt}</small><h2>{M?.def.tie && over.rank.length > 1 && h.sc[over.rank[0]] === h.sc[over.rank[1]] ? 'Berabere!' : over.team ? 'Takım kazandı!' : `${h.P[over.rank[0]].n} kazandı!`}</h2>
          <ol>{over.rank.map((i, k) => <li key={i} style={{ '--c': h.P[i].c }}><b>{over.loser === i ? '✕' : over.team ? (k < 2 ? 1 : 2) : k + 1}</b><span>{h.P[i].n}</span><em>{id === 'denge' ? `${h.sc[i]} hamle` : sc(i)}</em></li>)}</ol>
          {!M?.room || M.room.isHost ? <button className="ms-go" onClick={() => { window.__ads?.between?.(); setOver(null); M.lt = -1; M.rematch(); }}>Rövanş</button> : <p>Rövanşı kurucu başlatır</p>}<button className="ms-plain" onClick={quit}>Menü</button></div>
      )}
    </div>
  );
}
const readStars = () => { try { return JSON.parse(localStorage.getItem('masa-yildiz-' + id) || '{}'); } catch { return {}; } };
const saveStar = (lv, n) => { const s = readStars(); s[lv] = Math.max(s[lv] || 0, n); try { localStorage.setItem('masa-yildiz-' + id, JSON.stringify(s)); } catch { /* yok */ } return s; };
function Stars({ n, big }) { return <div className={'ms-st' + (big ? ' big' : '')}>{n < 0 ? null : [1, 2, 3].map((i) => <svg key={i} viewBox="0 0 24 24" className={i <= n ? 'y' : ''}><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z" /></svg>)}</div>; }
function Spin({ g }) {
  const [p, setP] = useState([0, 0]); const set = (e) => { const r = e.currentTarget.getBoundingClientRect(); let x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2; const d = Math.hypot(x, y); if (d > 0.72) { x *= 0.72 / d; y *= 0.72 / d; } if (d < 0.14) x = y = 0; setP([x, y]); g().spin(x / 0.72, y / 0.72); };
  return <div className="ms-spin" onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); set(e); }} onPointerMove={(e) => e.buttons && set(e)}><i style={{ left: `${50 + p[0] * 50}%`, top: `${50 - p[1] * 50}%` }} /><small>Falso</small></div>;
}
function Power({ g }) {
  const [v, setV] = useState(0), st = useRef(null), val = useRef(0); const set = (y) => { const q = Math.max(0, Math.min(1, (y - st.current) / 210)); val.current = q; setV(q); g().power(q); };
  return <div className="ms-pow" onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); st.current = e.clientY; }} onPointerMove={(e) => st.current != null && set(e.clientY)} onPointerUp={() => { if (st.current == null) return; st.current = null; setV(0); g().release(); }} onPointerCancel={() => { st.current = null; setV(0); g().power(0); }}><i style={{ height: v * 100 + '%' }} /><b style={{ top: `calc(${v * 100}% * .78)` }} /><small>GÜÇ</small></div>;
}
