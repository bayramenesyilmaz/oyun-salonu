// Arkadaş oyunlarının ortak ekranları: isim sorma, oyun kapağı, nasıl oynanır, oda kur/katıl.
import '@fontsource-variable/outfit';
import './ui.css';
import { useEffect, useRef, useState } from 'react';
import { OYUN } from './liste.js';
import { kimim, kimlikYaz, ulkeAd } from './kimlik.js';
import { kart } from './bulut.js';
import { KisiKart } from './Uygulama.jsx';
import { Av, AVATAR } from './avatar.jsx';
import './ayar.js';
export { Av, kimim };
export const RENK = ['#ff5a5f', '#3d8bff', '#f5a300', '#1fae74', '#a45bff', '#ff6fb5', '#10a9b8', '#8d6e4f'];
const D = { geri: 'M15 5l-7 7 7 7', ses: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11', sus: 'M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5', davet: 'M12 15V4M8 7.5L12 3.5l4 4M5 12v7h14v-7', soru: 'M9 9a3 3 0 116 0c0 2-3 2.3-3 4.5M12 17.5v.01' };
export const Ik = ({ n }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={D[n]} /></svg>;
export function AdSor({ ilk, onTamam }) {
  const k = kimim(), [ad, setAd] = useState(k.ad), [r, setR] = useState(k.renk), [a, setA] = useState(k.av || AVATAR[Math.floor(Math.random() * 4)].id), v = ad.trim();
  const tamam = (e) => { e.preventDefault(); if (v) onTamam(kimlikYaz({ ad: v, renk: r, av: a })); };
  return <form className="pt is" onSubmit={tamam}><h2>{ilk ? 'Hoş geldin! Adın ne?' : 'Adın ne olsun?'}</h2><p>Arkadaşların seni bu adla görecek.</p><input autoFocus value={ad} maxLength={12} placeholder="Adın" aria-label="Adın" autoComplete="off" autoCorrect="off" spellCheck={false} onChange={(e) => setAd(e.target.value)} />{ilk && <div className="is-a">{AVATAR.slice(0, 4).map((x) => <button key={x.id} type="button" className={a === x.id ? 'on' : ''} aria-label={x.t} onClick={() => setA(x.id)}><Av a={x.id} c={RENK[r]} /></button>)}</div>}<div className="is-r">{RENK.slice(0, 7).map((c, i) => <button key={c} type="button" aria-label={`Renk ${i + 1}`} className={r === i ? 'on' : ''} style={{ '--c': c }} onClick={() => setR(i)} />)}</div><button className="bt" disabled={!v}>{ilk ? 'Başlayalım' : 'Kaydet'}</button></form>;
}
// isim yoksa önce onu sorar; oyunlara doğrudan bağlantıyla girenler için de çalışır
export function useAd() { const [k, setK] = useState(kimim); return [k.ad, k.ad ? null : <AdSor ilk onTamam={setK} />, k, setK]; }
// reklam bandı: menü, bekleme ve sonuç ekranlarında; oyun sürerken hiç yok
export const useBanner = (on) => useEffect(() => { window.__ads?.banner?.(!!on); }, [on]);
export const kapak = (id) => `/icons-${id}/kapak.webp`;
const oyun = (id) => OYUN.find((o) => o.id === id) || { t: '', c: '#13203a' };
export function Nasil({ how, onKapat, renk }) { return <div className="pt ns" style={{ '--k': renk }} onClick={onKapat}><div onClick={(e) => e.stopPropagation()}><h2>Nasıl oynanır?</h2><ol>{how.map((x) => <li key={x}>{x}</li>)}</ol><button className="bt" onClick={onKapat}>Anladım</button></div></div>; }
export function Kapak({ id, s, msg, how, snd, setSnd, nasil, children }) {
  const o = oyun(id), [h, setH] = useState(false);
  useEffect(() => { const t = document.querySelector('meta[name=theme-color]'); if (t) t.content = o.k || o.c; /* eslint-disable-next-line */ }, []);
  return <div className="pt kp" style={{ '--k': o.k || o.c }}><div className="kp-r"><img src={kapak(id)} alt="" /></div><div className="kp-u"><a className="yv" href={window.__home || '/'} aria-label="Oyunlara dön"><Ik n="geri" /></a><button className="yv" onClick={() => setSnd(!snd)} aria-label={snd ? 'Sesi kapat' : 'Sesi aç'}><Ik n={snd ? 'ses' : 'sus'} /></button></div>
    <div className="kp-a"><h1>{o.t}</h1><p>{s}</p>{msg && <p className="kp-h">{msg}</p>}{children}<button className="kp-n" onClick={() => (nasil ? nasil() : setH(true))}>Nasıl oynanır?</button></div>{h && <Nasil how={how} renk={o.k || o.c} onKapat={() => setH(false)} />}</div>;
}
const KOD = 4, temiz = (x) => x.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, KOD);
// Oda ekranı. Veritabanına ilk kez burada, kur ya da katıl denince bağlanılır; ekran kapanınca bağlantı da kapanır.
export default function Oda({ path, info, hostMeta = {}, initialCode = '', buildStartMeta, onStart, onBack, minPlayers = 2, maxPlayers = 4 }) {
  const id = hostMeta.game, o = oyun(id), [code, setCode] = useState(temiz(initialCode)), [busy, setBusy] = useState(''), [err, setErr] = useState(''), [room, setRoom] = useState(null), [pl, setPl] = useState({}), [ok, setOk] = useState(false), rr = useRef(null), handed = useRef(false), dead = useRef(false), inp = useRef(null), [foc, setFoc] = useState(false);
  const bilgi = { ...info, ...kart(), e: info.e ?? null, n: info.n }, [kisi, setKisi] = useState(null);
  useEffect(() => { window.__ads?.banner?.(true); return () => { window.__ads?.banner?.(false); }; }, []);
  const wire = (rm, host) => { rr.current = rm; rm.on('players', (p) => setPl({ ...p })); rm.on('meta', (m) => { if (!host && m.st === 'play' && !handed.current) { handed.current = true; onStart(rm, false, m); } }); rm.on('closed', () => { if (handed.current) return; rm.leave(); rr.current = null; setRoom(null); setPl({}); setCode(''); setErr('Odayı kuran arkadaşın ayrıldı.'); }); setRoom(rm); setPl({ ...rm.players }); };
  const go = async (k, c = code) => {
    if (busy) return; setBusy(k); setErr(''); let N;
    try { N = await import('../engine/oproom.js'); let rm; if (k === 'kur') rm = await N.createRoom(bilgi, { max: maxPlayers, ...hostMeta }); else { const m = await N.peekRoom(c); if (m.game && m.game !== id) { const b = OYUN.find((x) => x.id === m.game); if (b && m.st === 'lobby') { location.href = `/${b.id}?oda=${m.code}`; return; } setErr('Bu kod başka bir oyunun odasına ait.'); setCode(''); setBusy(''); return; } rm = await N.joinRoom(c, bilgi); } if (dead.current) { rm.leave(); return; } wire(rm, k === 'kur'); } catch (e) { setErr(N ? N.explain(e) : 'Bağlantı kurulamadı. İnternetini kontrol et.'); if (k !== 'kur') setCode(''); }
    setBusy('');
  };
  const yaz = (v) => { const c = temiz(v); setCode(c); setErr(''); if (c.length === KOD && c !== code) go('katil', c); };
  const cik = () => { rr.current?.leave?.(); rr.current = null; if (room) { setRoom(null); setPl({}); setCode(''); } else onBack(); };
  const start = () => { const rm = rr.current; if (!rm || handed.current) return; const order = Object.keys(rm.players).sort().slice(0, maxPlayers), m = { st: 'play', order, ...(buildStartMeta ? buildStartMeta(rm.players, order) : {}) }; rm.setMeta(m); handed.current = true; onStart(rm, true, { ...rm.meta, ...m }); };
  const davet = async () => { const url = (window.__site || location.origin) + path + '?oda=' + room.code; if (navigator.share && matchMedia('(pointer:coarse)').matches) try { await navigator.share({ title: o.t, text: `${o.t} oynuyoruz, gel! Oda kodu: ${room.code}`, url }); return; } catch (e) { if (e?.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 1800); } catch { window.prompt('Bağlantıyı kopyala:', url); } };
  useEffect(() => { dead.current = false; if (code.length === KOD) go('katil'); return () => { dead.current = true; if (!handed.current) rr.current?.leave?.(); }; /* eslint-disable-next-line */ }, []);
  const L = Object.entries(pl).sort(([a], [b]) => (a === room?.uid ? -1 : b === room?.uid ? 1 : a < b ? -1 : 1)), n = L.length, hid = room?.meta?.host;
  return <div className="pt od" style={{ '--k': o.k || o.c }}><div className="od-b"><img src={kapak(id)} alt="" /></div><div className="od-u"><button className="yv od-g" onClick={cik} aria-label="Geri"><Ik n="geri" /></button><span>{o.t}</span></div>
    {!room ? <div className="od-i"><h2>Kimlerle oynuyoruz?</h2><p>Sen kur, kodu arkadaşlarına gönder. {maxPlayers > minPlayers ? `${minPlayers}-${maxPlayers}` : maxPlayers} kişiyle oynanır.</p><button className="bt od-kur" disabled={!!busy} onClick={() => go('kur')}>{busy === 'kur' ? <><i className="dn" />Oda hazırlanıyor</> : 'Oda kur'}</button>
      <div className="od-ya">kodun varsa</div><label className="od-k">{Array.from({ length: KOD }, (_, i) => <i key={i} className={(code[i] ? 'd' : '') + (foc && i === Math.min(code.length, KOD - 1) ? ' on' : '')}>{code[i] || ''}</i>)}<input ref={inp} value={code} aria-label="Oda kodu" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} disabled={!!busy} onFocus={() => setFoc(true)} onBlur={() => setFoc(false)} onChange={(e) => yaz(e.target.value)} /></label>
      {busy === 'katil' ? <p className="od-w">Odaya giriliyor…</p> : err ? <p className="od-e">{err}</p> : <p className="od-w">Dört haneyi yazınca kendiliğinden katılırsın.</p>}</div>
      : <div className="od-i"><p>Oda kodu</p><button className="od-c" onClick={davet} aria-label={'Oda kodu ' + room.code} data-kod={room.code}>{room.code.split('').map((c, i) => <span key={i}>{c}</span>)}</button><button className="bt i2" onClick={davet}><Ik n="davet" />{ok ? 'Bağlantı kopyalandı' : 'Arkadaşlarını davet et'}</button>
        <div className="od-l">{L.map(([u, p], i) => <div key={u} className="od-p" role="button" onClick={() => setKisi({ ...p, id: u, ben: u === room.uid })}><Av n={p.n} a={p.a} f={p.f} c={RENK[p.r ?? i]} /><span><b>{p.n || 'Oyuncu'}</b><small>{u === room.uid ? 'sen' : u === hid ? 'odayı kurdu' : ulkeAd(p.u) && p.u !== 'XX' ? ulkeAd(p.u) : 'hazır'}</small></span></div>)}{Array.from({ length: Math.max(0, Math.min(4, maxPlayers) - n) }, (_, i) => <div key={'b' + i} className="bos">Bekleniyor</div>)}</div>
        <div className="od-s">{room.isHost ? <button className="bt od-bas" disabled={n < minPlayers} onClick={start}>{n < minPlayers ? `${minPlayers - n} kişi daha gerekli` : `${n} kişiyle başla`}</button> : <p className="od-w">Kurucu başlatınca oyun açılacak.</p>}</div></div>}{kisi && <KisiKart p={kisi} onKapat={() => setKisi(null)} bil={() => {}} />}</div>;
}
