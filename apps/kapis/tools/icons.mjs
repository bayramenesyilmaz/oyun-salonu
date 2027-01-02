import fs from 'node:fs';
fs.cpSync('../../public/vitrin', 'public/vitrin', { recursive: true });
fs.cpSync('../../public/voices/evsahibi', 'public/voices/evsahibi', { recursive: true });
import { OYUN } from '../../../src/parti/liste.js';
for (const id of [...OYUN.map((o) => o.id), 'kapis']) { fs.mkdirSync(`public/icons-${id}`, { recursive: true }); const s = `../../public/icons-${id}/icon-512.png`; if (id === 'kapis' || !fs.existsSync(`../../public/icons-${id}/kapak.webp`)) fs.copyFileSync(s, `public/icons-${id}/icon-512.png`); const k = `../../public/icons-${id}/kapak.webp`; if (fs.existsSync(k)) fs.copyFileSync(k, `public/icons-${id}/kapak.webp`); }
for (let i = 0; i < 4; i++) fs.copyFileSync(`../../public/icons-boya/h${i}.webp`, `public/icons-boya/h${i}.webp`);
fs.cpSync('../../public/lib/ada', 'public/lib/ada', { recursive: true }); fs.cpSync('../../public/icons-mesale', 'public/icons-mesale', { recursive: true });
for (const a of ['lib/viraj', 'icons-viraj', 'icons-kordamla', 'icons-yergok', 'icons-vurus', 'icons-ucus', 'icons-ferman', 'icons-hat', 'icons-oyuncak', 'icons-zirve', 'icons-mutfak', 'icons-temas', 'temas']) fs.cpSync('../../public/' + a, 'public/' + a, { recursive: true });
