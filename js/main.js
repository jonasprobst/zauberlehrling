import { db, save, newProfile } from './store.js';
import { STEPS, CONSONANTS, pickFive, portions, learn, vowelOf, show as styled } from './words.js';
import { VOWELS, soundsWrong, vowelPart, earUsable } from './ear.js';
import { mic, openMic, listen, learnVowel, speak, preload, quiet, hush, onlineAvailable } from './voice.js';
import { MONSTERS } from './monsters.js';
import { BOSSES, boss as bossOf } from './bosses.js';
import { COLORS, src, want, dye, fill, tinted, calm } from './art.js';
import { Scene, planDungeon } from './scene.js';
import { Actor, wantPoses } from './actor.js';
import { gateFilm, doorFilm } from './films.js';
import { Fx, RUNES } from './fx.js';
import { sfx, sound, audio, air } from './sound.js';

const $ = s => document.querySelector(s), screen = $('#screen'), play = $('#play'), tablet = $('#tablet');
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const rnd = a => a[Math.random() * a.length | 0];
const scene = new Scene($('#bg')), actor = new Actor($('#actor'), scene), fx = new Fx($('#fx'));
const GAME = 'Zauberlehrling';
let me = null, job = null; // current child; AbortController of whatever is going on
const GATE = () => [{ kind: 'gate', pic: 'gate' }, { kind: 'walk', pic: 'stein-a', dark: true }];
const outside = robe => { scene.robe = robe; scene.start(GATE()); actor.enter(); };

let last = performance.now();
(function loop(now) { const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; fx.draw(now, dt); requestAnimationFrame(loop); })(last);
addEventListener('resize', () => { scene.resize(); actor.place(); fx.resize(); placeOrb(); placeArrows(); screen.querySelectorAll('.book').forEach(fit); });
// the rune stones, one per colour, as backgrounds for the little slots
RUNES.concat('#6d6478').forEach((c, i) => { const t = setInterval(() => { const e = tinted('rune', c); if (!e) return; clearInterval(t); e.toBlob(b => document.documentElement.style.setProperty('--rune' + i, `url(${URL.createObjectURL(b)})`)); }, 120); });

