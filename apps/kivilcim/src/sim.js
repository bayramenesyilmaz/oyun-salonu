// Kıvılcım fizik çekirdeği (ekran yok, testte de kullanılır).
// Tasarım alanı 720 x 1280, zemin üstü y = 1180.
import Matter from 'matter-js';
const { Engine, Bodies, Body, Composite, Constraint, Events } = Matter;

export const DW = 720, DH = 1280, GROUND = 1180;
const FLAM = { wood: 3.2, blob: 1.0, barrel: 0.55, balloon: 0.05, bird: 0.6 };

export function createGame(level) {
  const engine = Engine.create({ gravity: { x: 0, y: 1 }, positionIterations: 8, velocityIterations: 6 });
  const world = engine.world;
  const G = { level, engine, world, objs: [], ropes: [], t: 0, tools: { match: 0, cut: 0, pull: 0, ...level.tools }, used: 0, fx: [], events: [], state: 'play', reason: '', settle: 0, winT: 0, eggT: 0, byId: {} };
  const ground = Bodies.rectangle(DW / 2, GROUND + 60, DW * 3, 120, { isStatic: true, label: 'ground', friction: 0.9 });
  Composite.add(world, ground);
  G.ground = ground;

  for (const o of level.objs) addObj(G, o);
  for (const r of level.ropes || []) addRope(G, r);

  Events.on(engine, 'collisionStart', (ev) => {
    for (const p of ev.pairs) impact(G, p.bodyA, p.bodyB, p);
  });
  return G;
}

function opts(type, o) {
  const base = { friction: 0.6, frictionStatic: 0.9, restitution: 0.05, isStatic: !!o.static, angle: (o.a || 0) * Math.PI / 180 };
  if (type === 'stone') return { ...base, density: 0.004 };
  if (type === 'wood') return { ...base, density: 0.0012 };
  if (type === 'ice') return { ...base, density: 0.0015, friction: 0.05, frictionStatic: 0.1 };
  if (type === 'barrel') return { ...base, density: 0.0016, chamfer: { radius: 8 } };
  if (type === 'egg') return { ...base, density: 0.002, restitution: 0.15, friction: 0.4 };
  if (type === 'blob') return { ...base, density: 0.001, restitution: 0.2 };
  if (type === 'bird') return { ...base, density: 0.0012 };
  if (type === 'balloon') return { ...base, density: 0.0004, frictionAir: 0.04 };
  if (type === 'basket') return { ...base, isStatic: true };
  return base;
}

export function addObj(G, o) {
  const t = o.t;
  let b;
  if (t === 'basket') {
    // sepet: iki yan duvar + taban, içi algılayıcı
    const w = o.w || 150, h = o.h || 90, x = o.x, y = o.y ?? GROUND - h / 2;
    const parts = [
      Bodies.rectangle(x - w / 2, y, 12, h, { isStatic: true, label: 'basketWall' }),
      Bodies.rectangle(x + w / 2, y, 12, h, { isStatic: true, label: 'basketWall' }),
      Bodies.rectangle(x, y + h / 2 - 6, w, 12, { isStatic: true, label: 'basketWall' }),
    ];
    Composite.add(G.world, parts);
    const ob = { id: o.id || 'basket', t, x, y, w, h, parts, alive: true };
    G.objs.push(ob); G.byId[ob.id] = ob; G.basket = ob;
    return ob;
  }
  if (t === 'egg' || t === 'blob' || t === 'bird' || t === 'balloon') {
    const r = o.r || { egg: 26, blob: 30, bird: 26, balloon: 36 }[t];
    b = Bodies.circle(o.x, o.y, r, opts(t, o));
  } else {
    b = Bodies.rectangle(o.x, o.y, o.w, o.h, opts(t, o));
  }
  b.label = t;
  Composite.add(G.world, b);
  const ob = { id: o.id || t + G.objs.length, t, body: b, alive: true, fire: 0, burnt: 0, heat: 0, fuse: 0, w: o.w, h: o.h, r: b.circleRadius, static: !!o.static, contact: {} };
  b.ob = ob;
  G.objs.push(ob); G.byId[ob.id] = ob;
  return ob;
}

