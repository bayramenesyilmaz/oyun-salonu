// Oyun yönetimi: zaman, olaylar, kayıt. Ekran işleri io üzerinden yapılır.
import { prologue, newDay, EVENTS, CLUES, travel } from './story.js';
import { isOpen, mission } from './missions.js';
export class Game {
  constructor(io, S) {
    this.io = io; this.S = S || { K: {}, L: {}, t: 0, loc: 'dukkan', n: 1, hist: [], done: {}, clues: [] }; this.over = null; const G = this;
    Object.assign(io, {
      S: this.S, adv: (m) => G.pass(G.S.t + m), advTo: (t) => G.pass(t),
      scene: async (loc, t, fresh) => { G.S.loc = loc; G.S.t = t; await io.show(loc, t, fresh); },
      learn: (k) => { if (G.S.K[k] && G.S.clues.includes(k)) return; G.S.K[k] = 1; if (CLUES[k] && !G.S.clues.includes(k)) G.S.clues.push(k); io.onLearn(k); },
    });
  }
  async begin() { await prologue(this.io); }
  // zamanı ilerletir; araya giren olaylar kendi dakikasında durdurur
  async pass(to) {
    const S = this.S, n = S.n; to = Math.min(1439, to);
    while (!this.over && S.n === n) {
      const e = EVENTS.find((e) => e.t > S.t && e.t <= to && (!e.loc || e.loc === S.loc) && (!e.if || e.if(S)) && !S.L['e_' + e.id]);
      if (!e) break; await this.io.clock(S.t, e.t); S.t = e.t; S.L['e_' + e.id] = 1; await e.run(this.io);
    }
    if (this.over || S.n !== n || S.t >= to) return; await this.io.clock(S.t, to); S.t = to;
  }
  snap() { const S = this.S; S.hist.push({ t: S.t, loc: S.loc, L: JSON.stringify(S.L) }); if (S.hist.length > 60) S.hist.shift(); }
  async act(h) { this.snap(); await h.run(this.io); this.io.save(); }
  async wait(m) { this.snap(); await this.pass(this.S.t + m); this.io.save(); }
  async goAt(loc, t) {
    const S = this.S, n = S.n; if (!isOpen(S, loc)) return; this.snap();
    if (loc !== S.loc) { const d = travel(S.loc, loc); if (t - d - 5 > S.t) { await this.pass(t - d - 5); if (this.over || S.n !== n) return; } await this.pass(S.t + d); if (this.over || S.n !== n) return; await this.io.scene(loc, S.t); }
    if (t > S.t) await this.pass(t); this.io.save();
  }
  async rewind(m = 120) { const S = this.S, to = Math.max(0, S.t - m); let h = null; for (const x of S.hist) if (x.t <= to) h = x; h ||= S.hist[0]; if (!h) return false; S.L = JSON.parse(h.L); S.hist = S.hist.filter((x) => x.t < h.t); await this.io.scene(h.loc, Math.max(h.t, 0)); this.io.save(); return true; }
  goMission() { const m = mission(this.S); return this.goAt(m.loc, m.t); }
  newDay() { return newDay(this.io); }
}