// ── helpers ──
class Gone extends Error {}
/** Start something new: stops everything that was still running. The night has an owl that the ear takes for a voice, so wherever it listens it is 'dungeon'. */
function begin(where = 'night') { job?.abort(); quiet(); air(where); hideBubble(); Object.assign(fx.orb, { on: false }); fx.guard.on = 0; fx.ring.stones = []; $('#film').hidden = true; $('#row').innerHTML = ''; play.hidden = true; dim(0); $('#fx').classList.remove('low'); job = new AbortController(); return job.signal; }
const wait = (ms, sig) => new Promise((ok, no) => { if (sig.aborted) return no(new Gone()); const t = setTimeout(ok, ms); sig.addEventListener('abort', () => { clearTimeout(t); no(new Gone()); }, { once: true }); });
const still = sig => { if (sig.aborted) throw new Gone(); };
const guard = p => p.catch(e => { if (!(e instanceof Gone)) throw e; });
function show(html, handlers = {}) {
  screen.innerHTML = html; screen.scrollTop = 0; screen.querySelectorAll('[data-hero]').forEach(c => fill(c, dye('hero-' + c.dataset.hero, c.dataset.col), Math.max(180, c.clientHeight * devicePixelRatio))); screen.querySelectorAll('.book').forEach(fit);
  screen.onclick = e => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; sfx.tap(); handlers[b.dataset.do]?.(b.dataset.v, b); };
}
let bubbleT;
function hideBubble() { $('#bubble').hidden = true; clearTimeout(bubbleT); }
/** Show a message for grown-ups. The game itself talks, because its players are only learning to read. */
function tell(text) { const b = $('#bubble'); b.hidden = true; b.textContent = text; void b.offsetWidth; b.hidden = false; clearTimeout(bubbleT); bubbleT = setTimeout(hideBubble, 3600); }
/** Say recorded lines; without sound they are shown instead. */
function say(text, ...clips) { if (!db.sound) tell(text); return speak(...clips); }
function replay(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
function hold(btn, done) { let t; const up = () => { clearTimeout(t); btn.classList.remove('down'); }; btn.onpointerdown = () => { btn.classList.add('down'); t = setTimeout(() => { up(); done(); }, 1200); }; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = up; btn.oncontextmenu = e => e.preventDefault(); }
const applyFont = () => document.body.classList.toggle('dys', db.font === 'dys');
const text = s => styled(s, me.style), len = s => s.length > 3 ? 'l5' : s.length > 2 ? 'l3' : '';
const spoken = s => 's/' + s.toLowerCase();
const icon = n => `<img src="${src('ico-' + n)}" alt="" draggable="false">`;
const ARROW = '<svg viewBox="0 0 100 100"><path d="M50 8L88 50H66V90H34V50H12Z" fill="#fff8e6" stroke="#6a3a14" stroke-width="8" stroke-linejoin="round"/></svg>';
/** Syllables written as one word, each in its rune colour; `at` are their places among the five. */
const spellHtml = (five, at, style, tag = 'span') => at.map((i, k) => `<${tag} style="--rc:${RUNES[i]}">${style === 'Gross' && k ? five[i].toLowerCase() : styled(five[i], style)}</${tag}>`).join('');

// keep the screen on: the player talks and hardly ever touches it
let awake = null;
async function stayAwake() { if (!me || document.hidden || awake && !awake.released) return; try { awake = await navigator.wakeLock?.request('screen'); } catch { /* not allowed right now, the next tap tries again */ } }
document.addEventListener('visibilitychange', stayAwake); document.addEventListener('pointerdown', stayAwake);
const spot = el => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
const hero = (col, pose = 'front', cls = '') => `<canvas class="hero ${cls}" width="8" height="8" data-hero="${pose}" data-col="${col}" aria-hidden="true"></canvas>`;
const dim = (v, ms = 600) => { const e = $('#dim'); e.style.transitionDuration = ms + 'ms'; e.style.opacity = v; };
applyFont();

// ── start ──
function home() {
  begin(); outside(null);
  show(`<button class="round corner l hold" id="grown" aria-label="Für Eltern, gedrückt halten">${icon('gear')}</button><div class="page gatepage"><h1>${GAME}</h1>
    <div class="row kids">${db.profiles.map(p => `<button class="kidcard ${p.name.length > 7 ? 'long' : ''}" data-do="play" data-v="${p.id}"><div>${hero(p.color)}</div><span>${esc(p.name)}</span></button>`).join('')}
    <button class="kidcard plus" data-do="add" aria-label="Neu"><div>${icon('plus')}</div><span>Neu</span></button></div></div>`,
  { add: create, play: id => enter(db.profiles.find(p => p.id === id)) });
  hold($('#grown'), parents);
}

function create() {
  begin(); let color = COLORS[db.profiles.length % COLORS.length], name = '';
  const draw = () => {
    show(`<button class="round corner l" data-do="back" aria-label="Zurück">${icon('castle')}</button><div class="page dim"><h2>Wer wagt sich hinein?</h2>${hero(color)}
      <input type="text" id="nm" maxlength="12" placeholder="Name" aria-label="Name" autocomplete="off" value="${esc(name)}">
      <div class="row">${COLORS.map(c => `<button class="swatch ${c === color ? 'on' : ''}" style="--s:${c}" data-do="color" data-v="${c}" aria-label="Farbe"></button>`).join('')}</div>
      <button class="btn" data-do="ok">Los!</button></div>`,
    { back: home, color: c => { color = c; draw(); }, ok: () => enter(newProfile(name.trim() || 'Zauberer', color)) });
    $('#nm').oninput = e => { name = e.target.value; };
  };
  draw();
}

async function enter(p) {
  me = p; me.word ??= 2; audio(); stayAwake(); const sig = begin(); preload(['v/lies', 'v/alle', 'v/hoer-mal', 'v/buch', ...(p.ear === null ? ['v/lernen', ...'aeiou'].map(v => v.length > 1 ? v : 'v/laut-' + v) : [])]);
  show(`<div class="page dim"><h2>Dein Zauberstab braucht deine Stimme</h2><div class="pict">${icon('mic')}</div><p class="sub">Bitte das Mikrofon erlauben.<br><small>Deine Stimme wird nicht gespeichert.</small></p></div>`);
  const ok = await openMic(); if (sig.aborted) return;
  if (!ok) return show(`<button class="round corner l" data-do="home" aria-label="Zurück">${icon('castle')}</button><div class="page dim"><h2>Ohne Stimme kein Zauber</h2><div class="pict no">${icon('mic')}</div><p class="sub">Dieses Spiel braucht ein Mikrofon.<br>Eltern können es in den Einstellungen des Browsers erlauben.</p><button class="btn" data-do="again">Nochmal versuchen</button></div>`, { home, again: () => enter(p) });
  if (me.ear === null) guard(teach()); else hub();
}

// ── the wand learns the child's voice ──
async function teach(back = hub) {
  const sig = begin('dungeon'), ear = {};
  const page = i => show(`<div class="page dim"><h2>Dein Zauberstab lernt dich kennen</h2>${hero(me.color, i < 5 ? 'front' : 'win')}<p class="sub">${i < 5 ? `Sag ganz lang: <b>${VOWELS[i]}${VOWELS[i].toLowerCase().repeat(4)}</b>` : 'Geschafft!'}</p>
    <div class="gems">${VOWELS.map((v, k) => `<div class="gem ${k < i ? 'ok' : k === i ? 'now' : ''}">${v}</div>`).join('')}</div><div class="bar"><i></i></div><button class="btn calm" data-do="skip">Überspringen</button></div>`,
  { skip: () => { me.ear ??= {}; save(); back(); } });
  for (let i = 0; i < 5; i++) {
    page(i); await speak(...(i ? [] : ['v/lernen']), 'v/laut-' + VOWELS[i].toLowerCase()); still(sig);
    const u = await listen({ min: 550, full: 1000, pause: 300, signal: sig, onLevel: p => screen.querySelector('.bar')?.style.setProperty('--p', p) });
    still(sig); ear[VOWELS[i]] = learnVowel(u.frames); fx.color(RUNES[i]);
    sfx.hit(i); hush(700); const g = spot(screen.querySelectorAll('.gem')[i]); fx.burst(g.x, g.y, 26, 330); await wait(650, sig);
  }
  me.ear = ear; save(); page(5); sfx.rune(); fx.confetti(); await wait(1300, sig); back();
}

// ── in front of the gate ──
function hub() {
  begin(); outside(me.color);
  show(`<button class="round corner l" data-do="home" aria-label="Zurück">${icon('hats')}</button><div class="page gatepage"><h1>${GAME}</h1><div class="row"><button class="btn" data-do="go" id="enter">${icon('swords')} Hinein!</button>${me.book.length ? `<button class="btn calm" data-do="book" aria-label="Zauberbuch">${icon('book')} ${me.book.length}</button>` : ''}</div></div>`,
    { home, book: () => guard(book()), go: () => guard(dungeon()) });
}

// ── the dungeon ──
let arrowTap = null;
function placeArrows() {
  if (!arrowTap) return; const e = scene.exits(), H = innerHeight;
  $('#arrows').innerHTML = e.map((q, i) => `<button class="arrow" style="left:${q.x}px;top:${q.y + (H - q.y) * (scene.land ? .5 : .42)}px;--a:${e.length > 1 ? (i ? 28 : -28) : 0}deg" aria-label="${e.length > 1 ? i ? 'Rechts' : 'Links' : 'Weiter'}">${ARROW}</button>`).join('');
  [...$('#arrows').children].forEach((b, i) => { b.onclick = () => arrowTap?.(i); });
}
const chooseWay = sig => new Promise((ok, no) => { sig.addEventListener('abort', () => { arrowTap = null; $('#arrows').innerHTML = ''; no(new Gone()); }, { once: true }); arrowTap = i => { arrowTap = null; $('#arrows').innerHTML = ''; ok(i); }; placeArrows(); });
$('#bg').onpointerdown = e => { if (!arrowTap) return quiet(); const d = scene.poke(e.clientX, e.clientY), w = scene.wayAt(e.clientX, e.clientY); if (d) sound(d === 'mouse' && Math.random() < .5 ? 'giggle' : d === 'mouse' ? 'squeak' : d); else if (w >= 0) { sfx.tap(); arrowTap(w); } };
$('#leave').onclick = () => { sfx.tap(); hub(); };

// where the tip of the wand is in the picture of the hand
function placeOrb() { const w = $('#wand'); if (!w.clientWidth) return; const flip = scene.land, x = w.offsetLeft, y = w.offsetTop, s = w.clientWidth; Object.assign(fx.orb, { x: x + s * (flip ? .746 : .254), y: y + s * .166 }); }
const drawWand = () => { $('#wand').innerHTML = '<div><canvas></canvas></div>'; fill($('#wand canvas'), dye('hand', me.color)); };
const runeBar = (five, n, now = -1, used = 0) => { $('#runes').innerHTML = five.map((s, i) => `<div class="slot ${i < n ? len(s) + ' on' : ''} ${i === now ? 'now' : ''} ${i < used ? 'used' : ''}" style="--rc:${RUNES[i]};--st:var(--rune${i < n ? i : 5})">${i < n ? text(s) : '?'}</div>`).join(''); };
const desk = on => { $('#desk').classList.toggle('off', !on); $('#wand').classList.toggle('off', !on); if (on) placeOrb(); };

async function dungeon() {
  const sig = begin('dungeon'), five = pickFive(me), trouble = {};
  const gang = shuffle(MONSTERS.filter(m => !(me.lastGang || []).includes(m.id))).slice(0, 5).map(m => m.id);
  const other = BOSSES.filter(b => b.id !== me.lastBoss && b.id !== me.book.at(-1)?.boss), unseen = other.filter(b => !me.book.some(e => e.boss === b.id)), quick = bossOf(new URLSearchParams(location.search).get('boss')), boss = quick?.id || rnd(unseen.length ? unseen : other).id; // whoever is not in the book yet comes first; ?boss=gack goes straight to that one, for testing
  const rooms = planDungeon(gang, boss, me.lastEggs); let n = 0; me.lastEggs = rooms.filter(r => r.egg).map(r => r.egg); save(); if (quick) { rooms.splice(2, rooms.length - 4); n = five.length; }
  screen.innerHTML = ''; scene.robe = me.color; scene.start(rooms); actor.enter(); drawWand(); desk(false); runeBar(five, 0); $('#slots').innerHTML = '';
  guard(ahead(rooms, five, gang, boss, sig));
  await film(sig, cut => gateFilm(cut, { scene, fx }), true); actor.enter();
  for (;;) {
    const r = scene.room;
    if (r.kind === 'monster') { await drill(r, five[n], n, trouble, sig); n++; runeBar(five, n); replay($('#runes').children[n - 1], 'pop'); }
    if (r.kind === 'door') { await unlock(five, sig); break; }
    const side = await chooseWay(sig); await leaveRoom(); still(sig);
    sfx.step(); await scene.walk(side); still(sig); actor.enter();
  }
  await bossFight(bossOf(boss), five, trouble, sig);
  const grown = learn(me, five, trouble); me.lastBoss = boss; me.lastGang = gang;
  me.book.push({ five, boss, style: me.style }); if (me.book.length > 200) me.book.shift(); save();
  await reward(grown, sig);
}
/** Fetch what this run needs, in the order it will be seen. */
async function ahead(rooms, five, gang, boss, sig) {
  preload([...five.map(spoken), 'v/' + boss, ...['wake', 0, 1, 2, 3, 4, 'bye'].map(k => `v/${boss}-${k}`)]);
  for (const c of [...RUNES, '#ffc62e', '#46b8ff', '#ffb02e', '#ff6a1e']) { tinted('bolt', c); tinted('boom', c); await wait(120, sig); }
  for (const id of gang) { await wantPoses(id); still(sig); }
  await want('tor', 'iron-l', 'iron-r', 'lock', 'lock-wake', 'hall-' + boss); await wantPoses(boss, true); await want('book', 'book-shut', 'hero-win');
}
/** Whoever is beaten fades away before we walk on. */
async function leaveRoom() { if (actor.id) { await actor.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).finished; actor.el.hidden = true; actor.id = ''; } }

