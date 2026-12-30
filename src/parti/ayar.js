// Uygulama ayarları: bu telefonda saklanır. tema: oto | acik | koyu
const V = { tema: 'oto', ses: 1, titre: 1, sahne: 1, goruntu: 'oto', laf: 1, otodiz: 1, cevrim: 1, hat: 0, dil: 'tr' }, D = new Set();
let A = null;
export const ayar = () => { if (!A) { try { A = { ...V, ...JSON.parse(localStorage.getItem('ayar') || '{}') }; } catch { A = { ...V }; } } return A; };
export const ayarla = (o) => { A = { ...ayar(), ...o }; try { localStorage.setItem('ayar', JSON.stringify(A)); } catch { /* yok */ } if ('tema' in o) tema(); if ('goruntu' in o) akici(); D.forEach((f) => f(A)); };
export const ayarDinle = (f) => { D.add(f); return () => D.delete(f); };
const mq = matchMedia('(prefers-color-scheme: dark)');
export const koyu = () => { const t = ayar().tema; return t === 'koyu' || (t === 'oto' && mq.matches); };
export const tema = () => { const k = koyu(); document.documentElement.dataset.tema = k ? 'koyu' : 'acik'; return k; };
mq.addEventListener?.('change', () => { tema(); D.forEach((f) => f(ayar())); });
// akıcı kipte sayfadaki bulanık camlar da kapanır
export const akici = () => { document.documentElement.dataset.akici = ayar().goruntu === 'akici' ? '1' : ''; };
export const titre = (ms) => { if (ayar().titre) try { navigator.vibrate?.(ms); } catch { /* yok */ } };
tema();
akici();
