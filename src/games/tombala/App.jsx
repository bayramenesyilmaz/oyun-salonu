// Yılbaşı Tombalası: 2-6 kişi, online (boş yerlere bilgisayar), tek başına ya da evdeki kâğıt kartlar için sayı çekici.
// Kurucunun telefonu sayıları çeker ve çinkoları denetler; herkes kendi kartını kendi kapatır. Bahis yoktur.
import '../../parti/cevir.js';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import Cagri from '../../parti/Cagri.jsx';
import Laf from '../../parti/Laf.jsx';
import Oda, { arada, Ik, Kapak, RENK, kimim, useAd, useBanner } from '../../parti/ui.jsx';
import { Av } from '../../parti/avatar.jsx';
import { Odul } from '../../parti/Lig.jsx';
import { odul } from '../../parti/lig.js';
import { titre } from '../../parti/ayar.js';
import { gorun } from '../../parti/salon.js';
import { FX, setSound, unlock } from '../masa/sfx.js';
import { AD, BOT, DGM, HAD, HIZ, LAKAP, ODUL, bagir, cek, cekilen, kalan, kartlar, kur, sirada, siralar, sirala, sutun, torba } from './cekirdek.js';
import './tombala.css';
const QS = new URLSearchParams(location.search), oku = () => { try { return JSON.parse(localStorage.getItem('tombala') || '{}'); } catch { return {}; } }, tohum = () => 1 + Math.floor(Math.random() * 1e6), KISI = 6;
const TOP = ['#e8323c', '#f08a1d', '#e9b50f', '#38a852', '#12a4a0', '#2f7de0', '#6a55d8', '#b844b8', '#e0457f'];
const SECIM = [{ k: 'h', b: 'Çekiliş hızı', L: [['y', 'Sakin'], ['o', 'Normal'], ['h', 'Hızlı']] }];
const HOW = ['Torbadan birer birer sayı çıkar. Kartında varsa üstüne dokun, taş koyarsın.', 'Kaçırdığın sayıyı sonradan da kapatabilirsin, çıkanlar “Çıkanlar” düğmesinde durur.', 'Bir sırayı dolduran ilk kişi “Çinko” diye bağırır: 10 puan. İki sırayı dolduran 20, kartın tamamını dolduran 40 puan alır.', 'Düğmeye ilk basan kapar, elini çabuk tut! Boşuna bağırırsan iki sayı boyunca susarsın.', 'Eksik oyuncuların yerine bilgisayar oturur. Ev halkı kâğıt kartla oynuyorsa sayıları telefon çekebilir.'];