/** One monster, one syllable, five times. */
async function drill(room, syl, n, trouble, sig) {
  const m = MONSTERS.find(q => q.id === room.monster), col = RUNES[n]; fx.color(col); fx.guard.cols = RUNES;
  const slots = k => { $('#slots').innerHTML = [0, 1, 2, 3, 4].map(i => `<div class="slot ${len(syl)} ${i < k ? 'on' : ''}" style="--rc:${col}">${text(syl)}</div>`).join(''); };
  actor.hop(); slots(0); sound('m-' + m.id); hush(1000);
  await wait(650, sig);
  if (!me.runs && !n) { tablet.className = len(syl); $('#rune').className = ''; $('#rune').textContent = text(syl); desk(true); await say('Lies laut vor, was auf dem Stein steht! Fünf Mal!', 'v/lies'); still(sig); }
  for (let k = 0; k < 5; k++) {
    const r = await cast(syl, trouble, sig, () => { actor.giggle(); sound('m-' + m.id, { rate: 1.12 }); hush(900); });
    await fire(r, sig); sfx.hit(k); actor.pose('hit', 420); actor.ouch(); impact(m.bits); replay($('#world'), 'shake'); slots(k + 1); replay($('#slots').children[k], 'pop'); hush(480);
    await wait(k < 4 ? 260 : 380, sig);
  }
  desk(false); actor.pose('dead'); actor.drop(); sfx[m.end](); const c = actor.mid;
  if (['crumble', 'poof', 'sink'].includes(m.end)) fx.smoke(c.x, c.y + 40, 18, 70);
  await wait(1100, sig);
  // the rune rises from what is left and flies to its place
  sfx.rune(); const to = spot($('#runes').children[n]), T = text(syl);
  await fx.act(950, t => { const up = Math.min(1, t * 2.2), e = Math.max(0, (t - .55) / .45) ** 2, s = up * (1 - e * .5); fx.stone(c.x + (to.x - c.x) * e, c.y + (to.y - c.y) * e - Math.sin(up * Math.PI / 2) * 60 * (1 - e), 130 * s, col, T); });
  still(sig); fx.burst(to.x, to.y, 20, 260); room.done = true;
}

