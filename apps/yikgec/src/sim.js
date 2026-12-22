// Yıkım fiziği (Box2D / planck). Çizimden bağımsız: test robotu da aynı kodu kullanır.
import { World, Vec2, Box, Polygon, Edge } from 'planck';

export const DT = 1 / 60;
// brk: tek darbede kırılma eşiği, blast: patlamadan etkilenme çarpanı
export const MAT = {
  wood:  { dens: 0.6, fr: 0.7, brk: 22, blast: 1.15 },
  brick: { dens: 1.0, fr: 0.8, brk: 40, blast: 1 },
  conc:  { dens: 1.5, fr: 0.8, brk: 95, blast: 0.62 },
  steel: { dens: 1.7, fr: 0.6, brk: 1e9, blast: 0 },
  panel: { dens: 0.3, fr: 0.5, brk: 5, blast: 1.2 },
  roof:  { dens: 0.4, fr: 0.7, brk: 26, blast: 1 },
  tank:  { dens: 1.3, fr: 0.6, brk: 75, blast: 1 },
};
export const BOMB = {
  dyn:   { cut: 0.95, push: 2.4, power: 5 },
  timed: { cut: 0.75, push: 4.6, power: 15 },
};

export class Sim {
  constructor(level) {
    this.level = level;
    this.world = new World({ gravity: Vec2(0, -11), allowSleep: true });
    this.blocks = []; this.bombs = []; this.neighbors = []; this.debris = [];
    this.events = []; this.t = 0; this.live = false; this.queue = new Set(); this.calm = 0; this.done = false;
    this.ground = this.world.createBody();
    this.ground.createFixture(Edge(Vec2(-90, 0), Vec2(90, 0)), { friction: 0.9, filterCategoryBits: 1 });
    for (const d of level.blocks) this.addBlock(d);
    for (const n of level.neighbors || []) this.addNeighbor(n);
    this.world.on('post-solve', (c, imp) => this.onImpulse(c, imp));
    for (let i = 0; i < 40; i++) this.world.step(DT, 10, 6);
    for (const b of this.blocks) this.snap(b);
    this.startH = this.height();
  }
  addBlock(d) {
    const m = MAT[d.m];
    const body = this.world.createBody({ type: 'dynamic', position: Vec2(d.x, d.y), angularDamping: 0.15 });
    const shape = d.poly ? Polygon(d.poly.map((p) => Vec2(p[0], p[1]))) : Box(d.w / 2, d.h / 2);
    body.createFixture(shape, { density: m.dens, friction: m.fr, restitution: 0.02, filterCategoryBits: 2, filterMaskBits: 7 });
    const b = { ...d, body, mat: m, hit: 0, px: d.x, py: d.y, pa: 0 };
    body.setUserData(b); this.blocks.push(b); return b;
  }
  addNeighbor(d) {
    const body = this.world.createBody({ position: Vec2(d.x, 0) });
    const n = { ...d, body, hurt: 0, neighbor: true };
    body.createFixture(Box(d.w / 2, d.h / 2, Vec2(0, d.h / 2)), { friction: 0.6, filterCategoryBits: 4 });
    body.setUserData(n); this.neighbors.push(n);
  }
  snap(b) { const p = b.body.getPosition(); b.px = p.x; b.py = p.y; b.pa = b.body.getAngle(); }
  onImpulse(c, imp) {
    if (!this.live) return;
    let s = 0; for (const v of imp.normalImpulses) s += v || 0;
    if (s < 2) return;
    const a = c.getFixtureA().getBody().getUserData(), b = c.getFixtureB().getBody().getUserData();
    for (const o of [a, b]) {
      if (!o) continue;
      if (o.neighbor) { if (s > 3 && !o.broken) { o.hurt += s; if (o.hurt > (o.hp || 14)) { o.broken = true; this.events.push({ k: 'neighbor', n: o }); } else this.events.push({ k: 'nhit', n: o }); } continue; }
      if (o.mat && s > o.mat.brk) this.queue.add(o); else if (o.mat && s > o.mat.brk * 0.5) o.hit = 1;
    }
    if (s > 7) this.events.push({ k: 'thud', s, x: (a?.body || b.body).getPosition().x, y: Math.max(0, Math.min(a?.body?.getPosition().y ?? 99, b?.body?.getPosition().y ?? 99)), });
  }
  // en yakın blok: bomba yapıştırmak için
  blockAt(x, y, max = 0.9) {
    let best = null, bd = max;
    for (const b of this.blocks) { const d = distTo(b, x, y); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  affected(type, x, y) { const c = BOMB[type].cut; return this.blocks.filter((b) => distTo(b, x, y) < c * b.mat.blast); }
  place(type, x, y, delay = 0) {
    const b = this.blockAt(x, y); if (!b) return null;
    const l = b.body.getLocalPoint(Vec2(x, y));
    const bomb = { type, x, y, delay, on: b, lx: l.x, ly: l.y, vy: 0, dead: false };
    this.bombs.push(bomb); return bomb;
  }
  detonate() { this.live = true; this.t = 0; }
  step() {
    for (const b of this.blocks) this.snap(b);
    for (const d of this.debris) this.snap(d);
    if (this.live) {
      for (const m of this.bombs) {
        if (m.dead) continue;
        if (m.on && !m.on.gone) { const p = m.on.body.getWorldPoint(Vec2(m.lx, m.ly)); m.x = p.x; m.y = p.y; }
        else { m.vy -= 11 * DT; m.y = Math.max(0.2, m.y + m.vy * DT); }
        if (this.t >= m.delay) this.explode(m);
      }
    }
    this.world.step(DT, 10, 6);
    if (this.queue.size) { for (const b of this.queue) if (!b.gone) this.shatter(b, 0); this.queue.clear(); }
    if (!this.live) return;
    this.t += DT;
    if (this.debris.length) this.debris = this.debris.filter((d) => { d.life -= DT; if (d.life <= 0) { this.world.destroyBody(d.body); return false; } return true; });
    let vmax = 0;
    for (const b of this.blocks) { if (!b.body.isAwake()) continue; const v = b.body.getLinearVelocity(); vmax = Math.max(vmax, Math.abs(v.x) + Math.abs(v.y), Math.abs(b.body.getAngularVelocity())); }
    this.calm = vmax < 0.25 ? this.calm + DT : 0;
    if (this.bombs.every((m) => m.dead) && (this.calm > 0.7 || this.t > 14)) this.done = true;
  }
  explode(m) {
    m.dead = true; const B = BOMB[m.type];
    this.events.push({ k: 'boom', type: m.type, x: m.x, y: m.y });
    for (const b of [...this.blocks]) {
      const d = distTo(b, m.x, m.y);
      if (d < B.cut * b.mat.blast) { this.shatter(b, 1, m); continue; }
      if (d < B.push) {
        const p = b.body.getPosition(); let dx = p.x - m.x, dy = p.y - m.y; const l = Math.hypot(dx, dy) || 1;
        const f = B.power * (1 - d / B.push), mass = b.body.getMass(), k = Math.min(f, mass * 9);
        b.body.applyLinearImpulse(Vec2((dx / l) * k, (dy / l) * k * 0.7), p, true);
        if (b.m === 'panel' && d < B.push * 0.45) this.shatter(b, 1, m);
      }
    }
    for (const n of this.neighbors) {
      const dx = Math.max(Math.abs(m.x - n.x) - n.w / 2, 0), dy = Math.max(m.y - n.h, 0);
      if (Math.hypot(dx, dy) < B.cut && !n.broken) { n.broken = true; this.events.push({ k: 'neighbor', n }); }
    }
  }
  shatter(b, blast, m) {
    if (b.gone) return; b.gone = true;
    const p = b.body.getPosition(), v = b.body.getLinearVelocity(), a = b.body.getAngle();
    this.blocks.splice(this.blocks.indexOf(b), 1);
    this.events.push({ k: 'break', m: b.m, c: b.c, x: p.x, y: p.y, a, w: b.w, h: b.h, blast });
    // görsel moloz: yalnızca zemine ve komşuya çarpar, bulmacayı bozmaz
    const n = b.m === 'panel' ? 2 : 4;
    if (this.visual) for (let i = 0; i < n && this.debris.length < 70; i++) {
      const long = b.w > b.h, off = ((i + 0.5) / n - 0.5) * (long ? b.w : b.h), ca = Math.cos(a), sa = Math.sin(a);
      const ox = long ? off * ca : -off * sa, oy = long ? off * sa : off * ca, s = 0.22 + Math.random() * 0.22;
      const body = this.world.createBody({ type: 'dynamic', position: Vec2(p.x + ox, p.y + oy), angle: Math.random() * 6 });
      body.createFixture(Box(s, s * 0.7), { density: 0.4, friction: 0.7, restitution: 0.25, filterCategoryBits: 8, filterMaskBits: 5 });
      let vx = v.x + (Math.random() - 0.5) * 3, vy = v.y + Math.random() * 2;
      if (blast && m) { const dx = p.x + ox - m.x, dy = p.y + oy - m.y + 0.4, l = Math.hypot(dx, dy) || 1; vx += (dx / l) * (6 + Math.random() * 7); vy += (dy / l) * 7 + 3; }
      body.setLinearVelocity(Vec2(vx, vy)); body.setAngularVelocity((Math.random() - 0.5) * 16);
      this.debris.push({ body, w: s * 2, h: s * 1.4, m: b.m, c: b.c, life: 3 + Math.random() * 2.5, px: p.x + ox, py: p.y + oy, pa: 0 });
    }
    this.world.destroyBody(b.body);
  }
  height() {
    let h = 0;
    for (const b of this.blocks) {
      const f = b.body.getFixtureList(), bb = f.getAABB(0); if (bb.upperBound.y > h) h = bb.upperBound.y;
    }
    return h;
  }
  result() {
    const h = this.height(), pass = h <= this.level.line, L = this.level;
    const s2 = pass && this.bombs.length <= L.par;
    const s3 = pass && (L.neighbors?.length ? this.neighbors.every((n) => !n.broken) : h <= L.gold);
    return { h, pass, stars: pass ? 1 + s2 + s3 : 0, s2, s3 };
  }
}
function distTo(b, x, y) {
  const l = b.body.getLocalPoint(Vec2(x, y));
  const dx = Math.max(Math.abs(l.x) - b.w / 2, 0), dy = Math.max(Math.abs(l.y) - b.h / 2, 0);
  return Math.hypot(dx, dy);
}
