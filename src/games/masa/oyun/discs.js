// Yuvarlanan top fiziği (bilardo ve misket). Yalnız + - * / ve karekök kullanır: aynı atış her telefonda aynı sonucu verir.
export function stepDiscs(B, dt, o) {
  const n = o.sub || 4, h = dt / n;
  for (let s = 0; s < n; s++) {
    for (const b of B) { if (!b.on) continue; const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz); if (v > 0) { const f = Math.max(0, v - (o.fr + v * (o.drag || 0)) * h) / v; b.vx *= f; b.vz *= f; b.x += b.vx * h; b.z += b.vz * h; } }
    for (let i = 0; i < B.length; i++) { const a = B[i]; if (!a.on) continue; for (let j = i + 1; j < B.length; j++) { const b = B[j]; if (!b.on) continue; const dx = b.x - a.x, dz = b.z - a.z, R = a.r + b.r, d2 = dx * dx + dz * dz; if (d2 >= R * R || d2 === 0) continue; const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, ma = a.ma || 1, mb = b.ma || 1, p = (R - d) / (ma + mb); a.x -= nx * p * mb; a.z -= nz * p * mb; b.x += nx * p * ma; b.z += nz * p * ma; const rv = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (rv <= 0) continue; const J = ((1 + (o.e || 0.95)) * rv) / (1 / ma + 1 / mb); a.vx -= (J / ma) * nx; a.vz -= (J / ma) * nz; b.vx += (J / mb) * nx; b.vz += (J / mb) * nz; o.hit?.(a, b, rv); } }
    o.walls?.(B);
  }
  return B.some((b) => b.on && b.vx * b.vx + b.vz * b.vz > 0);
}