/** The orb leaves the wand and hits the creature. */
async function fire(r, sig, power = 1) { fx.orb.on = false; hush(900); sfx.cast(); replay($('#wand'), 'cast'); await fx.shoot(r.from, actor.mid, power * (.85 + r.power * .35)); still(sig); hush(300); }
const impact = (bits, size = 1.05) => { const c = actor.mid; fx.boom(c.x, c.y, c.s * size, fx.cols[0]); fx.bits(c.x, c.y, bits, 14); };

/**
 * Show one syllable and wait until it has really been read. Only a voice
 * counts; after three misses it passes anyway.
 */
async function cast(syl, trouble, sig, onMiss) {
  tablet.style.fontSize = ''; tablet.className = len(syl); $('#rune').className = ''; $('#rune').textContent = text(syl); desk(true); replay(tablet, 'new'); Object.assign(fx.orb, { on: true, goal: 0, p: 0 });
  const closed = !/[AEIOU]$/.test(syl), miss = () => { trouble[syl] = (trouble[syl] || 0) + 1; };
  return hearIt({ sig, min: 160, full: closed ? 950 : 850, pause: 220, help: () => speak(spoken(syl)), onHelp: miss,
    async wrong(u) {
      let bad = soundsWrong(vowelPart(u.frames, .35, closed ? .35 : 0), vowelOf(syl), me.ear, db.strict);
      if (bad && db.online && onlineAvailable) { await wait(700, sig); if (u.heard.some(h => h.toUpperCase().replace(/[^A-Z]/g, '').replace(/H$/, '') === syl)) bad = false; }
      return bad; },
    // the first time without a word, then with help, and after that it passes
    async onMiss(n) { miss(); onMiss(); replay(tablet, 'wob'); if (n > 1) await speak('v/hoer-mal', spoken(syl)); } });
}

/** The shared loop: listen, glow, judge, retry. */
async function hearIt({ sig, min, full, pause, count, help, onHelp, wrong, onMiss, onLevel }) {
  let n = 0, heardAt = performance.now(), peak = 0, idle = 0, ear = null;
  // speech output closes the ear, so stop listening while the game talks
  const assist = async () => { heardAt = performance.now() + 2500; onHelp?.(); await help(); heardAt = performance.now(); };
  tablet.onclick = () => { if (performance.now() < (ear || 0)) return; ear = performance.now() + 1500; replay(tablet, 'wob'); assist(); };
  const timer = setInterval(() => { if (performance.now() - heardAt < 9000) return; heardAt = performance.now(); replay(tablet, 'wob'); if (++idle % 3 === 0) assist(); }, 500);
  try {
    for (;;) {
      peak = 0;
      const u = await listen({ min, full, pause, count, signal: sig, online: !count, onLevel: (p, loud) => { fx.orb.goal = p; fx.orb.loud = p ? loud : 0; if (p) { heardAt = performance.now(); peak = Math.max(peak, loud); } tablet.classList.toggle('hear', p > 0); $('#meter').style.setProperty('--p', p); $('#meter').style.setProperty('--loud', loud); onLevel?.(p); } });
      still(sig); const bad = await wrong(u); still(sig);
      if (!bad || ++n >= 3) return { power: peak, from: { x: fx.orb.x, y: fx.orb.y } };
      hush(900); sfx.fizzle(); fx.smoke(fx.orb.x, fx.orb.y, 14, 10); await onMiss(n); still(sig); heardAt = performance.now();
    }
  } finally { clearInterval(timer); tablet.onclick = null; tablet.classList.remove('hear'); }
}

/** The runes open the iron door: each is spoken while it flies into the lock. */
async function unlock(five, sig) {
  await wait(450, sig);
  await film(sig, cut => doorFilm(cut, { scene, fx, row: $('#row'), syllables: five.map(text), voice: i => speak(spoken(five[i])), shake: quake }), true); $('#row').innerHTML = ''; actor.enter();
}

/** A short film: the script gets waits that end at once when it is skipped. */
async function film(sig, script, bare = false) {
  const f = $('#film'); let skipped = false; const wake = new Set(), runs = new Set(), born = performance.now();
  $('#speech').textContent = ''; f.hidden = false; f.classList.toggle('bare', bare); play.hidden = true; hideBubble();
  f.onclick = () => { if (skipped || performance.now() - born < 500) return; skipped = true; quiet(); wake.forEach(w => w()); runs.forEach(a => a.finish()); };
  const cut = { get skipped() { return skipped; },
    wait: ms => skipped ? Promise.resolve() : new Promise((ok, no) => { const go = () => { clearTimeout(t); wake.delete(go); sig.removeEventListener('abort', go); sig.aborted ? no(new Gone()) : ok(); }, t = setTimeout(go, ms); wake.add(go); sig.addEventListener('abort', go, { once: true }); }),
    do: fn => { if (!skipped) fn(); },
    race: p => Promise.race([p, cut.wait(4500)]),
    async play(el, frames, o) { const a = el.animate(frames, skipped ? { ...o, duration: 1 } : o); runs.add(a); try { await a.finished; } catch { /* cancelled */ } runs.delete(a); still(sig); },
    async talk(line, clip) { if (skipped) return; if (!db.sound) $('#speech').textContent = line; await Promise.all([Promise.race([speak(clip), cut.wait(6500)]), cut.wait(db.sound ? 300 : 1800)]); $('#speech').textContent = ''; } };
  try { await script(cut); } finally { f.hidden = true; f.onclick = null; if (!sig.aborted) play.hidden = false; }
}
const quake = () => { replay($('#world'), 'quake'); fx.dust(14); };
const flash = () => replay($('#flash'), 'go');

