// Tombala kuralları: gerçek kart düzeni (3 sıra, 9 sütun, 15 sayı), torba, çinko denetimi. Ekrandan bağımsız, sınanabilir.
export const rng = (seed) => { let q = ((seed * 48271 + 11) % 2147483646) + 1; return () => ((q = (q * 48271) % 2147483647) - 1) / 2147483646; };
const karis = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const sutun = (n) => (n === 90 ? 8 : Math.floor(n / 10));
// Her sırada 5 sayı, her sütunda en az 1 en çok 3 sayı, sütunlar yukarıdan aşağı artar
export function kart(seed) {
  const R = rng(seed); for (;;) {
    const D = [0, 1, 2].map(() => karis([0, 1, 2, 3, 4, 5, 6, 7, 8], R).slice(0, 5)), say = Array(9).fill(0); D.flat().forEach((c) => say[c]++); if (say.some((x) => !x)) continue;
    const K = Array.from({ length: 3 }, () => Array(9).fill(0)); for (let c = 0; c < 9; c++) { const a = c ? c * 10 : 1, b = c === 8 ? 90 : c * 10 + 9, H = karis(Array.from({ length: b - a + 1 }, (_, i) => a + i), R).slice(0, say[c]).sort((x, y) => x - y); for (let r = 0; r < 3; r++) if (D[r].includes(c)) K[r][c] = H.shift(); } return K;
  }
}
export const torba = (seed) => karis(Array.from({ length: 90 }, (_, i) => i + 1), rng(seed));
export const kartlar = (n, seed) => Array.from({ length: n }, (_, i) => kart(seed * 13 + i * 7919 + 5));
export const siralar = (K, c) => K.filter((r) => r.every((x) => !x || c.has(x))).length;
export const kalan = (K, c) => K.flat().filter((x) => x && !c.has(x)).length;
export const ODUL = [10, 20, 40], AD = ['Birinci çinko', 'İkinci çinko', 'Tombala'], DGM = ['ÇİNKO!', '2. ÇİNKO!', 'TOMBALA!'];
export const BOT = ['Neriman', 'Kâzım', 'Bedia', 'Usta', 'Cavit', 'Pervin'];
export const HIZ = { y: 9.5, o: 6.8, h: 4 }, HAD = { y: 'Sakin', o: 'Normal', h: 'Hızlı' };
// tekerlemeler: çekilen topun altında çıkar
export const LAKAP = { 1: 'Bir tanecik', 2: 'Çifte kumrular', 3: 'Üç silahşor', 5: 'Bir elin parmakları', 6: 'Yarım düzine', 7: 'Yedi cüceler', 8: 'Kardan adam', 9: 'Dokuz canlı', 10: 'Tam on', 11: 'İkiz çam', 12: 'Bir düzine', 13: 'Aman nazar', 17: 'Delikanlı', 18: 'Ehliyet zamanı', 22: 'İki ördek', 23: 'Bayram çocuğu', 24: 'Bir gün, bir gece', 29: 'Cumhuriyet', 31: 'Yılın son günü', 33: 'Tespihin üçte biri', 35: 'Yolun yarısı', 40: 'Kırk yılda bir', 41: 'Kırk bir kere maşallah', 44: 'İki sandalye', 50: 'Yarım yüz', 55: 'Beşi bir yerde', 60: 'Bir dakika', 61: 'Trabzon', 65: 'Bedava otobüs', 66: 'İki salyangoz', 69: 'Baş aşağı', 70: 'Yetmişlik delikanlı', 77: 'İki baston', 80: 'Seksek', 88: 'İki kardan adam', 90: 'Torbanın dibi' };
// Kurucunun tuttuğu masa. P: { id, n, bot }. a: açılan ödüller [birinci, ikinci, tombala] → oyuncu sırası
export const kur = (P, seed, h, sc) => ({ ph: 'hazir', P, seed, h, k: 0, a: [null, null, null], sc: sc || P.map(() => 0), cz: {}, sn: {}, n: 0, el: 1 });
export const cekilen = (S) => torba(S.seed).slice(0, S.k);
export function cek(S) { if (S.ph === 'son') return S; if (S.k >= 90) return bitir(S); S.ph = 'oyna'; S.k++; return S; }
const bitir = (S) => { S.ph = 'son'; return S; };
export const sirada = (S) => S.a.findIndex((x) => x === null);
// i oyuncusu bağırdı. Hak etmediyse sayı çıkana dek cezalı
export function bagir(S, i, K) { const w = sirada(S); if (S.ph !== 'oyna' || w < 0 || (S.cz[i] || 0) > S.k) return null; const n = siralar(K[i], new Set(cekilen(S))); if (n < w + 1) { S.cz[i] = S.k + 2; S.y = { i, k: S.k, t: 'yanlis', z: (S.y?.z || 0) + 1 }; return S; } S.a[w] = i; S.sc[i] += ODUL[w]; S.y = { i, k: S.k, t: w, z: (S.y?.z || 0) + 1 }; return w === 2 ? bitir(S) : S; }
export const sirala = (S) => S.sc.map((_, i) => i).sort((a, b) => S.sc[b] - S.sc[a] || (S.a[2] === b) - (S.a[2] === a));
