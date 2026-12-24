// The "ear": pure signal maths, no browser APIs, so it can be tested in Node.
// It answers two questions about a slice of sound:
//   1. Is this a human voice (not a tap, clap or rustle)?
//   2. Which vowel is it, compared with how THIS child says A E I O U?

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const FRAME = 2048;
const BANDS = 22, COEFS = 12;

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, half = len >> 1;
    for (let k = 0; k < half; k++) {
      const c = Math.cos(ang * k), s = Math.sin(ang * k);
      for (let i = k; i < n; i += len) {
        const j = i + half, tr = re[j] * c - im[j] * s, ti = re[j] * s + im[j] * c;
        re[j] = re[i] - tr; im[j] = im[i] - ti; re[i] += tr; im[i] += ti;
      }
    }
  }
}

const mel = f => 2595 * Math.log10(1 + f / 700);
const hz = m => 700 * (10 ** (m / 2595) - 1);
const banks = new Map();
function bank(sr, n) {
  const key = sr + ':' + n;
  if (!banks.has(key)) {
    const lo = mel(150), hi = mel(Math.min(6000, sr / 2));
    banks.set(key, Array.from({ length: BANDS + 2 }, (_, i) => hz(lo + (hi - lo) * i / (BANDS + 1)) * n / sr));
  }
  return banks.get(key);
}

/** How strongly periodic the slice is (0..1). Voices repeat, taps don't. */
function clarity(buf, sr) {
  const dec = Math.max(1, Math.round(sr / 12000)), n = Math.floor(buf.length / dec), rate = sr / dec;
  const x = new Float32Array(n);
  let mean = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < dec; k++) s += buf[i * dec + k]; x[i] = s / dec; mean += x[i]; }
  mean /= n;
  for (let i = 0; i < n; i++) x[i] -= mean;
  let best = 0;
  for (let lag = Math.floor(rate / 600); lag <= rate / 90; lag++) {
    let xy = 0, xx = 0, yy = 0;
    for (let i = 0; i + lag < n; i++) { xy += x[i] * x[i + lag]; xx += x[i] * x[i]; yy += x[i + lag] * x[i + lag]; }
    const r = xy / (Math.sqrt(xx * yy) + 1e-9);
    if (r > best) best = r;
  }
  return best;
}

export function analyse(buf, sr) {
  const n = buf.length;
  let e = 0;
  for (let i = 0; i < n; i++) e += buf[i] * buf[i];
  const rms = Math.sqrt(e / n);
  if (rms < 0.002) return { rms, clarity: 0, feat: null };
  return { rms, clarity: clarity(buf, sr), feat: timbre(buf, sr) };
}

/** Loudness-independent description of the sound's colour (mel cepstrum). */
function timbre(buf, sr) {
  const n = buf.length, re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = buf[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
  fft(re, im);
  const edge = bank(sr, n), log = [];
  for (let b = 1; b <= BANDS; b++) {
    const l = edge[b - 1], c = edge[b], r = edge[b + 1];
    let s = 0, w = 0;
    for (let k = Math.max(1, Math.floor(l)); k <= Math.ceil(r); k++) {
      const g = k <= c ? (k - l) / (c - l) : (r - k) / (r - c);
      if (g > 0) { s += g * (re[k] * re[k] + im[k] * im[k]); w += g; }
    }
    log.push(Math.log(s / (w || 1) + 1e-6));
  }
  const out = [];
  for (let c = 1; c <= COEFS; c++) {
    let s = 0;
    for (let b = 0; b < BANDS; b++) s += log[b] * Math.cos(Math.PI * c * (b + 0.5) / BANDS);
    out.push(s / BANDS);
  }
  return out;
}

export const isVoice = (f, floor) => f.rms > Math.max(0.006, floor * 2.2) && f.clarity > 0.6;

/** Average the vowel part of an utterance. `skip` drops the leading consonant, `tail` the closing one. */
export function vowelPart(frames, skip = 0.35, tail = 0) {
  const peak = Math.max(...frames.map(f => f.rms));
  let use = frames.filter((f, i) => f.feat && i >= frames.length * skip && i < frames.length * (1 - tail) && f.rms > peak * 0.35);
  if (!use.length) use = frames.filter(f => f.feat);
  if (!use.length) return null;
  return use[0].feat.map((_, i) => use.reduce((s, f) => s + f.feat[i], 0) / use.length);
}

export const distance = (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));

/** If two vowels were taught almost identically, the ear can't be trusted. */
export function earUsable(t) {
  if (!t || VOWELS.some(v => !t[v])) return false;
  return VOWELS.every((a, i) => VOWELS.slice(i + 1).every(b => distance(t[a], t[b]) > 0.25));
}

const NEAR = { E: 'I', I: 'E', O: 'U', U: 'O' };
/**
 * Lenient on purpose: only says "wrong" when another vowel fits clearly better.
 * A child who reads correctly must practically never be rejected.
 */
export function soundsWrong(feat, target, templates, strict = false) {
  if (!feat || !target || !earUsable(templates)) return false;
  const d = Object.fromEntries(VOWELS.map(v => [v, distance(feat, templates[v])]));
  const best = VOWELS.reduce((a, b) => d[b] < d[a] ? b : a);
  if (best === target) return false;
  const margin = (strict ? 1.15 : 1.4) * (NEAR[target] === best ? 1.15 : 1);
  return d[target] > d[best] * margin;
}
