import test from 'node:test';
import assert from 'node:assert/strict';
import { pool, pick, defaultLetters, WORDS } from '../js/words.js';

const kid = (level, extra) => ({ level, ...defaultLetters(level), stats: {}, ...extra });

test('every level offers enough to read, without repeats in one round', () => {
  for (let l = 0; l < 4; l++) assert.equal(new Set(pick(kid(l), 9).map(i => i.key)).size, 9);
});
test('capitals first, then lowercase', () => {
  assert.ok(pool(kid(0)).every(i => i.parts[0] === i.parts[0].toUpperCase()));
  assert.ok(pool(kid(1)).every(i => i.parts[0] === i.parts[0].toLowerCase()));
});
test('tiny letter sets still work', () => {
  assert.equal(pick(kid(0, { cons: ['M'], vows: ['A'] }), 9).length, 9);
  const two = pick(kid(0, { cons: ['M'], vows: ['A', 'O'] }), 9);
  assert.ok(two.every((x, i) => !i || x.key !== two[i - 1].key));
});
test('missed syllables come back more often', () => {
  const p = kid(0, { stats: { MA: { ok: 0, miss: 4 } } });
  let hard = 0, other = 0;
  for (let i = 0; i < 2000; i++) {
    const k = pick(p, 1)[0].key;
    if (k === 'MA') hard++;
    if (k === 'LO') other++;
  }
  assert.ok(hard > other * 3);
});
test('every word has syllables and a picture', () => {
  assert.ok(WORDS.every(w => w.parts.length > 1 && w.pic));
});
