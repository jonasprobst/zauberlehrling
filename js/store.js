const KEY = 'dungeon-der-runen-3';
const blank = { profiles: [], font: 'andika', strict: false, online: true, sound: true, air: true };
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const fresh = (name, color, ear = null) => ({ id: Math.random().toString(36).slice(2), name, color, ear, step: 0, auto: true, off: [], style: 'GROSS', word: 2, syl: {}, runs: 0, book: [], lastBoss: null });

export const db = { ...blank, ...read(KEY) };
if (!read(KEY)) { // children from version 2 keep their name, colour and learned voice
  const old = read('zauberlehrling-2');
  if (old) { db.font = old.font; db.profiles = old.profiles.map(p => ({ ...fresh(p.name, p.color, p.ear), step: p.level > 1 ? 1 : 0, style: p.level === 1 ? 'klein' : 'GROSS' })); }
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* private mode: play on without saving */ } }
export function newProfile(name, color) { const p = fresh(name, color); db.profiles.push(p); save(); return p; }
