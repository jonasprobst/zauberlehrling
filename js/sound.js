// Recorded sounds (snd/*.mp3) and small synthesised ones.
import { db } from './store.js';
let ctx, out, noiseBuf;
const FILES = 'balloon bark bat boing book cast clatter cluck crumble egg eyes fire gate giggle hatch hit iron laugh-drache laugh-gack laugh-koenig laugh-ratte laugh-schlange laugh-steingott lay lid pop portrait run shield shrooms sink snore socket soup spin spit splat squeak step switch tentacle tiptoe toilet torches wake win'.split(' '), bufs = {};
const VOICES = 'slime knochiger bat guard wurm toad ritter pilz sandwurm hund'.split(' ').map(m => 'm-' + m); // the noises of the small monsters
export function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const f of FILES.concat(VOICES)) fetch(`snd/${f}.mp3`).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { ctx.decodeAudioData(b, ok, no); })).then(b => { bufs[f] = b; }).catch(() => {});
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
// ── the quiet air of a place: a loop far behind everything else ──
let place = '', airNow = null;
/** 'night' outside, 'dungeon' inside; without a name it only checks whether it should be on at all. */
export function air(name = place) {
  place = name; const want = db.sound && db.air && !document.hidden && ctx ? place : '';
  if ((airNow?.name || '') === want) return;
  if (airNow) { const { g, s } = airNow, t = ctx.currentTime; airNow = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .5); s?.stop(t + 3); }
  if (!want) return;
  const me = airNow = { name: want, g: ctx.createGain(), s: null }; me.g.gain.value = 0; me.g.connect(ctx.destination);
  clip('air-' + want).then(b => {
    if (!b) { if (airNow === me) airNow = null; return; } if (airNow !== me) return;
    // half a second of the loop is repeated at both ends of the file, so it closes without a gap
    const s = me.s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .25; s.loopEnd = 28.25; s.connect(me.g); s.start(0, .25); me.g.gain.setTargetAtTime(AIR, ctx.currentTime, 1.2);
  });
}
const AIR = .28;
document.addEventListener('visibilitychange', () => air());
addEventListener('pointerup', () => { audio(); air(); }); // browsers allow sound only after a touch
/** Play a recording; `len` fades it out early, so the ear of the game is free again. */
export function sound(name, { rate = 1, vol = .8, at = 0, len } = {}) {
  if (!db.sound) return; audio(); const b = bufs[name]; if (!b) return;
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.setValueAtTime(vol, t);
  if (len) { g.gain.setValueAtTime(vol, t + len * .6); g.gain.linearRampToValueAtTime(.0001, t + len); }
  s.connect(g).connect(ctx.destination); s.start(t); if (len) s.stop(t + len + .02);
}
// The recorded voices, fetched when needed: snd/s/<syllable>.mp3 and snd/v/<line>.mp3.
const clips = new Map();
export function clip(name) {
  if (!clips.has(name)) clips.set(name, fetch(`snd/${name}.mp3`).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => { audio().decodeAudioData(b, ok, no); })).catch(() => { clips.delete(name); return null; }));
  return clips.get(name);
}
/** Play a voice; returns its source, so that it can be stopped. */
export function playClip(buf) { const s = audio().createBufferSource(); s.buffer = buf; s.connect(ctx.destination); s.start(); return s; }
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
  step: () => [0, .28, .56, .84].forEach((t, i) => sound('step', { at: t, rate: i % 2 ? .92 : 1.05, vol: .6 })),
  cast: () => sound('cast'),
  hit: (n = 0) => { sound('hit', { len: .5 }); tone(PENTA[n % 9], 0.03, 0.28, { type: 'triangle', vol: .2 }); tone(PENTA[(n + 2) % 9], 0.09, 0.3, { type: 'triangle', vol: .2 }); },
  fizzle: () => { noise(0, 0.35, 900, 200, 0.25); tone(330, 0, 0.4, { type: 'triangle', to: 150, vol: 0.18 }); },
  rune: () => [0, 2, 4, 7].forEach((k, i) => tone(PENTA[k], i * 0.07, 0.5, { type: 'triangle', vol: 0.2 })),
  win: () => sound('win'),
  thud: () => { tone(110, 0, 0.45, { to: 30, vol: 0.9 }); noise(0, 0.3, 500, 80, 0.8); },
  roar: (v = 1) => { for (let i = 0; i < 3; i++) tone((95 + i * 41) * v, 0, 1.1, { type: 'sawtooth', to: (48 + i * 15) * v, vol: 0.2 }); noise(0, 1.1, 700, 140, 0.8, 0.7); },
  drums: () => [0, 0.5, 1, 1.25, 1.5, 2].forEach((t, i) => { tone(92, t, 0.3, { to: 38, vol: i === 5 ? 1 : 0.6 }); }),
  shield: () => sound('shield'),
  beam: () => { tone(110, 0, 1.3, { type: 'sawtooth', to: 880, vol: 0.2 }); tone(220, 0, 1.3, { type: 'triangle', to: 1760, vol: 0.25 }); noise(0, 1.3, 400, 7000, 0.4); },
  charge: p => { const f = 130 * (1 + p); tone(f, 0, 1, { type: 'triangle', to: f * 2.2, vol: .22 }); noise(0, 1, 300 + p * 400, 2600 + p * 2600, .16); },
  page: () => sound('book'),
  grunt: (v = 1, up) => [0, .12, .24].forEach((t, i) => tone(170 * v * (up ? 1 + i * .25 : 1 - i * .14), t, 0.13, { type: 'square', vol: 0.07, to: 170 * v * (up ? 1.6 : .6) })),
  // ways to lose
  splat: () => sound('splat'), clatter: () => sound('clatter'), crumble: () => sound('crumble'),
  drop: () => { tone(1100, 0.1, 0.8, { to: 160, vol: 0.22 }); tone(80, 0.95, 0.3, { to: 40, vol: 0.8 }); }, sink: () => sound('sink'),
  balloon: () => sound('balloon'), poof: () => sound('pop'), fetch: () => [0, .75].forEach(t => sound('bark', { at: t })),
};