// a boss leaps at us, and what we hear then
const lunge = (b, ms) => b.jumpy ? actor.bounce(1, ms || 700) : actor.lunge(ms), cry = b => b.cry ? sound(b.cry) : sfx.roar(b.roar);

async function entrance(b, cut) {
  await cut.wait(150); cut.do(() => { actor.pose('laugh'); sound('laugh-' + b.id); quake(); }); if (!cut.skipped) await cut.race(actor.giggle()); if (!cut.skipped) await cut.race(actor.giggle());
  if (b.jumpy) { cut.do(() => { for (let i = 0; i < 3; i++) sound('boing', { at: .12 + i * .52, rate: 1 + i * .12, vol: .6 }); }); if (!cut.skipped) await cut.race(actor.bounce(3, 520)); cut.do(quake); }
  cut.do(() => actor.pose('idle')); await cut.wait(200); cut.do(() => actor.pose('laugh')); await cut.talk(b.wake, `v/${b.id}-wake`); cut.do(() => { actor.pose('attack', 900); lunge(b); cry(b); quake(); if (b.feathers) fx.feathers(actor.mid.x, actor.mid.y, 12); });
  await cut.wait(350); cut.do(() => sfx.drums()); await cut.wait(500); actor.pose('laugh'); await cut.talk(b.me, 'v/' + b.id); await cut.wait(350); actor.pose('idle');
}

async function bossFight(b, five, trouble, sig) {
  await film(sig, cut => entrance(b, cut)); $('#slots').innerHTML = ''; runeBar(five, 5);
  // 1. charge: every rune hurts
  for (let i = 0; i < 5; i++) {
    fx.color(RUNES[i]); runeBar(five, 5, i, i); hush(500);
    const r = await cast(five[i], trouble, sig, () => { actor.pose('laugh', 800); actor.giggle(); sfx.grunt(.6, true); });
    $('#desk').classList.add('off'); // read once is enough here, so the rune goes away until the next one
    await fire(r, sig, 1.25); hush(1400); if (i === 2) actor.rest = 'weak';
    sfx.hit(i); sfx.thud(); actor.pose('hit', 620); actor.ouch(600); impact(b.bits, .8); if (b.feathers) fx.feathers(actor.mid.x, actor.mid.y); replay($('#world'), 'shake');
    runeBar(five, 5, -1, i + 1); const taunt = say(b.taunt[i], `v/${b.id}-${i}`); await wait(850, sig);
    if (i === 1 || i === 3) { // the boss strikes back, the runes protect you
      desk(false); fx.orb.on = false; actor.pose('laugh'); await actor.giggle(500); still(sig); actor.pose('attack', 1500); lunge(b, 1000); if (b.throws) sound(b.throws); else sfx.roar(b.roar); await wait(260, sig); const m = actor.mid;
      await fx.hurl(b.hurl, { x: m.x, y: m.y - m.s * .1 }, () => { sfx.shield(); if (b.lands) sound(b.lands, { rate: .9 + Math.random() * .25 }); replay($('#world'), 'shake'); }); still(sig);
    } else await wait(350, sig);
    await taunt; still(sig);
  }
  // 2. cast: the whole spell, a few runes at a time
  const parts = portions(five, me.word), rune = $('#rune');
  hideBubble(); actor.pose('attack', 900); lunge(b); cry(b); sfx.drums(); quake(); dim(.55, 700); runeBar(five, 5); await wait(1000, sig); actor.pose('idle');
  for (const [k, at] of parts.entries()) {
    const n = at.length, N = at.reduce((c, i) => c + five[i].length, 0), done = k === parts.length - 1, circle = () => { const m = actor.mid, t = tablet.getBoundingClientRect(), low = m.x + m.s * .4 > t.left && m.x - m.s * .4 < t.right ? t.top : innerHeight, w = Math.min(innerWidth, innerHeight) * .17; Object.assign(fx.ring, { x: m.x, y: m.y, w, rx: Math.min(m.s * .56, innerWidth - m.x - w * .55, m.x - w * .55), ry: Math.max(w, Math.min(m.s * .5, low - m.y - w * .7, m.y - spot($('#runes')).y - w)) }); };
    [...$('#runes').children].forEach((e, i) => { e.classList.toggle('now', at.includes(i)); e.classList.toggle('used', i < at[0]); });
    tablet.className = 'all' + (N > 11 ? ' wrap' : ''); tablet.style.setProperty('--n', N); rune.className = 'spell'; rune.innerHTML = spellHtml(five, at, me.style); tablet.style.fontSize = ''; const room = tablet.clientWidth * .88 / rune.offsetWidth; if (room < 1) tablet.style.fontSize = parseFloat(getComputedStyle(tablet).fontSize) * room + 'px'; fx.color('#fff09a'); desk(true); replay(tablet, 'new'); Object.assign(fx.orb, { on: true, goal: 0, p: 0 });
    if (!k && me.book.length < 2) { await say('Und jetzt der grosse Zauberspruch!', 'v/alle'); still(sig); }
    const slow = at.map(i => spoken(five[i])), light = p => [...rune.children].forEach((e, i) => e.classList.toggle('lit', p * n > i + .1));
    await hearIt({ sig, count: n, help: () => speak(...slow), onLevel: light, wrong: u => !!u.short, onMiss: async x => { replay(tablet, 'wob'); if (x > 1) await speak('v/hoer-mal', ...slow); } });
    // the runes leave the tablet and circle the boss, faster with every part
    light(1); hush(done ? 9000 : 1500); fx.orb.on = false; replay($('#wand'), 'cast'); const from = [...rune.children].map(spot); desk(false); circle();
    at.forEach((i, x) => { fx.join({ i, col: RUNES[i], txt: text(five[i]), from: from[x] }); sound('cast', { at: x * .12, rate: .85 + i * .09 }); }); sfx.charge(k / parts.length);
    actor.rest = k ? 'weak' : 'idle'; await wait(650, sig); actor.pose('hit', 450); actor.hop(); replay($('#world'), 'shake'); await wait(done ? 550 : 350, sig);
  }
  // all five are up there: faster and faster, and then they strike
  const to = actor.mid; hush(9000); runeBar(five, 5, -1, 5); sfx.drums(); sfx.beam(); actor.pose('weak'); actor.giggle(1300); dim(.72, 500);
  await fx.release(to, (i, all) => { sound('cast', { rate: 1 + i * .08 }); sfx.hit(i); actor.pose('hit'); replay($('#world'), 'shake'); if (all) { sfx.thud(); actor.ouch(700); quake(); flash(); } }); still(sig); dim(0); await wait(650, sig);
  // 3. down it goes
  await film(sig, async cut => {
    actor.pose('dead'); actor.drop(480); const c = to;
    await FAREWELL[b.id](cut, c, () => cut.talk(b.bye, `v/${b.id}-bye`), b);
  });
}