export function addRope(G, r) {
  const A = r.a, Bo = G.byId[r.b];
  const pa = typeof A === 'string' ? null : { x: A[0], y: A[1] };
  const bodyA = typeof A === 'string' ? G.byId[A].body : null;
  const pointB = r.pb ? { x: r.pb[0], y: r.pb[1] } : { x: 0, y: 0 };
  const pointA = r.pa ? { x: r.pa[0], y: r.pa[1] } : { x: 0, y: 0 };
  const c = Constraint.create({ bodyA, pointA: bodyA ? pointA : pa, bodyB: Bo.body, pointB, stiffness: 0.9, damping: 0.02 });
  const ends = ropeEnds({ c });
  c.length = r.len || Math.hypot(ends[2] - ends[0], ends[3] - ends[1]);
  const ro = { id: r.id || 'rope' + G.ropes.length, c, len: c.length, alive: true, fire: 0, a: r.a, b: r.b };
  G.ropes.push(ro);
  return ro;
}

export function ropeEnds(ro) {
  const c = ro.c;
  const ax = c.bodyA ? c.bodyA.position.x + rot(c.pointA, c.bodyA.angle).x : c.pointA.x;
  const ay = c.bodyA ? c.bodyA.position.y + rot(c.pointA, c.bodyA.angle).y : c.pointA.y;
  const bx = c.bodyB.position.x + rot(c.pointB, c.bodyB.angle).x, by = c.bodyB.position.y + rot(c.pointB, c.bodyB.angle).y;
  return [ax, ay, bx, by];
}
const rot = (p, a) => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) });

function speedOf(b) { return Math.hypot(b.velocity.x, b.velocity.y); }

function impact(G, a, b, p) {
  const oa = a.ob, ob = b.ob;
  const rel = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
  for (const [o, other] of [[oa, b], [ob, a]]) {
    if (!o || !o.alive) continue;
    const heavy = other.isStatic || other.mass > 3;
    if (o.t === 'ice' && rel > 9) breakObj(G, o, 'kırıldı');
    if (o.t === 'blob' && rel > 8.5 && heavy) kill(G, o, 'ezildi');
    if (o.t === 'bird' && rel > 9 && heavy) hurt(G, o, 'Kuş yaralandı');
    if (o.t === 'egg' && rel > 22) hurt(G, o, 'Yumurta kırıldı');
    if (o.t === 'barrel' && rel > 13) { o.fuse = o.fuse || 0.01; }
    if (o.t === 'balloon' && other.label === 'spike') pop(G, o);
  }
}

function remove(G, o) { if (!o.alive) return; o.alive = false; if (o.body) Composite.remove(G.world, o.body); for (const r of G.ropes) if (r.alive && (r.a === o.id || r.b === o.id)) cutRope(G, r, true); }
function breakObj(G, o) { G.fx.push({ k: 'shatter', x: o.body.position.x, y: o.body.position.y, w: o.w, h: o.h, t: 0 }); G.events.push('ice'); remove(G, o); }
function kill(G, o) { G.fx.push({ k: 'poof', x: o.body.position.x, y: o.body.position.y, t: 0, c: '#a37cf0' }); G.events.push('poof'); remove(G, o); }
function pop(G, o) { G.fx.push({ k: 'pop', x: o.body.position.x, y: o.body.position.y, t: 0 }); G.events.push('pop'); remove(G, o); }
function hurt(G, o, why) { if (G.state !== 'play') return; G.state = 'fail'; G.reason = why; G.fx.push({ k: 'poof', x: o.body.position.x, y: o.body.position.y, t: 0, c: '#fff' }); G.events.push('fail'); }

export function cutRope(G, r, silent) {
  if (!r.alive) return;
  r.alive = false;
  if (!silent) { const e = ropeEnds(r); G.fx.push({ k: 'snap', x: (e[0] + e[2]) / 2, y: (e[1] + e[3]) / 2, t: 0 }); G.events.push('snap'); }
}

