// Işık motoru. Renk bitleri: 1 kırmızı, 2 yeşil, 4 mavi. Yön: 0 yukarı, 1 sağ, 2 aşağı, 3 sol.
// Parça: { x, y, t, s } t: m ayna, y yarım ayna, d duvar, f cam (c rengi geçer), k kaynak (d yönü, c rengi), h kristal (c istediği renk)
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], YAN = [[1, 0, 3, 2], [3, 2, 1, 0]];
export const izgara = (L) => { const G = Array(L.w * L.h).fill(null); L.p.forEach((o, i) => { G[o.y * L.w + o.x] = i; }); return G; };
// S: parça durumları. iz istenirse çizilecek ışın parçaları da döner: [x1, y1, x2, y2, renk, başlangıç uzaklığı]
export function izle(L, G, S, iz) {
  const al = {}, seg = [], ug = {}, V = new Map(), Q = [];
  for (const o of L.p) if (o.t === 'k') Q.push([o.x, o.y, o.d, o.c, 0]);
  for (let q = 0; q < Q.length && q < 260; q++) {
    let [x, y, d, c, u] = Q[q]; const x0 = x, y0 = y, u0 = u;
    for (;;) {
      x += DX[d]; y += DY[d]; u++;
      if (x < 0 || y < 0 || x >= L.w || y >= L.h) { if (iz) seg.push([x0, y0, x - DX[d] * 0.5, y - DY[d] * 0.5, c, u0]); break; }
      const i = G[y * L.w + x]; if (i === null) { if (iz === 2) (al['b' + x + ',' + y] ||= []).push([c, u, d]); continue; }
      const o = L.p[i], a = i * 4 + d, v = V.get(a) || 0; if (iz) { seg.push([x0, y0, x, y, c, u0]); ug[i] = Math.min(ug[i] ?? 99, u); }
      if ((v & c) === c) break; V.set(a, v | c);
      if (o.t === 'h') { al[i] = (al[i] || 0) | c; if (iz) ug['h' + i] = Math.max(ug['h' + i] || 0, u); }
      else if (o.t === 'm') Q.push([x, y, YAN[S[i]][d], c, u]);
      else if (o.t === 'y') { Q.push([x, y, YAN[S[i]][d], c, u]); Q.push([x, y, d, c, u]); }
      else if (o.t === 'f' && (o.c & c)) Q.push([x, y, d, o.c & c, u]);
      break;
    }
  }
  return { al, seg, ug };
}
export const tamam = (L, r) => L.p.every((o, i) => o.t !== 'h' || r.al[i] === o.c);
export const oynar = (L) => L.p.map((o, i) => (o.t === 'm' || o.t === 'y' ? i : -1)).filter((i) => i >= 0);
export function coz(L) { const G = izgara(L), M = oynar(L), S = L.p.map((o) => o.s || 0), C = []; for (let b = 0; b < 1 << M.length; b++) { M.forEach((i, k) => { S[i] = (b >> k) & 1; }); if (tamam(L, izle(L, G, S))) C.push(b); } return { C, M }; }
