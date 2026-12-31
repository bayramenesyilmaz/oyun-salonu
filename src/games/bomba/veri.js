import { kayit } from '../aksiyon/kabuk.jsx';
import { SEAT, SAC, TEN } from '../zirve/veri.js';
const K = kayit('bomba'), v0 = { snd: 1, mod: 'a', ten: 1, sac: 1, z: 1, h: -1, e: 3, oda: { h: -1, e: 3 } };
export const RENK = [...SEAT.slice(0, 4), '#b06bff', '#ff8f3d'].map((c, i, L) => (L.indexOf(c) === i ? c : ['#22c3c9', '#ff7ab8', '#9ad13a', '#ffffff', '#b06bff', '#ff8f3d'][i])), US = [0.15, 0.5, 0.9];
export const oku = () => ({ ...structuredClone(v0), ...(K.oku() || {}) }), yaz = (v) => K.yaz(v), tip = (v, r) => ({ mod: v.mod, ten: TEN[v.ten], sac: SAC[v.sac], ust: r, ikinci: '#ffffff', alt: '#33405c' }), botTip = (i, r) => ({ mod: ['b', 'c', 'a', 'b', 'c', 'a'][i % 6], ten: TEN[(i * 2 + 1) % 6], sac: SAC[(i * 3) % 6], ust: r, ikinci: '#ffffff', alt: '#33405c' });
