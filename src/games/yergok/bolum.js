// Yer Gök bölümleri: uzun hatlar parça parça dizilir, her bölüm bir öncekinden uzun ve zordur.
// parça işlevi: k = { x, N, P, C, H, z } → x: başlangıç, N: nesne, P: tek yönlü platform, C: çukur, H: yükseklik noktası, z: zorluk 0-3
const d = (k, t, x, o = {}) => k.N.push({ t, x: k.x + x, ...o }), not = (k, x, m) => k.N.push({ t: 'not', x: k.x + x, m });
const PR = {
  bas(k) { not(k, 1, 'Yerdeki: koş, zıpla, ateş et. Uçaktaki: makineli ve bomba. İkiniz de üst düğmeyi basılı tutarsanız yer değiştirirsiniz.'); d(k, 'er', 16); d(k, 'er', 22); d(k, 'kum', 13); return 28; },
  er(k) { const n = 3 + k.z; for (let i = 0; i < n; i++) d(k, 'er', 6 + i * (18 / n)); d(k, 'kum', 4); d(k, 'kum', 15); if (k.z > 1) d(k, 'roket', 20); return 26; },
  roket(k) { d(k, 'kum', 4); d(k, 'roket', 9); d(k, 'er', 12); d(k, 'roket', 17); d(k, 'fici', 10.5); d(k, 'fici', 18.5); if (k.z > 1) d(k, 'roket', 21); return 25; },
  aa(k, i) { if (!i) not(k, 0, 'Uçaksavar! Çelik kubbesine bomba işlemez. Onu yerdeki susturmalı.'); d(k, 'kum', 5); d(k, 'er', 9); d(k, 'aa', 15); d(k, 'er', 19); if (k.z > 0) d(k, 'aa', 23); d(k, 'sandik', 21); return 28; },
  siginak(k, i) { if (!i) not(k, 0, 'Sığınak! Mermi işlemez, yol kapalı. Uçaktan bomba ya da füze lazım. Yerdeki geri dursun!'); d(k, 'kum', 3); d(k, 'er', 8); d(k, 'siginak', 16); d(k, 'er', 20); if (k.z > 1) { d(k, 'siginak', 27); return 34; } return 26; },
  kopru(k) { k.C.push([k.x + 5, k.x + 24]); const n = 5; for (let i = 0; i < n; i++) k.P.push([k.x + 5.6 + i * 3.8, k.x + 8.2 + i * 3.8, [0, 1.3, 0.3, 1.5, 0.2][i]]); d(k, 'heli', 15, { y: 8 }); if (k.z > 0) d(k, 'er', 13.9, { y: 0.4 }); d(k, 'er', 26); return 30; },
  kasaba(k) { k.P.push([k.x + 5, k.x + 11, 3], [k.x + 13, k.x + 19, 4.4], [k.x + 21, k.x + 27, 3]); d(k, 'ev', 8, { w: 6, h: 3 }); d(k, 'ev', 16, { w: 6, h: 4.4 }); d(k, 'ev', 24, { w: 6, h: 3 }); d(k, 'er', 8, { y: 3.1 }); d(k, 'roket', 16, { y: 4.5 }); d(k, 'er', 24, { y: 3.1 }); d(k, 'er', 12); d(k, 'er', 20); d(k, 'fici', 12.5); d(k, 'sandik', 16, { y: 4.4 }); if (k.z > 1) d(k, 'roket', 25, { y: 3.1 }); return 31; },
  tank(k, i) { if (!i) not(k, 0, 'Tank geliyor! Zırhına mermi az işler. Bombala ya da füze at.'); d(k, 'kum', 3); d(k, 'kum', 8); d(k, 'tank', 18); d(k, 'er', 21); if (k.z > 1) d(k, 'tank', 26); return 30; },
  jip(k) { d(k, 'kum', 2); d(k, 'jip', 22); d(k, 'jip', 30); if (k.z) d(k, 'jip', 37); d(k, 'er', 12); return 30; },
  mayin(k, i) { if (!i) not(k, 0, 'Mayın tarlası. Uçak bombalarsa yol açılır. Ya da iyi zıpla.'); for (let j = 0; j < 5 + k.z; j++) d(k, 'mayin', 5 + j * 2.6); d(k, 'er', 20 + k.z * 2.2); d(k, 'roket', 22 + k.z * 2.2); return 27 + k.z * 2.2; },
  hava(k, i) { if (!i) not(k, 0, 'Düşman uçakları! İkiniz de yukarı bakın.'); d(k, 'alan', 2, { w: 22, m: 'Gökyüzünü temizleyin!' }); const a = k.N[k.N.length - 1]; a.ad = 'h' + k.x; for (let j = 0; j < 3 + k.z; j++) d(k, 'ucak', 26 + j * 4, { y: 8 + (j % 3) * 2, alan: a.ad }); d(k, 'heli', 24, { y: 7, alan: a.ad }); return 28; },
  pusu(k) { d(k, 'alan', 2, { w: 22, m: 'PUSU! Dört yandan geliyorlar!' }); const a = k.N[k.N.length - 1]; a.ad = 'p' + k.x; for (let j = 0; j < 4 + k.z * 2; j++) d(k, 'er', j % 2 ? 19 + j : 9 + j, { alan: a.ad, par: 1 }); d(k, 'roket', 21, { alan: a.ad }); if (k.z > 0) d(k, 'tank', 21, { alan: a.ad }); d(k, 'kum', 8); d(k, 'kum', 17); return 28; },
  tepe(k) { k.H.push([k.x + 4, 0], [k.x + 10, 3], [k.x + 19, 3], [k.x + 25, 0]); d(k, 'kum', 12); d(k, 'aa', 15); d(k, 'er', 18); d(k, 'er', 9); if (k.z > 1) d(k, 'siginak', 21.5); return 30; },
  mola(k) { d(k, 'sandik', 6); d(k, 'sandik', 9); return 14; },
  patron(k, i, g) { not(k, 0, 'Patron! Kalkanın rengine bakın: mavi ışıkta yerdeki vurur, turuncu ışıkta uçak.'); d(k, 'alan', 3, { w: 27, m: { tank: 'DEMİR KAPLUMBAĞA', zeplin: 'KARA ZEPLİN', robot: 'ÇELİK DEV', son: 'GENERAL FIRTINA' }[g], ad: 'patron' }); d(k, 'patron', 24, { g, alan: 'patron', can: 46 + k.z * 15 }); d(k, 'kum', 9); d(k, 'kum', 15); k.P.push([k.x + 10.5, k.x + 13.5, 3], [k.x + 17, k.x + 20, 3]); return 40; },
};
const kur = (o) => { const k = { x: 0, N: [], P: [], C: [], H: [[-40, 0]], z: o.z }, S = {}, K = [0]; o.L.forEach((a, i) => { const [t, g] = a.split(':'), n = S[t] || 0; S[t] = n + 1; if (i && (i % 2 === 0 || t === 'patron')) K.push(k.x + 0.5); const w = PR[t](k, n + (o.no ? 1 : 0), g); if (!k.H.some((h) => h[0] >= k.x)) k.H.push([k.x + w, 0]); k.x += w; }); k.H.push([k.x + 60, 0]); k.H.sort((a, b) => a[0] - b[0]); return { ...o, N: k.N, P: k.P, C: k.C, H: k.H, K, son: k.x - 6, boy: k.x }; };
export const BOLUM = [
  kur({ id: 'sahil', ad: 'Sahil Çıkarması', a: 'Uçaktan atla, kıyıyı temizle', yer: 'sahil', z: 0, L: ['bas', 'er', 'aa', 'siginak', 'mola', 'roket', 'tank', 'kasaba', 'patron:tank'] }),
  kur({ id: 'orman', ad: 'Sisli Orman', a: 'Köprüler, pusu ve Kara Zeplin', yer: 'orman', z: 1, L: ['er', 'kopru', 'aa', 'mayin', 'siginak', 'mola', 'pusu', 'tepe', 'hava', 'jip', 'kasaba', 'mola', 'patron:zeplin'] }),
  kur({ id: 'col', ad: 'Çöl Üssü', a: 'Jipler, tanklar ve Çelik Dev', yer: 'col', z: 2, no: 1, L: ['jip', 'aa', 'tepe', 'er', 'siginak', 'mola', 'kopru', 'tank', 'hava', 'roket', 'kasaba', 'mola', 'pusu', 'mayin', 'siginak', 'mola', 'patron:robot'] }),
  kur({ id: 'kar', ad: 'Buz Kalesi', a: 'En uzun hat, General Fırtına', yer: 'kar', z: 3, no: 1, L: ['er', 'mayin', 'aa', 'siginak', 'tepe', 'mola', 'hava', 'kopru', 'roket', 'tank', 'pusu', 'mola', 'kasaba', 'jip', 'siginak', 'aa', 'mola', 'kopru', 'hava', 'tank', 'pusu', 'mola', 'patron:son'] }),
];
// gökyüzü: iki uçak. birlikte dalga dalga, ya da birbirine karşı
export const GOK = { ad: 'Gökyüzü', yer: 'sahil', gok: 1, z: 1, N: [], P: [], C: [], H: [[-90, -3], [90, -3]], K: [0], boy: 0, sin: 25 };
