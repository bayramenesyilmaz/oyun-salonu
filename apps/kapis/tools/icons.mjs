import fs from 'node:fs';
import { OYUN } from '../../../src/parti/liste.js';
for (const id of [...OYUN.map((o) => o.id), 'kapis']) { fs.mkdirSync(`public/icons-${id}`, { recursive: true }); fs.copyFileSync(`../../public/icons-${id}/icon-512.png`, `public/icons-${id}/icon-512.png`); }
