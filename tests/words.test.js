import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STEPS, pool, pickFive, portions, learn, vowelOf, show } from '../js/words.js';

const kid = extra => ({ step: 0, auto: true, off: [], syl: {}, runs: 0, ...extra });

test('every syllable has exactly one vowel the ear can check, and is listed once', () => {
  const all = STEPS.flatMap(s => s.list);
  assert.ok(all.every(s => s.match(/[AEIOU]/g).length === 1));
  assert.equal(new Set(all).size, all.length);
});
test('five different syllables, nothing straight from the last dungeon', () => {
  for (let step = 0; step < 5; step++) {
    const p = kid({ step, auto: false }); let last = [];
    for (let i = 0; i < 60; i++) {
      const five = pickFive(p);
      assert.equal(new Set(five).size, 5);
      assert.ok(!five.some(s => last.includes(s)), five + ' after ' + last);
      learn(p, five, i % 3 ? {} : { [five[0]]: 2 }); last = five;
    }
  }
});
test('all syllables of a step get their turn', () => {
  const p = kid({ auto: false });
  for (let i = 0; i < 25; i++) learn(p, pickFive(p), {});
  assert.equal(Object.keys(p.syl).length, STEPS[0].list.length);
});
test('difficult syllables return soon, at most two at a time, until they work', () => {
  const p = kid({ auto: false }); const first = pickFive(p);
  learn(p, first, Object.fromEntries(first.map(s => [s, 2])));
  learn(p, pickFive(p), {});
  const third = pickFive(p);
  assert.equal(third.filter(s => first.includes(s)).length, 2);
});
test('the next step arrives when the current one works, not while it is hard', () => {
  const good = kid(), weak = kid();
  for (let i = 0; i < 12; i++) { learn(good, pickFive(good), {}); const f = pickFive(weak); learn(weak, f, Object.fromEntries(f.map(s => [s, 1]))); }
  assert.ok(good.step >= 1); assert.equal(weak.step, 0);
});
test('BA and DA do not meet in one dungeon, and vowels vary', () => {
  const p = kid({ step: 1, auto: false });
  for (let i = 0; i < 200; i++) {
    const f = pickFive(p); learn(p, f, {});
    assert.ok(!f.some(a => f.some(b => a[0] === 'B' && b === 'D' + a.slice(1))), String(f));
    for (const v of 'AEIOU') assert.ok(f.filter(s => vowelOf(s) === v).length <= 2, String(f));
  }
});
test('a spell mixes different beginnings', () => {
  for (let step = 0; step < 5; step++) { const p = kid({ step, auto: false }); let same = 0; for (let i = 0; i < 100; i++) { const f = pickFive(p); learn(p, f, {}); if (new Set(f.map(s => s.split(/[AEIOU]/)[0])).size < 4) same++; } assert.ok(same < 5, `step ${step}: ${same}`); }
});
test('letters can be switched off, even almost all of them', () => {
  assert.ok(pool(kid({ step: 4, off: ['S'] })).every(x => !x.s.includes('S')));
  const only = kid({ off: 'L S N R F W'.split(' ') });
  learn(only, pickFive(only), {});
  assert.equal(pickFive(only).length, 5);
});
test('writing styles', () => assert.deepEqual(['GROSS', 'klein', 'Gross'].map(s => show('SCHNA', s)), ['SCHNA', 'schna', 'Schna']));
test('the final spell has all five syllables, in portions', () => {
  const five = ['MO', 'LA', 'FA', 'BUS', 'RI'];
  assert.deepEqual(portions(five), [[0, 1], [2, 3], [4]]); assert.deepEqual(portions(five, 3), [[0, 1, 2], [3, 4]]); assert.deepEqual(portions(five, 5), [[0, 1, 2, 3, 4]]);
});
test('neighbours never make a real word', () => {
  for (let step = 0; step < 5; step++) { const p = kid({ step, auto: false }); for (let i = 0; i < 300; i++) { const f = pickFive(p); learn(p, f, {}); f.forEach((s, k) => assert.ok(!['HASE', 'NASE', 'ROSE', 'MAMA', 'LAMA', 'LILA', 'HOSE', 'BLUME', 'NINA'].includes(s + f[k + 1]), f.join())); } }
});
test('every syllable is recorded', () => {
  assert.deepEqual(STEPS.flatMap(s => s.list).filter(s => !existsSync(new URL(`../snd/s/${s.toLowerCase()}.mp3`, import.meta.url))), []);
});
