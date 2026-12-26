// Bu telefonda hangi oyunun kaç kez açıldığı. Ana sayfadaki "En çok oynadıkların" buradan gelir; internete gönderilmez.
const oku = () => { try { return JSON.parse(localStorage.getItem('oyun-sayac') || '{}'); } catch { return {}; } };
export const oynandi = (id) => { const s = oku(), o = s[id] || [0, 0]; s[id] = [o[0] + 1, Date.now()]; try { localStorage.setItem('oyun-sayac', JSON.stringify(s)); } catch { /* yok */ } };
export const enCok = () => Object.entries(oku()).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1]).map(([k]) => k);