// how each boss leaves the stage: c = where it stands, bye = its last words
const FAREWELL = {
  // crumbles, and goes back to sleep with his teddy
  async steingott(cut, c, bye, b) { sound('crumble'); quake(); for (let i = 0; i < 3; i++) { cut.do(() => { fx.bits(c.x, c.y + i * 20, b.bits, 12, 1.1); fx.smoke(c.x, c.y + c.s * .3, 10, 170, ['#b8a07a', '#8a7454']); }); await cut.wait(330); } await cut.wait(700); cut.do(() => { actor.pose('bye'); actor.hop(); sound('pop'); }); await bye(); cut.do(() => sound('snore')); await cut.wait(1500); },
  // runs away in his underpants
  async koenig(cut, c, bye) { sound('lid'); await cut.wait(1200); await bye(); actor.pose('bye'); cut.do(() => sound('run')); await cut.play(actor.el, Array.from({ length: 13 }, (_, j) => ({ transform: `translate(${(j / 12) ** 1.5 * innerWidth * 1.15}px,${j % 2 && !calm() ? -7 : 0}%) rotate(${calm() ? 0 : j % 2 ? 5 : -3}deg)` })), { duration: 1350, fill: 'forwards' }); },
  // the egg hatches
  async drache(cut, c, bye) { sound('balloon'); await cut.wait(1300); cut.do(() => { sound('hatch'); actor.move([0, -1, 1, -1, 1, 0].map(k => ({ transform: `rotate(${k * 2}deg)` })), 700); }); await cut.wait(1100); cut.do(() => { const x = c.x + c.s * .27, y = c.y + c.s * .3; actor.pose('bye'); actor.hop(); fx.boom(x, y, c.s * .5, '#ffc62e'); fx.bits(x, y, ['#fff3d6', '#e0453f'], 14, .7); }); await bye(); await cut.wait(500); },
  // falls into his own soup, likes it, and stays for a bath
  async ratte(cut, c, bye) {
    const soup = (n, k) => fx.bits(c.x, c.y - c.s * .02, ['#9fbf3c', '#7d9a2a', '#d8e88a'], n, k);
    sound('soup'); quake(); cut.do(() => soup(30, 1.3)); await cut.wait(500);
    for (let i = 0; i < 2; i++) { cut.do(() => { actor.move([0, -1, 1, -1, 1, 0].map(k => ({ transform: `rotate(${k * 2.5}deg)` })), 600); soup(7, .7); }); await cut.wait(700); }
    cut.do(() => { actor.pose('bye'); actor.hop(); sound('pop'); soup(12, .8); }); await cut.wait(250); await bye(); cut.do(() => { sound('squeak'); actor.giggle(700); }); await cut.wait(900);
  },
  // lays a golden egg by accident and tiptoes away with it
  async gack(cut, c, bye) {
    actor.pose('weak'); cut.do(() => { sound('cluck', { rate: 1.15, vol: .5 }); actor.move(Array.from({ length: 13 }, (_, j) => ({ transform: `translateX(${j % 2 ? 1.2 : -1.2}%) scale(${1 + j * .006},${1 - j * .012})` })), 1000); }); await cut.wait(1000);
    actor.pose('dead'); cut.do(() => { const x = c.x, y = c.y + c.s * .33; sound('lay'); actor.hop(260); fx.feathers(c.x, c.y, 14); fx.boom(x, y, c.s * .5, '#ffc62e'); fx.burst(x, y, 24, 320, ['#ffc62e', '#fff6d8', '#ffe75a']); sfx.rune(); }); await cut.wait(1700);
    cut.do(() => { actor.pose('bye'); actor.hop(); }); await bye(); const far = innerWidth - c.x + c.s * .6, N = 8; cut.do(() => { sound('tiptoe'); sound('tiptoe', { at: 1.5 }); });
    await cut.play(actor.el, Array.from({ length: N * 2 + 1 }, (_, j) => ({ transform: `translate(${Math.ceil(j / 2) / N * far}px,${j % 2 && !calm() ? -5 : 0}%) rotate(${calm() ? 0 : j % 2 ? 4 : -2}deg)` })), { duration: 2600, fill: 'forwards' });
  },
  // jumps much too high and gets stuck in the ceiling
  async schlange(cut, c, bye) {
    const up = c.y - c.s * .49 - innerHeight * .08, body = actor.body, land = `translateY(${-up}px)`; sound('spin'); await cut.wait(650); cut.do(() => sound('gate', { rate: 1.6, vol: .3, len: .7 }));
    await cut.play(body, [{ transform: 'none' }, { transform: 'scale(1.16,.62)' }], { duration: calm() ? 1 : 700, easing: 'ease-out', fill: 'forwards' }); cut.do(() => sound('boing')); actor.el.querySelector('.shadow').style.opacity = .35;
    await cut.play(body, [{ transform: 'scale(1.16,.62)' }, { transform: `translateY(${-up - c.s * .55}px) scale(.86,1.2)` }], { duration: calm() ? 1 : 230, easing: 'ease-in', fill: 'forwards' });
    body.getAnimations().forEach(a => a.cancel()); Object.assign(body.style, { transform: land, transformOrigin: '50% 4%' }); actor.pose('bye');
    cut.do(() => { sound('crumble'); sfx.thud(); quake(); fx.debris(c.x, innerHeight * .08 + c.s * .1, 16, 'rock', '#6a6478', 300); fx.smoke(c.x, innerHeight * .08 + c.s * .12, 14, c.s * .3); }); await cut.wait(900);
    if (!calm()) cut.play(body, Array.from({ length: 11 }, (_, j) => ({ transform: `${land} rotate(${(j % 2 ? 5 : -5) * (1 - j / 14) * (j && j < 10 ? 1 : 0)}deg)`, easing: 'ease-in-out' })), { duration: 4600 });
    await bye(); cut.do(() => { sound('boing', { rate: 1.3, vol: .4 }); fx.dust(10); }); await cut.wait(900);
  },
};

