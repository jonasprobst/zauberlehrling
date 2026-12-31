// The dungeon, seen through the hero's eyes. Every room is a picture with a real
// hole where the way goes on, and the next room stands behind that hole. Walking
// zooms into it until the next room fills the screen.
import { boss as bossOf } from './bosses.js';
import { src, want, dye, canvas, calm } from './art.js';

const THEMES = { stein: ['stein-a', 'stein-b'], gruft: ['gruft-a', 'gruft-b'], moos: ['moos-a', 'moos-b'], lila: ['lila-a', 'lila-b'], glut: ['glut-a', 'glut-b'] };
const FORK = 'gruft-a'; // the only room with two ways out
export const themeOf = pic => pic.split('-')[0];

// Surprises: room, picture, where to tap (in a 864 x 1152 room), how long the reaction stays (0 = until tapped again)
const EGGS = {
  portrait: ['stein-a', [566, 390, 674, 599], , 650],
  switch: ['stein-a', [580, 265, 634, 588], [570, 480, 650, 600], 0],
  toilet: ['stein-a', [195, 565, 405, 835], , 750],
  bat: [FORK, [345, 383, 520, 472], , 600],
  mouse: [FORK, [605, 735, 705, 880], [600, 735, 712, 885], 800],
  shrooms: ['moos-a', [550, 785, 708, 942], , 650],
  tentacle: ['lila-a', [175, 695, 338, 950], , 650],
  eyes: ['glut-a', [160, 545, 278, 758], , 1300],
};

/**
 * Lay out a whole dungeon: a different number of rooms before every monster,
 * most of them empty, a few with one surprise (never one from the last run).
 */
