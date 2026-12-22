import { useState } from 'react';
import { CAST } from './game/story.js';

// Karakter görseli; dosyası yoksa adın baş harfiyle yedek rozet gösterir.
export function Portrait({ id, className = '' }) {
  const [bad, setBad] = useState(false);
  const c = CAST[id] || CAST.bilge;
  if (bad) return <span className={'sc-fallback ' + className} style={{ background: c.c }}>{c.n[0]}</span>;
  return <img className={className} src={`./art/${id}.webp`} alt={c.n} draggable="false" onError={() => setBad(true)} />;
}

export default function Scene({ who, title, text, children, onClick }) {
  const c = CAST[who] || CAST.bilge;
  return (
    <div className="sc" style={{ '--c': c.c }} onClick={onClick}>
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