// Masa durumu: kurucu yönetir, ötekiler isteklerini kendi kaydına yazar. Kurucu çıkarsa sıradaki telefon devralır.
function useMasa(net, P0, seed, h) {
  const [S, setS] = useState(() => kur(P0, seed, h)), sr = useRef(S), q = useRef([]), son = useRef({}), sno = useRef(0), gec = useRef(0);
  const koy = (s) => { sr.current = s; setS(s); }, kopya = () => JSON.parse(JSON.stringify(sr.current)), yayin = () => net?.isHost && net.sendPos({ a: JSON.stringify({ S: sr.current }), x: 0, y: 0 });
  const uygula = (f) => { const s = f(kopya()); if (!s) return; s.n = (sr.current.n || 0) + 1; koy(s); yayin(); }, kurucu = () => !net || net.isHost, ben = () => (net ? sr.current.P.findIndex((p) => p.id === net.uid) : 0);
  const K = useMemo(() => kartlar(P0.length, S.seed), [S.seed]), kr = useRef(K); kr.current = K;
  const iste = (a) => { if (kurucu()) return isle(a, ben()); q.current = [...q.current, { k: ++sno.current, a }].slice(-6); net.sendPos({ a: JSON.stringify({ q: q.current }), x: 0, y: 0 }); return undefined; };
  const isle = (a, i) => { if (i < 0) return; if (a.t === 'bagir') uygula((s) => (a.e === s.el ? bagir(s, i, kartlar(s.P.length, s.seed)) : null)); };
  const yeni = () => uygula((s) => ({ ...kur(s.P, tohum(), s.h, s.sc), sn: s.sn, el: s.el + 1 }));
  useEffect(() => {
    let son0 = performance.now(), bot = {}; const el = { k: -1 };
    const t = setInterval(() => {
      const s = sr.current; if (!kurucu() || s.ph === 'son' || window.__hold) return; const n = performance.now(); if (el.k !== s.k || el.e !== s.el) { el.k = s.k; el.e = s.el; son0 = n; const w = sirada(s), c = new Set(cekilen(s)); bot = {}; s.P.forEach((p, i) => { if (p.bot && siralar(kr.current[i], c) > w) bot[i] = n + 900 + Math.random() * 1500; }); }
      for (const i in bot) if (n > bot[i]) { delete bot[i]; uygula((x) => bagir(x, +i, kartlar(x.P.length, x.seed))); return; }
      if (gec.current > n) return; if (n - son0 > (s.ph === 'hazir' ? 3600 : (HIZ[s.h] || 6.8) * 1000 + (gec.ek || 0))) uygula(cek);
    }, 90);
    if (!net) return () => clearInterval(t);
    net.on('pos', (u, v) => { if (!v?.a) return; let m; try { m = JSON.parse(v.a); } catch { return; } if (net.isHost) { const i = sr.current.P.findIndex((p) => p.id === u); for (const x of m.q || []) if (x.k > (son.current[u] || 0)) { son.current[u] = x.k; if (i >= 0) isle(x.a, i); } } else if (m.S && (m.S.n || 0) > (sr.current.n || 0)) koy(m.S); });
    // gidenin yerine bilgisayar, gelene bilgisayarın yeri
    const yerles = () => { if (!net.isHost || net.closed) return; const pl = net.players, P = kopya().P; let d = 0; P.forEach((p, i) => { if (!p.bot && !pl[p.id]) { P[i] = { id: 'bot' + i, n: BOT[i % 6], bot: 1, es: p.id }; d = 1; } }); for (const u of Object.keys(pl).sort()) { if (P.some((p) => p.id === u)) continue; let i = P.findIndex((p) => p.bot && p.es === u); if (i < 0) i = P.findIndex((p) => p.bot); if (i < 0) break; const o = pl[u]; P[i] = { id: u, n: o.n || 'Oyuncu', a: o.a || '', f: o.f || '', r: o.r ?? i }; d = 1; } if (!d) return; const order = P.map((p) => p.id); if (order.join() !== (net.meta?.order || []).join()) net.setMeta({ order, bot: P.filter((p) => p.bot).length }); uygula((s) => ({ ...s, P })); };
    net.on('players', () => setTimeout(yerles, 0)); net.on('kurucu', () => { yerles(); uygula((s) => s); }); if (net.isHost) uygula((s) => s); return () => clearInterval(t); /* eslint-disable-next-line */
  }, []);
  return { S, K, iste, yeni, kurucu, ben, ek: (ms) => { gec.ek = ms; }, hiz: () => uygula((s) => ({ ...s, h: { y: 'o', o: 'h', h: 'y' }[s.h] || 'o' })), bekle: (ms) => { gec.current = performance.now() + ms; }, uygula };
}