// ── the book of magic ──
// how a beaten boss looks in the book
const beaten = id => src(`${id}-${['koenig', 'schlange'].includes(id) ? 'dead' : 'bye'}`);
const bookHtml = (e, pic = beaten(e.boss), cls = '') => `<div class="book ${cls}"><img class="paper" src="${src('book')}" alt=""><img class="foe" src="${pic}" alt="${bossOf(e.boss).name}"><div class="spell">${portions(e.five, me.word).map(at => `<div>${spellHtml(e.five, at, e.style, 'b')}</div>`).join('')}</div></div>`;
/** Write the spell as large as the page allows, one portion per line. */
function fit(book) {
  const box = book.querySelector('.spell'), W = box.clientWidth, H = box.clientHeight, rows = [...box.children]; if (!W) return;
  box.style.fontSize = '40px'; const wide = Math.max(...rows.map(r => r.offsetWidth)), high = rows.reduce((h, r) => h + r.offsetHeight, 0) + (rows.length - 1) * 8;
  box.style.fontSize = 40 * Math.min(W / wide, H / high, .24 * W / 40) + 'px';
}
document.fonts?.addEventListener('loadingdone', () => screen.querySelectorAll('.book').forEach(fit));

/** The book drops in, opens, and the new spell is written into it. */
async function reward(grown, sig) {
  play.hidden = true; const e = me.book.at(-1); await want('book', 'book-shut'); still(sig);
  const done = new Promise((ok, no) => { sig.addEventListener('abort', () => no(new Gone()), { once: true }); show(`<div class="rays"></div><div class="page win"><h2>Besiegt!</h2>${bookHtml(e, undefined, 'shut')}<div class="after">${grown ? '<p class="sub">✨ Ab jetzt findest du neue Runen! ✨</p>' : ''}${hero(me.color, 'win', 'cheer')}<button class="btn" data-do="go">Weiter</button></div></div>`, { go: ok }); });
  guard(writeSpell(sig)); await done; hub();
}
async function writeSpell(sig) {
  const b = screen.querySelector('.book'), tags = [...b.querySelectorAll('.spell b')], quick = calm(), run = async (el, k, ms, o) => { await el.animate(k, { duration: quick ? 1 : ms, ...o }).finished; still(sig); }, h = b.clientWidth;
  tags.forEach(t => { t.style.opacity = 0; }); b.insertAdjacentHTML('beforeend', `<img class="paper cover" src="${src('book-shut')}" alt="">`);
  await run(b, [{ transform: `translateY(${-h * 1.4}px) rotate(-14deg)`, easing: 'ease-in' }, { transform: 'none', offset: .5 }, { transform: 'translateY(-7%) rotate(3deg)', offset: .68 }, { transform: 'none', offset: .84 }, { transform: 'translateY(-1.5%)', offset: .92 }, { transform: 'none' }], 760); await wait(260, sig);
  sfx.page(); await run(b, [{ transform: 'none' }, { transform: 'scale(.1,1.06)' }], 130, { easing: 'ease-in' }); b.classList.remove('shut'); b.querySelector('.cover').remove(); fit(b); const m = spot(b); screen.querySelector('h2').textContent = 'Ein neuer Zauberspruch!'; fx.boom(m.x, m.y, h * 1.25, '#ffc62e', 600);
  await run(b, [{ transform: 'scale(.1,1.06)' }, { transform: 'scale(1.07,.97)', offset: .6 }, { transform: 'none' }], 260); await wait(200, sig);
  for (const [i, t] of tags.entries()) { t.style.opacity = 1; const z = spot(t); sound('socket', { rate: 1 + i * .12, vol: .5 }); fx.bits(z.x, z.y, [RUNES[i], '#ffffff'], 5, .4); t.animate([{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: .7 }, { transform: 'none' }], quick ? 1 : 230); await wait(290, sig); }
  screen.querySelector('.cheer')?.classList.add('on'); sfx.win(); $('#fx').classList.add('low'); fx.confetti(); await wait(900, sig); speak('v/buch');
}

/** Leaf through the spells; reading one aloud shows its magic again. */
async function book(at = me.book.length - 1) {
  const sig = begin('dungeon'), e = me.book[at], b = bossOf(e.boss), pic = p => src(`${b.id}-${p}`); sfx.page(); for (const c of [...RUNES, '#ffc62e']) { tinted('bolt', c); tinted('boom', c); } want(b.id + '-hit');
  show(`<button class="round corner l" data-do="back" aria-label="Zurück">${icon('castle')}</button><div class="page dim bookpage"><h2>Dein Zauberbuch</h2>${bookHtml(e, pic('idle'), 'turn')}<div class="under"><div class="talk">${icon('mic')}<div class="bar"><i></i></div></div><div class="nav"><button class="flip" data-do="prev" ${at ? '' : 'disabled'} aria-label="Zurückblättern" style="--a:-90deg">${ARROW}</button>${at + 1} / ${me.book.length}<button class="flip" data-do="next" ${at < me.book.length - 1 ? '' : 'disabled'} aria-label="Weiterblättern" style="--a:90deg">${ARROW}</button></div></div></div>`,
    { back: hub, prev: () => guard(book(at - 1)), next: () => guard(book(at + 1)) });
  const el = screen.querySelector('.spell'), bar = screen.querySelector('.bar'), foe = screen.querySelector('.foe'), rows = [...el.children], parts = portions(e.five, me.word).map(at => at.map(i => spoken(e.five[i])));
  const light = (row, p) => { bar.style.setProperty('--p', p); [...row.children].forEach((s, i, all) => s.classList.toggle('lit', p * all.length > i + .1)); };
  preload(parts.flat()); rows.forEach((row, i) => { row.onclick = () => speak(...parts[i]); });
  await wait(500, sig);
  for (;;) {
    for (const row of rows) {
      rows.forEach(r => r.classList.toggle('now', r === row));
      while ((await listen({ count: row.children.length, signal: sig, onLevel: p => light(row, p) }) || {}).short) still(sig);
      still(sig); light(row, 1); if (row !== rows.at(-1)) { sfx.rune(); hush(650); await wait(300, sig); }
    }
    rows.forEach(r => r.classList.remove('now')); hush(4500); sfx.beam();
    await fx.mega(spot(el), spot(foe), RUNES, (i, all) => { sound('cast', { rate: 1 + i * .07 }); if (all) { foe.src = pic('hit'); sfx.hit(4); flash(); } }); still(sig); await wait(500, sig);
    foe.src = beaten(b.id); foe.animate([{ transform: 'translateY(-8%)' }, { transform: 'none' }], 200); sfx.rune(); $('#fx').classList.add('low'); fx.confetti(); // and down goes the boss once more
    await wait(4000, sig); $('#fx').classList.remove('low'); rows.forEach(r => light(r, 0)); foe.src = pic('idle');
  }
}

