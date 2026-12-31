import { kayit } from '../aksiyon/kabuk.jsx';
import { MODEL } from './araba.js';
const K = kayit('oyuncak'), v0 = { y: {}, m: 0, r: 0, snd: 1, kum: 'kay', yar: 1, z: 0.45, oda: { n: 3, z: 0.45 } };
export const RENK = ['#e2392f', '#2f7fd0', '#ffc21a', '#2f9a58', '#f4f1ea', '#ff7a1f', '#8e5bd0', '#ff6fa5', '#23272e', '#1fb5c9'], ZOR = [[0.1, 'Kolay'], [0.45, 'Orta'], [0.95, 'Zor']];
export const oku = () => ({ ...structuredClone(v0), ...(K.oku() || {}) }), yaz = (v) => K.yaz(v), yildiz = (v) => Object.values(v.y).reduce((a, b) => a + b, 0), tip = (v) => ({ m: v.m, r: RENK[v.r] });
export const pistY = (v, i) => ZOR.reduce((a, [z]) => a + (v.y[i + '-' + z] || 0), 0);
const AD = ['Yaman', 'Defne', 'Poyraz', 'Lila', 'Atlas', 'Mina', 'Rüzgâr', 'Ece'];
export const rakipler = (n, us, th, r) => { const D = new Set([r]); return Array.from({ length: n }, (_, i) => { let c = (th + i * 3) % 10; while (D.has(c)) c = (c + 1) % 10; D.add(c); return { ad: AD[(th + i) % 8], bot: 1, us: Math.min(1, Math.max(0, us + (i - (n - 1) / 2) * 0.1)), tip: { m: (th + i) % 5, r: RENK[c] }, renk: RENK[c] }; }); };
export const botTip = (i, s) => ({ m: (i + s) % 5, r: RENK[[0, 1, 2, 3, 5, 6][i]] }); void MODEL;
