// Dil: metinler Türkçe yazılır, c('…') seçili dilin sözlüğünde karşılığı varsa onu verir.
// Yeni dil eklemek için: src/parti/diller/en.js gibi bir dosyada { 'Türkçe metin': 'Translation' } sözlüğü yazıp aşağıya bir satır eklemek yeterli.
import { ayar } from './ayar.js';
export const DILLER = [['tr', 'Türkçe', {}]];
const S = () => DILLER.find((d) => d[0] === ayar().dil)?.[2] || {};
export const c = (t, o) => { let s = S()[t] ?? t; if (o) for (const k in o) s = s.replace('{' + k + '}', o[k]); return s; };
