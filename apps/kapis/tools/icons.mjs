import fs from 'node:fs';
fs.cpSync('../../public/vitrin', 'public/vitrin', { recursive: true });
import { OYUN } from '../../../src/parti/liste.js';
for (const id of [...OYUN.map((o) => o.id), 'kapis']) { fs.mkdirSync(`public/icons-${id}`, { recursive: true }); fs.copyFileSync(`../../public/icons-${id}/icon-512.png`, `public/icons-${id}/icon-512.png`);  const k = `../../public/icons-${id}/kapak.webp`; if (fs.existsSync(k)) fs.copyFileSync(k, `public/icons-${id}/kapak.webp`); }
