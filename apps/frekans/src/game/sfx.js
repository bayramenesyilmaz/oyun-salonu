// Sentez ses efektleri (dosya yok). Seslendirme yok, sadece efektler.
let ctx = null, on = true, rainG = null, alarmT = 0;
export const setSound = (v) => { on = v; if (rainG) rainG.gain.value = 0; };
export function unlock() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
}
export function suspend(v) { try { if (ctx) (v ? ctx.suspend() : ctx.resume()); } catch { /* yok */ } }
export function tone(f, d, type = 'sine', v = 0.12, f2) {
  if (!ctx || !on) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.02);
}
let NB = null;
function noiseBuf() { if (!NB) { NB = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NB; }
export function noise(d, f, q, v, type = 'bandpass', f2, delay = 0) {
  if (!ctx || !on) return;
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(fl); fl.connect(g); g.connect(ctx.destination); s.start(t, Math.random()); s.stop(t + d + 0.05);
}
export const beep = (f, d, type, v) => tone(f, d, type, v);
export const FX = {
  shot: () => { noise(0.09, 1800, 0.8, 0.35, 'bandpass', 400); tone(140, 0.08, 'sine', 0.15, 60); },
  rico: (n = 1) => { tone(2400 + n * 300, 0.18, 'sine', 0.07, 900); noise(0.05, 5000, 2, 0.12, 'highpass'); },
  glass: () => { for (let i = 0; i < 6; i++) tone(2500 + Math.random() * 3000, 0.12 + Math.random() * 0.2, 'triangle', 0.05); noise(0.25, 6000, 0.5, 0.2, 'highpass'); },
  boom: () => { noise(1.2, 220, 0.6, 0.9, 'lowpass', 40); tone(70, 0.6, 'sine', 0.5, 28); },
  ko: () => { noise(0.12, 300, 1, 0.3, 'lowpass'); tone(320, 0.18, 'triangle', 0.08, 140); },
  hurt: () => { noise(0.15, 500, 1, 0.3, 'lowpass'); tone(180, 0.2, 'sawtooth', 0.08, 90); },
  step: () => noise(0.04, 700, 1, 0.05, 'lowpass'),
  land: () => noise(0.12, 300, 0.8, 0.18, 'lowpass'),
  jump: () => noise(0.08, 1200, 0.7, 0.06, 'bandpass', 2400),
  reload: () => { tone(900, 0.04, 'square', 0.05); setTimeout(() => tone(600, 0.05, 'square', 0.06), 160); },
  hook: () => { noise(0.35, 1500, 1.5, 0.2, 'bandpass', 4000); tone(500, 0.3, 'sawtooth', 0.04, 1200); },
  latch: () => tone(1800, 0.06, 'square', 0.08),
  smoke: () => noise(1.4, 1200, 0.4, 0.22, 'highpass', 300),
  alarm: () => { const n = performance.now(); if (n - alarmT < 900) return; alarmT = n; for (let i = 0; i < 3; i++) { tone(880, 0.2, 'square', 0.06, 660); setTimeout(() => tone(660, 0.2, 'square', 0.06, 880), 220 + i * 440); } },
  spot: () => tone(1200, 0.12, 'square', 0.05, 1600),
  pick: () => { tone(880, 0.1, 'triangle', 0.1); setTimeout(() => tone(1320, 0.15, 'triangle', 0.1), 90); },
  door: () => { noise(0.4, 200, 1, 0.3, 'lowpass'); tone(90, 0.3, 'square', 0.06); },
  term: () => { [600, 900, 1200].forEach((f, i) => setTimeout(() => tone(f, 0.08, 'square', 0.06), i * 70)); },
  free: () => [523, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'triangle', 0.12), i * 110)),
  thunder: () => { noise(2.6, 120, 0.5, 0.7, 'lowpass', 30, 0.4); },
  win: () => [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.12), i * 120)),
  lose: () => [330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sawtooth', 0.06), i * 180)),
  ui: () => tone(1000, 0.04, 'triangle', 0.06),
  whoosh: () => noise(0.45, 600, 0.8, 0.25, 'bandpass', 3000),
  hit: () => { noise(0.3, 150, 0.8, 0.6, 'lowpass', 50); tone(60, 0.4, 'sine', 0.4, 30); },
  glitch: () => { for (let i = 0; i < 5; i++) setTimeout(() => { tone(100 + Math.random() * 2000, 0.05, 'square', 0.05); noise(0.05, 3000, 1, 0.1); }, i * 60); },
  phone: () => { for (let i = 0; i < 2; i++) setTimeout(() => { tone(1400, 0.08, 'square', 0.05); setTimeout(() => tone(1100, 0.08, 'square', 0.05), 100); }, i * 400); },
  type: () => tone(2000 + Math.random() * 400, 0.02, 'square', 0.03),
  heart: () => { tone(60, 0.12, 'sine', 0.4); setTimeout(() => tone(55, 0.14, 'sine', 0.35), 180); },
  engine: () => noise(1.5, 120, 0.6, 0.35, 'lowpass', 60),
  tires: () => noise(0.8, 2500, 2, 0.2, 'bandpass', 1200),
};
export function rain(level) {
  if (!ctx) return;
  if (!rainG) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); rainG = ctx.createGain(); s.buffer = noiseBuf(); s.loop = true; f.type = 'highpass'; f.frequency.value = 1800; rainG.gain.value = 0; s.connect(f); f.connect(rainG); rainG.connect(ctx.destination); s.start(); }
  rainG.gain.setTargetAtTime(on ? level : 0, ctx.currentTime, 0.4);
}