// ── parents ──
function parents(id) {
  begin(); const p = db.profiles.find(x => x.id === id) || db.profiles[0];
  const hard = p ? Object.entries(p.syl).filter(([, s]) => s.hard).sort((a, b) => b[1].hard - a[1].hard).slice(0, 10) : [];
  const sw = (key, on, label) => `<label class="sw"><input type="checkbox" data-sw="${key}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
  const chip = (on, act, v, label) => `<button class="chip ${on ? 'on' : ''}" data-do="${act}" data-v="${v}">${label}</button>`, top = screen.scrollTop;
  show(`<button class="round corner l" data-do="home" aria-label="Zurück">${icon('castle')}</button><div class="page dim"><h2>Für Eltern</h2>
    ${p ? `<div class="row">${db.profiles.map(x => `<button class="btn calm" ${x === p ? 'style="background:#ffc93c"' : ''} data-do="who" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>
    <div class="panel"><h3>${esc(p.name)}</h3><div>Stufe (frühere Stufen kommen weiter vor)</div><div class="row">${STEPS.map((l, i) => chip(i === p.step, 'step', i, `${i + 1}. ${l.hint} · ${l.list[5]}`)).join('')}</div>${sw('auto', p.auto, 'Nächste Stufe von selbst, wenn es gut klappt')}
      <div>Diese Buchstaben kommen vor</div><div class="row">${CONSONANTS.map(c => chip(!p.off.includes(c), 'cons', c, c)).join('')}</div>
      <div>Schreibweise</div><div class="row">${['GROSS', 'klein', 'Gross'].map(s => chip(p.style === s, 'style', s, styled('MA', s))).join('')}</div>
      <div>So viele Silben vom Zauberspruch kommen beim Boss aufs Mal</div><div class="row">${[2, 3, 4, 5].map(n => chip((p.word || 2) === n, 'word', n, n)).join('')}</div>
      <div><b>${p.runs}</b> Dungeons geschafft, <b>${Object.keys(p.syl).length}</b> verschiedene Silben gelesen. ${hard.length ? 'Noch schwierig (kommen öfter dran):' : ''}</div><div class="row">${hard.map(([k]) => `<span class="chip warn">${esc(k)}</span>`).join('')}</div>
      <div>Stimme: ${earUsable(p.ear) ? '✅ gelernt' : '⚠️ nicht gelernt oder zu undeutlich. Es zählt jede Stimme.'}</div>
      <div class="row"><button class="btn calm" data-do="teach">Stimme neu lernen</button><button class="btn calm hold" id="del">Löschen (halten)</button></div></div>` : ''}
    <div class="panel"><h3>Allgemein</h3>${sw('dys', db.font === 'dys', 'Schrift OpenDyslexic (statt Andika)')}${sw('sound', db.sound, 'Töne und Stimmen')}${sw('air', db.air, 'Leise Umgebungsgeräusche')}${sw('strict', db.strict, 'Genauer hinhören (lehnt falsche Vokale eher ab)')}${onlineAvailable ? sw('online', db.online, 'Zusätzlich Spracherkennung des Browsers nutzen (kann Ton an den Browser-Hersteller senden)') : ''}
      <p>Ein Zauber wirkt nur, wenn das Mikrofon eine Stimme hört. Das Spiel erkennt den <b>Vokal</b>, nicht den Konsonanten: MO statt MA fällt auf, LA statt MA nicht. Beim ganzen Zauberspruch hört es nur, ob lang genug gesprochen wurde. Der erste Fehler bleibt still, beim zweiten sagt das Spiel die Silbe vor, danach geht es weiter. Tippen auf die Silbe liest sie vor.</p></div></div>`,
  { home, who: parents, step: i => { p.step = +i; save(); parents(p.id); }, style: s => { p.style = s; save(); parents(p.id); }, word: n => { p.word = +n; save(); parents(p.id); }, cons: c => { const i = p.off.indexOf(c); if (i >= 0) p.off.splice(i, 1); else if (p.off.length < CONSONANTS.length - 2) p.off.push(c); save(); parents(p.id); },
    teach: async () => { me = p; if (await openMic()) guard(teach(() => parents(p.id))); else tell('Das Mikrofon ist nicht erlaubt.'); } });
  screen.scrollTop = top;
  screen.querySelectorAll('[data-sw]').forEach(i => i.onchange = () => { if (i.dataset.sw === 'dys') db.font = i.checked ? 'dys' : 'andika'; else if (i.dataset.sw === 'auto') p.auto = i.checked; else db[i.dataset.sw] = i.checked; applyFont(); save(); air(); });
  if (p) hold($('#del'), () => { db.profiles.splice(db.profiles.indexOf(p), 1); save(); parents(); });
}
home();
