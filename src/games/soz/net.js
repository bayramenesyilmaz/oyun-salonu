// Sözlü oyunların ortak kalbi: kurucu durumu tutar ve yayınlar, ötekiler isteklerini kendi kaydına yazar.
// Ağ yoksa (tek telefon) aynı mantık yerelde çalışır.
import { useEffect, useRef, useState } from 'react';
export function useOyun({ net, P, init, reduce, onEv, onGone }) {
  const me = net ? P.findIndex((p) => p.id === net.uid) : 0, host = !net || net.isHost, [S, setS] = useState(init), sr = useRef(S), seq = useRef(0), q = useRef([]), seen = useRef({}), ev = useRef(onEv), red = useRef(reduce); ev.current = onEv; red.current = reduce;
  const put = (s) => { sr.current = s; setS(s); };
  const apply = (a, from) => { const s = red.current(JSON.parse(JSON.stringify(sr.current)), a, from); if (!s) return; s.n = (sr.current.n || 0) + 1; put(s); if (net) net.sendPos({ a: JSON.stringify({ S: s }), x: 0, y: 0 }); };
  const send = (a) => { if (host) return apply(a, me); q.current = [...q.current, { k: ++seq.current, a }].slice(-8); net.sendPos({ a: JSON.stringify({ q: q.current }), x: 0, y: 0 }); return undefined; };
  useEffect(() => {
    if (!net) return undefined; const hid = net.meta.host;
    net.on('pos', (u, v) => { if (!v?.a) return; let m; try { m = JSON.parse(v.a); } catch { return; } if (host) { const i = P.findIndex((p) => p.id === u); for (const x of m.q || []) if (x.k > (seen.current[u] || 0)) { seen.current[u] = x.k; apply(x.a, i); } } else if (u === hid && m.S && (m.S.n || 0) > (sr.current.n || 0)) put(m.S); });
    net.on('ev', (u, e) => ev.current?.(e, P.findIndex((p) => p.id === u)));
    net.on('players', (pl) => { const alive = P.filter((p) => pl[p.id]).length; if (host) P.forEach((p, i) => { if (!pl[p.id] && !sr.current.gone?.includes(i)) apply({ t: 'gone', i }, -1); }); onGone?.(alive); });
    if (host) apply({ t: 'ilk' }, me); return undefined; /* eslint-disable-next-line */
  }, []);
  return { S, send, me, host, sr };
}
// S.key değişince S.sec saniyelik geri sayım başlar; süre bitişini yalnız kurucu bildirir
export function useSure(S, host, end) { const [left, setLeft] = useState(S.sec || 0), e = useRef(0), f = useRef(end); f.current = end; useEffect(() => { if (!S.sec) { setLeft(0); return undefined; } e.current = performance.now() + S.sec * 1000; setLeft(S.sec); let done = false; const id = setInterval(() => { const l = Math.max(0, (e.current - performance.now()) / 1000); setLeft(l); if (l <= 0 && host && !done) { done = true; f.current(); } }, 100); return () => clearInterval(id); /* eslint-disable-next-line */ }, [S.key]); return left; }
export const norm = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[^a-z0-9]/g, '');
export const karis = (n, seed) => { let s = (seed * 48271 + 11) % 2147483647; const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { s = (s * 48271) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const COL = ['#ff5a5f', '#2f8cff', '#ffb11f', '#21b573', '#a45bff', '#ff6fb5', '#18b9c4', '#8d6e4f'];
