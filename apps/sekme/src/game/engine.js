import * as D from './draw.js';
import { beep, FX } from './sfx.js';

const VH = 720;
const PW = 28, PHT = 92;
const GRAV = 2300, RUN = 310, JUMP = 830;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

export const UPGRADES = [
  { id: 'bounce', name: 'Seken çekirdek', desc: 'Mermi duvardan 1 kez daha seker', costs: [150, 400, 900], icon: 'rico' },
  { id: 'mag', name: 'Geniş şarjör', desc: '+2 mermi', costs: [100, 250, 500], icon: 'mag' },
  { id: 'reload', name: 'Hızlı dolum', desc: 'Şarjör daha çabuk dolar', costs: [100, 300, 600], icon: 'reload' },
  { id: 'hp', name: 'Zırh yeleği', desc: '+1 can', costs: [250, 700], icon: 'hp' },
  { id: 'dmg', name: 'Ağır mermi', desc: 'Patron ve kalkanlara daha çok hasar', costs: [300, 800], icon: 'dmg' },
  { id: 'pierce', name: 'Delici uç', desc: 'Mermi bir hedefi delip geçer', costs: [1200], icon: 'pierce' },
  { id: 'hook', name: 'Kanca halat', desc: 'Yükseğe tutun, çatıdan çatıya geç. Seviye: menzil ve hız', costs: [0, 350, 800], gadget: true, icon: 'hook' },
  { id: 'smoke', name: 'Duman bombası', desc: 'Kameraları ve muhafızları kör eder. Seviye: +1 bomba', costs: [0, 300, 700], gadget: true, icon: 'smoke' },
  { id: 'yay', name: 'Sessiz yay', desc: 'Sesi yok, tek okla bayıltır. Seviye: daha hızlı gerer', costs: [0, 300, 700], gadget: true, icon: 'yay' },
  { id: 'sniper', name: 'Dürbünlü tüfek', desc: 'Uzaktan, delip geçen atış. Seviye: +1 mermi', costs: [0, 450, 1000], gadget: true, icon: 'sniper' },
  { id: 'fist', name: 'Yakın dövüş', desc: 'Yumruk daha hızlı, patrona daha çok hasar', costs: [200, 600], icon: 'fist' },
  { id: 'slow', name: 'Ağır çekim', desc: 'Atlayış daha uzun sürer, bar daha çabuk dolar', costs: [250, 700], icon: 'slow' },
];
export function stats(up = {}) {
  const l = (k) => up[k] || 0;
  return { bounces: 2 + l('bounce'), dmg: 1 + l('dmg'), mag: 6 + 2 * l('mag'), reload: 1.2 - 0.25 * l('reload'), focusMax: 1, hp: 3 + l('hp'), pierce: l('pierce'),
    hook: l('hook'), hookRange: 470 + 70 * l('hook'), hookCd: 1.5 - 0.3 * Math.max(0, l('hook') - 1), smoke: l('smoke') ? l('smoke') : 0, yay: l('yay'), sniper: l('sniper'), fist: l('fist'), slow: l('slow') };
}

export const WEAPONS = {
  tabanca: { name: 'Tabanca', icon: '🔫' },
  yay: { name: 'Yay', icon: '🏹' },
  sniper: { name: 'Tüfek', icon: '🎯' },
};
export function wstat(id, st) {
  if (id === 'yay') return { mag: 1, reload: 0.6 - 0.12 * Math.max(0, st.yay - 1), v: 1350, b: 0, pierce: 0, dmg: 99, g: 900, cool: 0.2, silent: true };
  if (id === 'sniper') return { mag: 2 + st.sniper, reload: 2.0, v: 4200, b: 1, pierce: 2, dmg: 4 + st.dmg, cool: 0.9, loud: 1100 };
  return { mag: st.mag, reload: st.reload, v: 1900, b: st.bounces, pierce: st.pierce, dmg: st.dmg, cool: 0.3, loud: 650 };
}

// ---- geometri ----
export function rayBox(ox, oy, dx, dy, b) {
  let t0 = 0, t1 = Infinity, nx = 0, ny = 0;
  for (const ax of [0, 1]) {
    const o = ax ? oy : ox, d = ax ? dy : dx, mn = ax ? b.y : b.x, mx = ax ? b.y + b.h : b.x + b.w;
    if (Math.abs(d) < 1e-9) { if (o < mn || o > mx) return null; continue; }
    let ta = (mn - o) / d, tb = (mx - o) / d, sgn = -1;
    if (ta > tb) { const q = ta; ta = tb; tb = q; sgn = 1; }
    if (ta > t0) { t0 = ta; nx = ax ? 0 : sgn; ny = ax ? sgn : 0; }
    if (tb < t1) t1 = tb;
    if (t0 > t1) return null;
  }
  return { t: t0, nx, ny, inside: t0 === 0 };
}
const blocks = (s) => !(s.broken || (s.t === 'door' && s.open));