const Topp = memo(({ n, buyuk }) => <div className={'tb-top' + (buyuk ? ' by' : '')} style={{ '--c': TOP[sutun(n)] }}><b>{n}</b></div>);
const Kar = memo(() => <div className="tb-kar" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 61.8) % 100}%`, animationDelay: `${-(i * 2.7) % 11}s`, animationDuration: `${9 + (i % 5) * 1.7}s`, '--s': `${4 + (i % 4) * 2}px` }} />)}</div>);
const Isik = memo(() => <svg className="tb-isik" viewBox="0 0 400 44" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q50 34 100 8T200 8T300 8T400 6" fill="none" stroke="#0f3d2c" strokeWidth="2.500" />{Array.from({ length: 13 }, (_, i) => { const x = 14 + i * 31, y = 9 + Math.abs(Math.sin((x / 100) * Math.PI)) * 13; return <circle key={i} className={'l' + (i % 3)} cx={x} cy={y + 6} r="5.500" fill={['#ffd34d', '#ff5a5f', '#5fd6ff', '#7be08a'][i % 4]} />; })}</svg>);
const Tablo = ({ c, onKapat }) => <div className="tb-tb" onClick={onKapat}><div onClick={(e) => e.stopPropagation()}><h2>Çıkan sayılar</h2><div className="tb-90">{Array.from({ length: 90 }, (_, i) => <span key={i} className={c.has(i + 1) ? 'on' : ''} style={{ '--c': TOP[sutun(i + 1)] }}>{i + 1}</span>)}</div><button className="bt" onClick={onKapat}>Kapat</button></div></div>;
function Torba({ S, L, sure }) {
  const n = L[L.length - 1]; return <div className="tb-t"><svg className={'tb-tr' + (n ? ' sl' : '')} key={'t' + S.el + '-' + S.k} viewBox="0 0 160 150" aria-hidden="true"><path d="M48 44Q14 70 14 104Q16 142 80 142Q144 142 146 104Q146 70 112 44z" fill="#c4202f" /><path d="M48 44Q22 72 24 106Q28 136 70 141Q34 118 40 84Q44 60 62 44z" fill="#9d1423" /><path d="M42 26Q54 40 60 44H100Q106 40 118 26Q104 32 98 22Q88 32 80 22Q72 32 62 22Q56 32 42 26z" fill="#d8303e" /><rect x="50" y="38" width="60" height="11" rx="5.500" fill="#ffc93c" /><path d="M104 47Q122 58 116 74M108 47Q134 52 134 68" fill="none" stroke="#ffc93c" strokeWidth="4" strokeLinecap="round" /><circle cx="116" cy="77" r="5" fill="#ffc93c" /><circle cx="134" cy="71" r="5" fill="#ffc93c" /><path d="M80 78l5.500 11.500 12.500 1.700-9.200 8.700 2.300 12.500L80 106.300l-11.100 6.100 2.300-12.500-9.200-8.700 12.500-1.700z" fill="#ffc93c" /></svg>
    <div className="tb-c">{n ? <div className="tb-yn" key={S.el + '-' + S.k}><Topp n={n} buyuk /></div> : <p className="tb-hz">Torba karışıyor…</p>}{n ? <p className="tb-lk" key={'l' + S.k}>{LAKAP[n] || '\u00a0'}</p> : null}{sure && S.ph === 'oyna' && <u className="tb-sr" key={'s' + S.k}><i style={{ animationDuration: `${HIZ[S.h] || 6.8}s` }} /></u>}</div></div>;
}
function Oyun({ net, P, seed, h, cik, snd }) {
  const M = useMasa(net, P, seed, h), { S, K } = M, me = M.ben(), L = cekilen(S), c = new Set(L), [is, setIs] = useState(() => new Set()), [yan, setYan] = useState(0), [tab, setTab] = useState(0), [yrd, setYrd] = useState(() => oku().yrd !== false), [od, setOd] = useState(null), [ilan, setIlan] = useState(null), w = sirada(S), ceza = (S.cz[me] || 0) > S.k, kt = K[me];
  useBanner(S.ph === 'son'); useEffect(() => { setSound(snd); }, [snd]); if (import.meta.env.DEV) window.__t = { M, S, K, is, setIs, me };
  useEffect(() => { setIs(new Set()); setOd(null); setIlan(null); }, [S.el]);
  useEffect(() => { if (!S.k) return; FX.rulo(); const t = setTimeout(() => FX.nota(S.k % 8), 180); return () => clearTimeout(t); }, [S.k, S.el]);
  useEffect(() => { if (!S.y) return undefined; const b = S.y.t === 'yanlis'; setIlan(S.y); if (b) { FX.bad(); if (S.y.i === me) titre([40, 40, 40]); } else { FX.win(); titre(S.y.i === me ? [40, 50, 40, 50, 120] : 30); M.bekle(S.y.t === 2 ? 0 : 2300); } const t = setTimeout(() => setIlan(null), b ? 1500 : 2300); return () => clearTimeout(t); /* eslint-disable-next-line */ }, [S.y?.z]);
  useEffect(() => { if (S.ph !== 'son') return undefined; const t = setTimeout(() => setOd(odul('tombala', { kazandi: sirala(S)[0] === me, online: !!net && S.P.filter((p) => !p.bot).length > 1 })), 900); return () => clearTimeout(t); /* eslint-disable-next-line */ }, [S.ph]);
  if (!kt) return <div className="tb"><Kar /><p className="tb-hz">Masaya oturuyorsun…</p></div>;
  const dokun = (n) => { if (S.ph === 'son' || is.has(n)) return; if (!c.has(n)) { FX.click(0.6); setYan(n); setTimeout(() => setYan(0), 380); return; } FX.knock(0.9); titre(12); setIs(new Set(is).add(n)); };
  // tek başına oynarken: son çıkan sayı kartındaysa kapatmanı biraz daha bekler
  M.ek(!net && L.length && kt.flat().includes(L[L.length - 1]) && !is.has(L[L.length - 1]) ? 7000 : 0);
  const dolu = siralar(kt, is), haz = w >= 0 && dolu > w, bas = () => { unlock(); if (ceza || S.ph !== 'oyna') return; FX.ui(); titre(25); if (!haz && siralar(kt, c) <= w) { M.iste({ t: 'bagir', e: S.el }); return; } if (!haz) { setIlan({ t: 'eksik', z: Math.random() }); setTimeout(() => setIlan(null), 1400); return; } M.iste({ t: 'bagir', e: S.el }); };
  return <div className={'tb' + (S.ph === 'son' ? ' sn' : '')}><Kar /><Isik />
    <header className="tb-u"><button className="yv" onClick={cik} aria-label="Çık"><Ik n="geri" /></button><div className="tb-ps">{S.P.map((p, i) => <div key={i} className={'tb-p' + (i === me ? ' ben' : '') + (S.y && ilan && ilan.i === i ? ' on' : '')} style={{ '--c': RENK[p.r ?? i] }}><Av n={p.n} a={p.bot ? 'robot' : p.a} f={p.f} c={RENK[p.r ?? i]} /><b>{i === me ? 'Sen' : p.n}</b><small>{S.sc[i]} puan</small><i>{S.a.map((x, k) => (x === i ? <u key={k}>{k + 1}</u> : null))}</i></div>)}</div></header>
    <Torba S={S} L={L} sure />
    <div className="tb-s"><div>{L.slice(-6, -1).reverse().map((n) => <Topp key={n} n={n} />)}</div><button onClick={() => { FX.ui(); setTab(1); }}>Çıkanlar <b>{S.k}</b></button></div>
    <div className="tb-k"><div className="tb-kb"><span>{w < 0 ? 'Oyun bitti' : `Sıradaki: ${AD[w]} · ${ODUL[w]} puan`}</span><span>{kalan(kt, is)} kaldı</span></div><div className="tb-g">{kt.flatMap((r, y) => r.map((n, x) => (n ? <button key={y + '-' + x} className={(is.has(n) ? 'ok' : '') + (yan === n ? ' yn' : '') + (yrd && c.has(n) && !is.has(n) && n !== L[L.length - 1] ? ' yd' : '')} onPointerDown={() => { unlock(); dokun(n); }} aria-label={`${n}${is.has(n) ? ', kapalı' : ''}`} style={{ '--c': TOP[x] }}>{n}<i /></button> : <span key={y + '-' + x} />)))}</div></div>
    <div className="tb-a"><button className={'tb-bg' + (haz ? ' hz' : '')} disabled={ceza || S.ph !== 'oyna'} onClick={bas}>{ceza ? 'Susuyorsun…' : DGM[Math.max(0, w)]}</button><div className="tb-ay">{M.kurucu() ? <button className="tb-yr" onClick={() => { FX.ui(); M.hiz(); }}>Hız: <b>{HAD[S.h]}</b></button> : <span className="tb-yr">Hız: <b>{HAD[S.h]}</b></span>}<button className="tb-yr" role="switch" aria-checked={yrd} onClick={() => { const v = !yrd; setYrd(v); try { localStorage.setItem('tombala', JSON.stringify({ ...oku(), yrd: v })); } catch { /* yok */ } }}>Kaçanı göster<i className={yrd ? 'on' : ''} /></button></div></div>
    {ilan && <div className={'tb-il ' + (ilan.t === 'yanlis' || ilan.t === 'eksik' ? 'k' : 'i')} key={ilan.z}>{ilan.t === 'eksik' ? <><b>Önce kapat</b><span>Çıkan bir sayıyı kapatmamışsın</span></> : <><b>{ilan.t === 'yanlis' ? 'Boşa bağırdı!' : AD[ilan.t] + '!'}</b><span>{ilan.i === me ? (ilan.t === 'yanlis' ? 'İki sayı boyunca susuyorsun' : 'Sen kaptın!') : S.P[ilan.i]?.n}</span></>}{typeof ilan.t === 'number' && <div className="tb-kf">{Array.from({ length: 26 }, (_, k) => <i key={k} style={{ '--x': `${Math.cos(k * 2.4) * (70 + (k % 5) * 26)}px`, '--y': `${Math.sin(k * 2.4) * (60 + (k % 4) * 30) - 50}px`, '--c': TOP[k % 9] }} />)}</div>}</div>}
    {tab ? <Tablo c={c} onKapat={() => setTab(0)} /> : null}
    {S.ph === 'son' && !ilan && <div className="tb-son"><div><small>{S.a[2] === null ? 'Torba bitti' : `Tombala: ${S.P[S.a[2]].n}`}</small><h2>{sirala(S)[0] === me ? 'Kazandın!' : `${S.P[sirala(S)[0]].n} kazandı!`}</h2><ol>{sirala(S).map((i, k) => <li key={i} className={i === me ? 'ben' : ''}><b>{k + 1}</b><Av n={S.P[i].n} a={S.P[i].bot ? 'robot' : S.P[i].a} f={S.P[i].f} c={RENK[S.P[i].r ?? i]} /><span>{i === me ? 'Sen' : S.P[i].n}</span><em>{S.sc[i]}</em></li>)}</ol><Odul key={S.el} o={od} />{M.kurucu() ? <button className="bt v" onClick={() => { arada(() => { M.yeni(); }); }}>Yeni el</button> : <p>Yeni eli kurucu başlatır</p>}<button className="tb-pl" onClick={cik}>Menü</button></div></div>}
    {net && <Laf room={net} kose="sag" adlar={(u) => net.players[u]?.n || 'Rakip'} />}</div>;
}
// Evde kâğıt kartla oynayanlar için: telefon torbanın yerine geçer
function Cekici({ cik }) {
  const [s, setS] = useState(tohum), [k, setK] = useState(0), [oto, setOto] = useState(0), T = useMemo(() => torba(s), [s]), L = T.slice(0, k), c = new Set(L), S = { k, el: s, h: 'y', ph: 'oyna' };
  const ile = () => { unlock(); setK((x) => { if (x >= 90) return x; FX.rulo(); titre(15); setTimeout(() => FX.nota(x % 8), 180); return x + 1; }); }; useEffect(() => { if (!oto || k >= 90) return undefined; const t = setTimeout(ile, 5200); return () => clearTimeout(t); }, [oto, k]);
  useEffect(() => { let l; navigator.wakeLock?.request('screen').then((x) => { l = x; }).catch(() => {}); return () => l?.release?.(); }, []);
  return <div className="tb ck"><Kar /><Isik /><header className="tb-u"><button className="yv" onClick={cik} aria-label="Çık"><Ik n="geri" /></button><h2>Sayı çekici</h2></header><Torba S={S} L={L} /><div className="tb-90">{Array.from({ length: 90 }, (_, i) => <span key={i} className={c.has(i + 1) ? 'on' : ''} style={{ '--c': TOP[sutun(i + 1)] }}>{i + 1}</span>)}</div>
    <div className="tb-a"><button className="tb-bg hz" disabled={k >= 90} onClick={ile}>{k >= 90 ? 'Torba bitti' : 'Sayı çek'}</button><div className="tb-ik"><button className="bt i2" onClick={() => { unlock(); FX.ui(); setOto(oto ? 0 : 1); }}>{oto ? 'Durdur' : 'Kendi çeksin'}</button><button className="bt i2" onClick={() => { FX.ui(); setK(0); setS(tohum()); setOto(0); }}>Baştan</button></div></div></div>;
}
export default function App() {
  const [scr, setScr] = useState(QS.get('oda') || QS.get('hizli') || QS.get('cagir') ? 'lobby' : 'menu'), [nick, sor] = useAd(), [snd, setSnd] = useState(oku().snd !== false), [msg, setMsg] = useState(''), [g, setG] = useState(null), [v, setV] = useState({ h: 'o' }), me = nick.trim() || 'Oyuncu';
  useEffect(() => { try { localStorage.setItem('tombala', JSON.stringify({ ...oku(), snd })); } catch { /* yok */ } setSound(snd); }, [snd]);
  const cik = (m) => { g?.net?.leave?.(); setG(null); setMsg(typeof m === 'string' ? m : ''); setScr('menu'); if (location.search) history.replaceState(null, '', location.pathname); };
  const online = (net, host, meta) => { net.on('closed', () => cik('Arkadaşın ayrıldı, oda kapandı.')); gorun({ g: 'tombala' }); setG({ net, h: meta.opt?.h || 'o', seed: meta.seed, P: meta.order.map((u, i) => { const p = net.players[u]; return /^bot/.test(u) ? { id: u, n: BOT[i % 6], bot: 1 } : { id: u, n: p?.n || 'Oyuncu', a: p?.a || '', f: p?.f || '', r: p?.r ?? i }; }) }); setScr('oyun'); };
  const bot = () => { unlock(); FX.ui(); const k = kimim(); setG({ net: null, h: v.h, seed: tohum(), P: [{ id: 'ben', n: me, a: k.av, r: k.renk }, ...BOT.slice(0, 3).map((n, i) => ({ id: 'bot' + i, n, bot: 1 }))] }); setScr('oyun'); };
  return <>{scr === 'menu' && <Kapak id="tombala" s="Torbadan ne çıkarsa bahtına! Çinkoyu ilk bağıran kapar." msg={msg} how={HOW} snd={snd} setSnd={setSnd}><button className="bt kp-on" onClick={() => { unlock(); FX.ui(); setMsg(''); setScr('lobby'); }}>Arkadaşlarınla online</button><div className="kp-iki"><button className="bt i2 kp-yr" onClick={() => { unlock(); FX.ui(); setScr('cekici'); }}>Kâğıt kartla</button><button className="bt i2 kp-bt" onClick={bot}>Bota karşı</button></div></Kapak>}
    {scr === 'lobby' && <Oda path="/tombala" info={{ n: me }} maxPlayers={KISI} koltuk={KISI} botVar={1} hostMeta={{ game: 'tombala', max: KISI }} initialCode={QS.get('oda') || ''} secenek={SECIM} v={v} setV={setV} etiket={(x) => SECIM[0].L.find((q) => q[0] === x.h)?.[1]} buildStartMeta={(_p, _o, x) => ({ seed: tohum(), opt: { h: x.h } })} onStart={online} onBack={() => cik()} />}
    {scr === 'oyun' && g && <Oyun key={g.seed} {...g} cik={() => cik()} snd={snd} />}{scr === 'cekici' && <Cekici cik={() => setScr('menu')} />}{sor}<Cagri mesgul={scr === 'oyun'} /></>;
}
