// Kıvılcım levelleri. Tasarım alanı 720x1280, zemin üstü y=1180.
// Her levelin "sol" alanı otomatik testte kullanılan doğru çözümdür (oyuncuya ipucu olarak da gösterilir).
const W = (id, x, y, w, h, o = {}) => ({ id, t: 'wood', x, y, w, h, ...o });
const S = (id, x, y, w, h, o = {}) => ({ id, t: 'stone', x, y, w, h, ...o });
const I = (id, x, y, w, h, o = {}) => ({ id, t: 'ice', x, y, w, h, ...o });
const BR = (id, x, y) => ({ id, t: 'barrel', x, y, w: 50, h: 66 });
const EGG = (x, y) => ({ id: 'egg', t: 'egg', x, y });
const BL = (id, x, y) => ({ id, t: 'blob', x, y });
const BIRD = (x, y) => ({ id: 'bird', t: 'bird', x, y });
const BAL = (id, x, y) => ({ id, t: 'balloon', x, y });
const BASKET = (x, w = 130) => ({ id: 'basket', t: 'basket', x, w });
const R = (id, a, b, o = {}) => ({ id, a, b, ...o });

export const LEVELS = [
  { // 1 — yak
    n: 1, goal: 'egg', tools: { match: 1 }, par: 1,
    objs: [S('p1', 280, 1030, 30, 300, { static: true }), S('p2', 440, 1030, 30, 300, { static: true }), W('plank', 360, 866, 220, 24), EGG(360, 828), BASKET(360, 120)],
    sol: [{ t: 0.5, tool: 'match', id: 'plank' }],
    bad: [],
  },
  { // 2 — kes
    n: 2, goal: 'egg', tools: { cut: 1 }, par: 1,
    objs: [EGG(360, 700), BASKET(360)],
    ropes: [R('r1', [360, 260], 'egg')],
    sol: [{ t: 0.5, tool: 'cut', rope: 'r1' }],
  },
  { // 3 — ateş yürür
    n: 3, goal: 'egg', tools: { match: 1 }, par: 1,
    objs: [W('c1', 200, 1145, 70, 70), W('c2', 270, 1145, 70, 70), W('c3', 340, 1145, 70, 70), W('post', 390, 790, 30, 760, { static: true }), W('beam', 470, 400, 180, 24, { static: true }), EGG(500, 760), BASKET(500)],
    ropes: [R('r1', 'beam', 'egg', { pa: [30, 0] })],
    sol: [{ t: 0.5, tool: 'match', id: 'c1' }],
  },
  { // 4 — kötü baloncuklar
    n: 4, goal: 'blobs', tools: { match: 1 }, par: 1,
    objs: [W('base', 360, 1130, 220, 100), W('mid', 360, 1040, 140, 80), W('top', 360, 990, 240, 20), BL('b1', 280, 950), BL('b2', 360, 950), BL('b3', 440, 950)],
    sol: [{ t: 0.5, tool: 'match', id: 'base' }],
  },
  { // 5 — çek
    n: 5, goal: 'egg', tools: { pull: 1 }, par: 1,
    objs: [S('shelf', 220, 800, 330, 30, { static: true }), W('sa', 120, 745, 40, 80), W('sb', 340, 745, 40, 80), W('plank', 230, 695, 300, 20), EGG(300, 659), BASKET(470, 140)],
    sol: [{ t: 0.5, tool: 'pull', id: 'sb' }],
  },
  { // 6 — fıçı
    n: 6, goal: 'blobs', tools: { match: 1 }, par: 1,
    objs: [S('w1', 180, 1080, 30, 200, { static: true }), S('w2', 540, 1080, 30, 200, { static: true }), BR('bar', 360, 1147), BL('b1', 270, 1150), BL('b2', 450, 1150), BL('b3', 360, 1084)],
    sol: [{ t: 0.5, tool: 'match', id: 'bar' }],
  },
  { // 7 — balon
    n: 7, goal: 'egg', tools: { match: 1, cut: 1 }, par: 1,
    objs: [BAL('bal', 360, 520), EGG(360, 760), BASKET(360)],
    ropes: [R('up', 'bal', 'egg'), R('down', [360, 1100], 'egg')],
    sol: [{ t: 0.8, tool: 'match', id: 'bal' }],
    bad: [[{ t: 0.8, tool: 'cut', rope: 'down' }]],
  },
  { // 8 — buz
    n: 8, goal: 'egg', tools: { match: 1 }, par: 1,
    objs: [S('p1', 280, 1030, 30, 300, { static: true }), S('p2', 440, 1030, 30, 300, { static: true }), I('ice', 360, 866, 220, 24), W('crate', 310, 829, 50, 50), EGG(400, 828), BASKET(360, 120)],
    sol: [{ t: 0.5, tool: 'match', id: 'crate' }],
  },
  { // 9 — kuşu koru
    n: 9, goal: 'blobs', tools: { match: 1, pull: 1 }, par: 2,
    objs: [W('home', 150, 1120, 120, 120), BIRD(150, 1034), W('bridge', 355, 1050, 330, 20), W('tower', 570, 1120, 120, 120), BL('b1', 580, 1030), BL('b2', 661, 1150)],
    sol: [{ t: 0.5, tool: 'pull', id: 'bridge' }, { t: 1.5, tool: 'match', id: 'tower' }],
    bad: [[{ t: 0.5, tool: 'match', id: 'tower' }]],
  },
  { // 10 — zincirleme
    n: 10, goal: 'blobs', tools: { match: 1 }, par: 1,
    objs: [S('shelf', 100, 640, 140, 24, { static: true }), BIRD(100, 602), BR('x1', 150, 1147), BR('x2', 290, 1147), BR('x3', 430, 1147), BR('x4', 560, 1147), BL('b1', 650, 1150), BL('b2', 560, 1081)],
    sol: [{ t: 0.5, tool: 'match', id: 'x1' }],
  },
  { // 11 — iki ip
    n: 11, goal: 'egg', tools: { cut: 2 }, par: 2,
    objs: [EGG(360, 700), BASKET(200, 130)],
    ropes: [R('rl', [200, 300], 'egg'), R('rr', [520, 300], 'egg')],
    sol: [{ t: 0.5, tool: 'cut', rope: 'rr' }, { t: 9, tool: 'cut', rope: 'rl' }],
  },
  { // 12 — taş yağmuru
    n: 12, goal: 'blobs', tools: { match: 1, cut: 1 }, par: 1,
    objs: [W('beam', 360, 300, 460, 26, { static: true }), S('s1', 200, 620, 80, 80), S('s2', 520, 620, 80, 80), BL('b1', 200, 1150), BL('b2', 520, 1150)],
    ropes: [R('r1', 'beam', 's1', { pa: [-160, 0] }), R('r2', 'beam', 's2', { pa: [160, 0] })],
    sol: [{ t: 0.5, tool: 'match', id: 'beam' }],
  },
  { // 13 — jenga kule
    n: 13, goal: 'egg', tools: { pull: 2 }, par: 1,
    objs: [W('j1', 240, 1150, 220, 60), W('supL', 170, 1060, 50, 120), W('supR', 310, 1060, 50, 120), S('top', 240, 985, 280, 30), EGG(320, 944), BASKET(440, 130)],
    sol: [{ t: 0.5, tool: 'pull', id: 'supR' }],
    bad: [[{ t: 0.5, tool: 'pull', id: 'supL' }]],
  },
  { // 14 — buz köprü ve fıçı
    n: 14, goal: 'blobs', tools: { match: 1 }, par: 1,
    objs: [S('p1', 140, 900, 30, 560, { static: true }), S('p2', 580, 900, 30, 560, { static: true }), I('ice', 360, 608, 470, 24), BR('bar', 250, 563), BL('b1', 340, 566), BL('b2', 500, 566)],
    sol: [{ t: 0.5, tool: 'match', id: 'bar' }],
  },
  { // 15 — asılı fıçı
    n: 15, goal: 'blobs', tools: { cut: 1, match: 1 }, par: 1,
    objs: [W('home', 110, 1120, 120, 120), BIRD(110, 1034), S('tower', 520, 1100, 140, 160), BL('b1', 480, 990), BL('b2', 570, 990), BR('bar', 525, 600)],
    ropes: [R('r1', [525, 300], 'bar')],
    sol: [{ t: 0.5, tool: 'cut', rope: 'r1' }],
  },
  { // 16 — yolu kes
    n: 16, goal: 'egg', tools: { match: 1, pull: 1 }, par: 2,
    objs: [BIRD(80, 1034), W('perch', 80, 1120, 90, 120), W('c0', 160, 1145, 70, 70), W('c1', 230, 1145, 70, 70), W('c2', 300, 1145, 70, 70), W('c3', 370, 1145, 70, 70), W('post', 390, 790, 30, 760, { static: true }), W('beam', 470, 400, 180, 24, { static: true }), EGG(500, 760), BASKET(500)],
    ropes: [R('r1', 'beam', 'egg', { pa: [30, 0] })],
    sol: [{ t: 0.5, tool: 'pull', id: 'c0' }, { t: 1.2, tool: 'match', id: 'c2' }],
    bad: [[{ t: 0.5, tool: 'match', id: 'c2' }]],
  },
  { // 17 — uçan baloncuklar
    n: 17, goal: 'blobs', tools: { match: 1 }, par: 1,
    objs: [W('stake', 360, 1130, 40, 100, { static: true }), BAL('k1', 220, 420), BAL('k2', 360, 380), BAL('k3', 500, 420), BL('b1', 220, 560), BL('b2', 360, 520), BL('b3', 500, 560)],
    ropes: [R('u1', 'k1', 'b1'), R('u2', 'k2', 'b2'), R('u3', 'k3', 'b3'), R('d1', 'stake', 'b1'), R('d2', 'stake', 'b2'), R('d3', 'stake', 'b3')],
    sol: [{ t: 0.8, tool: 'match', id: 'stake' }],
  },
  { // 18 — iki adım
    n: 18, goal: 'egg', tools: { pull: 1, match: 1 }, par: 2,
    objs: [S('shelf', 200, 560, 300, 30, { static: true }), W('sa', 100, 505, 40, 80), W('sb', 300, 505, 40, 80), W('plank', 200, 455, 280, 20), EGG(270, 419), S('p1', 400, 1030, 30, 300, { static: true }), S('p2', 580, 1030, 30, 300, { static: true }), W('floor', 490, 866, 240, 24), BASKET(490, 140)],
    sol: [{ t: 0.5, tool: 'pull', id: 'sb' }, { t: 3.5, tool: 'match', id: 'floor' }],
  },
  { // 19 — kuşun yanından
    n: 19, goal: 'blobs', tools: { match: 1, cut: 1 }, par: 1,
    objs: [W('beam', 360, 280, 520, 26, { static: true }), S('s1', 160, 600, 80, 80), S('s2', 560, 600, 80, 80), S('roof', 360, 1000, 160, 24, { static: true }), BIRD(360, 1154), BL('b1', 160, 1150), BL('b2', 560, 1150)],
    ropes: [R('r1', 'beam', 's1', { pa: [-200, 0] }), R('r2', 'beam', 's2', { pa: [200, 0] })],
    sol: [{ t: 0.5, tool: 'match', id: 'beam' }],
  },
  { // 20 — büyük düzenek
    n: 20, goal: 'both', tools: { match: 1, cut: 1, pull: 1 }, par: 2,
    objs: [
      W('c1', 105, 1145, 70, 70), W('c2', 175, 1145, 70, 70), W('post', 225, 900, 30, 520, { static: true }), W('arm', 330, 640, 240, 20, { static: true }),
      BR('bar', 420, 760), S('p1', 560, 1030, 30, 300, { static: true }), S('p2', 690, 1030, 30, 300, { static: true }), I('ice', 625, 866, 160, 24), EGG(640, 828),
      BL('b1', 360, 1150), BL('b2', 470, 1150), BASKET(625, 100),
    ],
    ropes: [R('r1', 'arm', 'bar', { pa: [90, 0] })],
    sol: [{ t: 0.5, tool: 'match', id: 'c1' }, { t: 1.0, tool: 'pull', id: 'ice' }],
  },
];