export function ignite(G, o) {
  if (!o.alive || o.fire) return false;
  if (o.t === 'balloon') { pop(G, o); return true; }
  if (o.t === 'barrel') { o.fuse = o.fuse || 0.01; o.fire = 0.01; return true; }
  if (FLAM[o.t] == null) return false;
  o.fire = 0.01; G.events.push('fire');
  return true;
}
function igniteRope(G, r) { if (r.alive && !r.fire) { r.fire = 0.01; G.events.push('fire'); } }

function explode(G, o) {
  const { x, y } = o.body.position;
  remove(G, o);
  G.fx.push({ k: 'boom', x, y, t: 0 }); G.events.push('boom'); G.shake = 0.5;
  for (const q of G.objs) {
    if (!q.alive || !q.body) continue;
    const dx = q.body.position.x - x, dy = q.body.position.y - y, d = Math.hypot(dx, dy) || 1;
    if (d < 230 && !q.body.isStatic) {
      const f = (1 - d / 230) * 0.06 * q.body.mass;
      Body.applyForce(q.body, q.body.position, { x: (dx / d) * f, y: (dy / d) * f - f * 0.3 });
    }
    if (d < 130 && (q.t === 'blob')) kill(G, q);
    else if (d < 140 && q.t === 'bird') hurt(G, q, 'Kuş patlamada yaralandı');
    else if (d < 150 && q.t === 'ice') breakObj(G, q);
    else if (d < 150 && (q.t === 'wood' || q.t === 'barrel')) ignite(G, q);
    else if (d < 160 && q.t === 'balloon') pop(G, q);
  }
  for (const r of G.ropes) { if (!r.alive) continue; const e = ropeEnds(r); if (segDist(x, y, e) < 120) cutRope(G, r); }
}

const segDist = (px, py, e) => {
  const [ax, ay, bx, by] = e, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
};
const near = (a, b, m) => a.bounds.min.x - m < b.bounds.max.x && a.bounds.max.x + m > b.bounds.min.x && a.bounds.min.y - m < b.bounds.max.y && a.bounds.max.y + m > b.bounds.min.y;

