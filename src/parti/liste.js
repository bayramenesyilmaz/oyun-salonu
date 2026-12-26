// Arkadaşla oynanan oyunlar: hem sitedeki /parti sayfası hem telefon uygulaması bu listeyi kullanır.
// c: kart rengi, k: kapak ve oda ekranının koyu rengi
const masa = () => import('../games/masa/App.jsx'), soz = () => import('../games/soz/App.jsx'), canli = () => import('../games/canli/App.jsx'), blm = () => import('../games/bulmaca/App.jsx');
export const BOLUM = [['kapis', 'Karşı karşıya'], ['masa', 'Masa başında'], ['sohbet', 'Kalabalıkken'], ['bulmaca', 'Bulmaca']];
export const OYUN = [
  { id: 'kostebek', b: 'kapis', t: 'Köstebek Savaşı', a: 'Sırayla ateş et, bahçeyi patlat', c: '#4ea3d8', k: '#123a52', load: masa },
  { id: 'okculuk', b: 'kapis', t: 'Ok Savaşı', a: 'Durmadan at, silah kazan', c: '#e2703a', k: '#3a1a35', load: canli },
  { id: 'kafa', b: 'kapis', t: 'Kafa Kafaya', a: 'Bire bir hızlı futbol', c: '#2f9e5b', k: '#0c3a2a', load: canli },
  { id: 'hokey', b: 'kapis', t: 'Hava Hokeyi', a: 'Yedi golü ilk atan kazanır', c: '#d6e6f0', k: '#0f2747', load: canli },
  { id: 'sumo', b: 'kapis', t: 'Sumo Topları', a: 'Rakibini suya it', c: '#37b0e6', k: '#0e3f66', load: canli },
  { id: 'yokus', b: 'kapis', t: 'Tepe Yarışı', a: 'Gaza bas, takla at', c: '#f2913d', k: '#5a2413', load: canli },
  { id: 'okey', b: 'masa', t: 'Okey', a: 'Istakanı diz, eli bitir', c: '#1f7a6b', k: '#0c3b34', load: masa },
  { id: 'yuzbir', b: 'masa', t: '101 Okey', a: '101 topla, elini aç', c: '#a5313f', k: '#4a121d', load: masa },
  { id: 'satranc', b: 'masa', t: 'Satranç', a: 'On iki rakip, tek şah', c: '#b17a4e', k: '#3b2217', load: masa },
  { id: 'xox', b: 'masa', t: 'XOX', a: 'Büyüyen tahta, dört boy', c: '#7a55ec', k: '#2f1a78', load: masa },
  { id: 'sos', b: 'masa', t: 'SOS', a: 'S mi, O mu?', c: '#17a99d', k: '#07514e', load: masa },
  { id: 'kutu', b: 'masa', t: 'Kutu Kapmaca', a: 'Çizgi çek, kutuyu kap', c: '#f0643a', k: '#6d2110', load: masa },
  { id: 'bilardo', b: 'masa', t: 'Mahalle Bilardo', a: 'Siyahı sona sakla', c: '#1f8f63', k: '#0a3527', load: masa },
  { id: 'tavla', b: 'masa', t: 'Tavla', a: 'Zar senin, hamle senin', c: '#9a5a2c', k: '#33180d', load: masa },
  { id: 'denge', b: 'masa', t: 'Denge Kulesi', a: 'Bloğu çek, kuleyi devirme', c: '#d79148', k: '#3b2013', load: masa },
  { id: 'misket', b: 'masa', t: 'Misket', a: 'Üç oyun, dört mekân', c: '#c48a4c', k: '#432a16', load: masa },
  { id: 'golf', b: 'masa', t: 'Mini Golf', a: '12 komik parkur', c: '#6cbf6a', k: '#14432b', load: masa },
  { id: 'dart', b: 'masa', t: 'Son Dart', a: '301’den sıfıra', c: '#b5333b', k: '#3a1018', load: masa },
  { id: 'yasak', b: 'sohbet', t: 'Yasak Kelime', a: 'Anlat ama söyleme', c: '#ffd21f', k: '#8a1626', load: () => import('../games/yasak/App.jsx') },
  { id: 'ciz', b: 'sohbet', t: 'Çiz Bakalım', a: 'Çiz, ötekiler bilsin', c: '#2f8cff', k: '#12407f', load: soz },
  { id: 'casus', b: 'sohbet', t: 'Casus Kim?', a: 'Biri yeri bilmiyor, bul onu', c: '#4a3c74', k: '#221a3b', load: soz },
  { id: 'isim', b: 'sohbet', t: 'İsim Şehir', a: 'Harf geldi, hızlı yaz', c: '#12a16b', k: '#075039', load: soz },
  { id: 'sekme', b: 'bulmaca', tk: 1, t: 'Sekme', a: 'Mermiyi sektir, kuleye tırman', c: '#6b4fa0', k: '#1d1530', load: blm },
  { id: 'lokum', b: 'bulmaca', tk: 1, t: 'Lokum', a: 'Kaydır, üçle, patlat', c: '#e0527e', k: '#5c1230', load: blm },
  { id: 'ikibin', b: 'bulmaca', tk: 1, t: '2048', a: 'Birleştir, kayayı kır', c: '#2a86b8', k: '#0f3550', load: blm },
];
