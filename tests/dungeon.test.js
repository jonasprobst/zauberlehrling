import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { planDungeon, themeOf } from '../js/scene.js';
import { MONSTERS } from '../js/monsters.js';
import { BOSSES } from '../js/bosses.js';

const MONS = ['a', 'b', 'c', 'd', 'e'], plan = last => planDungeon(MONS, 'x', last), pics = r => r.alts ? r.alts.map(a => a.pic) : [r.pic], eggs = r => r.filter(x => x.egg).map(x => x.egg);
test('gate first, five monsters in order, then door and boss', () => {
  for (let i = 0; i < 200; i++) { const r = plan(); assert.equal(r[0].kind, 'gate'); assert.deepEqual(r.filter(x => x.monster).map(x => x.monster), MONS); assert.deepEqual(r.slice(-2).map(x => x.kind), ['door', 'boss']); }
});
test('the way to the next monster varies, but stays short', () => {
  const gaps = new Set(), total = [];
  for (let i = 0; i < 300; i++) { const r = plan(); let g = 0; for (const x of r) { if (x.kind === 'walk') g++; else { if (x.kind === 'monster') gaps.add(g); g = 0; } } total.push(r.length); }
  assert.ok(gaps.size >= 3); assert.ok(Math.max(...gaps) <= 4); const avg = total.reduce((a, b) => a + b) / 300; assert.ok(avg > 13 && avg < 19, String(avg));
});
test('a fork leads to two different corridors, never straight to a monster, and no room comes twice in a row', () => {
  for (let i = 0; i < 300; i++) plan().forEach((x, k, r) => {
    const before = r[k - 1]; if (!before) return; assert.equal(!!x.alts, before.pic === 'gruft-a');
    if (x.alts) { assert.equal(x.kind, 'walk'); assert.notEqual(themeOf(x.alts[0].pic), themeOf(x.alts[1].pic)); }
    assert.ok(pics(x).every(p => p && !pics(before).includes(p)), JSON.stringify([before, x]));
  });
});
test('a few surprises, one per room, never with a monster and never those of the last run; the toilet is rare', () => {
  let last = [], few = 0, toilets = 0; const N = 2000;
  for (let i = 0; i < N; i++) {
    const r = plan(last), e = eggs(r); assert.equal(new Set(e).size, e.length); assert.ok(e.length <= 4); assert.ok(e.every(x => !last.includes(x)));
    r.forEach(x => { if (x.egg) assert.equal(x.kind, 'walk'); }); if (e.length < 2) few++; if (e.includes('toilet')) toilets++; last = e;
  }
  assert.ok(few < N * .12, 'too few: ' + few); assert.ok(toilets > N * .01 && toilets < N * .08, 'toilet: ' + toilets);
});
test('every picture is there', () => {
  const need = [...MONSTERS.flatMap(m => ['idle', 'hit', 'dead'].map(p => m.id + '-' + p)), ...BOSSES.flatMap(b => ['hall-' + b.id, ...['idle', 'attack', 'hit', 'laugh', 'weak', 'dead', 'bye'].map(p => b.id + '-' + p)])];
  for (let i = 0; i < 60; i++) plan().forEach(r => { if (r.kind !== 'boss') need.push(...pics(r)); if (r.egg) need.push('egg-' + r.egg, `egg-${r.egg}-tap`); });
  assert.deepEqual([...new Set(need)].filter(n => !existsSync(new URL(`../img/${n}.webp`, import.meta.url))), []);
});
test('every sound is there', () => {
  const js = readFileSync(new URL('../js/sound.js', import.meta.url), 'utf8'), files = js.match(/FILES = '([^']+)'/)[1].split(' ');
  assert.deepEqual(files.filter(n => !existsSync(new URL(`../snd/${n}.mp3`, import.meta.url))), []);
  assert.deepEqual(BOSSES.flatMap(b => ['laugh-' + b.id, b.cry, b.throws, b.lands]).filter(n => n && !files.includes(n)), []);
});
test('every line is recorded', () => {
  const need = [...BOSSES.flatMap(b => [b.id, ...['wake', 0, 1, 2, 3, 4, 'bye'].map(k => `${b.id}-${k}`)]), 'hoer-mal', 'lies', 'alle', 'buch', 'lernen', ...[...'aeiou'].map(v => 'laut-' + v)];
  assert.deepEqual([...MONSTERS.map(m => 'm-' + m.id), 'air-night', 'air-dungeon'].filter(n => !existsSync(new URL(`../snd/${n}.mp3`, import.meta.url))), []);
  assert.deepEqual(need.filter(n => !existsSync(new URL(`../snd/v/${n}.mp3`, import.meta.url))), []);
});
