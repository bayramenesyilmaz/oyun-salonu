// Kapışalım: tek kodla arkadaş oyunları. Sitede /parti, uygulamada ana ekran.
import { useEffect, useState } from 'react';
import { OYUN } from './liste.js';
import { peekRoom, explain } from '../engine/oproom.js';
import './parti.css';
const rd = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
const app = !!window.__app, ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), inst = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches || navigator.standalone;
export default function Parti() {
  const [nick, setNick] = useState(rd('masa').nick || ''), [code, setCode] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [pr, setPr] = useState(null), [ip, setIp] = useState(false);
  useEffect(() => {
    if (!app) { try { sessionStorage.setItem('parti', '1'); } catch { /* yok */ } document.title = 'Kapışalım'; const m = document.querySelector('link[rel=manifest]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'manifest' })); m.href = '/parti.webmanifest'; const a = document.querySelector('link[rel=apple-touch-icon]'); if (a) a.href = '/icons-kapis/apple-touch-icon.png'; const t = document.querySelector('meta[name=apple-mobile-web-app-title]'); if (t) t.content = 'Kapışalım'; const f = (e) => { e.preventDefault(); setPr(e); }; addEventListener('beforeinstallprompt', f); return () => removeEventListener('beforeinstallprompt', f); }
    window.__ads?.banner?.(true); return undefined;
  }, []);
  useEffect(() => { for (const k of ['masa', 'yasak']) try { localStorage.setItem(k, JSON.stringify({ ...rd(k), nick })); } catch { /* yok */ } }, [nick]);
  const join = async (e) => { e?.preventDefault(); if (code.length < 4 || busy) return; setBusy(true); setErr(''); try { const r = await peekRoom(code); const o = OYUN.find((x) => x.id === r.game); if (!o) throw Object.assign(new Error(), { t: 'Bu oda bu uygulamadaki bir oyuna ait değil.' }); if (r.st !== 'lobby') throw Object.assign(new Error(), { t: 'Bu odada oyun başlamış.' }); location.href = `/${o.id}?oda=${r.code}`; } catch (x) { setErr(x.t || explain(x)); setBusy(false); } };
  return (
    <div className={'kp' + (app ? ' ap' : '')}>
      <header><h1>Kapışalım</h1><p>Arkadaşını çağır, kodu ver, kapışın.</p></header>
      <div className="kp-in"><label>Adın<input value={nick} maxLength={12} placeholder="Oyuncu" onChange={(e) => setNick(e.target.value)} /></label>
        <form onSubmit={join}><input value={code} maxLength={6} placeholder="Oda kodu" aria-label="Oda kodu" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} onChange={(e) => setCode(e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase())} /><button disabled={code.length < 4 || busy}>{busy ? '…' : 'Katıl'}</button></form></div>
      {err && <p className="kp-err">{err}</p>}
      <div className="kp-l">{OYUN.map((o, i) => <a key={o.id} href={'/' + o.id} className={i === 0 ? 'big' : ''} style={{ '--c': o.c, color: o.d ? '#2a1650' : '#fff' }}><img src={`/icons-${o.id}/icon-512.png`} alt="" loading={i > 5 ? 'lazy' : 'eager'} /><b>{o.t}</b><small>{o.k}</small></a>)}</div>
      {!app && !inst && (pr || ios) && <button className="kp-inst" onClick={async () => { if (pr) { pr.prompt(); await pr.userChoice; setPr(null); } else setIp(!ip); }}>Telefonuna ekle{ip && <small>Safari’de alttaki Paylaş düğmesine bas, “Ana Ekrana Ekle”yi seç.</small>}</button>}
    </div>
  );
}
