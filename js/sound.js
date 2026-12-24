// All sounds are synthesised, so there is nothing to download.
import { db } from './store.js';
let ctx, out, noiseBuf;
export function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
function tone(f, at = 0, len = 0.2, { type = 'sine', vol = 0.25, to } = {}) {
  if (!db.sound) return;
  audio(); const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
function noise(at, len, from, to, vol = 0.3, q = 1) {
  if (!db.sound) return;
  audio(); const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len);
}
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const clack = (n, gap = 0.07, at = 0) => { for (let i = 0; i < n; i++) { const t = at + i * gap * (0.8 + Math.random() * 0.5); tone(700 + Math.random() * 900, t, 0.05, { type: 'square', vol: 0.09 }); noise(t, 0.04, 3000, 1600, 0.25, 3); } };
export const sfx = {
  tap: () => tone(660, 0, 0.09, { type: 'triangle', to: 880 }),
  step: () => { [0, 0.28, 0.56, 0.84].forEach(t => { noise(t, 0.09, 260, 90, 0.5); tone(82, t, 0.08, { to: 48, vol: 0.3 }); }); },
  cast: () => { noise(0, 0.28, 600, 4800, 0.26); tone(320, 0, 0.24, { type: 'triangle', to: 1200, vol: 0.13 }); },
  hit: (n = 0) => { tone(170, 0, 0.22, { to: 50, vol: 0.6 }); noise(0, 0.2, 2500, 300, 0.45); tone(PENTA[n % 9], 0.03, 0.28, { type: 'triangle' }); tone(PENTA[(n + 2) % 9], 0.09, 0.3, { type: 'triangle' }); },
  fizzle: () => { noise(0, 0.35, 900, 200, 0.25); tone(330, 0, 0.4, { type: 'triangle', to: 150, vol: 0.18 }); },
  rune: () => [0, 2, 4, 7].forEach((k, i) => tone(PENTA[k], i * 0.07, 0.5, { type: 'triangle', vol: 0.2 })),
  win: () => [[523, 0], [523, .14], [523, .28], [698, .42], [880, .7], [784, .9], [1047, 1.1]].forEach(([f, t]) => { tone(f, t, 0.5, { type: 'triangle' }); tone(f / 2, t, 0.5, { vol: 0.2 }); }),
  rumble: (len = 1.4) => { tone(62, 0, len, { type: 'sawtooth', to: 36, vol: 0.3 }); noise(0, len, 200, 60, 0.8); },
  thud: () => { tone(110, 0, 0.45, { to: 30, vol: 0.9 }); noise(0, 0.3, 500, 80, 0.8); },
  roar: (v = 1) => { for (let i = 0; i < 3; i++) tone((95 + i * 41) * v, 0, 1.1, { type: 'sawtooth', to: (48 + i * 15) * v, vol: 0.2 }); noise(0, 1.1, 700, 140, 0.8, 0.7); },
  drums: () => [0, 0.5, 1, 1.25, 1.5, 2].forEach((t, i) => { tone(92, t, 0.3, { to: 38, vol: i === 5 ? 1 : 0.6 }); }),
  sting: () => { [110, 131, 165, 220].forEach(f => tone(f, 0, 1.6, { type: 'sawtooth', vol: 0.1 })); noise(0, 1.2, 5000, 900, 0.25); },
  shield: () => { [880, 1320, 1760].forEach((f, i) => tone(f, i * 0.03, 0.45, { type: 'triangle', vol: 0.15 })); noise(0, 0.25, 3000, 900, 0.4); },
  beam: () => { tone(110, 0, 1.3, { type: 'sawtooth', to: 880, vol: 0.2 }); tone(220, 0, 1.3, { type: 'triangle', to: 1760, vol: 0.25 }); noise(0, 1.3, 400, 7000, 0.4); },
  door: () => { noise(0, 1.1, 190, 520, 0.6, 5); tone(98, 0, 1, { type: 'sawtooth', to: 150, vol: 0.07 }); tone(70, 1, 0.3, { to: 35, vol: 0.7 }); },
  lock: n => { tone(PENTA[n], 0, 0.4, { type: 'triangle', vol: 0.3 }); noise(0, 0.06, 2600, 1200, 0.4, 3); },
  page: () => { noise(0, 0.3, 1800, 5200, 0.25, 0.8); },
  grunt: (v = 1, up) => [0, .12, .24].forEach((t, i) => tone(170 * v * (up ? 1 + i * .25 : 1 - i * .14), t, 0.13, { type: 'square', vol: 0.07, to: 170 * v * (up ? 1.6 : .6) })),
  // decorations
  squeak: () => [0, .11].forEach(t => tone(1500, t, 0.09, { to: 2300, vol: 0.13 })), hmm: () => tone(165, 0, 0.55, { type: 'triangle', to: 125, vol: 0.35 }),
  clank: () => clack(6), blub: () => [0, .13, .22, .4].forEach((t, i) => tone(180 + i * 45, t, 0.12, { to: 420 + i * 60, vol: 0.3 })), giggle: () => [0, .1, .2, .3].forEach((t, i) => tone(720 - i * 45, t, 0.08, { type: 'triangle', to: 880, vol: 0.2 })),
  flush: () => { noise(0.1, 1.3, 1500, 260, 0.5, 0.8); tone(420, 0.9, 0.5, { to: 90, vol: 0.2 }); },
  // ways to lose
  splat: () => { noise(0, 0.25, 900, 200, 0.6); tone(300, 0, 0.3, { to: 70, vol: 0.4 }); }, clatter: () => { clack(10, 0.06, 0.25); tone(120, 0.3, 0.2, { to: 50, vol: 0.5 }); }, crumble: () => { noise(0.1, 0.8, 500, 90, 0.8); clack(5, 0.12, 0.3); },
  drop: () => { tone(1100, 0.1, 0.8, { to: 160, vol: 0.22 }); tone(80, 0.95, 0.3, { to: 40, vol: 0.8 }); }, sink: () => { tone(500, 0.1, 0.8, { to: 90, vol: 0.25 }); tone(300, 1.1, 0.12, { to: 600, vol: 0.2 }); },
  balloon: () => { tone(200, 0, 0.5, { to: 420, vol: 0.2 }); for (let i = 0; i < 9; i++) tone(520 - i * 22, 0.6 + i * 0.13, 0.13, { type: 'sawtooth', to: 380 - i * 24, vol: 0.1 }); }, poof: () => { noise(0, 0.5, 2600, 300, 0.5); tone(900, 0.7, 0.6, { to: 300, vol: 0.12 }); }, fetch: () => { [0, .22, .9, 1.1].forEach(t => { tone(520, t, 0.1, { type: 'square', to: 260, vol: 0.12 }); }); tone(500, 0.35, 0.4, { to: 1200, vol: 0.12 }); },
};
