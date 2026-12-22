import { useState } from 'react';
import { CAST } from './game/story.js';
import { art, artUrl, EXTS } from './game/art.js';

// Karakter görseli; dosyası yoksa adın baş harfiyle yedek rozet gösterir.
export function Portrait({ id, className = '' }) {
  const [n, setN] = useState(0); // sıradaki dosya uzantısı
  const c = CAST[id] || CAST.bilge;
  if (n >= EXTS.length) return <span className={'sc-fallback ' + className} style={{ background: c.c }}>{c.n[0]}</span>;
  return <img key={n} className={className} src={artUrl('karakter', id, n)} alt={c.n} draggable="false" onError={() => setN(n + 1)} />;
}

export default function Scene({ who, title, text, children, onClick }) {
  const c = CAST[who] || CAST.bilge;
  const bg = art('arkaplan', 'sahne');
  return (
    <div className="sc" style={{ '--c': c.c }} onClick={onClick}>
      {bg && <img className="sc-bg" src={bg.src} alt="" />}
      <div className="sc-glow" />
      {title && <div className="sc-title">{title}</div>}
      <div className="sc-stage"><Portrait key={who} id={who} className="sc-who" /></div>
      <div className="sc-box">
        <b className="sc-name">{c.n}</b>
        <p key={text}>{text}</p>
        {children}
      </div>
    </div>
  );
}
