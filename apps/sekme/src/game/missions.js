// Kod Adı: Sekme — 1. Bölüm görevleri. Haritalar Kızıl Ağ'ın test edilmiş bölümlerinden türetildi, üstüne yeni sistemler eklendi.
import { LEVELS } from './levels.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const cam = (x, y, a0 = 1.9, span = 0.55, r = 430) => ({ x, y, a0, span, r });
const radio = (x, who, text) => ({ x, who, text });
const metal = (x, y, w, h) => ({ t: 'metal', x, y, w, h });

function base(i, extra) {
  const d = clone(LEVELS[i]);
  delete d.intro; delete d.outro; delete d.dossier;
  return Object.assign(d, extra);
}

export const MISSIONS = [
  base(1, {
    id: 1, name: 'Liman Deposu', place: 'Kuzey Liman · Gece', reward: 150, needRico: 2, starRule: 'seen', weapons: ['tabanca', 'yay'], unlock: ['yay'],
    goal: 'Veri sürücüsünü al: terminali vur',
    cams: [cam(620, 70, 2.0), cam(1900, 70, 1.4), cam(3150, 70, 1.8), cam(4300, 70, 1.6)],
    hints: [{ x: 160, y: 300, text: 'Kırmızı anahtarı vur → kapı açılır' }, { x: 900, y: 420, text: 'YAY sessizdir: muhafızlar duymaz' }, { x: 1500, y: 420, text: 'Yakına gel → YUMRUK' }, { x: 520, y: 240, text: 'Kameranın sarı ışığına girme, ya da kamerayı vur' }, { x: 2160, y: 300, text: 'Tavandan sektir' }],
    radio: [radio(40, 'arda', 'Kameralar bende. Görünmeden geçersen 3. yıldız senin.'), radio(1150, 'arda', 'Sol üstteki kırmızı anahtar kapıyı açar. Duvardan sektir.'), radio(2700, 'arda', 'Sürücü en sondaki terminalde. Dikkat, dronlar var.'), radio(4500, 'arda', 'Az kaldı Sekme. Minibüsü çalıştırıyorum.')],
  }),
  base(2, {
    id: 2, name: 'Rıhtım', place: 'Konteyner Sahası · Gün batımı', reward: 180, needRico: 2, starRule: 'seen', weapons: ['tabanca', 'yay'],
    goal: 'Rıhtımdan çık: terminali vur, çıkışa koş',
    cams: [cam(1320, 360, 2.4), cam(2960, 350, 1.0), cam(3880, 360, 2.2)],
    radio: [radio(40, 'arda', 'Sürücü güvende. Rıhtımın sonunda seni bekliyorum.'), radio(1900, 'arda', 'Kalkanlıları arkadan vur. Konteynerden sektir.'), radio(3600, 'arda', 'Sekme... dışarıda bir araba var. Farları kapalı.')],
  }),
  base(0, {
    id: 3, name: 'Yağmurlu Çatılar', place: 'Eski Şehir · Fırtına', reward: 220, needRico: 2, starRule: 'seen', rain: true, unlock: ['hook', 'sniper'], weapons: ['sniper', 'tabanca', 'yay'],
    goal: 'Arda\'nın sinyalini izle: terminali vur',
    cams: [cam(1260, 300, 2.3), cam(3500, 230, 1.9)],
    hints: [{ x: 200, y: 440, text: 'KANCA: yüksek kirişe tutun, çatılar arası geç' }, { x: 600, y: 380, text: 'TÜFEK: basılı tut → dürbün açılır' }, { x: 2210, y: 200, text: 'Duvara çarpan mermi seker' }],
    radio: [radio(40, 'elif', 'Tüfeğimle iyi davran. Basılı tut, dürbün açılır.'), radio(700, 'demir', 'Kanca halatı dene: yukarıdaki kirişlere tutunabilirsin.'), radio(1800, 'demir', 'Sinyal bu çatılardan geliyor. Arda\'nın telefonu yakında.'), radio(4200, 'demir', 'Terminale ulaş, kaçıranların aracını bulalım.')],
  }),
  base(3, {
    id: 4, name: 'Kule Lobisi', place: 'Merkez Kule · Gece', reward: 280, needRico: 3, starRule: 'nodmg', unlock: ['smoke'], bossName: 'Doktor', weapons: ['tabanca', 'yay', 'sniper'],
    goal: 'Doktor\'u etkisiz hale getir',
    cams: [cam(800, 70, 2.0), cam(1600, 70, 1.3), cam(2600, 70, 1.8), cam(3300, 70, 1.4)],
    hints: [{ x: 560, y: 300, text: 'Cam kırılır' }, { x: 900, y: 250, text: 'DUMAN: kameraları ve muhafızları kör eder' }, { x: 3400, y: 220, text: 'Kalkan terminalini vur → Doktor savunmasız' }],
    radio: [radio(40, 'demir', 'Duman bombası verdim. Kameraların önünde kullan.'), radio(3900, 'golge', 'Doktor\'u geçersen... belki arkadaşını görürsün.')],
  }),
  base(4, {
    id: 5, name: 'Karanlık Kat', place: 'Merkez Kule · Sunucu katı', reward: 340, needRico: 4, starRule: 'seen', dark: true, weapons: ['yay', 'tabanca', 'sniper'],
    goal: 'Elektriği kesilmiş katı geç: son terminali vur',
    cams: [cam(1650, 70, 1.6), cam(3500, 70, 1.4), cam(5200, 70, 1.8)],
    hints: [{ x: 300, y: 300, text: 'Fener nişan aldığın yöne bakar' }, { x: 1180, y: 300, text: 'Duvarın arkası: tavandan sektir' }],
    radio: [radio(40, 'golge', 'Karanlıktan korkar mısın, Sekme?'), radio(3000, 'arda', '(cızırtı) ...Sekme... çatıdayım... helikopter...'), radio(5600, 'demir', 'Sinyal çatıdan geliyor. Acele et!')],
  }),
  base(5, {
    id: 6, name: 'Fırtına', place: 'Merkez Kule · Çatı', reward: 450, needRico: 4, starRule: 'nodmg', rain: true, bossName: 'Kurt', weapons: ['tabanca', 'sniper', 'yay'],
    goal: 'Kurt\'u yen ve Arda\'yı kurtar',
    hints: [{ x: 200, y: 440, text: 'Son çatı. Arda pistin sonunda.' }, { x: 700, y: 380, text: 'AĞIR ÇEKİM: atla, havada ateş et' }, { x: 3750, y: 260, text: 'Kurt\'un kalkanı: terminallerden birini vur' }],
    hostage: { x: 4400, y: 470, kind: 'arda', freeText: 'Arda serbest! Çıkışa götür' },
    radio: [radio(40, 'golge', 'Arkadaşın burada. Gel de al.'), radio(3200, 'arda', 'SEKME! Buradayım, pistin sonunda!')],
  }),
];
for (const m of MISSIONS) {
  if (m.id === 6) for (const e of m.enemies) if (e.k === 'boss') e.look = 'kurt';
  if (m.id === 4) for (const e of m.enemies) if (e.k === 'boss') e.look = 'boss';
  if (m.id === 3) { m.solids.push(metal(1500, 200, 160, 20)); m.pickups.push({ k: 'intel', id: 's3', x: 1580, y: 200 }); }
  m.pickups = m.pickups.map((p, i) => (p.k === 'intel' ? { ...p, id: 'm' + m.id + '-' + i } : p));
}
export const UNLOCK = { 1: 'yay', 3: 'hook', 4: 'smoke' };