export function planDungeon(monsters, boss, last = [], rnd = Math.random) {
  const mix = a => a.map(v => [rnd(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), one = a => a[Math.floor(rnd() * a.length)];
  const order = ['stein', ...mix(['gruft', 'moos', 'lila'])], rooms = [{ kind: 'gate', pic: 'gate' }, { kind: 'walk', pic: 'stein-a', dark: true }];
  const flip = pic => pic !== FORK && rnd() < .5;
  const recent = () => rooms.slice(-2).flatMap(r => r.alts ? r.alts.map(a => a.pic) : [r.pic]);
  const pick = (theme, not = []) => {
    const no = [...recent(), ...not, FORK], own = THEMES[theme].filter(p => !no.includes(p)), all = Object.values(THEMES).flat().filter(p => !no.includes(p) && themeOf(p) !== 'glut');
    return one(own.length && rnd() < .75 ? own : all);
  };
  const add = (kind, theme, more = {}) => {
    const r = { kind, ...more };
    if (rooms.at(-1).pic === FORK) { const a = pick(theme), b = pick(one(order), Object.values(THEMES).find(t => t.includes(a))); r.alts = mix([a, b]).map(pic => ({ pic, flip: flip(pic) })); Object.assign(r, r.alts[0]); }
    else { r.pic = pick(theme); r.flip = flip(r.pic); }
    rooms.push(r);
  };
  const walk = (n, theme, forks = true) => { for (let i = 0; i < n; i++) {
    if (forks && !recent().includes(FORK) && rnd() < .26) rooms.push({ kind: 'walk', pic: FORK, flip: false }); else add('walk', theme);
  } };
  monsters.forEach((monster, i) => {
    const theme = order[Math.floor(i * .8) % 4];
    walk(i ? 1 + Math.floor(rnd() ** 2.6 * 3) : rnd() < .4 ? 1 : 0, theme);
    if (rooms.at(-1).pic === FORK) add('walk', theme); // you should see a monster waiting, so never right behind a fork
    add('monster', theme, { monster });
  });
  walk(1 + Math.floor(rnd() * 2), 'glut', false);
  rooms.push({ kind: 'door', pic: 'tor' }, { kind: 'boss', pic: 'hall-' + boss, boss });

  // surprises go into rooms that fit; an empty room may turn into its twin to make space
  const near = (i, pic) => [i - 1, i + 1].some(k => rooms[k] && (rooms[k].alts || [rooms[k]]).some(r => r.pic === pic));
  const twin = (r, i, pic) => pic !== FORK && themeOf(r.pic) === themeOf(pic) && !near(i, pic);
  let left = 3 + (rnd() < .4 ? 1 : 0);
  for (const egg of [...(rnd() < 1 / 20 && !last.includes('toilet') ? ['toilet'] : []), ...mix(Object.keys(EGGS).filter(e => e !== 'toilet' && !last.includes(e)))]) {
    if (!left) break; const pic = EGGS[egg][0], free = rooms.map((r, i) => i).filter(i => rooms[i].kind === 'walk' && !rooms[i].dark && !rooms[i].egg && !rooms[i].alts);
    const i = mix(free.filter(k => rooms[k].pic === pic))[0] ?? mix(free.filter(k => twin(rooms[k], k, pic)))[0];
    if (i !== undefined) { rooms[i].pic = pic; rooms[i].egg = egg; left--; }
  }
  return rooms;
}

// colour and places (%) of the two flames
const STD = [[20.5, 42], [79.5, 42]], PIL = [[23.5, 44], [76.5, 44]], HALL = [[8.5, 33], [91.5, 33]];
const LIGHT = { stein: '#ff9a2e', gruft: '#39b6ff', moos: '#ffcf3a', lila: '#ff9a2e', glut: '#ff6a1e', gate: '#ff9a2e', tor: '#ff8a2e', 'hall-koenig': '#7dff5a', 'hall-steingott': '#ff9a2e', 'hall-drache': '#ff7a1e', 'hall-ratte': '#ff8a2e', 'hall-gack': '#ffb52e', 'hall-schlange': '#ff4fd8' };
const FLAMES = { 'moos-a': PIL, 'glut-b': PIL, gate: [[20.2, 41], [80.3, 41]], tor: [[23.7, 47], [76.2, 47]], 'hall-koenig': HALL, 'hall-steingott': HALL, 'hall-drache': HALL, 'hall-ratte': HALL, 'hall-gack': HALL, 'hall-schlange': HALL };
const depth = r => r.pic === 'gate' ? .463 : r.pic === 'tor' ? .35 : r.pic === FORK ? .5 : .34;
const plain = (el, frames, o) => el.animate(frames, o).finished;
const img = (n, cls = '', style = '') => `<img class="${cls}" style="${style}" src="${src(n)}" alt="" decoding="sync" draggable="false">`;

export class Scene {
  constructor(el) { this.el = el; el.innerHTML = '<div id="cam"></div>'; this.cam = el.firstChild; this.rooms = []; this.i = 0; this.robe = null; this.resize(); }
  get room() { return this.rooms[this.i]; }
  get ahead() { return this.rooms[this.i + 1]; }
  get now() { return this.cam.lastElementChild; }

  resize() {
    const W = innerWidth, H = innerHeight; this.land = matchMedia('(orientation:landscape) and (max-height:1000px)').matches;
    const cx = W * (this.land ? .65 : .5), h = Math.max(H, this.land ? W * .58 : 0, W / H < 1 ? W / .75 : 0), w = h * .75;
    this.box = { x: cx - w / 2, y: (H - h) * .4, w, h };
    Object.assign(this.cam.style, { left: this.box.x + 'px', top: this.box.y + 'px', width: w + 'px', height: h + 'px' }); this.cam.classList.toggle('wide', W > w);
    this.cam.querySelectorAll('.peek').forEach(p => this.place(p, p.classList.contains('big')));
  }
  /** Where a creature stands on the screen. */
  spot(big) {
    const W = innerWidth, H = innerHeight, l = this.land, s = big ? l ? Math.min(H * .74, W * .5) : Math.min(H * .47, W * 1.06) : l ? Math.min(H * .46, W * .34) : Math.min(H * .28, W * .52);
    return { s, x: this.box.x + this.box.w / 2, y: H * (big ? l ? .9 : .735 : l ? .87 : .7) - s * .955 };
  }
  place(p, big) { const { s, x, y } = this.spot(big); Object.assign(p.style, { width: s + 'px', height: s + 'px', left: x - s / 2 - this.box.x + 'px', top: y - this.box.y + 'px' }); }

  start(rooms) { this.rooms = rooms; this.i = 0; this.cam.getAnimations().forEach(a => a.cancel()); this.cam.replaceChildren(this.build(this.room)); this.behind(); }
  preload() { for (const r of [this.room, this.ahead, this.rooms[this.i + 2]]) if (r) want(...(r.alts || [r]).map(a => a.pic), ...(r.egg ? ['egg-' + r.egg, `egg-${r.egg}-tap`] : [])); }

  build(r) {
    const e = document.createElement('div'), th = r.pic.startsWith('hall') || !r.pic.includes('-') ? r.pic : themeOf(r.pic), side = r.pic === 'gate' ? 'gate-side' : r.dark ? 'dark' : r.pic;
    let inner = img(side, 'side l') + img(side, 'side r') + img(r.pic, 'pic');
    if (r.egg) { const [x, y, x2, y2] = EGGS[r.egg][1], st = `left:${x / 8.64}%;top:${y / 11.52}%;width:${(x2 - x) / 8.64}%;height:${(y2 - y) / 11.52}%`; inner += img('egg-' + r.egg, 'egg', st) + (r.egg === 'switch' ? img('dark', 'pic off') : '') + img(`egg-${r.egg}-tap`, 'egg tapped', st); }
    if (r.dark) inner += img('dark', 'pic dk');
    (FLAMES[r.pic] || STD).forEach(([x, y], i) => { inner += `<div class="glow ${i ? 'b' : ''}" style="left:${x}%;top:${y}%;--l:${LIGHT[th]}"></div>`; });
    if (r.kind === 'gate') inner += '<i class="eye" style="left:47.4%"></i><i class="eye" style="left:52.4%"></i>';
    e.className = 'room' + (r.dark ? ' dark unlit' : '');
    e.innerHTML = (r.kind === 'gate' ? `<div class="doors">${img('door-l')}${img('door-r')}</div>` : r.kind === 'door' ? `<div class="doors iron">${img('iron-l')}${img('iron-r')}</div>` : '')
      + `<div class="in" ${r.flip ? 'style="transform:scaleX(-1)"' : ''}>${inner}</div>`
      + (r.kind === 'door' ? `<div class="lock"><div>${img('lock')}${img('lock-wake')}</div><span class="zz">Z</span><span class="zz">Z</span></div>` : '');
    if (this.robe && (r.kind === 'gate' || r.kind === 'door')) { const k = document.createElement('div'); k.className = r.kind === 'gate' ? 'kid' : 'kid small'; k.append(canvas(dye('hero-back', this.robe))); if (r.kind === 'gate') k.append(canvas(dye('hero-cast', this.robe))); e.append(k); }
    const who = r.monster || r.boss;
    if (who) { const p = document.createElement('div'); p.className = 'peek' + (r.boss ? ' big' : ''); p.innerHTML = img(who + '-idle') + (r.boss ? bossOf(who).eyes.map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join('') : ''); this.place(p, r.boss); e.append(p); }
    return e;
  }
  /** Put the next room (or both, at a fork) behind the hole of this one. */
  behind() {
    const next = this.ahead; this.preload(); if (!next) return; const ways = next.alts || [next], s = depth(this.room);
    ways.forEach((w, i) => { const h = document.createElement('div'), r = this.build({ ...next, ...w }), two = ways.length > 1; h.className = 'half' + (two ? i ? ' r' : ' l' : ''); r.style.transform = `translateX(${two ? i ? 12.5 : -12.5 : 0}%) scale(${s})`; r.classList.add('next'); h.append(r); this.now.prepend(h); if (two && i) this.now.insertBefore(this.now.children[1], h); });
  }

  /** The ways out, in screen pixels: middle of the floor line, and the opening above it. */
  exits() {
    const r = this.room, { x, y, w, h } = this.box; if (!r || r.kind === 'gate' || !this.ahead) return []; const d = depth(r);
    return (this.ahead.alts ? [-.125, .125] : [0]).map(o => ({ x: x + w * (.5 + o), y: y + h * (.4 + .6 * d), top: y + h * .33, half: w * (this.ahead.alts ? .11 : .13) }));
  }
  wayAt(px, py) { return this.exits().findIndex(e => Math.abs(px - e.x) < e.half && py > e.top && py < e.y); }

  /** Walk through a way out. `z` = how far the camera is in already; `play` runs the animations. */
  async walk(side = 0, ms = 1200, z = 1, play = plain) {
    const r = this.room, next = this.ahead; if (!next) return; const two = next.alts; if (two) Object.assign(next, two[side]); delete next.alts;
    const s = depth(r), o = two ? side ? 12.5 : -12.5 : 0, K = 10, bob = calm() ? 0 : .8, el = this.now.querySelectorAll(':scope>.half>.next')[two ? side : 0], peek = el.querySelector('.peek'); if (calm()) ms = 300;
    await Promise.race([want(next.pic), new Promise(f => setTimeout(f, 6000))]);
    el.animate([{ filter: 'brightness(.45)' }, { filter: 'brightness(1)' }], { duration: ms, fill: 'forwards' });
    peek?.firstChild.animate([{ filter: 'brightness(0)' }, { filter: 'brightness(0)', offset: .35 }, { filter: 'brightness(1)' }], { duration: ms, fill: 'forwards' }); peek?.querySelectorAll('i').forEach(i => i.animate([{ opacity: getComputedStyle(i).opacity }, { opacity: 0 }], { duration: ms, fill: 'forwards' }));
    await play(this.cam, Array.from({ length: K + 1 }, (_, j) => { const q = z * (1 / s / z) ** (j / K), k = (1 - 1 / q) / (1 - s); return { transform: `translate(${-o * q * k}%,${j % 2 ? -bob : 0}%) scale(${q})` }; }), { duration: ms, fill: 'forwards' });
    if (this.room !== r) return; // started over meanwhile
    this.i++; el.classList.remove('next'); el.style.transform = ''; el.getAnimations().forEach(a => a.cancel()); this.cam.replaceChildren(el); this.cam.getAnimations().forEach(a => a.cancel()); this.behind();
  }

  /** The torches flare up in the dark first room. */
  async light(play = plain) {
    const e = this.now, d = e.querySelector('.dk'); this.room.dark = false; e.classList.remove('dark'); e.querySelectorAll('.side').forEach(i => { i.src = src(this.room.pic); }); if (!d) return;
    await play(d, [{ opacity: 1 }, { opacity: .35, offset: .2 }, { opacity: .85, offset: .38 }, { opacity: .15, offset: .62 }, { opacity: .4, offset: .75 }, { opacity: 0 }], { duration: calm() ? 300 : 560, fill: 'forwards' }); d.remove();
  }

  /** Tap on a surprise: only its own small picture changes. Returns its name. */
  poke(px, py) {
    const r = this.room; if (!r?.egg) return; const { x, y, w, h } = this.box, [, pic, tap, ms] = EGGS[r.egg], [a, b, c, d] = tap || pic, X = (px - x) / w * 864, u = r.flip ? 864 - X : X, v = (py - y) / h * 1152;
    if (u < a - 16 || u > c + 16 || v < b - 16 || v > d + 16) return; const e = this.now; clearTimeout(r.t);
    if (ms) { e.classList.add('tap'); r.t = setTimeout(() => e.classList.remove('tap'), ms); } else e.classList.toggle('dark', e.classList.toggle('tap'));
    return r.egg;
  }
}
