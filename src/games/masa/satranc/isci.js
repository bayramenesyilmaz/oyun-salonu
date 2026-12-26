import { dusun } from './cekirdek.js';
onmessage = (e) => { const { g, n, i } = e.data; postMessage({ i, m: dusun(g, n) }); };
