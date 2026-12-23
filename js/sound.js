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
export const sfx = {
  tap: () => tone(660, 0, 0.09, { type: 'triangle', to: 880 }),
  cast: () => { noise(0, 0.5, 500, 5000, 0.3); tone(300, 0, 0.4, { type: 'triangle', to: 1300, vol: 0.16 }); },
  hit: (n = 0) => { tone(170, 0, 0.3, { to: 50, vol: 0.6 }); noise(0, 0.25, 2500, 300, 0.45); [0, 2, 4].forEach((k, i) => tone(PENTA[(k + n) % 9], 0.05 + i * 0.06, 0.35, { type: 'triangle' })); },
  fizzle: () => { noise(0, 0.35, 900, 200, 0.25); tone(330, 0, 0.4, { type: 'triangle', to: 150, vol: 0.18 }); },
  free: () => [0, 2, 4, 5, 7, 8].forEach((k, i) => tone(PENTA[k], i * 0.08, 0.6, { type: 'triangle', vol: 0.2 })),
  win: () => [[523, 0], [523, .14], [523, .28], [698, .42], [880, .7], [784, .9], [1047, 1.1]].forEach(([f, t]) => { tone(f, t, 0.5, { type: 'triangle' }); tone(f / 2, t, 0.5, { vol: 0.2 }); }),
  boss: () => { tone(70, 0, 1.4, { type: 'sawtooth', to: 38, vol: 0.4 }); noise(0, 1.3, 220, 60, 0.7); },
  door: () => { noise(0, 0.7, 250, 900, 0.3, 4); tone(110, 0, 0.6, { to: 190, vol: 0.2 }); },
  voice: (seed, happy) => { const b = 190 + (seed * 67) % 330; [0, .13, .26].forEach((t, i) => tone(b * (happy ? 1 + i * .22 : 1 - i * .12), t, 0.15, { type: 'square', vol: 0.06, to: b * (happy ? 1.5 + i * .2 : .7) })); },
};
