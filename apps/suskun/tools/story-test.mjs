// Hikâye denetimi: sıra, ipuçları ve bekçi düzeni bozuk mu?
import { NIGHTS, PEOPLE, TRUE, WHO } from '../src/story.js';
const bad = [], ok = (c, m) => c || bad.push(m); const clues = {}, MODES = ['walk', 'breath', 'candle', 'signs', 'steps', 'lock', 'look']; let n = 0;
ok(NIGHTS.length === 7, 'yedi gece olmalı');
NIGHTS.forEach((N, ni) => N.steps.forEach((s, i) => { const at = `${N.name} #${i}`; n++;
  if (s.go) for (const [id, x] of s.who) ok(WHO[id] || PEOPLE[id], `${at}: ${id} tanınmıyor`) && ok(x > 0 && x < s.w, `${at}: ${id} sahne dışında`);
  if (s.s) ok(WHO[s.s] || PEOPLE[s.s], `${at}: konuşan ${s.s} yok`);
  if (s.c) (clues[s.c[0]] ||= []).push(s.c[1]);
  if (s.d) ok(TRUE[s.d] && clues[s.d]?.length, `${at}: ${s.d} için ipucu yok`);
  if (s.q) for (const q of s.q) ok('ehbk'.includes(q.a) && q.w, `${at}: soru eksik`);
  if (s.p) ok(s.p.length === s.say.length, `${at}: seçim sayısı tutmuyor`);
  if (s.m) { ok(MODES.includes(s.m) && s.o.title, `${at}: ${s.m}`); for (const it of s.o.items || []) if (it.m) (clues[it.m] ||= []).push(it.t);
    if (s.m === 'walk') for (const g of s.o.guards || []) ok(s.o.hides.some((h) => h > g[1] && h < g[2]), `${at}: ${g[0]} için saklanacak yer yok, geçilemez`);
    if (s.m === 'look') for (const it of s.o.items) ok(it.x > 0.08 && it.x < 0.92 && it.y > 0.1 && it.y < 0.96, `${at}: ipucu ekran dışında`); } }));
ok(NIGHTS[6].steps.at(-1).fin, 'son adım tek söz olmalı'); ok(clues.canci?.length >= 6, 'Çancı ipuçları az');
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log(`tamam: ${n} adım, ${NIGHTS.reduce((a, N) => a + N.steps.filter((s) => s.m).length, 0)} oynanış`);
