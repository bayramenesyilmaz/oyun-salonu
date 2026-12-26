// Adres → oyun. Arkadaş, bulmaca ve macera oyunları parti/liste.js'ten gelir; aşağıdakiler listede görünmeyen eski çalışmalar.
import { OYUN } from './parti/liste.js';
const ESKI = [
  { id: 'testalani', title: 'Test Alanı', load: () => import('./games/testalani/App.jsx') },
  { id: 'kit', title: 'Oyun Kiti', load: () => import('./games/kit/App.jsx') },
  { id: 'hkacis', title: 'Hapisten Kaçış', load: () => import('./games/hkacis/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Onest:wght@400;600;700&display=swap' },
  { id: 'muzakere', title: 'Müzakereci', load: () => import('./games/muzakere/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Onest:wght@400;500;600;700&display=swap' },
  { id: 'tepe', title: 'Tepe Yarışı', load: () => import('./games/tepe/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Onest:wght@400;600;700&display=swap' },
  { id: 'radyoic', title: 'Radyonun İçinde', load: () => import('./games/radyoic/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Onest:wght@400;600;700&display=swap' },
  { id: 'kusyolu2d', title: 'Kuşyolu 2B', load: () => import('./games/kusyolu2d/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Onest:wght@400;500;600;700;800&display=swap' },
  { id: 'karacam', title: 'Karaçam Dosyaları', load: () => import('./games/karacam/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;900&family=Courier+Prime:wght@400;700&family=Literata:opsz,wght@7..72,400;7..72,600&display=swap' },
  { id: 'karakuyu', title: 'Karakuyu', load: () => import('./games/karakuyu/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=Caveat:wght@500&display=swap' },
  { id: 'karakol', title: 'KARAKOL — Son Tahliye', load: () => import('./games/karakol/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700&family=Barlow:wght@400;500&family=Caveat:wght@500&display=swap' },
  { id: 'kusyolu', title: 'Kuşyolu', load: () => import('./games/kusyolu/App.jsx'), fonts: 'https://fonts.googleapis.com/css2?family=Unbounded:wght@400;600;800&family=Onest:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap' },
];
export const GAMES = [...OYUN.map((o) => ({ id: o.id, title: o.t, load: o.load })), ...ESKI];
