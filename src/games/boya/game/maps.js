// Boya Savaşı haritaları. Kutu: [x, z, genişlik, derinlik, yükseklik, renk, tabanY?]
// `half` listesi 180° döndürülüp yansıtılır (adil harita), `center` olduğu gibi kalır.
const rot = ([x, z, w, d, h, c, y]) => [-x, -z, w, d, h, c, y];

function mk(id, name, desc, o) {
  const boxes = [...o.center, ...o.half, ...o.half.map(rot)];
  const S = o.half_ - 3;
  return {
    id,
    name,
    desc,
    half: o.half_,
    gk: o.gk, is: o.is, ag: o.ag, karo: o.karo, sehir: o.sehir, gc: o.gc, ba: o.ba || '#bcd6f2', bg: o.bg,
    g1: o.g1,
    g2: o.g2,
    wall: o.wall,
    boxes,
    spawns: [
      [[-5, -S], [5, -S]],
      [[5, S], [-5, S]],
    ],
  };
}

export const MAPS = [
  mk('liman', 'Konteyner Limanı', 'Kutular, geçitler, yakın dövüş köşeleri', {
    half_: 22,
    gk: ['#2f86e0', '#86ccff', '#e9f6ff'], is: ['#ffffff', '#8fc58a', 1.7], ag: ['#2fa35a', '#54c878'], bg: 'linear-gradient(#3f95ea,#d6efff 48%,#6fca6d 49%,#3f9f55)',
    g1: '#86d977',
    g2: '#74cb69',
    wall: '#fff7ec',
    center: [[0, 0, 2.4, 2.4, 1.1, '#ffd23f']],
    half: [
      [-8, -6, 6, 2.4, 2.6, '#ff7a45'],
      [7, -10, 2.4, 6, 2.6, '#3fa3ff'],
      [-14, -11, 6, 2.4, 2.6, '#ffd23f'],
      [0, -4.5, 2.4, 6, 2.6, '#46c37b'],
      [-3, -12, 1.6, 1.6, 1.6, '#c98a4b'],
      [-3, -12, 1.6, 1.6, 1.6, '#e0a463', 1.6],
      [4, -14, 1.6, 1.6, 1.6, '#c98a4b'],
      [-13, -3, 1.6, 1.6, 1.6, '#c98a4b'],
      [12, -4, 1.6, 1.6, 1.6, '#c98a4b'],
      [16, -14, 1.6, 1.6, 1.6, '#c98a4b'],
      [-5, -9, 4, 0.6, 1.1, '#cfd8dc'],
      [10, -2, 0.6, 4, 1.1, '#cfd8dc'],
      [-18, -6, 0.6, 4, 1.1, '#cfd8dc'],
    ],
  }),
  mk('kasaba', 'Oyuncak Kasaba', 'Renkli bloklar, merdivenli orta kule', {
    half_: 20,
    gk: ['#ff8f6b', '#ffc79a', '#fff0d6'], is: ['#fff3e6', '#e08aa8', 1.7], ag: ['#ff86b4', '#ffb0cf'], ba: '#ffc7b4', karo: 1, bg: 'linear-gradient(#ff9a72,#ffe9c8 48%,#ff9cc4 49%,#e0669c)',
    g1: '#ffb8d6',
    g2: '#ffa6cb',
    wall: '#fff7ec',
    center: [
      [0, 0, 5, 5, 2.7, '#ffd23f'],
      [3.1, 0, 1.2, 3, 1.8, '#ff7a45'],
      [4.3, 0, 1.2, 3, 1.2, '#ff9a5c'],
      [5.5, 0, 1.2, 3, 0.6, '#ffb98a'],
    ],
    half: [
      [-8, -8, 3, 3, 1.8, '#ff4d9d'],
      [8, -6, 2, 2, 1.2, '#46c37b'],
      [-13, -3, 2, 6, 1.2, '#3fa3ff'],
      [12, -13, 4, 2, 2.4, '#ff7a45'],
      [-4, -14, 2, 2, 2.4, '#a66bff'],
      [5, -11, 2, 2, 1.2, '#3fa3ff'],
      [-9, -1, 0.6, 4, 1.1, '#ffffff'],
      [14, -7, 4, 0.6, 1.1, '#ffffff'],
    ],
  }),
  mk('cati', 'Çatı Katı', 'Alçak siperler, su tankları, orta platform', {
    half_: 18,
    gk: ['#3b62d8', '#8fb4ff', '#ffe2cf'], is: ['#ffffff', '#a9b4dc', 1.7], karo: 1, sehir: ['#8fa6f0', '#ffb59a', '#b9a2f2', '#7fc9e8', '#ffd9a0'], bg: 'linear-gradient(#4a72e0,#ffdccb 48%,#b4bfe4 49%,#7f8cc4)',
    g1: '#c6cfee',
    g2: '#b4bfe4',
    wall: '#fff7ec',
    center: [
      [0, 0, 8, 4, 0.9, '#7a8a99'],
      [-4.8, 0, 1.4, 4, 0.45, '#95a4b3'],
      [4.8, 0, 1.4, 4, 0.45, '#95a4b3'],
    ],
    half: [
      [-8, -5, 2.5, 2.5, 1.6, '#cfd8dc'],
      [7, -8, 3, 3, 2.6, '#3fa3ff'],
      [-12, -11, 3, 3, 2.6, '#3fa3ff'],
      [4, -4, 0.8, 0.8, 3, '#ff7a45'],
      [-3, -9, 5, 0.6, 1.2, '#f4f1e8'],
      [11, -2, 0.6, 5, 1.2, '#f4f1e8'],
      [-13, -3, 2, 2, 1.3, '#ffd23f'],
    ],
  }),
  mk('lunapark', 'Gece Lunaparkı', 'Işıklı zincirler altında dar geçitler', {
    half_: 20,
    gk: ['#0b0f3a', '#2b2c7e', '#6a4aa8'], is: ['#c9d0ff', '#4b3f9a', 2.1], karo: 1, gc: 1, sehir: ['#3b3f94', '#50409a', '#2f4a9c'], bg: 'linear-gradient(#10144a,#7a52b8 48%,#4a47a4 49%,#25266e)',
    g1: '#5a58b8', g2: '#4d4ba8', wall: '#8a7bff',
    center: [[0, 0, 3.4, 3.4, 1.2, '#ffd23f'], [0, 0, 1.6, 1.6, 1.4, '#ff5fa2', 1.2]],
    half: [[-7, -4, 5, 1.6, 2.4, '#ff5fa2'], [6, -6, 1.6, 6, 2.4, '#2fd0c4'], [-12, -9, 3, 3, 1.8, '#9a7bff'], [0, -10, 4, 1, 1.2, '#fff7ec'], [12, -12, 3, 3, 2.6, '#ffb81f'], [-15, -3, 1, 4, 1.2, '#fff7ec'], [13, -3, 2, 2, 1.2, '#ff7a45'], [-5, -14, 2, 2, 2.4, '#2f8cff']],
  }),
];
