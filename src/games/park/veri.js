import { kayit } from '../aksiyon/kabuk.jsx';
import { SAYI } from './bolum.js';
const K = kayit('park'), v0 = { y: {}, r: 0, j: 2, al: 1, mod: 1, dr: 0, snd: 1, ciz: 1, don: 1, kam: 0, oda: { n: 5, m: 'kar', z: 0.5 } };
// renk, kaç yıldızda açılır
export const RENK = [['#f3f1ea', 'Buz beyazı', 0], ['#8a1622', 'Bordo', 0], ['#2b2e34', 'Füme', 0], ['#1f5fae', 'Boğaz mavisi', 8], ['#3f7a4c', 'Asker yeşili', 16], ['#e0a91f', 'Taksi sarısı', 26], ['#c9ced4', 'Gümüş', 38], ['#e2571e', 'Turuncu', 52], ['#6b3fa0', 'Mor', 68], ['#101216', 'Gece siyahı', 86]];
export const JANT = [['Kapaklı', 0], ['Çelik', 0], ['Beş kollu', 0], ['Ağ örgü', 18]], ALCAK = 0, DRY = [1500, 4500, 10000], TEMAY = [0, 12, 26, 42, 60];
export const oku = () => { const o = { ...structuredClone(v0), ...(K.oku() || {}) }; return o; }, yaz = (v) => K.yaz(v), yildiz = (v) => Object.values(v.y).reduce((a, b) => a + b, 0), tip = (v) => ({ r: RENK[v.r]?.[0] || RENK[0][0], jant: v.j, alcak: v.al, mod: v.mod });
export const acik = (v, no) => { const t = Math.floor((no - 1) / 8); if (yildiz(v) < TEMAY[t]) return false; return (no - 1) % 8 === 0 || (v.y[no - 1] || 0) > 0; }, siradaki = (v) => { for (let i = 1; i <= SAYI; i++) if (!v.y[i] && acik(v, i)) return i; return SAYI; };
export const KR = ['#e23b3b', '#1f6fe0', '#1f9a58', '#e39a12'], BOT = [['#2f6fb0', 0], ['#d9b13a', 1], ['#7d8a6a', 0], ['#b5532e', 1]];
