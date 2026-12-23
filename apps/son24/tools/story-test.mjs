// Hikâye testi: planlı oyuncu gerçek sona ulaşabiliyor mu, rastgele oyuncular takılıyor mu?
import { Game } from '../src/game.js';
import { mission, late, isOpen, canUse, reached } from '../src/missions.js';
import { hotspots, CLUES, WHO, PLACES, hint, hm } from '../src/story.js';
const used = new Set(), learned = new Set(); let lines = 0;
function mk(pick, miniOk = () => true) {
  const io = { say: async (w, t) => { if (!WHO[w]) throw Error('kişi? ' + w); if (!t) throw Error('boş söz'); lines++; }, tell: async () => { lines++; }, voice: async () => {}, buzz: async () => {}, tip: async () => {}, title: async () => {}, focus: async () => {}, enter: async () => {}, item: async () => {}, name: () => {}, cut: async () => {}, save: () => {}, clock: async () => {}, show: async () => {}, onLearn: (k) => { if (!CLUES[k]) throw Error('ipucu? ' + k); learned.add(k); }, choose: async (o) => pick(o), mini: async (n) => miniOk(n), ending: async (e) => { io.G.over = e; } };
  return (io.G = new Game(io));
}
const does = async (G, id) => { const h = hotspots(G.S).find((x) => x.id === id); if (!h) throw Error(`yok: ${id} @${G.S.loc} ${G.S.t}`); used.add(G.S.loc + ':' + id); await G.act(h); };
// 1) görevleri sırayla izleyen oyuncu: her görev kendi saatinde yapılabilmeli, hiçbir bilgi sırasından önce açılmamalı
for (const luck of [1, 0.5]) {
  let q = 5; const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647); const want = ['Zaman', 'Ne çözüyorsun', 'geri gelmeyen', 'Raylara', 'Kapıyı aç', 'Yeniden dene']; const G = mk((o) => { for (const w of want) { const i = o.findIndex((x) => x.includes(w)); if (i >= 0) return i; } return 0; }, () => rnd() < luck), S = G.S, log = []; await G.begin(); let guard = 0;
  while (!G.over && guard++ < 400) { const m = mission(S); if (log.at(-1) !== m.id) log.push(m.id); if (!isOpen(S, m.loc)) throw Error('görev kapalı yerde: ' + m.id); if (late(S, m)) { await G.goAt('dukkan', 1439); continue; } if (S.loc !== m.loc || S.t < m.t) { await G.goMission(); continue; } const h = hotspots(S).find((x) => x.id === m.hot); if (!h) { if (m.id === 'kurye' || m.id === 'gece') { await G.wait(30); continue; } throw Error(`işaret yok: ${m.id} ${S.t}`); } if (!canUse(S, h.id)) throw Error('işaret kilitli ' + m.id); await does(G, h.id); }
  if (G.over !== 'yarin') throw Error('gerçek son gelmedi: ' + log.join('>') + ' ' + JSON.stringify(S.L)); if (luck === 1 && !S.L.selim) throw Error('Selim son günde yok'); console.log('görev oyuncusu:', S.n - 1, 'gün,', log.join(' > '));
}
// 2) ipucunu izleyen değil, tamamen rastgele oyuncular
let sd = 11; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647), ends = {}; let days = 0;
for (let r = 0; r < 300; r++) {
  const G = mk((o) => Math.floor(R() * o.length), () => R() < 0.7); await G.begin();
  for (let i = 0; i < 900 && !G.over; i++) { const hs = hotspots(G.S).filter((h) => canUse(G.S, h.id)); for (const [k, id] of [['kapi', 'kapi'], ['cemal', 'kapi'], ['foto', 'foto'], ['ela', 'ela'], ['kurye', 'kurye'], ['nakil', 'nakil'], ['fren', 'fren'], ['mesaj', 'mesaj'], ['selim', 'selim']]) if (G.S.K[k] && !reached(G.S, id)) throw Error('sıra bozuldu: ' + k); if (!isOpen(G.S, G.S.loc)) throw Error('kapalı yerde'); if (!hint(G.S)) throw Error('ipucu yok'); if (hs.length && R() < 0.62) await does(G, hs[Math.floor(R() * hs.length)].id); else if (R() < 0.75) { const p = Object.keys(PLACES); await G.goAt(p[Math.floor(R() * p.length)], 0); } else await G.wait(60); }
  ends[G.over || 'sürüyor'] = (ends[G.over || 'sürüyor'] || 0) + 1; days += G.S.n;
}
console.log('rastgele 300 oyuncu:', ends, 'ort. gün', (days / 300).toFixed(1), 'satır', lines, 'etkileşim', used.size); const miss = Object.keys(CLUES).filter((k) => !learned.has(k)); if (miss.filter((k) => k !== 'mesajYarim').length) throw Error('ulaşılamayan ipucu: ' + miss);

