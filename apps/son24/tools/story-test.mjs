// Hikâye testi: planlı oyuncu gerçek sona ulaşabiliyor mu, rastgele oyuncular takılıyor mu?
import { Game } from '../src/game.js';
import { hotspots, CLUES, WHO, PLACES, hint, hm } from '../src/story.js';
const used = new Set(), learned = new Set(); let lines = 0;
function mk(pick, miniOk = () => true) {
  const io = { say: async (w, t) => { if (!WHO[w]) throw Error('kişi? ' + w); if (!t) throw Error('boş söz'); lines++; }, tell: async () => { lines++; }, voice: async () => {}, buzz: async () => {}, tip: async () => {}, title: async () => {}, focus: async () => {}, enter: async () => {}, item: async () => {}, name: () => {}, cut: async () => {}, save: () => {}, clock: async () => {}, show: async () => {}, onLearn: (k) => { if (!CLUES[k]) throw Error('ipucu? ' + k); learned.add(k); }, choose: async (o) => pick(o), mini: async (n) => miniOk(n), ending: async (e) => { io.G.over = e; } };
  return (io.G = new Game(io));
}
const does = async (G, id) => { const h = hotspots(G.S).find((x) => x.id === id); if (!h) throw Error(`yok: ${id} @${G.S.loc} ${G.S.t}`); used.add(G.S.loc + ':' + id); await G.act(h); };
// 1) planlı oyuncu
{
  const want = []; const G = mk((o) => { for (const w of want) { const i = o.findIndex((x) => x.includes(w)); if (i >= 0) return i; } return 0; }), S = G.S; const at = (l, t) => G.goAt(l, t), end = () => G.goAt('dukkan', 1439);
  await G.begin(); await at('depo', hm(0, 30)); await does(G, 'sukru'); await does(G, 'tram'); await at('iskele', hm(9)); await does(G, 'selim'); await at('meydan', hm(16)); await does(G, 'defne'); await at('dukkan', hm(17)); await does(G, 'telefon'); await at('dukkan', hm(20)); await end();
  if (!S.K.cemal) throw Error('Cemal sahnesi gelmedi'); await at('depo', hm(0, 30)); await does(G, 'sukru'); await does(G, 'dolap'); await at('iskele', hm(9)); await does(G, 'selim'); await at('iskele', hm(17, 20)); if (!S.K.kurye) throw Error('kurye'); await end();
  await at('dukkan', hm(10)); if (!S.L.anahtar) throw Error('anahtar'); await at('iskele', hm(16, 30)); await does(G, 'yag'); if (!S.L.kalp) throw Error('kalp'); await at('hastane', hm(18, 30)); await does(G, 'cemal'); await at('dukkan', hm(20)); await at('meydan', hm(22)); await does(G, 'kule');
  if (G.over !== 'yarin') throw Error('gerçek son gelmedi: ' + G.over); console.log('planlı oyuncu: gerçek son,', S.n, 'gün');
}
// 2) ipucunu izleyen değil, tamamen rastgele oyuncular
let sd = 11; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), ends = {}; let days = 0;
for (let r = 0; r < 300; r++) {
  const G = mk((o) => Math.floor(R() * o.length), () => R() < 0.7); await G.begin();
  for (let i = 0; i < 900 && !G.over; i++) { const hs = hotspots(G.S); if (!hint(G.S)) throw Error('ipucu yok'); if (hs.length && R() < 0.62) await does(G, hs[Math.floor(R() * hs.length)].id); else if (R() < 0.75) { const p = Object.keys(PLACES); await G.goAt(p[Math.floor(R() * p.length)], 0); } else await G.wait(60); }
  ends[G.over || 'sürüyor'] = (ends[G.over || 'sürüyor'] || 0) + 1; days += G.S.n;
}
console.log('rastgele 300 oyuncu:', ends, 'ort. gün', (days / 300).toFixed(1), 'satır', lines, 'etkileşim', used.size); const miss = Object.keys(CLUES).filter((k) => !learned.has(k)); if (miss.length) throw Error('ulaşılamayan ipucu: ' + miss);
if (!ends.eksik) throw Error('eksik son hiç görülmedi');
