import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse, isVoice, vowelPart, soundsWrong, earUsable, VOWELS, FRAME } from '../js/ear.js';

const SR = 48000;
const FORMANTS = { A: [950, 1500, 2900], E: [480, 2700, 3400], I: [330, 3200, 3800], O: [500, 950, 2900], U: [370, 800, 2800] };

// child-like voice: harmonics of f0 shaped by the vowel's resonances
function vowel(v, f0, vol = 0.2) {
  const b = new Float32Array(FRAME);
  for (let h = 1; h * f0 < 6000; h++) {
    const f = h * f0, a = FORMANTS[v].reduce((s, F, i) => s + (1 / (i + 1)) / (1 + ((f - F) / 130) ** 2), 0.004);
    for (let i = 0; i < FRAME; i++) b[i] += a * Math.sin(2 * Math.PI * f * i / SR + h);
  }
  const m = Math.max(...b.map(Math.abs));
  return b.map(x => x / m * vol + (Math.random() - 0.5) * 0.004);
}
const frames = (v, f0, vol) => Array.from({ length: 6 }, (_, i) => analyse(vowel(v, f0 + i * 3, vol), SR));
const taught = Object.fromEntries(VOWELS.map(v => [v, vowelPart(frames(v, 280), 0)]));

test('voices are heard; silence, hiss and taps are not', () => {
  for (const v of VOWELS) assert.ok(isVoice(analyse(vowel(v, 280), SR), 0.003));
  const sound = f => analyse(Float32Array.from({ length: FRAME }, (_, i) => f(i)), SR);
  assert.ok(!isVoice(sound(() => 0), 0.003));
  assert.ok(!isVoice(sound(() => Math.random() - 0.5), 0.003));
  assert.ok(!isVoice(sound(i => (Math.random() - 0.5) * Math.exp(-i / 150)), 0.003));
});
test('a correct vowel is not rejected at another pitch or loudness', () => {
  for (const v of VOWELS) for (const f0 of [250, 310]) for (const vol of [0.05, 0.6]) {
    assert.ok(!soundsWrong(vowelPart(frames(v, f0, vol)), v, taught), v + f0);
  }
});
test('a clearly different vowel is noticed', () => {
  for (const [said, want] of [['A', 'I'], ['I', 'A'], ['O', 'E'], ['U', 'A'], ['E', 'O']]) {
    assert.ok(soundsWrong(vowelPart(frames(said, 290)), want, taught), said + want);
  }
});
test('without good teaching every voice counts', () => {
  assert.ok(!earUsable({}));
  assert.ok(!earUsable(Object.fromEntries(VOWELS.map(v => [v, taught.A]))));
  assert.ok(!soundsWrong(taught.A, 'I', {}));
  assert.ok(!soundsWrong(taught.A, null, taught));
});