export class Engine {
  constructor(canvas, cb = {}) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.cb = cb;
    this.in = { l: 0, r: 0, jump: false, jumpHeld: false, fire: false, focus: false, ax: 0, ay: 0, reload: false, touchAim: false };
    this.t = 0; this.paused = false; this.sfx = true; this.L = null;
  }
  resize() { const r = this.cv.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1); this.cv.width = r.width * d; this.cv.height = r.height * d; this.W = this.cv.width; this.H = this.cv.height; this.vig = null; }
  snd(...a) { if (this.sfx) try { beep(...a); } catch (e) {} }

  load(def, save) {
    this.def = def; this.save = save; this.st = stats(save.up);
    const L = this.L = {
      w: def.w, solids: def.solids.map((s) => ({ ...s })), switches: (def.switches || []).map((s) => ({ ...s, on: false })),
      term: (def.terms || []).map((s) => ({ ...s, on: false })), barrels: (def.barrels || []).map((b) => ({ ...b, dead: false })),
      pickups: (def.pickups || []).map((p) => ({ ...p, got: false })), exit: def.exit, lock: def.lock || null,
    };
    const mk = (e) => ({ ...e, hp: e.k === 'boss' ? def.bossHp || 12 : e.k === 'turret' ? 3 : 1, face: e.face || -1, cd: 1 + Math.random(), tele: 0, alert: 0, dead: 0, t: Math.random() * 9, ox: e.x, oy: e.y, aim: 0, burst: 0, shielded: e.k === 'boss', sTimer: 0 });
    this.enemies = (def.enemies || []).map(mk);
    this.total = this.enemies.length;
    this.p = { x: def.start.x, y: def.start.y, vx: 0, vy: 0, hp: this.st.hp, on: false, face: 1, ammo: this.st.mag, rel: 0, inv: 0, safe: { x: def.start.x, y: def.start.y }, coyote: 0, shootT: 0, aim: 0, dead: false };
    this.bullets = []; this.eb = []; this.parts = []; this.rings = [];
    this.focus = this.st.focusMax; this.focusing = false;
    this.weps = (def.weapons || ['tabanca']).filter((w) => w === 'tabanca' || this.st[w]); if (!this.weps.length) this.weps = ['tabanca'];
    this.p.wi = 0; this.p.bag = {}; for (const w of this.weps) this.p.bag[w] = wstat(w, this.st).mag; this.p.ammo = this.p.bag[this.weps[0]];
    this.stuck = []; this.p.meleeCd = 0; this.p.punchT = 0; this.p.dodge = 0;
    this.stat = { kills: 0, rico: 0, hits: 0, shots: 0, time: 0, intel: [] };
    this.scale = 1; this.cx = def.start.x; this.zoom = 1; this.kc = 0; this.kcTarget = null; this.ts = 1;
    this.over = null; this.checks = (def.checks || []).map((c) => ({ ...c, on: false })); this.shake = 0; this.flash = 0; this.hints = def.hints || []; this.t = 0;
    this.cams = (def.cams || []).map((c) => ({ ...c, ang: c.a0, dead: 0, t: Math.random() * 6, hp: 1 }));
    this.clouds = []; this.smokeLeft = this.st.smoke; this.alarm = 0; this.seen = false; this.flashes = [];
    this.host = def.hostage ? { ...def.hostage, free: false } : null;
    this.radio = (def.radio || []).map((r) => ({ ...r, done: false }));
    this.stat.coins = 0; this.light = 0; this.lightT = 4 + Math.random() * 6; this.drops = null; this.p.hookCd = 0; this.p.hook = null;
    this.openDoors();
    this.resize();
  }
  fx(name, ...a) { if (this.sfx) try { FX[name](...a); } catch (e) {} }
  doorsFor(id) { return this.L.solids.filter((s) => s.t === 'door' && s.id === id); }
  openDoors() {}
  trigger(id) { for (const d of this.doorsFor(id)) { if (!d.open) { d.open = true; this.snd(300, 0.25, 'square', 0.12); this.addParts(d.x + d.w / 2, d.y + d.h / 2, 14, '#b02a3a', 260); } } this.shake = Math.max(this.shake, 6); }
  lockedOpen() {
    if (this.host && !this.host.free) return false;
    const k = this.L.lock; if (!k) return true;
    if (k === 'term') return this.L.term.every((t) => t.on);
    if (k === 'boss') return this.enemies.filter((e) => e.k === 'boss').every((e) => e.dead);
    if (k === 'all') return this.enemies.every((e) => e.dead);
    return true;
  }
  // ---- girdi → dünya ----
  toWorld(sx, sy) { const s = this.view(); return { x: this.cx + (sx - this.W / 2) / s, y: this.cy0 + (sy - this.H / 2) / s }; }
  view() { return (this.H / VH) * this.zoom; }

  // ---- çizim yardımcıları ----
  addParts(x, y, n, col, sp = 200, g = 600) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.3 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: 0.5 + Math.random() * 0.5, max: 1, col, g, r: 2 + Math.random() * 3 }); } }

  // ---- kural: ışın engeli ----
  los(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    for (const k of this.clouds) { const l2 = dx * dx + dy * dy || 1, tt = clamp(((k.x - x0) * dx + (k.y - y0) * dy) / l2, 0, 1); if (Math.hypot(x0 + dx * tt - k.x, y0 + dy * tt - k.y) < k.r * 0.85 && k.t < k.max - 0.6) return false; }
    for (const s of this.L.solids) { if (!blocks(s) || s.t === 'glass') continue; const h = rayBox(x0, y0, dx, dy, s); if (h && h.t > 0 && h.t < 1) return false; }
    return true;
  }
  // bir atışı simüle et (tahmin çizgisi / çözücü). Etkileşimsiz — yalnızca yol ve ilk vuruş.
  trace(x, y, ang, maxB, full = true) {
    let dx = Math.cos(ang), dy = Math.sin(ang), px = x, py = y, b = maxB, pts = [{ x: px, y: py }], hit = null, tot = 0, rico = 0;
    for (let it = 0; it < 12 && tot < 4200; it++) {
      let best = null, bk = null;
      const test = (box, kind, obj) => { const h = rayBox(px, py, dx, dy, box); if (h && h.t > 0.01 && (!best || h.t < best.t)) { best = h; bk = { kind, obj }; } };
      for (const s of this.L.solids) if (blocks(s)) test(s, 'solid', s);
      for (const e of this.enemies) if (!e.dead) test(this.ebox(e), 'enemy', e);
      for (const o of this.cams) if (!o.dead) test({ x: o.x - 16, y: o.y - 4, w: 32, h: 22 }, 'cam', o);
      for (const o of this.L.barrels) if (!o.dead) test({ x: o.x - 17, y: o.y - 46, w: 34, h: 46 }, 'barrel', o);
      for (const o of this.L.switches) if (!o.on) test({ x: o.x - 16, y: o.y - 16, w: 32, h: 32 }, 'switch', o);
      for (const o of this.L.term) if (!o.on) test({ x: o.x - 22, y: o.y - 40, w: 44, h: 40 }, 'term', o);
      if (!best) { pts.push({ x: px + dx * 3000, y: py + dy * 3000 }); break; }
      px += dx * best.t; py += dy * best.t; tot += best.t; pts.push({ x: px, y: py });
      if (bk.kind !== 'solid') { hit = { ...bk, rico }; break; }
      const s = bk.obj;
      if (s.t === 'wall' || s.t === 'metal' || s.t === 'door' || s.t === 'ground') { if (b <= 0 && s.t !== 'metal') { hit = { kind: 'end' }; break; } if (s.t !== 'metal') b--; rico++; const dot = dx * best.nx + dy * best.ny; dx -= 2 * dot * best.nx; dy -= 2 * dot * best.ny; px += dx * 0.5; py += dy * 0.5; if (rico > 8) break; }
      else { hit = { kind: 'solid', obj: s, rico }; break; }
      if (!full && rico >= 1) break;
    }
    return { pts, hit };
  }
  arc(x, y, a) {
    const W = wstat('yay', this.st); let vx = Math.cos(a) * W.v, vy = Math.sin(a) * W.v; const pts = [{ x, y }];
    for (let i = 0; i < 90; i++) { const dt = 0.016; vy += W.g * dt; const nx = x + vx * dt, ny = y + vy * dt; if (this.L.solids.some((s) => blocks(s) && nx > s.x && nx < s.x + s.w && ny > s.y && ny < s.y + s.h)) { pts.push({ x: nx, y: ny }); break; } x = nx; y = ny; if (i % 3 === 0) pts.push({ x, y }); if (y > VH + 50) break; }
    return pts;
  }
  ebox(e) {
    if (e.k === 'drone') return { x: e.x - 22, y: e.y - 14, w: 44, h: 28 };
    if (e.k === 'turret') return { x: e.x - 18, y: e.y - 16, w: 36, h: 32 };
    if (e.k === 'boss') return { x: e.x - 20, y: e.y - 124, w: 40, h: 124 };
    return { x: e.x - 14, y: e.y - 92, w: 28, h: 92 };
  }

  // ---- ana döngü ----
  step(rdt) {
    if (this.paused || !this.L || this.over) { this.render(); return; }
    rdt = Math.min(rdt, 0.05);
    const I = this.in, p = this.p;
    // odak
    const want = I.focus && !p.dead;
    this.focusing = want;
    
    let tsT = this.p.dodge > 0 ? 0.25 : want ? 0.3 : 1;
    if (this.kc > 0) { this.kc -= rdt; tsT = 0.12; this.zoom = lerp(this.zoom, 1.7, 0.1); } else this.zoom = lerp(this.zoom, want ? 1.12 : 1, 0.08);
    this.ts = lerp(this.ts, tsT, 0.25);
    const dt = rdt * this.ts;
    this.t += dt; this.stat.time += rdt;
    this.updatePlayer(dt, rdt);
    this.updateEnemies(dt);
    this.updateBullets(dt);
    this.updateExtras(dt, rdt);
    for (const q of this.parts) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    this.parts = this.parts.filter((q) => q.life > 0);
    this.rings = this.rings.filter((r) => (r.t += dt) < r.max);
    this.shake = Math.max(0, this.shake - rdt * 30); this.flash = Math.max(0, this.flash - rdt * 2);
    // pickups
    for (const o of this.L.pickups) if (!o.got && Math.abs(o.x - p.x) < 30 && Math.abs(o.y - (p.y - 20)) < 44) {
      o.got = true;
      if (o.k === 'heart') { p.hp = Math.min(this.st.hp, p.hp + 1); this.snd(660, 0.15, 'sine', 0.1); this.cb.toast && this.cb.toast('+1 can'); }
      else { this.stat.intel.push(o.id); this.stat.coins += 40; this.fx('pick'); this.cb.toast && this.cb.toast('Gizli belge +40 altın'); this.cb.intel && this.cb.intel(o.id); }
    }
    for (const k of this.checks) if (!k.on && p.x > k.x && !p.dead) { k.on = true; this.cp = { x: k.x, y: k.y }; this.cb.toast && this.cb.toast('Kontrol noktası'); this.snd(700, 0.12, 'triangle', 0.08); }
    // çıkış
    const ex = this.L.exit;
    if (!p.dead && this.lockedOpen() && p.x > ex.x && p.x < ex.x + ex.w && p.y > ex.y - 220 && p.y - PHT < ex.y + ex.h) this.finish(true);
    this.camera(rdt);
    this.render();
  }
  finish(win) {
    if (this.over) return;
    const allK = this.enemies.every((e) => e.dead);
    const s = { win, canResume: !!this.cp, kills: this.stat.kills, total: this.total, rico: this.stat.rico, time: this.stat.time, intel: [...this.stat.intel], dmg: this.dmgTaken || 0, stars: 0, seen: this.seen, coins: this.stat.coins };
    if (win) {
      const third = this.def.starRule === 'nodmg' ? !this.dmgTaken : !this.seen;
      s.stars = 1 + (this.stat.rico >= (this.def.needRico || 2) ? 1 : 0) + (third ? 1 : 0); s.allK = allK; s.third = third;
      s.coins += (this.def.reward || 150) + s.stars * 40;
    }
    this.over = s; this.fx(win ? 'win' : 'lose');
    setTimeout(() => this.cb.end && this.cb.end(s), win ? 600 : 900);
  }
  respawn() {
    if (!this.cp) return; const p = this.p; this.over = null; p.dead = false; p.hp = this.st.hp; p.x = this.cp.x; p.y = this.cp.y; p.vx = p.vy = 0; p.inv = 2; p.ammo = this.st.mag; p.rel = 0; this.eb = []; this.bullets = []; this.kc = 0; this.zoom = 1;
    for (const e of this.enemies) if (!e.dead) { e.alert = 0; e.tele = 0; e.cd = 1.5; }
    this.alarm = 0; this.p.hook = null;
  }
  revive() { const p = this.p; this.over = null; p.dead = false; p.hp = this.st.hp; p.inv = 3; p.ammo = this.st.mag; p.rel = 0; this.eb = []; this.kc = 0; this.zoom = 1; if (p.y > VH) { p.x = p.safe.x; p.y = p.safe.y; } for (const e of this.enemies) if (!e.dead) { e.tele = 0; e.cd = 2; } this.addParts(p.x, p.y - 40, 30, '#9fe8ff', 300); }
  hurt(n = 1, fromX) {
    const p = this.p; if (p.inv > 0 || p.dead || this.over) return;
    if (this.god) return;
    p.hp -= n; p.inv = 1.3; this.dmgTaken = (this.dmgTaken || 0) + n; this.shake = 14; this.flash = 1; this.fx('hurt');
    if (fromX != null) { p.vx = (p.x > fromX ? 1 : -1) * 260; p.vy = -300; }
    this.addParts(p.x, p.y - 30, 14, '#ffffff', 260);
    if (p.hp <= 0) { p.dead = 0.001; this.finish(false); }
  }
  collide(b, s) { return b.x < s.x + s.w && b.x + b.w > s.x && b.y < s.y + s.h && b.y + b.h > s.y; }
  updatePlayer(dt, rdt) {
    const p = this.p, I = this.in;
    if (p.dead) { p.dead += rdt; return; }
    p.inv = Math.max(0, p.inv - dt); p.shootT = Math.max(0, p.shootT - dt);
    const mv = (I.r - I.l);
    const tv = mv * RUN; if (!p.hook && !(p.dodge > 0 && !p.on)) p.vx = lerp(p.vx, tv, p.on ? 0.3 : 0.14);
    if (Math.abs(mv) > 0.1) p.run = true; else p.run = false;
    p.hookCd = Math.max(0, (p.hookCd || 0) - dt);
    if (I.hook) { I.hook = false; this.tryHook(); }
    if (I.smoke) { I.smoke = false; this.throwSmoke(); }
    if (I.swap) { I.swap = false; this.swapWeapon(); }
    if (I.melee) { I.melee = false; this.meleeHit(); }
    if (I.dodge) { I.dodge = false; this.startDodge(mv); }
    p.meleeCd = Math.max(0, p.meleeCd - dt); p.punchT = Math.max(0, p.punchT - dt);
    this.focus = Math.min(this.st.focusMax, this.focus + rdt * (0.035 + 0.02 * this.st.slow));
    if (p.dodge > 0) { p.dodge -= rdt; if ((p.on && p.dodge < 0.75 + 0.3 * this.st.slow) || p.dodge <= 0) { p.dodge = 0; this.fx('land'); } }
    const wasOn = p.on, vy0 = p.vy;
    if (p.hook) {
      const h = p.hook, dx = h.x - p.x, dy = (h.y + (h.top ? -4 : 70)) - p.y, d = Math.hypot(dx, dy); h.t += dt;
      if (d < 46 || h.t > 1.1 || I.jump) { p.hook = null; p.vy = h.top ? -560 : -380; p.vx = clamp(dx * 3, -360, 360); I.jump = false; this.fx('latch'); }
      else { p.vx = (dx / d) * 1150; p.vy = (dy / d) * 1150; }
    } else p.vy += GRAV * dt;
    p.coyote = p.on ? 0.1 : Math.max(0, p.coyote - dt);
    if (I.jump) { I.jump = false; if (p.coyote > 0) { p.vy = -JUMP; p.on = false; p.coyote = 0; this.fx('jump'); } }
    if (!I.jumpHeld && p.vy < -300) p.vy += 3500 * dt;
    // x
    p.x += p.vx * dt;
    let bx = { x: p.x - PW / 2, y: p.y - PHT, w: PW, h: PHT };
    for (const s of this.L.solids) if (blocks(s) && this.collide(bx, s)) { if (p.vx > 0) p.x = s.x - PW / 2 - 0.01; else if (p.vx < 0) p.x = s.x + s.w + PW / 2 + 0.01; p.vx = 0; bx.x = p.x - PW / 2; }
    p.x = clamp(p.x, PW / 2, this.L.w - PW / 2);
    p.y += p.vy * dt; p.on = false;
    bx = { x: p.x - PW / 2, y: p.y - PHT, w: PW, h: PHT };
    for (const s of this.L.solids) if (blocks(s) && this.collide(bx, s)) { if (p.vy > 0) { p.y = s.y; p.on = true; p.safe = { x: p.x, y: p.y }; } else { p.y = s.y + s.h + PHT; if (p.hook) p.hook = null; } p.vy = 0; bx.y = p.y - PHT; }
    if (p.on && !wasOn && vy0 > 500) { this.addParts(p.x, p.y - 2, 8, 'rgba(200,200,220,.7)', 120, 200); this.fx('land'); }
    if (p.on && p.run) { p.stepT = (p.stepT || 0) - dt; if (p.stepT <= 0) { p.stepT = 0.28; this.fx('step'); } }
    if (p.y > VH + 260) { this.hurt(1); if (!p.dead) { p.x = p.safe.x - 40 * p.face; p.y = p.safe.y - 2; p.vx = p.vy = 0; } }
    // nişan / ateş
    const w = this.toWorld(I.ax, I.ay);
    p.aim = Math.atan2(w.y - (p.y - 62), w.x - (p.x + 2 * p.face));
    if (Math.cos(p.aim) !== 0) p.face = Math.cos(p.aim) >= 0 ? 1 : -1; else if (mv) p.face = mv > 0 ? 1 : -1;
    const W = this.W0 = wstat(this.weps[p.wi], this.st);
    if (p.rel > 0) { p.rel -= dt; if (p.rel <= 0) { p.ammo = W.mag; this.snd(700, 0.08, 'square', 0.06); } }
    if (I.reload && p.rel <= 0 && p.ammo < W.mag) { p.rel = W.reload; this.snd(260, 0.1, 'square', 0.06); }
    I.reload = false;
    if (I.fire) { I.fire = false; this.shoot(); }
  }
  muzzle(p, a) {
    const sx = p.x + 2 * p.face, sy = p.y - 62, dx = Math.cos(a) * 46, dy = Math.sin(a) * 46;
    for (const s of this.L.solids) { if (!blocks(s)) continue; const h = rayBox(sx, sy, dx, dy, s); if (h && h.t < 1) return { x: sx, y: sy }; }
    return { x: sx + dx, y: sy + dy };
  }
  shoot() {
    const p = this.p; if (p.rel > 0 || p.dead || this.t < (p.nextShot || 0)) return;
    const id = this.weps[p.wi], W = wstat(id, this.st);
    p.nextShot = this.t + (p.dodge > 0 && id === 'tabanca' ? 0.12 : W.cool);
    if (p.ammo <= 0) { p.rel = W.reload; return; }
    p.ammo--; this.stat.shots++; p.shootT = 0.1;
    const a = p.aim, m = this.muzzle(p, a), ox = m.x, oy = m.y;
    this.bullets.push({ x: ox, y: oy, dx: Math.cos(a), dy: Math.sin(a), v: W.v, b: W.b, rico: 0, pierce: W.pierce, dmg: W.dmg, g: W.g || 0, arrow: id === 'yay', heavy: id === 'sniper', life: id === 'sniper' ? 1.2 : 3, trail: [{ x: ox, y: oy }], metal: 0 });
    if (id === 'yay') { this.fx('whoosh'); }
    else {
      this.fx('shot'); if (id === 'sniper') { this.fx('boom'); this.shake = 10; p.vx -= Math.cos(a) * 160; }
      this.flashes.push({ x: ox, y: oy, a, t: 0 });
      this.parts.push({ x: p.x + 4 * p.face, y: p.y - 60, vx: -p.face * (80 + Math.random() * 60), vy: -220, life: 0.7, max: 1, col: '#e8c060', g: 1200, r: 2 });
      for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < W.loud) { if (e.alert <= 0 && e.k !== 'turret') this.fx('spot'); e.alert = Math.max(e.alert, 2.5); }
    }
    if (p.ammo <= 0) p.rel = W.reload;
  }
  swapWeapon() {
    const p = this.p; if (this.weps.length < 2 || p.dead) return;
    p.bag[this.weps[p.wi]] = p.rel > 0 ? 0 : p.ammo;
    p.wi = (p.wi + 1) % this.weps.length; const id = this.weps[p.wi], W = wstat(id, this.st);
    p.ammo = p.bag[id]; p.rel = p.ammo <= 0 ? W.reload : 0; this.fx('reload');
    this.cb.toast && this.cb.toast(WEAPONS[id].name);
  }
  meleeHit() {
    const p = this.p; if (p.dead || p.meleeCd > 0 || p.hook) return;
    p.meleeCd = 0.5 - 0.1 * this.st.fist; p.punchT = 0.22; this.fx('whoosh');
    let best = null, bd = 1e9;
    for (const e of this.enemies) { if (e.dead || e.k === 'drone' || e.k === 'turret') continue; const dx = e.x - p.x, dy = e.y - p.y; if (Math.abs(dx) < 95 && Math.abs(dy) < 80 && Math.abs(dx) < bd) { bd = Math.abs(dx); best = e; } }
    if (!best) return;
    p.face = best.x >= p.x ? 1 : -1; p.aim = p.face > 0 ? 0 : Math.PI;
    this.fx('hit'); this.shake = 12; this.addParts(best.x - p.face * 10, best.y - 60, 12, '#ffffff', 300);
    best.hit = 0.15; best.x += p.face * 26;
    if (best.k === 'boss') {
      if (best.shielded) { p.vx = -p.face * 420; p.vy = -260; this.cb.toast && this.cb.toast('Kalkan! Önce terminali vur'); return; }
      best.hp -= 1 + this.st.fist; this.cb.toast && this.cb.toast('YUMRUK!'); if (best.hp <= 0) this.killEnemy(best, 0); return;
    }
    const behind = best.face === p.face;
    this.killEnemy(best, 0); this.stat.coins += 10; this.kc = 0.45; this.kcTarget = { x: best.x, y: best.y - 40 };
    this.cb.toast && this.cb.toast(behind ? 'SESSİZ ETKİSİZLEŞTİRME' : 'NAKAVT!');
  }
  startDodge(mv) {
    const p = this.p; if (p.dead || p.hook || p.dodge > 0) return;
    if (this.focus < 0.5) { this.cb.toast && this.cb.toast('Ağır çekim barı dolmadı'); return; }
    this.focus -= 0.5; const dir = mv ? Math.sign(mv) : p.face;
    p.dodge = 1.3 + 0.3 * this.st.slow; p.dodgeDir = dir; p.vx = dir * 720; p.vy = -460; p.on = false; p.coyote = 0;
    this.fx('whoosh'); this.fx('heart'); this.flash = 0.25;
  }
  killEnemy(e, rico, fromBullet) {
    if (e.dead) return;
    e.dead = 0.001; this.stat.kills++; if (rico > 0) this.stat.rico++;
    this.addParts(e.x, e.y - 40, 14, '#fff2b0', 260); this.fx('ko'); this.stat.coins += rico ? 15 : 6;
    this.focus = Math.min(this.st.focusMax, this.focus + (rico ? 0.3 : 0.12));
    const last = this.enemies.every((q) => q.dead);
    if ((rico > 0 || last || e.k === 'boss') && !this.over) { this.kc = e.k === 'boss' ? 1.4 : 0.85; this.kcTarget = { x: e.x, y: e.y - 30 }; if (rico > 0) this.cb.toast && this.cb.toast('SEKME VURUŞU!'); }
    if (e.k === 'boss') { this.shake = 24; this.addParts(e.x, e.y - 40, 60, '#ffd27a', 500); }
  }
  explode(o) {
    if (o.dead) return; o.dead = true; const r = 170;
    this.rings.push({ x: o.x, y: o.y - 22, t: 0, max: 0.5, r }); this.shake = 20; this.addParts(o.x, o.y - 22, 40, '#ffb347', 450); this.addParts(o.x, o.y - 40, 16, 'rgba(90,90,100,.7)', 160, -60); this.fx('boom'); this.light = Math.max(this.light, 0.6);
    for (const k of this.cams) if (!k.dead && Math.hypot(k.x - o.x, k.y - o.y) < r) { k.dead = 0.001; }
    for (const e of this.enemies) if (!e.dead && Math.hypot(e.x - o.x, e.y - 30 - o.y) < r) { e.hp = 0; this.killEnemy(e, 1, true); }
    for (const q of this.L.barrels) if (!q.dead && q !== o && Math.hypot(q.x - o.x, q.y - o.y) < r) setTimeout(() => this.explode(q), 120);
    for (const s of this.L.solids) if (s.t === 'glass' && !s.broken && Math.hypot(s.x + s.w / 2 - o.x, s.y + s.h / 2 - o.y) < r + 60) s.broken = true;
    const p = this.p; if (Math.hypot(p.x - o.x, p.y - 30 - o.y) < r * 0.9) this.hurt(1, o.x);
  }
  updateBullets(dt) {
    for (const b of this.bullets) {
      if (b.g) { const vx = b.dx * b.v, vy = b.dy * b.v + b.g * dt; b.v = Math.hypot(vx, vy); b.dx = vx / b.v; b.dy = vy / b.v; b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 8) b.trail.shift(); }
      let rem = b.v * dt; b.life -= dt;
      for (let g = 0; g < 10 && rem > 0 && !b.dead; g++) {
        let best = null, bk = null;
        const test = (box, kind, obj) => { const h = rayBox(b.x, b.y, b.dx, b.dy, box); if (h && h.t >= 0 && h.t <= rem && (!best || h.t < best.t) && !(b.ign && b.ign === obj)) { best = h; bk = { kind, obj }; } };
        for (const s of this.L.solids) if (blocks(s)) test(s, 'solid', s);
        for (const e of this.enemies) if (!e.dead) test(this.ebox(e), 'enemy', e);
        for (const o of this.cams) if (!o.dead) test({ x: o.x - 16, y: o.y - 4, w: 32, h: 22 }, 'cam', o);
        if (b.rico > 0 && !this.p.dead) test({ x: this.p.x - 14, y: this.p.y - PHT, w: 28, h: PHT }, 'player', this.p);
        for (const o of this.L.barrels) if (!o.dead) test({ x: o.x - 17, y: o.y - 46, w: 34, h: 46 }, 'barrel', o);
        for (const o of this.L.switches) if (!o.on) test({ x: o.x - 16, y: o.y - 16, w: 32, h: 32 }, 'switch', o);
        for (const o of this.L.term) if (!o.on) test({ x: o.x - 22, y: o.y - 40, w: 44, h: 40 }, 'term', o);
        if (!best) { b.x += b.dx * rem; b.y += b.dy * rem; break; }
        b.x += b.dx * best.t; b.y += b.dy * best.t; rem -= best.t; b.trail.push({ x: b.x, y: b.y });
        const { kind, obj } = bk;
        if (kind === 'solid' && b.arrow && obj.t !== 'glass') { b.dead = true; this.stuck.push({ x: b.x, y: b.y, a: Math.atan2(b.dy, b.dx) }); if (this.stuck.length > 30) this.stuck.shift(); this.snd(180, 0.05, 'triangle', 0.08); continue; }
        if (kind === 'solid') {
          if (obj.t === 'glass') { obj.broken = true; for (let i = 0; i < 26; i++) this.parts.push({ x: obj.x + Math.random() * obj.w, y: obj.y + Math.random() * obj.h, vx: b.dx * (100 + Math.random() * 200) + (Math.random() - 0.5) * 120, vy: -Math.random() * 200, life: 0.9 + Math.random() * 0.6, max: 1, col: 'rgba(190,235,255,.9)', g: 1400, r: 2 + Math.random() * 3, shard: 1 }); this.fx('glass'); if (b.pierce > 0) { b.pierce--; b.x += b.dx * 2; b.y += b.dy * 2; continue; } b.dead = true; }
          else if (obj.t === 'crate') { this.addParts(b.x, b.y, 8, '#9a6b3a', 180); b.dead = true; this.snd(200, 0.05, 'square', 0.06); }
          else {
            if (obj.t !== 'metal') { if (b.b <= 0) { b.dead = true; this.addParts(b.x, b.y, 6, '#ffd27a', 180); continue; } b.b--; }
            b.rico++; const dot = b.dx * best.nx + b.dy * best.ny; b.dx -= 2 * dot * best.nx; b.dy -= 2 * dot * best.ny; b.x += best.nx * 0.5; b.y += best.ny * 0.5;
            this.addParts(b.x, b.y, 7, '#ffe08a', 260, 300); this.fx('rico', b.rico); this.flashes.push({ x: b.x, y: b.y, a: 0, t: 0, small: 1 }); if (b.rico > 9) b.dead = true;
          }
        } else if (kind === 'enemy') {
          const e = obj;
          if (e.k === 'shield' && b.dx * e.face < 0 && ((best.nx !== 0) || true) && Math.abs(best.nx) > 0.5 && best.nx * e.face > 0) { b.rico++; b.dx = -b.dx; b.x += best.nx * 1; this.addParts(b.x, b.y, 8, '#cfe9ff', 240, 0); this.snd(1400, 0.08, 'triangle', 0.1); continue; }
          if (e.k === 'boss' && e.shielded) { b.dead = true; this.addParts(b.x, b.y, 10, '#cfe9ff', 260, 0); this.snd(1500, 0.06, 'triangle', 0.1); continue; }
          const eb0 = this.ebox(e); if (e.k !== 'drone' && e.k !== 'turret' && b.y < eb0.y + (e.k === 'boss' ? 32 : 24)) { if (e.k === 'boss') e.hp -= (b.arrow ? 2 : b.dmg || this.st.dmg) * 2; else e.hp = 0; this.cb.toast && this.cb.toast('KAFADAN!'); } else e.hp -= e.k === 'boss' && b.arrow ? 2 : (b.dmg || this.st.dmg); this.stat.hits++; this.addParts(b.x, b.y, 8, '#ffffff', 220); e.hit = 0.12;
          if (e.hp <= 0) this.killEnemy(e, b.rico, true); else this.snd(300, 0.05, 'square', 0.08);
          if (b.pierce > 0 && e.k !== 'boss') { b.pierce--; b.ign = e; b.x += b.dx * 3; b.y += b.dy * 3; continue; }
          b.dead = true;
        } else if (kind === 'player') { b.dead = true; const hs = b.y < this.p.y - 68; if (hs) { this.p.inv = 0; this.hurt(99); this.cb.toast && this.cb.toast('Kafadan! Kendi mermin'); } else { this.hurt(1, b.x - b.dx * 40); this.cb.toast && this.cb.toast('Kendi mermin!'); } }
        else if (kind === 'barrel') { this.explode(obj); b.dead = true; }
        else if (kind === 'cam') { obj.dead = 0.001; b.dead = true; this.addParts(b.x, b.y, 14, '#ffe08a', 260); this.fx('glass'); this.stat.coins += 5; this.cb.toast && this.cb.toast('Kamera kör edildi'); if (b.rico) this.stat.rico++; }
        else if (kind === 'switch') { obj.on = true; this.trigger(obj.id); if (b.rico) this.stat.rico += 0; b.dead = true; this.cb.toast && this.cb.toast('Anahtar çalıştı'); }
        else if (kind === 'term') {
          obj.on = true; b.dead = true; this.snd(900, 0.25, 'triangle', 0.14); this.addParts(obj.x, obj.y - 30, 18, '#7bff9a', 300);
          if (obj.id) this.trigger(obj.id);
          if (obj.boss) { for (const e of this.enemies) if (e.k === 'boss') { e.shielded = false; e.sTimer = 9; } this.cb.toast && this.cb.toast('Kalkan düştü! Şimdi vur!'); setTimeout(() => { obj.on = false; }, 9500); }
          else this.cb.toast && this.cb.toast('Ağ terminali çözüldü');
        }
      }
    }
    this.bullets = this.bullets.filter((b) => !b.dead && b.life > 0);
    // düşman mermileri
    for (const b of this.eb) {
      b.life -= dt; const st = b.v * dt, steps = Math.ceil(st / 12);
      for (let i = 0; i < steps; i++) {
        b.x += b.dx * st / steps; b.y += b.dy * st / steps;
        const pb = { x: this.p.x - PW / 2, y: this.p.y - PHT, w: PW, h: PHT };
        if (b.x > pb.x && b.x < pb.x + pb.w && b.y > pb.y && b.y < pb.y + pb.h) { b.dead = true; if (b.y < pb.y + 24) { this.p.inv = 0; this.hurt(99); this.cb.toast && this.cb.toast('Kafadan vuruldun'); } else this.hurt(1, b.x - b.dx * 40); break; }
        if (this.L.solids.some((s) => blocks(s) && b.x > s.x && b.x < s.x + s.w && b.y > s.y && b.y < s.y + s.h)) { b.dead = true; this.addParts(b.x, b.y, 4, '#ff9a7a', 120, 0); break; }
      }
    }
    this.eb = this.eb.filter((b) => !b.dead && b.life > 0);
  }
  fireEnemy(e, spd, ang, spread = 0) {
    const a = ang + (Math.random() - 0.5) * spread;
    this.eb.push({ x: e.x + Math.cos(a) * 26, y: e.gy + Math.sin(a) * 26, dx: Math.cos(a), dy: Math.sin(a), v: spd, life: 3 });
    this.snd(260, 0.06, 'square', 0.06);
  }
  updateEnemies(dt) {
    const p = this.p, px = p.x, py = p.y - 50;
    for (const e of this.enemies) {
      e.t += dt; e.hit = Math.max(0, (e.hit || 0) - dt);
      if (e.dead) { e.dead += dt; continue; }
      e.gy = e.k === 'drone' ? e.y : e.k === 'turret' ? e.y : e.k === 'boss' ? e.y - 80 : e.y - 62;
      const dx = px - e.x, dy = py - e.gy, dist = Math.hypot(dx, dy);
      const range = { guard: 720, sniper: 1400, shield: 680, drone: 760, turret: 860, boss: 1400 }[e.k];
      let sees = !p.dead && dist < range && this.los(e.x, e.gy, px, py) && (e.alert > 0 || dist < 190 || (dx > 0) === (e.face > 0) || e.k === 'drone' || e.k === 'turret' || e.k === 'boss');
      if (sees) { if (e.alert <= 0) { this.fx('spot'); this.seen = true; } e.alert = 5; }
      if (this.alarm > 0 && !p.dead && dist < 1100) e.alert = Math.max(e.alert, 1);
      else e.alert = Math.max(0, e.alert - dt);
      if (e.alert > 0 && !p.dead) e.face = dx >= 0 ? 1 : -1;
      else if (e.patrol) { e.x += e.face * 50 * dt; if (Math.abs(e.x - e.ox) > e.patrol) e.face *= -1; }
      e.aim = Math.atan2(dy, dx);
      e.cd -= dt;
      if (e.k === 'shield' && e.alert > 0 && dist > 220) { const nx = e.x + e.face * 70 * dt; const b = { x: nx - 14, y: e.y - 92, w: 28, h: 92 }; if (!this.L.solids.some((s) => blocks(s) && this.collide(b, s))) e.x = nx; }
      if (e.k === 'drone') { const tx = px - e.face * 0 + Math.sin(e.t) * 140, ty = e.oy + Math.sin(e.t * 1.3) * 30; e.x += clamp(tx - e.x, -1, 1) * Math.min(Math.abs(tx - e.x), 130) * dt * (e.alert > 0 ? 1.4 : 0); e.y = lerp(e.y, ty, 0.05); }
      if (e.k === 'boss') {
        if (e.sTimer > 0) { e.sTimer -= dt; if (e.sTimer <= 0) { e.shielded = true; this.cb.toast && this.cb.toast('Kalkan geri geldi — terminali tekrar vur'); } }
        if (e.alert > 0) { const tx = e.ox + Math.sin(e.t * 0.5) * (e.patrol || 260); e.x += clamp(tx - e.x, -1, 1) * 120 * dt; }
      }
      if (e.alert > 0 && !p.dead) {
        if (e.tele > 0) { e.tele -= dt; if (e.tele <= 0) {
          if (e.k === 'sniper') this.fireEnemy(e, 1500, e.aim, 0.02);
          else if (e.k === 'turret') { this.fireEnemy(e, 760, e.aim, 0.1); e.burst++; if (e.burst < 3) { e.tele = 0.18; } else { e.burst = 0; e.cd = 2.2; } }
          else if (e.k === 'boss') { const n2 = e.hp < (this.def.bossHp || 12) / 2 ? 2 : 1; for (let i = -n2; i <= n2; i++) this.fireEnemy(e, 720, e.aim + i * 0.17, 0.04); e.cd = n2 > 1 ? 1.2 : 1.5; }
          else this.fireEnemy(e, e.k === 'drone' ? 620 : 700, e.aim, 0.12);
          if (e.k !== 'turret') e.cd = { guard: 1.7, sniper: 3.2, shield: 2.2, drone: 2.2, boss: 1.5 }[e.k];
        } }
        else if (e.cd <= 0) e.tele = { guard: 0.6, sniper: 1.1, shield: 0.7, drone: 0.55, turret: 0.5, boss: 0.7 }[e.k];
      }
    }
  }
  // ---- kanca, duman, kamera, rehine, telsiz, hava ----
  tryHook() {
    const p = this.p; if (!this.st.hook || p.hookCd > 0 || p.dead || p.hook) return false;
    const sx = p.x, sy = p.y - 70, R = this.st.hookRange; let best = null, bs = -1e9;
    for (const s of this.L.solids) {
      if (!blocks(s) || s.t === 'glass') continue;
      const cands = [];
      if (s.y + s.h < sy - 60) cands.push({ x: clamp(p.x + p.face * 140, s.x + 6, s.x + s.w - 6), y: s.y + s.h, top: false });
      if (s.y < sy - 40 && s.w < 2000) { cands.push({ x: s.x + 4, y: s.y, top: true }); cands.push({ x: s.x + s.w - 4, y: s.y, top: true }); }
      for (const c of cands) {
        const dx = c.x - sx, dy = c.y - sy, d = Math.hypot(dx, dy); if (d > R || d < 90 || dy > -40) continue;
        let blocked = false;
        for (const o of this.L.solids) { if (o === s || !blocks(o) || o.t === 'glass') continue; const h = rayBox(sx, sy, dx, dy, o); if (h && h.t > 0.02 && h.t < 0.97) { blocked = true; break; } }
        if (blocked) continue;
        const sc = (dx * p.face) * 0.6 - Math.abs(dy + 260) * 0.4 - d * 0.2 + (c.top ? 60 : 0);
        if (sc > bs) { bs = sc; best = c; }
      }
    }
    if (!best) { this.cb.toast && this.cb.toast('Kanca: tutunacak yer yok'); return false; }
    p.hook = { ...best, t: 0 }; p.hookCd = this.st.hookCd; p.on = false; this.fx('hook');
    return true;
  }
  throwSmoke() {
    const p = this.p; if (this.smokeLeft <= 0 || p.dead) { this.cb.toast && this.cb.toast('Duman bombası kalmadı'); return; }
    this.smokeLeft--;
    const a = p.aim, sx = p.x, sy = p.y - 60; let d = 380;
    for (const s of this.L.solids) { if (!blocks(s)) continue; const h = rayBox(sx, sy, Math.cos(a) * 380, Math.sin(a) * 380, s); if (h && h.t > 0 && h.t < 1) d = Math.min(d, h.t * 380 - 20); }
    this.clouds.push({ x: sx + Math.cos(a) * d, y: Math.min(sy + Math.sin(a) * d, 560), r: 165, t: 0, max: 8 }); this.fx('smoke');
  }
  updateExtras(dt, rdt) {
    const p = this.p;
    for (const k of this.clouds) k.t += dt; this.clouds = this.clouds.filter((k) => k.t < k.max);
    for (const f of this.flashes) f.t += rdt; this.flashes = this.flashes.filter((f) => f.t < 0.08);
    this.alarm = Math.max(0, this.alarm - dt);
    for (const k of this.cams) {
      if (k.dead) { k.dead += dt; continue; }
      k.t += dt; k.ang = k.a0 + Math.sin(k.t * (k.sp || 0.6)) * (k.span || 0.6);
      const dx = p.x - k.x, dy = p.y - 50 - k.y, d = Math.hypot(dx, dy), da = Math.atan2(dy, dx) - k.ang, ad = Math.abs(Math.atan2(Math.sin(da), Math.cos(da)));
      k.sees = !p.dead && d < (k.r || 430) && ad < 0.32 && this.los(k.x, k.y + 10, p.x, p.y - 50);
      if (k.sees) { k.lock = (k.lock || 0) + dt; if (k.lock > 0.45 && this.alarm <= 0.5) { this.alarm = 7; this.seen = true; this.fx('alarm'); this.cb.toast && this.cb.toast('ALARM! Kamera seni gördü'); } } else k.lock = 0;
    }
    const h = this.host;
    if (h) {
      if (!h.free && !p.dead && Math.abs(p.x - h.x) < 60 && Math.abs(p.y - h.y) < 80) { h.free = true; this.fx('free'); this.cb.toast && this.cb.toast(h.freeText || 'Rehine kurtarıldı! Çıkışa götür'); this.cb.freed && this.cb.freed(); }
      if (h.free) { const tx = p.x - p.face * 70; h.x = lerp(h.x, tx, 0.08); if (Math.abs(h.y - p.y) > 200 || p.on) h.y = lerp(h.y, p.y, 0.2); h.run = Math.abs(tx - h.x) > 8; }
    }
    for (const r of this.radio) if (!r.done && p.x > r.x) { r.done = true; this.cb.radio && this.cb.radio(r.who, r.text); }
    if (this.def.rain) { this.lightT -= rdt; if (this.lightT <= 0) { this.lightT = 7 + Math.random() * 9; this.light = 1; this.fx('thunder'); } }
    this.light = Math.max(0, this.light - rdt * 2.2);
  }

  camera(rdt) {
    const p = this.p, s0 = this.H / VH, vw = this.W / s0;
    let tx = p.x + p.face * 90, ty = 360;
    if (this.kc > 0 && this.kcTarget) { tx = this.kcTarget.x; ty = this.kcTarget.y; }
    const s = s0 * this.zoom, hw = this.W / s / 2, hh = this.H / s / 2;
    tx = clamp(tx, hw, Math.max(hw, this.L.w - hw)); ty = clamp(ty, hh, VH - hh);
    if (vw > this.L.w) tx = this.L.w / 2;
    this.cx = lerp(this.cx, tx, this.kc > 0 ? 0.2 : 0.12); this.cy0 = lerp(this.cy0 == null ? 360 : this.cy0, ty, this.kc > 0 ? 0.2 : 0.2);
  }

  // ---- çizim ----
  render() {
    const c = this.c, W = this.W, H = this.H, L = this.L; if (!L) return;
    const s = this.view(), t = this.t, p = this.p;
    const sx = this.shake ? (Math.random() - 0.5) * this.shake : 0, sy = this.shake ? (Math.random() - 0.5) * this.shake : 0;
    const cam = { x: this.cx - W / s / 2 };
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    D.drawBackground(c, this.def.theme, W, H, cam, t);
    c.save(); c.translate(W / 2 + sx, H / 2 + sy); c.scale(s, s); c.translate(-this.cx, -(this.cy0 == null ? 360 : this.cy0));
    const vx0 = this.cx - W / s / 2 - 120, vx1 = this.cx + W / s / 2 + 120, vis = (x, w = 0) => x + w > vx0 && x < vx1;
    for (const l of this.def.lamps || []) if (vis(l.x - 160, 320)) D.drawLamp(c, l);
    for (const q of this.def.posters || []) if (vis(q.x - 40, 80)) D.drawPoster(c, q, t);
    c.textAlign = 'center';
    for (const h of this.hints) if (vis(h.x - 200, 400)) { c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '700 20px "Barlow Condensed", sans-serif'; c.fillText(h.text, h.x, h.y); }
    for (const sd of L.solids) if (vis(sd.x, sd.w)) D.drawSolid(c, sd, t);
    D.drawExit(c, L.exit, this.lockedOpen(), t);
    for (const k of this.checks) { c.strokeStyle = '#8a96b8'; c.lineWidth = 3; c.beginPath(); c.moveTo(k.x, k.y); c.lineTo(k.x, k.y - 70); c.stroke(); c.fillStyle = k.on ? '#6bffa0' : '#e0243a'; c.beginPath(); c.moveTo(k.x, k.y - 70); c.lineTo(k.x + 28, k.y - 60); c.lineTo(k.x, k.y - 50); c.fill(); }
    for (const o of L.switches) if (vis(o.x - 20, 40)) D.drawSwitch(c, o, t);
    for (const o of L.term) if (vis(o.x - 30, 60)) D.drawTerminal(c, o, t);
    for (const o of L.barrels) if (!o.dead && vis(o.x - 20, 40)) D.drawBarrel(c, o);
    for (const o of L.pickups) if (!o.got && vis(o.x - 30, 60)) D.drawPickup(c, o, t);
    for (const e of this.enemies) if (vis(e.x - 60, 120) || e.tele > 0) this.drawEnemy(c, e, t);
    if (this.host) { const h = this.host; D.drawPerson(c, { x: h.x, y: h.y, face: h.free ? p.face : -1, run: h.free && h.run ? 1 : 0, aim: 0, t, kind: h.kind || 'arda', gun: false, hold: 'down' }); if (!h.free) D.drawRopes(c, h.x, h.y, t); }
    for (const k of this.cams) D.drawCam(c, k, t);
    if (p.hook) { c.strokeStyle = '#d8d8e0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p.x + 4 * p.face, p.y - 66); c.lineTo(p.hook.x, p.hook.y); c.stroke(); c.fillStyle = '#9aa'; c.beginPath(); c.arc(p.hook.x, p.hook.y, 5, 0, 6.283); c.fill(); }
    this.drawPlayer(c, t);
    for (const e of this.enemies) if (e.dead && e.dead < 1.2 && e.k !== 'drone' && e.k !== 'turret') D.drawKO(c, e.x, e.y - 40 - Math.min(30, e.dead * 60), t, Math.max(0, 1 - e.dead / 1.2));
    for (const f of this.flashes) { c.save(); c.globalAlpha = 1 - f.t / 0.08; c.fillStyle = '#fff4c0'; c.beginPath(); c.arc(f.x, f.y, f.small ? 10 : 16, 0, 6.283); c.fill(); if (!f.small) { c.translate(f.x, f.y); c.rotate(f.a); c.beginPath(); c.moveTo(0, -6); c.lineTo(34, 0); c.lineTo(0, 6); c.fill(); } c.restore(); }
    // tahmin çizgisi
    const wid = this.weps[p.wi];
    if (!p.dead && !this.over && wid === 'yay' && (this.focusing || this.mouseAim || this.touchAim)) { const m = this.muzzle(p, p.aim), pts = this.arc(m.x, m.y, p.aim); c.strokeStyle = 'rgba(255,230,160,.8)'; c.lineWidth = 2.5; c.setLineDash([4, 8]); c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); c.setLineDash([]); }
    else if (!p.dead && !this.over && wid === 'sniper' && (this.focusing || this.mouseAim || this.touchAim)) { const m = this.muzzle(p, p.aim), tr = this.trace(m.x, m.y, p.aim, 1, false); c.strokeStyle = 'rgba(255,40,60,.75)'; c.lineWidth = 2; c.beginPath(); tr.pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); const q = tr.pts[tr.pts.length - 1]; c.fillStyle = '#ff2840'; c.beginPath(); c.arc(q.x, q.y, 5, 0, 6.283); c.fill(); this.scopeAt = q; }
    else if (!p.dead && !this.over && (this.focusing || this.mouseAim || this.touchAim)) { const tr = this.trace(this.muzzle(p, p.aim).x, this.muzzle(p, p.aim).y, p.aim, this.st.bounces, this.focusing); c.strokeStyle = this.focusing ? 'rgba(255,230,120,.9)' : 'rgba(255,255,255,.28)'; c.lineWidth = this.focusing ? 2.5 : 1.5; c.setLineDash(this.focusing ? [] : [6, 8]); c.beginPath(); tr.pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); c.setLineDash([]); if (this.focusing && tr.hit) { c.fillStyle = '#ffe08a'; const q = tr.pts[tr.pts.length - 1]; c.beginPath(); c.arc(q.x, q.y, 5, 0, 6.283); c.fill(); } }
    for (const a of this.stuck) { c.save(); c.translate(a.x, a.y); c.rotate(a.a); c.strokeStyle = '#c9a46a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 0); c.lineTo(0, 0); c.stroke(); c.fillStyle = '#e0243a'; c.fillRect(-32, -4, 8, 8); c.restore(); }
    for (const b of this.bullets) if (b.arrow) { c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.dy, b.dx)); c.strokeStyle = '#e8d2a0'; c.lineWidth = 3; c.beginPath(); c.moveTo(-34, 0); c.lineTo(4, 0); c.stroke(); c.fillStyle = '#dfe6f0'; c.beginPath(); c.moveTo(8, 0); c.lineTo(0, -4); c.lineTo(0, 4); c.fill(); c.fillStyle = '#e0243a'; c.fillRect(-36, -4, 8, 8); c.restore(); }
    for (const b of this.bullets) if (b.heavy) { const g = c.createLinearGradient(b.x - b.dx * 420, b.y - b.dy * 420, b.x, b.y); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,.95)'); c.strokeStyle = g; c.lineWidth = 5; c.beginPath(); c.moveTo(b.x - b.dx * 420, b.y - b.dy * 420); c.lineTo(b.x, b.y); c.stroke(); }
    for (const b of this.bullets) if (!b.arrow) { c.strokeStyle = '#fff6c0'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); const tr = b.trail; c.moveTo(tr[Math.max(0, tr.length - 3)].x, tr[Math.max(0, tr.length - 3)].y); c.lineTo(tr[tr.length - 1].x, tr[tr.length - 1].y); c.lineTo(b.x, b.y); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, 4, 0, 6.283); c.fill(); }
    for (const b of this.eb) { c.fillStyle = '#ff4056'; c.beginPath(); c.arc(b.x, b.y, 6, 0, 6.283); c.fill(); }
    for (const q of this.parts) { c.globalAlpha = clamp(q.life * 2, 0, 1); c.fillStyle = q.col; if (q.shard) { c.fillRect(q.x, q.y, q.r * 1.6, q.r * 0.7); } else { c.beginPath(); c.arc(q.x, q.y, q.r, 0, 6.283); c.fill(); } } c.globalAlpha = 1;
    for (const k of this.clouds) D.drawSmoke(c, k, t);
    for (const r of this.rings) { const k = r.t / r.max; c.strokeStyle = `rgba(255,190,90,${1 - k})`; c.lineWidth = 8 * (1 - k); c.beginPath(); c.arc(r.x, r.y, r.r * k, 0, 6.283); c.stroke(); c.fillStyle = `rgba(255,220,150,${0.4 * (1 - k)})`; c.fill(); }
    c.restore();
    if (this.def.dark) this.drawDark(c, s);
    if (this.scopeAt && this.focusing && this.weps[p.wi] === 'sniper') { const X = this.in.ax, Y = this.in.ay, R = H * 0.2, Z = 2.4, cx2 = W * 0.2, cy2 = H * 0.45;
      const sw = Math.max(8, Math.round(2 * R / Z)); if (!this.scv || this.scv.width !== sw) { this.scv = document.createElement('canvas'); this.scv.width = this.scv.height = sw; } const sc = this.scv.getContext('2d'); sc.fillStyle = '#000'; sc.fillRect(0, 0, sw, sw); try { sc.drawImage(this.cv, X - sw / 2, Y - sw / 2, sw, sw, 0, 0, sw, sw); } catch (e) {}
      c.save(); c.beginPath(); c.arc(cx2, cy2, R, 0, 6.283); c.clip(); c.drawImage(this.scv, cx2 - R, cy2 - R, 2 * R, 2 * R); c.strokeStyle = 'rgba(255,40,60,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx2 - R, cy2); c.lineTo(cx2 + R, cy2); c.moveTo(cx2, cy2 - R); c.lineTo(cx2, cy2 + R); c.stroke(); c.restore();
      c.strokeStyle = '#111'; c.lineWidth = 10; c.beginPath(); c.arc(cx2, cy2, R, 0, 6.283); c.stroke(); }
    this.scopeAt = null;
    if (p.dodge > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,30,10,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (this.def.rain) this.drawRain(c);
    if (this.light > 0) { c.fillStyle = `rgba(220,230,255,${this.light * 0.45})`; c.fillRect(0, 0, W, H); }
    if (this.alarm > 0) { c.fillStyle = `rgba(255,30,60,${0.12 + 0.1 * Math.sin(this.t * 12)})`; c.fillRect(0, 0, W, H); }
    // ekran efektleri
    if (this.focusing) { if (!this.vig) { const v = this.vig = document.createElement('canvas'); v.width = Math.ceil(W / 4); v.height = Math.ceil(H / 4); const x = v.getContext('2d'), g = x.createRadialGradient(v.width / 2, v.height / 2, v.height * 0.3, v.width / 2, v.height / 2, v.height * 0.9); g.addColorStop(0, 'rgba(20,30,80,0)'); g.addColorStop(1, 'rgba(10,20,70,.55)'); x.fillStyle = g; x.fillRect(0, 0, v.width, v.height); } c.drawImage(this.vig, 0, 0, W, H); }
    if (this.kc > 0) { c.fillStyle = 'rgba(0,0,0,.85)'; const bh = H * 0.1 * Math.min(1, this.kc * 4); c.fillRect(0, 0, W, bh); c.fillRect(0, H - bh, W, bh); }
    if (this.flash > 0) { c.fillStyle = `rgba(255,40,70,${this.flash * 0.35})`; c.fillRect(0, 0, W, H); }
  }
  drawDark(c, s) {
    const W = this.W, H = this.H, p = this.p;
    if (!this.dk || this.dk.width !== W || this.dk.height !== H) { this.dk = document.createElement('canvas'); this.dk.width = W; this.dk.height = H; }
    const d = this.dk.getContext('2d'), X = (x) => W / 2 + (x - this.cx) * s, Y = (y) => H / 2 + (y - (this.cy0 == null ? 360 : this.cy0)) * s;
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = 'rgba(2,6,14,.9)'; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1) => { const g = d.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(x - r, y - r, r * 2, r * 2); };
    hole(X(p.x), Y(p.y - 50), 120 * s);
    const fx = X(p.x + 6 * p.face), fy = Y(p.y - 64), a = p.aim, L = 520 * s, sp = 0.34;
    const g = d.createRadialGradient(fx, fy, 10, fx, fy, L); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(0.7, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = g; d.beginPath(); d.moveTo(fx, fy); d.arc(fx, fy, L, a - sp, a + sp); d.closePath(); d.fill();
    for (const l of this.def.lamps || []) hole(X(l.x), Y(l.y + 60), 200 * s, 0.85);
    for (const o of this.L.term) hole(X(o.x), Y(o.y - 25), 70 * s, 0.7);
    for (const f of this.flashes) hole(X(f.x), Y(f.y), 160 * s, 0.9);
    for (const r of this.rings) hole(X(r.x), Y(r.y), r.r * s * 1.4, 1 - r.t / r.max);
    for (const k of this.cams) if (!k.dead) hole(X(k.x + Math.cos(k.ang) * 120), Y(k.y + Math.sin(k.ang) * 120), 90 * s, 0.4);
    for (const e of this.eb) hole(X(e.x), Y(e.y), 40 * s, 0.8);
    if (this.host) hole(X(this.host.x), Y(this.host.y - 50), 70 * s, 0.6);
    c.drawImage(this.dk, 0, 0);
  }
  drawRain(c) {
    const W = this.W, H = this.H;
    if (!this.drops) this.drops = Array.from({ length: 140 }, () => ({ x: Math.random() * W, y: Math.random() * H, v: 900 + Math.random() * 600, l: 14 + Math.random() * 18 }));
    const dt = 1 / 60, k = this.ts || 1; c.strokeStyle = 'rgba(180,200,255,.35)'; c.lineWidth = 1.5; c.beginPath();
    for (const d of this.drops) { d.y += d.v * dt * k; d.x -= d.v * 0.18 * dt * k; if (d.y > H) { d.y = -20; d.x = Math.random() * (W + 200); } c.moveTo(d.x, d.y); c.lineTo(d.x + d.l * 0.18, d.y - d.l); }
    c.stroke();
  }

  drawPlayer(c, t) {
    const p = this.p; if (p.inv > 0 && Math.floor(p.inv * 14) % 2) return;
    const id = this.weps ? this.weps[p.wi] : 'tabanca', punch = p.punchT > 0;
    c.save();
    if (p.dodge > 0 && !p.on && !p.dead) { c.translate(p.x, p.y - 40); c.rotate(-p.dodgeDir * 1.25); c.translate(-p.x, -(p.y - 40)); for (let k = 1; k <= 3; k++) { c.globalAlpha = 0.12 * (4 - k); D.drawPerson(c, { x: p.x - p.vx * 0.02 * k, y: p.y - p.vy * 0.02 * k, face: p.face, air: true, aim: p.aim, t, kind: 'agent', gun: id === 'tabanca', scale: 1 }); } c.globalAlpha = 1; }
    D.drawPerson(c, { x: p.x, y: p.y, face: p.face, run: p.run && p.on, air: !p.on, aim: punch ? (p.face > 0 ? 0 : Math.PI) : p.aim, t, kind: 'agent', dead: p.dead, shootT: punch ? 0 : p.shootT, gun: !punch && id === 'tabanca', scale: 1 });
    if (!punch && !p.dead && id !== 'tabanca') {
      c.translate(p.x + 2 * p.face, p.y - 62); c.rotate(p.aim); const r = p.shootT > 0 ? -5 : 0;
      if (id === 'sniper') { c.fillStyle = '#1c2028'; c.strokeStyle = '#0b0c10'; c.lineWidth = 2; c.fillRect(2 + r, -5, 30, 10); c.strokeRect(2 + r, -5, 30, 10); c.fillRect(32 + r, -2.5, 46, 5); c.fillStyle = '#3a4150'; c.fillRect(10 + r, -13, 20, 7); c.fillStyle = '#7cc8ff'; c.fillRect(28 + r, -12, 3, 5); }
      else { const pull = p.rel > 0 ? 0 : 1; c.strokeStyle = '#6b4a2a'; c.lineWidth = 4; c.beginPath(); c.arc(16, 0, 26, -1.2, 1.2); c.stroke(); c.strokeStyle = '#ddd'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(16 + Math.cos(-1.2) * 26, Math.sin(-1.2) * 26); c.lineTo(16 - 8 * pull, 0); c.lineTo(16 + Math.cos(1.2) * 26, Math.sin(1.2) * 26); c.stroke(); if (pull) { c.strokeStyle = '#e8d2a0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(8, 0); c.lineTo(46, 0); c.stroke(); } }
    }
    c.restore();
    if (punch) { const k = p.punchT / 0.22; c.strokeStyle = `rgba(255,255,255,${k})`; c.lineWidth = 4; c.beginPath(); c.arc(p.x + p.face * 40, p.y - 62, 18 + (1 - k) * 20, 0, 6.283); c.stroke(); }
  }
  drawEnemy(c, e, t) {
    const dead = e.dead; if (dead > 1.2) return;
    const alpha = dead ? Math.max(0, 1 - dead / 1.2) : 1;
    c.save(); c.globalAlpha = alpha;
    if (!dead && e.tele > 0) { // telegraf lazeri
      const x0 = e.x, y0 = e.gy, a = e.aim; c.strokeStyle = `rgba(255,50,70,${0.4 + 0.4 * Math.sin(t * 40)})`; c.lineWidth = 2; c.setLineDash([10, 6]);
      const tr = { x: x0 + Math.cos(a) * 1400, y: y0 + Math.sin(a) * 1400 }; let end = tr; let bt = 1;
      for (const s of this.L.solids) { if (!blocks(s)) continue; const h = rayBox(x0, y0, tr.x - x0, tr.y - y0, s); if (h && h.t > 0 && h.t < bt) bt = h.t; }
      end = { x: x0 + (tr.x - x0) * bt, y: y0 + (tr.y - y0) * bt }; c.beginPath(); c.moveTo(x0, y0); c.lineTo(end.x, end.y); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#ff4056'; c.font = '800 24px sans-serif'; c.textAlign = 'center'; c.fillText('!', e.x, e.y - 90);
    } else if (!dead && e.alert > 0 && e.k !== 'turret') { c.fillStyle = '#ffd27a'; c.font = '800 22px sans-serif'; c.textAlign = 'center'; c.fillText('?', e.x, e.y - 84); }
    const f = { x: e.x, y: e.y, face: e.face, run: e.patrol || e.k === 'shield' ? 1 : 0, aim: e.aim, t: e.t, kind: e.k === 'turret' || e.k === 'drone' ? 'guard' : (e.look || e.k), dead: dead, hurt: e.hit > 0, scale: e.k === 'boss' ? 1.3 : 1 };
    if (e.k === 'drone') D.drawDrone(c, { x: e.x, y: e.y, t: e.t, dead, alert: e.alert > 0 });
    else if (e.k === 'turret') D.drawTurret(c, { x: e.x, y: e.y, aim: e.aim });
    else { f.run = e.patrol || (e.k === 'shield' && e.alert > 0) ? 1 : 0; f.kind = e.look || f.kind; D.drawPerson(c, f); }
    if (e.k === 'boss' && e.shielded && !dead) { c.strokeStyle = 'rgba(150,215,255,.8)'; c.lineWidth = 4; c.fillStyle = 'rgba(150,215,255,.15)'; c.beginPath(); c.arc(e.x, e.y - 46, 70, 0, 6.283); c.fill(); c.stroke(); }
    if (e.hit > 0 && !dead) { c.fillStyle = 'rgba(255,255,255,.35)'; const b = this.ebox(e); c.fillRect(b.x, b.y, b.w, b.h); }
    if ((e.k === 'boss' || e.k === 'turret') && !dead) { const mx = e.k === 'boss' ? this.def.bossHp || 12 : 3, bw = 70; c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(e.x - bw / 2, e.y - (e.k === 'boss' ? 130 : 36), bw, 6); c.fillStyle = '#ff4056'; c.fillRect(e.x - bw / 2, e.y - (e.k === 'boss' ? 130 : 36), bw * Math.max(0, e.hp) / mx, 6); }
    c.restore();
  }
  hud() { const p = this.p || {}, st = this.st || {}; return p.hp == null ? null : { hp: p.hp, maxHp: st.hp, ammo: p.ammo, rel: p.rel > 0, kills: this.stat.kills, total: this.total, locked: !this.lockedOpen(), coins: this.stat.coins, alarm: this.alarm > 0, seen: this.seen, smoke: this.smokeLeft, w: this.weps ? this.weps[p.wi] : 'tabanca', nw: this.weps ? this.weps.length : 1, focus: Math.round((this.focus || 0) * 20) / 20, mag: this.W0 ? this.W0.mag : st.mag, hook: st.hook ? (p.hookCd > 0 ? 0 : 1) : -1, host: this.host ? (this.host.free ? 2 : 1) : 0 }; }
}
