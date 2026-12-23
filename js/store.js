import { defaultLetters } from './words.js';
const KEY = 'zauberlehrling-2';
const blank = { profiles: [], font: 'andika', strict: false, online: true, sound: true };
let data;
try { data = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { data = { ...blank }; }
export const db = data;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode: play on without saving */ } }
export function newProfile(name, color, level) {
  const p = { id: Date.now().toString(36), name, color, level, ...defaultLetters(level), ear: null, stats: {}, album: {}, world: 0, reads: 0, spell: 0 };
  data.profiles.push(p); save(); return p;
}
export function record(p, key, ok) {
  const s = p.stats[key] ??= { ok: 0, miss: 0 };
  if (ok) { s.ok++; p.reads++; } else s.miss++;
  save();
}
