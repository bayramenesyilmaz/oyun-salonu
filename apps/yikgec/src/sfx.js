// Sentez ses efektleri (dosya yok).
let ctx = null, on = true, NB = null, last = 0;
export const setSound = (v) => { on = v; };
export function unlock() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { ctx = null; } }
export function suspend(v) { try { if (ctx) (v ? ctx.suspend() : ctx.resume()); } catch { /* yok */ } }
function tone(f, d, type = 'sine', v = 0.12, f2, delay = 0) {
  if (!ctx || !on) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, f, q, v, type = 'bandpass', f2, delay = 0) {
  if (!ctx || !on) return;
  if (!NB) { NB = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const a = NB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = NB; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(fl); fl.connect(g); g.connect(ctx.destination); s.start(t, Math.random()); s.stop(t + d + 0.05);
}
// aynı anda onlarca parça kırılınca ses patlamasın
const gate = (ms, f) => (...a) => { const n = performance.now(); if (n - last < ms) return; last = n; f(...a); };
export const FX = {
  boom: (big) => { noise(big ? 2 : 1.4, 260, 0.6, 1, 'lowpass', 35); tone(big ? 60 : 80, 0.8, 'sine', 0.6, 24); noise(0.12, 2500, 0.7, 0.4); },
  brk: gate(45, (m) => { if (m === 'panel') { for (let i = 0; i < 3; i++) tone(2400 + Math.random() * 3000, 0.15, 'triangle', 0.035); noise(0.2, 5000, 0.5, 0.12, 'highpass'); } else if (m === 'wood') noise(0.14, 900, 1.2, 0.3, 'bandpass', 300); else noise(0.3, 420, 0.8, 0.4, 'lowpass', 80); }),
  thud: gate(60, (s) => { noise(0.35, 180, 0.8, Math.min(0.7, 0.15 + s / 60), 'lowpass', 40); }),
  tick: () => tone(1500, 0.04, 'square', 0.05),
  put: () => { tone(500, 0.07, 'triangle', 0.14, 900); noise(0.04, 1500, 1, 0.1); },
  off: () => tone(700, 0.08, 'triangle', 0.1, 350),
  ui: () => tone(900, 0.05, 'triangle', 0.1, 1200),
  fuse: () => noise(0.5, 5000, 1.5, 0.12, 'bandpass', 7000),
  star: (i) => { tone([523, 659, 880][i], 0.35, 'triangle', 0.18); tone([1046, 1318, 1760][i], 0.25, 'sine', 0.07, undefined, 0.05); },
  win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, undefined, i * 0.1)),
  lose: () => [330, 294, 247].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, f * 0.95, i * 0.17)),
  coin: () => { tone(988, 0.08, 'square', 0.05); tone(1318, 0.25, 'square', 0.05, undefined, 0.08); },
  cry: () => { tone(700, 0.4, 'triangle', 0.14, 260); },
};
