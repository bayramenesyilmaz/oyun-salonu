import { kayit } from '../aksiyon/kabuk.jsx';
import { SEAT, SAC, TEN } from '../zirve/veri.js';
const K = kayit('mutfak'), v0 = { snd: 1, mod: 'c', ten: 1, sac: 2, y: {}, yr: 1, z: 1, en: 0, oda: { m: 'birlik', b: 0 } };
export { SEAT, SAC, TEN }; export const MOD = [['a', 'Çevik'], ['b', 'Güçlü'], ['c', 'Örgülü']], ZOR = [[0, 'Çırak'], [1, 'Kalfa'], [2, 'Usta']], US = [0.1, 0.5, 0.92];
export const oku = () => ({ ...structuredClone(v0), ...(K.oku() || {}) }), yaz = (v) => K.yaz(v), tip = (v, r) => ({ mod: v.mod, ten: TEN[v.ten], sac: SAC[v.sac], ust: r, ikinci: '#ffffff', alt: '#33405c' }), botTip = (i, r) => ({ mod: ['b', 'c', 'a', 'b'][i % 4], ten: TEN[(i * 2 + 1) % 6], sac: SAC[(i * 3) % 6], ust: r, ikinci: '#ffffff', alt: '#33405c' });
