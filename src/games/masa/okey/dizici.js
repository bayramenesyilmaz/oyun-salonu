// Istaka dizici: aynı elden çıkan bütün en iyi dizilişleri bulur, artan taşların geleceğine göre sıralar,
// sonra perleri satırlara bölmeden yerleştirir.
import { coz, ciftler, deger, joker, perPuan } from './cekirdek.js';
const kom = (a, x, b, y) => { if (a === b) { const u = Math.abs(x - y); return u === 1 ? (x === 1 || y === 1 || x === 13 || y === 13 ? 0.75 : 1) : u === 2 ? 0.62 : u === 12 ? 0.55 : u === 11 ? 0.3 : 0; } return x === y ? 0.92 : 0; };
// artan taşların değeri: birbirini bekleyen ikililer, ortadaki sayılar
const gelecek = (K, puan) => { let s = 0; for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) s += kom(...K[i], ...K[j]); for (const [, n] of K) s += (n > 2 && n < 12 ? 0.05 : 0) + (puan ? n * 0.012 : 0); return s; };
export function varyant(T, o, { dok = 0, puan = 0 } = {}, en = 6) {
  const C = coz(T, o, { dok, puan }), J = T.filter((t) => joker(t, o)), D = T.filter((t) => !joker(t, o)), ad = new Map(), n = Array.from({ length: 4 }, () => Array(15).fill(0)); for (const t of D) { const [c, k] = deger(t, o), a = c * 16 + k; if (!ad.has(a)) ad.set(a, []); ad.get(a).push(t); n[c][k]++; }
  const hedef = puan ? C.puan : C.say, top = T.length, S = new Map(), gor = new Set(); let dug = 0;
  // sıradaki taş ya bir perin parçası olur ya artar. Kalanlarla hedefe ulaşılamıyorsa dal kesilir.
  const kalan = () => { let s = 0, p = 0; for (let c = 0; c < 4; c++) for (let k = 1; k < 14; k++) { s += n[c][k]; p += n[c][k] * k; } return [s, p]; };
  const ara = (j, v, M, K) => {
    if (++dug > 26000) return; const [ks, kp] = kalan(); if ((puan ? v + kp + (dok ? 13 : 0) + j * 13 : v + ks + j) < hedef) return; let c = 0, k = 1; for (; c < 4; c++) { for (k = 1; k < 14 && !n[c][k]; k++); if (k < 14) break; }
    if (c === 4) { if (v < hedef) return; const im = M.map((p) => p.t + p.L.map((x) => x.c * 16 + x.n + (x.j ? 'j' : '')).join('.')).sort().join('|'); if (!S.has(im)) S.set(im, { M: M.slice(), K: K.slice(), j, s: gelecek(K, puan) + j * 2.4 + M.reduce((a, p) => a + (p.L.length > 3 ? 0.04 : 0), 0) }); return; }
    const an = n.map((r) => r.join('')).join('') + j + ':' + v + ':' + M.length; const ks0 = K.length; if (gor.has(an + '/' + ks0 + '/' + K.slice(-3).join())) return; gor.add(an + '/' + ks0 + '/' + K.slice(-3).join());
    const dene = (p) => { const u = p.L.filter((x) => x.j).length; if (u > j || p.L.length - u < 1) return; for (const x of p.L) if (!x.j) n[x.c][x.n === 14 ? 1 : x.n]--; M.push(p); ara(j - u, v + (puan ? perPuan(p) : p.L.length), M, K); M.pop(); for (const x of p.L) if (!x.j) n[x.c][x.n === 14 ? 1 : x.n]++; };
    const son = dok ? 14 : 13, seri = (k0) => { for (let b = Math.max(1, k0 - 2); b <= k0; b++) for (let e = Math.max(b + 2, k0); e <= son && e < b + 5; e++) { const L = []; let u = 0; for (let x = b; x <= e; x++) { const y = x === 14 ? 1 : x, var1 = n[c][y] - L.filter((q) => !q.j && (q.n === 14 ? 1 : q.n) === y).length > 0; if (!var1) u++; L.push({ c, n: x, j: var1 ? 0 : 1 }); } if (u <= j && L.some((q) => q.n === k0 && !q.j)) { dene({ t: 's', L }); if (j - u > 0) for (let q = 0; q < L.length; q++) if (!L[q].j && L[q].n !== k0) { const L2 = L.map((x, i) => (i === q ? { ...x, j: 1 } : x)); dene({ t: 's', L: L2 }); } } } };
    seri(k); if (dok && k === 1) { for (let b = 11; b <= 12; b++) { const L = []; for (let x = b; x <= 14; x++) L.push({ c, n: x, j: x === 14 ? 0 : n[c][x] > 0 ? 0 : 1 }); dene({ t: 's', L }); } { const L = []; for (let x = 10; x <= 14; x++) L.push({ c, n: x, j: x === 14 ? 0 : n[c][x] > 0 ? 0 : 1 }); dene({ t: 's', L }); } }
    for (let m = 1; m < 16; m++) { if (!(m & (1 << c))) continue; const R = [0, 1, 2, 3].filter((x) => m & (1 << x)); if (R.length < 3) continue; dene({ t: 'g', L: R.map((x) => ({ c: x, n: k, j: n[x][k] > 0 ? 0 : 1 })) }); if (j) for (const y of R) if (y !== c && n[y][k] > 0) dene({ t: 'g', L: R.map((x) => ({ c: x, n: k, j: x === y || n[x][k] < 1 ? 1 : 0 })) }); }
    n[c][k]--; K.push([c, k]); ara(j, v, M, K); K.pop(); n[c][k]++;
  };
  ara(J.length, 0, [], []); const L = [...S.values()].sort((a, b) => b.s - a.s).slice(0, en).map((q) => { const h = new Map([...ad].map(([a, l]) => [a, [...l]])), jl = [...J], M = birlestir(q.M).map((p) => ({ t: p.t, L: p.L.map((x) => ({ id: x.j ? jl.pop() : h.get(x.c * 16 + (x.n === 14 ? 1 : x.n)).pop(), c: x.c, n: x.n })) })), kul = new Set(M.flatMap((p) => p.L.map((x) => x.id))); return { M, kal: T.filter((t) => !kul.has(t)), s: q.s }; });
  return L.length && L.every((q) => q.M.flatMap((p) => p.L).length + q.kal.length === top) ? L : [{ M: C.M, kal: C.kal, s: 0 }];
}
// aynı renkte uç uca gelen serileri tek seri yap
function birlestir(M) { const L = M.map((p) => ({ t: p.t, L: [...p.L] })); for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) if (i !== j && L[i].t === 's' && L[j].t === 's' && L[i].L[0].c === L[j].L[0].c && L[i].L.at(-1).n + 1 === L[j].L[0].n) { L[i].L.push(...L[j].L); L.splice(j, 1); return birlestir(L); } return L; }
// artanları birbirini bekleyenler yan yana gelecek biçimde kümele; okey en iyi ikilinin yanına konur
export function kumele(kal, o) {
  const J = kal.filter((t) => joker(t, o)), D = kal.filter((t) => !joker(t, o)).map((t) => ({ t, d: deger(t, o) })), B = []; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) { const w = kom(...D[i].d, ...D[j].d); if (w > 0.5) B.push([w, i, j]); } B.sort((a, b) => b[0] - a[0]); const der = D.map(() => 0), kom1 = D.map((_, i) => i), kok = (i) => (kom1[i] === i ? i : (kom1[i] = kok(kom1[i]))), bag = D.map(() => []);
  for (const [, i, j] of B) if (der[i] < 2 && der[j] < 2 && kok(i) !== kok(j)) { der[i]++; der[j]++; kom1[kok(i)] = kok(j); bag[i].push(j); bag[j].push(i); }
  const gor = new Set(), K = []; for (let i = 0; i < D.length; i++) { if (gor.has(i) || der[i] > 1) continue; const L = []; let q = i, e = -1; while (q !== undefined) { gor.add(q); L.push(q); const s = bag[q].find((x) => x !== e && !gor.has(x)); e = q; q = s; } if (L.length > 1 && D[L[0]].d[0] === D[L.at(-1)].d[0] && D[L[0]].d[1] > D[L.at(-1)].d[1]) L.reverse(); K.push(L.map((x) => D[x].t)); }
  K.sort((a, b) => b.length - a.length || deger(a[0], o)[0] - deger(b[0], o)[0] || deger(a[0], o)[1] - deger(b[0], o)[1]); if (J.length) { if (K.length && K[0].length > 1) K[0].push(...J); else K.push(J); } return K;
}
// kümeleri satırlara dağıt: per bölünmez, aralarında boşluk kalır. s: N gözlü ıstaka
export function yerlestir(per, kume, C, N) {
  const R = N / C, P = []; for (const p of per) { let L = p; while (L.length > C) { P.push(L.slice(0, C - 3 >= 3 && L.length - C < 3 ? C - 3 : C)); L = L.slice(P.at(-1).length); } P.push(L); } const sat = Array.from({ length: R }, () => []), dol = Array(R).fill(0); let ok = null, yed = null, say = 0;
  // artanlar: önce aralı, sığmazsa bitişik
  const yaz = (ara) => {
    const S = sat.map((x) => [...x]), d = [...dol], ek = []; for (const k of kume) { const r = ara > 1 || (ara && k.length > 1) ? d.findIndex((x) => x + k.length + (x ? 1 : 0) <= C) : -1; if (r >= 0) { d[r] += k.length + (d[r] ? 1 : 0); S[r].push(k); } else if (ara > 1) return null; else ek.push(...k); }
    if (!ek.length) return S; const B = S.map(() => []); for (const t of ek) { const r = d.findIndex((x, i) => x + (B[i].length || !x ? 0 : 1) < C); if (r < 0) return null; d[r] += B[r].length || !d[r] ? 1 : 2; B[r].push(t); } B.forEach((b, r) => b.length && S[r].push(b)); return S;
  };
  const koy = (i) => { if (ok || say > 400) return; if (i === P.length) { say++; ok = yaz(2); if (!ok && (!yed || !yed.i)) { const y = yaz(1); if (y) { y.i = 1; yed = y; } else yed ||= yaz(0); } return; } for (let r = 0; r < R; r++) { const e = P[i].length + (dol[r] ? 1 : 0); if (dol[r] + e > C) continue; if (r && !dol[r] && !dol[r - 1]) break; dol[r] += e; sat[r].push(P[i]); koy(i + 1); sat[r].pop(); dol[r] -= e; if (ok) return; } }; P.sort((a, b) => b.length - a.length); koy(0);
  const S = ok || yed; if (!S) return null; const s = Array(N).fill(-1); S.forEach((q, r) => { let i = r * C; q.forEach((k) => { k.forEach((t) => (s[i++] = t)); i++; }); }); return s;
}
export function dizilis(T, o, { cift = 0, dok = 0, sira = 0 } = {}) {
  if (cift) { const k = ciftler(T, o); return { per: [], kume: [...k.M.map((p) => p.L.map((x) => x.id)), ...kumele(k.kal, o)], say: 1, i: 0 }; } const V = varyant(T, o, dok ? { dok: 1 } : { puan: 1 }), i = sira % V.length, v = V[i]; return { per: v.M.map((p) => p.L.map((x) => x.id)), kume: kumele(v.kal, o), say: V.length, i };
}
