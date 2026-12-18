// Ekransız bot: her görevi ölümsüz modda oynar, kazanılabilir mi diye bakar.
const noop = () => {};
const grad = { addColorStop: noop };
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : ['createLinearGradient', 'createRadialGradient', 'createPattern'].includes(k) ? () => grad : k === 'measureText' ? () => ({ width: 10 }) : noop), set: (t, k, v) => { t[k] = v; return true; } });
const fakeCanvas = () => ({ width: 1280, height: 720, getContext: () => ctx, getBoundingClientRect: () => ({ width: 1280, height: 720, left: 0, top: 0 }) });
globalThis.window = { devicePixelRatio: 1 }; globalThis.document = { createElement: fakeCanvas };
const { Engine } = await import('../src/game/engine.js');
const { MISSIONS } = await import('../src/game/missions.js');
const only = process.argv[2] ? +process.argv[2] : null;
let bad = 0;
for (const M of MISSIONS) {
  if (only && M.id !== only) continue;
  let res = null;
  const E = new Engine(fakeCanvas(), { end: (r) => (res = r), toast: noop, radio: noop });
  E.sfx = false; E.render = noop;
  E.load(M, { up: { hook: 1, smoke: 1 } }); E.god = true;
  const I = E.in; let t = 0, lastX = E.p.x, stuck = 0, shotT = 0, back = 0, hooks = 0;
  const realTimeout = globalThis.setTimeout; let timers = []; globalThis.setTimeout = (f, ms = 0) => { timers.push({ f, at: t + ms / 1000 }); return 0; };
  while (!res && t < 420) {
    const dt = 1 / 60; t += dt; shotT -= dt;
    const p = E.p;
    // hedef seç ve nişan al
    if (shotT <= 0 && p.rel <= 0) {
      shotT = 0.32;
      const m = E.muzzle(p, p.aim);
      const targets = [];
      for (const e of E.enemies) if (!e.dead && Math.abs(e.x - p.x) < 1300) targets.push(e);
      for (const o of E.cams) if (!o.dead && Math.abs(o.x - p.x) < 900) targets.push(o);
      for (const o of E.L.switches) if (!o.on && Math.abs(o.x - p.x) < 1300) targets.push(o);
      for (const o of E.L.term) if (!o.on && Math.abs(o.x - p.x) < 1300) targets.push(o);
      for (const o of E.L.solids) if (o.t === 'glass' && !o.broken && o.x > p.x && o.x - p.x < 500) targets.push(o);
      let best = null;
      for (let k = 0; k < 240 && targets.length; k++) {
        const a = -Math.PI + (k / 240) * Math.PI * 2;
        const tr = E.trace(m.x, m.y, a, E.st.bounces, true);
        if (tr.hit && tr.hit.obj && targets.includes(tr.hit.obj)) { const sc = (tr.hit.kind === 'term' || tr.hit.kind === 'switch' ? 5 : 0) - (tr.hit.rico || 0) * 0.3; if (!best || sc > best.sc) best = { a, sc }; }
      }
      if (best) { const s = E.view(), wx = m.x + Math.cos(best.a) * 500, wy = m.y + Math.sin(best.a) * 500; I.ax = E.W / 2 + (wx - E.cx) * s; I.ay = E.H / 2 + (wy - (E.cy0 ?? 360)) * s; E.step(0); I.fire = true; }
      else if (p.ammo < E.st.mag) I.reload = true;
    }
    // hareket
    if (back > 0) { back -= dt; I.l = 1; I.r = 0; } else { I.r = 1; I.l = 0; }
    if (Math.abs(p.x - lastX) < 1) stuck += dt; else { stuck = 0; lastX = p.x; }
    const ahead = p.x + 34, under = E.L.solids.some((o) => o.t !== 'glass' && ahead > o.x && ahead < o.x + o.w && p.y + 6 >= o.y && p.y - 40 < o.y + o.h);
    if ((stuck > 0.6 || !under) && p.on) { I.jump = true; I.jumpHeld = true; }
    else if (p.vy > 0) I.jumpHeld = false;
    if (stuck > 2.5 && !p.hook && E.st.hook && p.hookCd <= 0) { I.hook = true; hooks++; }
    if (stuck > 6) { back = 0.8; stuck = 0; }
    if (E.host && !E.host.free && p.x > E.host.x - 150 && p.x < E.host.x + 80) { /* rehineye yaklaş */ }
    E.step(dt);
    const due = timers.filter((q) => q.at <= t); timers = timers.filter((q) => q.at > t); due.forEach((q) => q.f());
  }
  globalThis.setTimeout = realTimeout;
  const ok = res && res.win;
  if (!ok) bad++;
  console.log(`${ok ? 'OK ' : 'XX '} G${M.id} ${M.name}: ${res ? (res.win ? 'kazandı' : 'kaybetti') : 'zaman aşımı'} t=${t.toFixed(0)}s x=${E.p.x | 0}/${M.w} düşman ${E.enemies.filter((e) => e.dead).length}/${E.enemies.length} kanca=${hooks} rehine=${E.host ? E.host.free : '-'} kilit=${E.lockedOpen() ? 'açık' : 'kapalı'}`);
}
if (bad) process.exit(1);