// ---- oyuncu hamleleri ----
export function objAt(G, x, y, pad = 14) {
  let best = null, bd = 1e9;
  for (const o of G.objs) {
    if (!o.alive || !o.body) continue;
    const b = o.body.bounds;
    if (x > b.min.x - pad && x < b.max.x + pad && y > b.min.y - pad && y < b.max.y + pad) {
      const d = Math.hypot(x - o.body.position.x, y - o.body.position.y);
      if (d < bd) { bd = d; best = o; }
    }
  }
  return best;
}
export function ropeAt(G, x, y, pad = 22) {
  let best = null, bd = pad;
  for (const r of G.ropes) { if (!r.alive) continue; const d = segDist(x, y, ropeEnds(r)); if (d < bd) { bd = d; best = r; } }
  return best;
}
export function act(G, tool, x, y, x2, y2) {
  if (G.state !== 'play' || G.tools[tool] <= 0) return false;
  let ok = false;
  if (tool === 'match') {
    const r = ropeAt(G, x, y, 18), o = objAt(G, x, y);
    if (o && (FLAM[o.t] != null || o.t === 'barrel' || o.t === 'balloon') && o.t !== 'bird') ok = ignite(G, o);
    else if (r) { igniteRope(G, r); ok = true; }
    if (ok) G.fx.push({ k: 'spark', x, y, t: 0 });
  } else if (tool === 'cut') {
    for (const r of G.ropes) {
      if (!r.alive) continue;
      const e = ropeEnds(r);
      if (x2 == null ? segDist(x, y, e) < 24 : segX(x, y, x2, y2, e)) { cutRope(G, r); ok = true; break; }
    }
  } else if (tool === 'pull') {
    const o = objAt(G, x, y, 4);
    if (o && !o.static && (o.t === 'wood' || o.t === 'stone' || o.t === 'ice')) { G.fx.push({ k: 'pull', x: o.body.position.x, y: o.body.position.y, w: o.w, h: o.h, a: o.body.angle, t: 0, c: o.t }); remove(G, o); G.events.push('pull'); ok = true; }
  }
  if (ok) { G.tools[tool]--; G.used++; G.settle = 0; }
  return ok;
}
function segX(x1, y1, x2, y2, e) {
  const [x3, y3, x4, y4] = e;
  const d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); if (Math.abs(d) < 1e-6) return false;
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d, u = -((x1 - x2) * (y1 - y3) - (y1 - y2) * (x1 - x3)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

// ---- adım ----
export function step(G, dt = 1 / 60) {
  if (G.state === 'win' || G.state === 'fail') { Engine.update(G.engine, dt * 1000); solveRopes(G); tickFx(G, dt); return; }
  G.t += dt;
  // balon kaldırma kuvveti
  for (const o of G.objs) if (o.alive && o.t === 'balloon') Body.applyForce(o.body, o.body.position, { x: 0, y: -o.body.mass * 0.001 * 2.6 - 0.004 });
  Engine.update(G.engine, dt * 1000);
  solveRopes(G);

  // ateş
  const burning = G.objs.filter((o) => o.alive && o.fire > 0 && o.body);
  for (const o of burning) {
    o.fire += dt;
    if (o.t === 'barrel') { o.fuse += dt; if (o.fuse > 0.6) explode(G, o); continue; }
    const life = FLAM[o.t] * (o.t === 'wood' ? Math.max(0.7, Math.sqrt((o.w * o.h) / 6000)) : 1);
    if (o.t === 'bird') { hurt(G, o, 'Kuş yandı'); continue; }
    if (o.fire > life) {
      if (o.t === 'blob') { kill(G, o); continue; }
      G.fx.push({ k: 'ash', x: o.body.position.x, y: o.body.position.y, w: o.w, h: o.h, t: 0 });
      remove(G, o); continue;
    }
    if (o.fire < 0.25) continue;
    for (const q of G.objs) {
      if (q === o || !q.alive || !q.body) continue;
      if (!near(o.body, q.body, 6)) { q.contact[o.id] = 0; continue; }
      q.contact[o.id] = (q.contact[o.id] || 0) + dt;
      const need = q.t === 'wood' ? 0.45 : q.t === 'ice' ? 0 : 0.15;
      if (q.t === 'ice') { q.heat += dt; if (q.heat > 1.3) { G.fx.push({ k: 'steam', x: q.body.position.x, y: q.body.position.y, t: 0 }); G.events.push('melt'); remove(G, q); } continue; }
      if (q.contact[o.id] > need) ignite(G, q);
    }
    for (const r of G.ropes) {
      if (!r.alive || r.fire) continue;
      if (r.b === o.id || r.a === o.id) { igniteRope(G, r); continue; }
      const e = ropeEnds(r), bb = o.body.bounds;
      for (let i = 0; i <= 12; i++) {
        const x = e[0] + (e[2] - e[0]) * i / 12, y = e[1] + (e[3] - e[1]) * i / 12;
        if (x > bb.min.x - 10 && x < bb.max.x + 10 && y > bb.min.y - 10 && y < bb.max.y + 10) { igniteRope(G, r); break; }
      }
    }
  }
  for (const r of G.ropes) {
    if (!r.alive || !r.fire) continue;
    r.fire += dt;
    if (r.fire > 1.1) {
      cutRope(G, r);
      // yanan ip bağlı olduğu yanıcı nesneyi tutuşturur
      for (const id of [r.a, r.b]) { const o = typeof id === 'string' && G.byId[id]; if (o && o.alive && (o.t === 'wood' || o.t === 'balloon')) ignite(G, o); }
    }
  }
  for (const o of G.objs) if (o.alive && o.t === 'barrel' && o.fuse > 0 && !o.fire) { o.fuse += dt; if (o.fuse > 0.6) explode(G, o); }

  // dünyanın dışına düşenler
  for (const o of G.objs) {
    if (!o.alive || !o.body) continue;
    const p = o.body.position;
    if (p.y > DH + 120 || p.x < -200 || p.x > DW + 200 || p.y < (o.t === 'egg' || o.t === 'bird' ? -120 : -400)) {
      if (o.t === 'egg') hurt(G, o, 'Yumurta kayboldu');
      else if (o.t === 'bird') hurt(G, o, 'Kuş düştü');
      else if (o.t === 'blob') kill(G, o);
      else remove(G, o);
    }
  }

  // kazanma
  const L = G.level;
  if (G.state === 'play') {
    let goalOk = true;
    if (L.goal === 'egg' || L.goal === 'both') {
      const eggs = G.objs.filter((o) => o.t === 'egg');
      goalOk = eggs.length > 0 && eggs.every((e) => e.alive && G.basket && inBasket(G.basket, e.body) && speedOf(e.body) < 1.5);
    }
    if (L.goal === 'blobs' || L.goal === 'both') goalOk = goalOk && !G.objs.some((o) => o.t === 'blob' && o.alive);
    G.winT = goalOk ? G.winT + dt : 0;
    if (G.winT > 0.6) { G.state = 'win'; G.events.push('win'); }
  }
  // her şey durduysa ve araç kalmadıysa kayıp
  if (G.state === 'play') {
    const moving = G.objs.some((o) => o.alive && o.body && !o.body.isStatic && speedOf(o.body) > 0.25) || G.objs.some((o) => o.alive && (o.fire > 0 || o.fuse > 0)) || G.ropes.some((r) => r.alive && r.fire);
    const left = G.tools.match + G.tools.cut + G.tools.pull;
    G.settle = moving ? 0 : G.settle + dt;
    if (!left && G.settle > 2.2 && G.used > 0) { G.state = 'fail'; G.reason = 'Araç kalmadı'; G.events.push('fail'); }
  }
  tickFx(G, dt);
}
// ip: sadece çeker, itmez (hareketten sonra boyu aşan uçları geri çeker)
function solveRopes(G) {
  for (let it = 0; it < 4; it++) for (const r of G.ropes) {
    if (!r.alive) continue;
    const c = r.c, e = ropeEnds(r), dx = e[2] - e[0], dy = e[3] - e[1], d = Math.hypot(dx, dy);
    if (d <= r.len) continue;
    const nx = dx / d, ny = dy / d, ex = d - r.len;
    const A = c.bodyA && !c.bodyA.isStatic ? c.bodyA : null, Bb = c.bodyB.isStatic ? null : c.bodyB;
    const wa = A ? A.inverseMass : 0, wb = Bb ? Bb.inverseMass : 0, ws = wa + wb; if (!ws) continue;
    if (A) { Body.setPosition(A, { x: A.position.x + nx * ex * wa / ws, y: A.position.y + ny * ex * wa / ws }); }
    if (Bb) { Body.setPosition(Bb, { x: Bb.position.x - nx * ex * wb / ws, y: Bb.position.y - ny * ex * wb / ws }); }
    const va = A ? A.velocity : { x: 0, y: 0 }, vb = Bb ? Bb.velocity : { x: 0, y: 0 };
    const rel = (vb.x - va.x) * nx + (vb.y - va.y) * ny;
    if (rel > 0) {
      if (A) Body.setVelocity(A, { x: va.x + nx * rel * wa / ws, y: va.y + ny * rel * wa / ws });
      if (Bb) Body.setVelocity(Bb, { x: vb.x - nx * rel * wb / ws, y: vb.y - ny * rel * wb / ws });
    }
  }
}
function inBasket(bk, b) { const p = b.position; return p.x > bk.x - bk.w / 2 + 4 && p.x < bk.x + bk.w / 2 - 4 && p.y > bk.y - bk.h / 2 - 10 && p.y < bk.y + bk.h / 2; }
function tickFx(G, dt) { for (const f of G.fx) f.t += dt; G.fx = G.fx.filter((f) => f.t < 1.6); if (G.shake) G.shake = Math.max(0, G.shake - dt); }

export function stars(G) { const par = G.level.par || 1; return G.used <= par ? 3 : G.used <= par + 1 ? 2 : 1; }
