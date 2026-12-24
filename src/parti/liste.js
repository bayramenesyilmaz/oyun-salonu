// Arkadaşla oynanan oyunlar: hem sitedeki /parti sayfası hem telefon uygulaması bu listeyi kullanır.
const masa = () => import('../games/masa/App.jsx');
export const OYUN = [
  { id: 'yasak', t: 'Yasak Kelime', k: 'Anlat, söyleme', c: '#ffd21f', d: 1, load: () => import('../games/yasak/App.jsx') },
  { id: 'sapan', t: 'Sapan Ustası', k: 'Devir, kır, patlat', c: '#ff8a3d', load: masa },
  { id: 'bilardo', t: 'Mahalle Bilardo', k: 'Siyahı sona sakla', c: '#1faa72', load: masa },
  { id: 'denge', t: 'Denge Kulesi', k: 'Deviren kaybeder', c: '#e9a04c', load: masa },
  { id: 'misket', t: 'Toprak Misket', k: 'Daireden çıkar', c: '#c9803a', load: masa },
  { id: 'okculuk', t: 'Usta Okçu', k: 'Rüzgârı hesapla', c: '#6cc04a', load: masa },
  { id: 'bowling', t: 'Gece Bowling', k: 'Hepsini devir', c: '#c04ad6', load: masa },
  { id: 'dart', t: 'Son Dart', k: '301’den sıfıra', c: '#e5484d', load: masa },
  { id: 'tassektir', t: 'Taş Sektir', k: 'En uzağa sek', c: '#4b93a8', load: masa },
];
