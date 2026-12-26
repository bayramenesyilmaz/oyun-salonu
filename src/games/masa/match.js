// Sıra tabanlı ortak maç. Sırası gelen oyuncunun telefonu sonucu hesaplar, ötekiler atışı canlandırıp aynı sonuca oturur.
// Ağ: her oyuncu yalnız kendi "pos" kaydını yazar: { a: JSON({n, shot, end, aim}) }. Kayıt kalıcı olduğundan kaçan mesaj olmaz.
import { FX } from './sfx.js';
const BOT = ['Neriman', 'Kâzım', 'Bedia', 'Usta'];
export class Match {
  constructor(o) {
    Object.assign(this, { stage: o.stage, def: o.def, P: o.players, room: o.room || null, me: o.me, hud: o.onHud, onOver: o.onOver }); this.opt = o.opt || null; this.busy = false; this.pend = null; this.out = { n: -1 }; this.sent = 0; this.gone = new Set(); this.dead = false; this.toastT = 0; this.H = {};
    this.S = this.fresh(o.seed, 0); this.game = new this.def.Game(this.stage, this); if (this.room) this.wire();
  }
  fresh(seed, n) { const S = this.fresh0(seed, n); return this.def.start ? this.def.start(S, this.P) : S; }
  fresh0(seed, n) { return { n, turn: (seed || 0) % this.P.length, sc: this.P.map(() => 0), over: null, seed: seed || 1, g: this.def.init(this.P.length, seed || 1, this.opt) }; }
  async start() { await this.game.ready?.(); if (this.dead) return; this.begin(); }
  get cur() { return this.P[this.S.turn]; }
  get mine() { const p = this.cur; return !this.S.over && (this.room ? p.id === this.me : p.kind !== 'bot'); }
  get owner() { return this.room ? this.kimden() === this.me : true; }
  // hamleyi kimin telefonu yapıyor: bilgisayarın yerine odadaki ilk oyuncunun telefonu oynar
  kimden() { const p = this.cur; return p.kind === 'bot' ? this.bas() : p.id; }
  bas() { return this.P.find((p) => p.kind !== 'bot' && !this.gone.has(p.id))?.id; }
  begin() {
    const S = this.S; this.busy = false; this.waiting = false; this.left = this.def.time || 45; this.game.load(S.g, S); if (S.over) { this.push(); this.game.idle?.(); FX.win(); this.stage.burst(...(this.game.party?.() || [0, 4, 0]), 80); this.onOver?.(S.over); return; }
    const p = this.cur; this.game.turn({ mine: this.mine, idx: S.turn, bot: p.kind === 'bot' }); if (this.mine && this.P.length > 1) FX.turn(); this.push(); if (p.kind === 'bot' && this.owner) { clearTimeout(this.bt); this.bt = setTimeout(() => !this.dead && !this.busy && this.cur.kind === 'bot' && this.owner && this.game.bot(), (this.def.hiz || 900) + Math.random() * (this.def.hiz || 500)); }
  }
  toast(t, ms = 1900) { this.H.toast = t; this.H.tk = (this.H.tk || 0) + 1; this.toastT = ms / 1000; this.push(); }
  set(o) { Object.assign(this.H, o); this.push(); }
  push() { this.hud?.({ ...this.H, sc: this.S.sc, turn: this.S.turn, mine: this.mine, busy: this.busy, over: this.S.over, info: this.def.info?.(this.S, this.P), left: this.mine && !this.busy && this.P.length > 1 ? Math.ceil(this.left) : 0, P: this.P, gone: [...this.gone] }); }
  // oyuncu/bot atışı
  shoot(d, played) { if (this.busy || this.S.over || !this.owner) return; this.busy = true; this.push(); this.last = d; if (this.room) this.send({ shot: { n: this.S.n, d } }); if (played) return; this.game.play(d, true); }
  done(res) { // canlandırma bitti
    if (this.dead || this.S.over) return; if (!this.owner) { this.waiting = true; this.tryApply(); return; } const N = this.def.rules(this.clone(), res, this.P, this); N.n = this.S.n + 1; this.commit(N);
  }
  clone() { return JSON.parse(JSON.stringify(this.S)); }
  next(S, step = 1) { let i = S.turn; for (let k = 0; k < this.P.length; k++) { i = (i + step) % this.P.length; if (!this.gone.has(this.P[i].id)) break; } S.turn = i; return S; }
  commit(N) { this.S = N; if (this.room) this.send({ end: { n: N.n, s: N, d: this.last || null } }); this.last = null; this.begin(); }
  aimed(a, force) { if (!this.room || !this.owner) return; const t = performance.now(); if (!force && t - this.sent < 110) return; this.sent = t; this.out.aim = { n: this.S.n, a }; this.flush(); }
  send(o) { Object.assign(this.out, o); if (o.end) { delete this.out.shot; delete this.out.aim; } this.flush(); }
  flush() { this.room.sendPos({ a: JSON.stringify(this.out), x: 0, y: 0 }); }
  wire() {
    const r = this.room; r.on('pos', (u, v) => { if (!v?.a || this.dead) return; let m; try { m = JSON.parse(v.a); } catch { return; } this.msg = this.msg || {}; this.msg[u] = m; this.recv(u, m); });
    r.on('meta', (m) => !this.dead && this.koltuk(m.order)); r.on('koptu', (u, p) => { if (!this.dead && this.P.some((q) => q.id === u)) this.toast(`${p.n || 'Rakibin'} koptu, bekleniyor…`, 3000); }); this.eski = this.P.map((p) => p.id);
    r.on('players', (pl) => { if (this.dead) return; setTimeout(() => this.yerlestir(), 0); for (const p of this.P) if (p.kind !== 'bot' && !pl[p.id] && !this.gone.has(p.id)) { if (this.botlu) { p.kind = 'bot'; this.toast(`${p.n} ayrıldı, yerine bilgisayar oynuyor`, 2600); p.n = BOT[this.P.indexOf(p) % 4]; setTimeout(() => { if (!this.dead && !this.S.over && this.cur.kind === 'bot' && this.owner && (!this.busy || this.waiting || this.cur === p)) this.begin(); }, 1500); continue; } this.gone.add(p.id); this.toast(`${p.n} oyundan ayrıldı`); setTimeout(() => this.checkGone(), 900); } });
    r.on('closed', () => { if (!this.dead) this.onClosed?.(); });
  }
  get botlu() { return !!this.room && this.room.meta?.bot !== undefined; }
  // kurucu: gidenin yerine bilgisayar, gelene bilgisayarın yeri. Koltuk sırası meta.order içinde, herkes oradan okur
  yerlestir() {
    const r = this.room; if (this.dead || !this.botlu || !r.isHost) return; const pl = r.players, L = this.P.map((p, i) => (/^bot/.test(p.id) || !pl[p.id] ? 'bot' + i : p.id)); let yeni = 0; for (const u of Object.keys(pl).sort()) { if (L.includes(u)) continue; let i = L.findIndex((id, k) => /^bot/.test(id) && this.eski[k] === u); if (i < 0) i = L.findIndex((id) => /^bot/.test(id)); if (i < 0) break; L[i] = u; yeni = 1; }
    if (L.join() === (r.meta.order || []).join()) return; r.setMeta({ order: L, bot: L.filter((x) => /^bot/.test(x)).length }); this.koltuk(L); if (yeni && this.S.n) { this.out.end = { n: this.S.n, s: this.S, d: null }; this.flush(); }
  }
  koltuk(L) {
    if (!L || !this.botlu || L.length !== this.P.length) return; let sira = 0; const pl = this.room.players; L.forEach((id, i) => { const p = this.P[i], b = /^bot/.test(id); if (b ? p.kind === 'bot' : p.id === id && p.kind !== 'bot') return; if (b) { if (p.id === this.me) this.toast('Bağlantın koptu, yerine bilgisayar oynuyor', 3000); p.kind = 'bot'; p.n = BOT[i % 4]; } else { const y = p.id !== id || p.kind === 'bot'; p.id = id; p.n = pl[id]?.n || 'Oyuncu'; p.kind = id === this.me ? 'me' : 'remote'; this.gone.delete(id); this.eski[i] = id; if (y && id !== this.me) { this.toast(`${p.n} masaya oturdu`, 2200); FX.turn(); } } if (i === this.S.turn) sira = 1; });
    this.game.koltuk?.(); if (sira && !this.S.over && (!this.busy || this.waiting) && !this.pend) this.begin(); else this.push();
  }
  leader() { return this.bas() === this.me; }
  checkGone() { if (this.dead || this.S.over || !this.leader()) return; const alive = this.P.filter((p) => !this.gone.has(p.id)); if (alive.length < 2) { const N = this.clone(); N.n++; N.over = { rank: [this.P.indexOf(alive[0]), ...this.P.map((_, i) => i).filter((i) => this.P[i] !== alive[0])], txt: 'Rakip ayrıldı', ayr: 1 }; this.commit(N); } else if (this.gone.has(this.cur.id)) this.skip(); }
  skip() { let N = this.clone(); N = this.def.skip ? this.def.skip(N, this) : this.next(N); N.n = this.S.n + 1; this.commit(N); }
  recv(u, m) {
    if (m.end && m.end.n > this.S.n && (!this.pend || m.end.n > this.pend.n)) { this.pend = m.end; this.pt = 0; if (m.end.n === this.S.n + 1 && m.end.d && !this.busy && !this.S.over && u === this.kimden()) { this.busy = true; this.push(); this.game.play(m.end.d, false); return; } this.tryApply(); return; } if (u !== this.kimden() || this.S.over) return;
    if (m.shot && m.shot.n === this.S.n && !this.busy) { this.busy = true; this.push(); this.game.play(m.shot.d, false); } else if (m.aim && m.aim.n === this.S.n && !this.busy) this.game.showAim?.(m.aim.a);
  }
  tryApply(force) { if (!this.pend) return; if (this.busy && !this.waiting && !force) return; const e = this.pend; this.pend = null; this.S = e.s; this.S.n = e.n; this.begin(); for (const u in this.msg || {}) setTimeout(() => !this.dead && this.msg[u] && this.recv(u, this.msg[u]), 30); }
  rematch() { const N = this.fresh(1 + Math.floor(Math.random() * 9999), this.S.n + 1); this.commit(N); }
  update(dt) {
    if (this.dead) return; if (this.pend) { this.pt += dt; if (this.pt > (this.def.late || 7)) this.tryApply(true); } if (this.toastT > 0) { this.toastT -= dt; if (this.toastT <= 0) { this.H.toast = null; this.push(); } }
    if (!this.busy && !this.S.over) { const b = Math.ceil(this.left); this.left -= dt; if (this.mine && Math.ceil(this.left) !== b) this.push(); if (this.left <= 0 && this.P.length > 1) { if (this.mine) { this.toast('Süre doldu'); this.game.cancel?.(); this.skip(); } else if (this.room && this.left < -20 && this.leader()) this.skip(); } } else if (this.room && this.busy && !this.owner) { this.vw = (this.vw || 0) + dt; }
    this.game.update(dt);
  }
  dispose() { this.dead = true; clearTimeout(this.bt); this.game.dispose?.(); this.room?.leave?.(); }
}
export const rankBy = (sc, low) => sc.map((_, i) => i).sort((a, b) => (low ? sc[a] - sc[b] : sc[b] - sc[a]));
export const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 1;
