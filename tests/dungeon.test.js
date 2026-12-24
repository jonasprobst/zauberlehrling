import test from 'node:test';
import assert from 'node:assert/strict';
import { planDungeon } from '../js/scene.js';

const MONS = ['a', 'b', 'c', 'd', 'e'], plan = () => planDungeon(MONS, 'x');
test('gate first, five monsters in order, then door and boss', () => {
  for (let i = 0; i < 200; i++) { const r = plan(); assert.equal(r[0].kind, 'gate'); assert.deepEqual(r.filter(x => x.monster).map(x => x.monster), MONS); assert.deepEqual(r.slice(-2).map(x => x.kind), ['door', 'boss']); }
});
test('the way to the next monster varies, but stays short', () => {
  const gaps = new Set(), total = [];
  for (let i = 0; i < 300; i++) { const r = plan(); let g = 0; for (const x of r) { if (x.kind === 'walk') g++; else { if (x.kind === 'monster') gaps.add(g); g = 0; } } total.push(r.length); }
  assert.ok(gaps.size >= 3); assert.ok(Math.max(...gaps) <= 4); const avg = total.reduce((a, b) => a + b) / 300; assert.ok(avg > 13 && avg < 19, String(avg));
});
test('a fork never leads straight to a monster, and shapes do not repeat', () => {
  for (let i = 0; i < 200; i++) plan().forEach((x, k, r) => { if (r[k - 1]?.shape === 'fork') assert.equal(x.kind, 'walk'); if (x.kind === 'walk' && r[k - 1]?.kind === 'walk') assert.notEqual(x.shape, r[k - 1].shape); });
});
