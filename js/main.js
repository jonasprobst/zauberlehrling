import { db, save, newProfile } from './store.js';
import { STEPS, CONSONANTS, pickFive, learn, vowelOf, show as styled } from './words.js';
import { VOWELS, soundsWrong, vowelPart, earUsable } from './ear.js';
import { mic, openMic, listen, learnVowel, speak, quiet, prime, hush, onlineAvailable } from './voice.js';
import { MONSTERS, DEFS, drawMonster } from './monsters.js';
import { BOSSES, boss as bossOf, drawBoss } from './bosses.js';
import { drawKid, COLORS } from './hero.js';
import { Scene, planDungeon } from './scene.js';
import { Fx } from './fx.js';
import { sfx, audio } from './sound.js';

const $ = s => document.querySelector(s), screen = $('#screen'), play = $('#play'), actor = $('#actor'), tablet = $('#tablet');
const RUNES = ['#ff9a1e', '#2f9dff', '#e6b800', '#b45cff', '#ff4f9a'];
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const rnd = a => a[Math.random() * a.length | 0];
document.body.insertAdjacentHTML('afterbegin', DEFS);
const scene = new Scene($('#bg')), fx = new Fx($('#fx'));
let me = null, job = null; // current child; AbortController of whatever is going on
const GATE = () => [{ kind: 'gate', theme: 'stein', seed: 3 }, { kind: 'walk', shape: 'gang', theme: 'stein', deco: ['spinne', 'gemaelde'], seed: 8 }];

// ── frame loop: the scene says where the creature of a room stands ──
let onStage = '', bossCls = '';
function stage(spot) {
  const r = spot && (spot.ahead ? scene.ahead : scene.room), id = r && !r.done ? r.monster || (spot.ahead ? '' : r.boss) : '';
  if (id !== onStage) { onStage = id; actor.hidden = !id; if (id) actor.innerHTML = `<div class="in-it">${r.boss ? drawBoss(id, bossCls) : drawMonster(id)}</div>`; }
  if (!id) return;
  const { land, d } = scene, W = innerWidth, H = innerHeight, vx = scene.vp.x / d, vy = scene.vp.y / d, big = !!r.boss, k = spot.s;
  const size = (big ? land ? Math.min(H * .71, W * .5) : Math.min(H * .47, W * .98) : land ? Math.min(H * .56, W * .42) : Math.min(H * .35, W * .68)) * k;
  const feet = vy + ((big ? land ? .885 : .735 : land ? .87 : .7) * H - vy) * k + spot.y, w = size, h = big ? size * 1.05 : size;
  Object.assign(actor.style, { width: w + 'px', height: h + 'px', left: vx + spot.x - w / 2 + 'px', top: feet - h * .95 + 'px', filter: spot.dark > .02 ? `brightness(${(1 - spot.dark * .93).toFixed(2)})` : '' });
}
let last = performance.now();
(function loop(now) { const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; stage(scene.draw(now)); fx.draw(now, dt); requestAnimationFrame(loop); })(last);
addEventListener('resize', () => { scene.resize(); fx.resize(); placeOrb(); placeArrows(); });

// ── helpers ──
class Gone extends Error {}
/** Start something new: stops everything that was still running. */
function begin() { job?.abort(); quiet(); hideBubble(); Object.assign(fx.orb, { on: false }); fx.guard.on = 0; $('#film').hidden = true; play.hidden = true; scene.dim = 0; job = new AbortController(); return job.signal; }
const wait = (ms, sig) => new Promise((ok, no) => { if (sig.aborted) return no(new Gone()); const t = setTimeout(ok, ms); sig.addEventListener('abort', () => { clearTimeout(t); no(new Gone()); }, { once: true }); });
const still = sig => { if (sig.aborted) throw new Gone(); };
const guard = p => p.catch(e => { if (!(e instanceof Gone)) throw e; });
function show(html, handlers = {}) {
  screen.innerHTML = html; screen.scrollTop = 0;
  screen.onclick = e => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; sfx.tap(); handlers[b.dataset.do]?.(b.dataset.v, b); };
}
let bubbleT;
function hideBubble() { $('#bubble').hidden = true; clearTimeout(bubbleT); }
function say(text, voice = text, opt) { const b = $('#bubble'); b.hidden = true; b.textContent = text; void b.offsetWidth; b.hidden = false; clearTimeout(bubbleT); bubbleT = setTimeout(hideBubble, 3600); return voice ? speak(voice, opt) : Promise.resolve(); }
function replay(el, cls) { el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); }
function hold(btn, done) { let t; const up = () => { clearTimeout(t); btn.classList.remove('down'); }; btn.onpointerdown = () => { btn.classList.add('down'); t = setTimeout(() => { up(); done(); }, 1200); }; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = up; btn.oncontextmenu = e => e.preventDefault(); }
const applyFont = () => document.body.classList.toggle('dys', db.font === 'dys');
const text = s => styled(s, me.style), len = s => s.length > 3 ? 'l5' : s.length > 2 ? 'l3' : '';
const spoken = s => /[AEIOU]$/.test(s) ? s.toLowerCase() + 'h' : s.toLowerCase();
/** The five syllables as one word, each in its rune colour. */
const spellHtml = (five, cols = RUNES) => five.map((s, i) => `<span style="--rc:${cols[i]};animation-delay:${.3 + i * .22}s">${me.style === 'Gross' && i ? s.toLowerCase() : text(s)}</span>`).join('');
const spellLen = five => five.join('').length;
const spot = el => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
const svg = () => actor.querySelector('svg');
const mood = (c, ms) => { const s = svg(); if (!s) return; s.classList.add(c); if (ms) setTimeout(() => s.classList.remove(c), ms); };
applyFont();

// ── start ──
function home() {
  begin(); scene.start(GATE());
  show(`<button class="round corner r hold" id="grown" aria-label="Für Eltern, gedrückt halten">⚙️</button><div class="page gatepage"><h1>Dungeon der Runen<small>Ein Abenteuer für mutige Zauberer</small></h1>
    <div class="row">${db.profiles.map(p => `<button class="kidcard" data-do="play" data-v="${p.id}"><div>${drawKid(p.color)}</div>${esc(p.name)}</button>`).join('')}
    <button class="kidcard plus" data-do="add"><div>＋</div>Neu</button></div></div>`,
  { add: create, play: id => enter(db.profiles.find(p => p.id === id)) });
  hold($('#grown'), parents);
}

function create() {
  begin(); let color = COLORS[db.profiles.length % COLORS.length], name = '';
  const draw = () => {
    show(`<button class="round corner l" data-do="back" aria-label="Zurück">🏰</button><div class="page dim"><h2>Wer wagt sich hinein?</h2><div style="height:170px;width:140px">${drawKid(color)}</div>
      <input type="text" id="nm" maxlength="12" placeholder="Name" aria-label="Name" autocomplete="off" value="${esc(name)}">
      <div class="row">${COLORS.map(c => `<button class="swatch ${c === color ? 'on' : ''}" style="--s:${c}" data-do="color" data-v="${c}" aria-label="Farbe"></button>`).join('')}</div>
      <button class="btn" data-do="ok">Los!</button></div>`,
    { back: home, color: c => { color = c; draw(); }, ok: () => enter(newProfile(name.trim() || 'Zauberer', color)) });
    $('#nm').oninput = e => { name = e.target.value; };
  };
  draw();
}

async function enter(p) {
  me = p; audio(); const sig = begin(); prime();
  show(`<div class="page dim"><h2>Dein Zauberstab braucht deine Stimme</h2><div style="font-size:110px">🎤</div><p class="sub">Bitte das Mikrofon erlauben.<br><small>Deine Stimme wird nicht gespeichert.</small></p></div>`);
  const ok = await openMic(); if (sig.aborted) return;
  if (!ok) return show(`<button class="round corner l" data-do="home" aria-label="Zurück">🏰</button><div class="page dim"><h2>Ohne Stimme kein Zauber</h2><div style="font-size:100px">🙊</div><p class="sub">Dieses Spiel braucht ein Mikrofon.<br>Eltern können es in den Einstellungen des Browsers erlauben.</p><button class="btn" data-do="again">Nochmal versuchen</button></div>`, { home, again: () => enter(p) });
  if (me.ear === null) guard(teach()); else hub();
}

// ── the wand learns the child's voice ──
async function teach(back = hub) {
  const sig = begin(), ear = {};
  const page = i => show(`<div class="page dim"><h2>Dein Zauberstab lernt dich kennen</h2><div style="height:170px;width:140px">${drawKid(me.color)}</div><p class="sub">${i < 5 ? `Sag ganz lang: <b>${VOWELS[i]}${VOWELS[i].toLowerCase().repeat(4)}</b>` : 'Geschafft!'}</p>
    <div class="gems">${VOWELS.map((v, k) => `<div class="gem ${k < i ? 'ok' : k === i ? 'now' : ''}">${v}</div>`).join('')}</div><div class="bar"><i></i></div><button class="btn calm" data-do="skip">Überspringen</button></div>`,
  { skip: () => { me.ear ??= {}; save(); back(); } });
  for (let i = 0; i < 5; i++) {
    page(i); await speak(i ? VOWELS[i].toLowerCase() + 'h' : 'Sag ganz lang: aah'); still(sig);
    const u = await listen({ min: 550, full: 1000, pause: 300, signal: sig, onLevel: p => screen.querySelector('.bar')?.style.setProperty('--p', p) });
    still(sig); ear[VOWELS[i]] = learnVowel(u.frames); fx.color(RUNES[i]);
    sfx.hit(i); hush(700); const g = spot(screen.querySelectorAll('.gem')[i]); fx.burst(g.x, g.y, 26, 330); await wait(650, sig);
  }
  me.ear = ear; save(); page(5); sfx.rune(); fx.confetti(); await wait(1300, sig); back();
}

// ── in front of the gate ──
function hub() {
  begin(); scene.start(GATE());
  show(`<button class="round corner l" data-do="home" aria-label="Zurück">👥</button><div class="page gatepage"><h1>Dungeon der Runen</h1><div class="row"><button class="btn" data-do="go" id="enter">⚔️ Hinein!</button>${me.book.length ? `<button class="btn calm" data-do="book">📖 Zauberbuch ${me.book.length}</button>` : ''}</div></div>`,
    { home, book: () => guard(book()), go: () => guard(dungeon()) });
}

// ── the dungeon ──
const ARROW = '<svg viewBox="0 0 100 100"><path d="M50 8L88 50H66V90H34V50H12Z" fill="#fff8e6" stroke="#6a3a14" stroke-width="8" stroke-linejoin="round"/></svg>';
let arrowTap = null;
function placeArrows() {
  if (!arrowTap) return; const e = scene.exits(), H = innerHeight;
  $('#arrows').innerHTML = e.map((q, i) => `<button class="arrow" style="left:${q.x}px;top:${q.y + (H - q.y) * .42}px;--a:${e.length > 1 ? (i ? 28 : -28) : 0}deg" aria-label="${e.length > 1 ? i ? 'Rechts' : 'Links' : 'Weiter'}">${ARROW}</button>`).join('');
  [...$('#arrows').children].forEach((b, i) => { b.onclick = () => arrowTap?.(i); });
}
const chooseWay = sig => new Promise((ok, no) => { sig.addEventListener('abort', () => { arrowTap = null; $('#arrows').innerHTML = ''; no(new Gone()); }, { once: true }); arrowTap = i => { arrowTap = null; $('#arrows').innerHTML = ''; ok(i); }; placeArrows(); });
$('#bg').onpointerdown = e => { if (!arrowTap) return; const d = scene.poke(e.clientX, e.clientY); if (d) sfx[d.sound]?.(); };
$('#leave').onclick = () => { sfx.tap(); hub(); };

function placeOrb() { const tip = $('#wand .tip'); if (tip) Object.assign(fx.orb, spot(tip)); }
function drawWand() {
  $('#wand').innerHTML = `<svg viewBox="0 0 160 200"><path d="M84 116L30 22" stroke="#22131f" stroke-width="20" stroke-linecap="round"/><path d="M84 116L30 22" stroke="#8a5a34" stroke-width="11" stroke-linecap="round"/><path d="M42 43L30 22" stroke="#ffe58a" stroke-width="12" stroke-linecap="round"/><circle class="tip" cx="25" cy="13" r="4" fill="#fff"/>
    <path d="M98 128Q132 150 190 250L112 290Q78 200 72 152Z" fill="${me.color}" stroke="#22131f" stroke-width="7" stroke-linejoin="round"/><path d="M66 148L106 122L118 138L76 168Z" fill="#ffe58a" stroke="#22131f" stroke-width="6" stroke-linejoin="round"/>
    <path d="M58 104Q66 84 88 88Q108 98 104 122L78 146Q58 140 58 104Z" fill="#ffd2ac" stroke="#22131f" stroke-width="6"/><path d="M62 108l24-10M64 120l26-11M70 131l24-11" stroke="#c98a66" stroke-width="4" stroke-linecap="round"/></svg>`;
}
const runeBar = (five, n, now = -1, used = 0) => { $('#runes').innerHTML = five.map((s, i) => `<div class="slot ${i < n ? len(s) + ' on' : ''} ${i === now ? 'now' : ''} ${i < used ? 'used' : ''}" style="--rc:${RUNES[i]}">${i < n ? text(s) : '?'}</div>`).join(''); };
const desk = on => { $('#desk').classList.toggle('off', !on); $('#wand').classList.toggle('off', !on); if (on) { placeOrb(); setTimeout(placeOrb, 470); } };

async function dungeon() {
  const sig = begin(), five = pickFive(me), trouble = {};
  const gang = shuffle(MONSTERS.filter(m => !(me.lastGang || []).includes(m.id))).slice(0, 5).map(m => m.id);
  const boss = rnd(BOSSES.filter(b => b.id !== me.lastBoss && !me.book.slice(-1).some(e => e.boss === b.id))).id;
  const rooms = planDungeon(gang, boss); bossCls = 's0'; let n = 0;
  screen.innerHTML = ''; scene.start(rooms); drawWand(); desk(false); runeBar(five, 0); $('#name').textContent = ''; $('#slots').innerHTML = ''; play.hidden = false;
  sfx.door(); await scene.slide('open', 1, 1100); still(sig); sfx.step(); await scene.walk(0, 1300); still(sig);
  for (;;) {
    const r = scene.room;
    if (r.kind === 'monster') { await drill(r, five[n], n, trouble, sig); n++; runeBar(five, n); replay($('#runes').children[n - 1], 'pop'); }
    if (r.kind === 'boss') break;
    if (r.kind === 'door') await unlock(five, sig);
    const side = r.kind === 'door' ? 0 : await chooseWay(sig);
    sfx.step(); await scene.walk(side); still(sig);
  }
  await bossFight(bossOf(boss), five, trouble, sig);
  const grown = learn(me, five, trouble); me.lastBoss = boss; me.lastGang = gang;
  me.book.push({ five, boss, style: me.style }); if (me.book.length > 200) me.book.shift(); save();
  await reward(grown, sig);
}

/** One monster, one syllable, five times. */
async function drill(room, syl, n, trouble, sig) {
  const m = MONSTERS.find(q => q.id === room.monster), col = RUNES[n]; fx.color(col); fx.guard.cols = RUNES;
  const slots = k => { $('#slots').innerHTML = [0, 1, 2, 3, 4].map(i => `<div class="slot ${len(syl)} ${i < k ? 'on' : ''}" style="--rc:${col}">${text(syl)}</div>`).join(''); };
  $('#name').textContent = m.name; sfx.grunt(m.voice); replay(actor, 'lunge'); slots(0); hush(500);
  await wait(550, sig);
  if (!me.runs && !n) { desk(true); $('#rune').textContent = text(syl); await say('Lies die Rune laut! Fünf Mal!'); still(sig); }
  for (let k = 0; k < 5; k++) {
    const r = await cast(syl, trouble, sig, () => { mood('laugh', 900); sfx.grunt(m.voice, true); });
    await fire(r, sig); sfx.hit(k); mood('hurt', 330); replay(actor, 'ouch'); replay($('#world'), 'shake'); slots(k + 1); replay($('#slots').children[k], 'pop'); hush(330);
    await wait(k < 4 ? 260 : 380, sig);
  }
  desk(false); svg().classList.remove('laugh', 'hurt'); mood('dead'); sfx[m.end](); const c = spot(actor);
  if (m.end === 'fetch') fx.act(900, t => { const g = fx.g; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.translate(c.x - 60 + t * innerWidth * .8, c.y - Math.sin(t * 3) * 170); g.rotate(t * 14); g.scale(24, 24); g.fillStyle = '#f3e6c0'; g.fillRect(-.8, -.2, 1.6, .4); for (const x of [-.8, .8]) for (const y of [-.24, .24]) { g.beginPath(); g.arc(x, y, .27, 0, 7); g.fill(); } g.restore(); });
  if (['crumble', 'poof', 'sink'].includes(m.end)) fx.smoke(c.x, c.y + 40, 18, 70); if (m.end === 'crumble') fx.debris(c.x, c.y, 14, 'rock', '#7f8cab');
  await wait(1500, sig); $('#name').textContent = '';
  // the rune rises from what is left and flies to its place
  sfx.rune(); const to = spot($('#runes').children[n]), T = text(syl);
  await fx.act(950, t => { const g = fx.g, up = Math.min(1, t * 2.2), e = Math.max(0, (t - .55) / .45) ** 2, x = c.x + (to.x - c.x) * e, y = c.y + (to.y - c.y) * e - Math.sin(up * Math.PI / 2) * 50 * (1 - e), s = up * (1 - e * .6); fx.blob(x, y, 90 * s); g.save(); g.globalCompositeOperation = 'source-over'; g.font = `700 ${64 * s}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10 * s; g.strokeStyle = '#22131f'; g.lineJoin = 'round'; g.strokeText(T, x, y); g.fillStyle = '#fff'; g.fillText(T, x, y); g.restore(); });
  still(sig); fx.burst(to.x, to.y, 20, 260); room.done = true;
}

/** The orb leaves the wand and hits the creature. */
async function fire(r, sig, power = 1) { fx.orb.on = false; hush(900); sfx.cast(); replay($('#wand'), 'cast'); await fx.shoot(r.from, spot(actor), power * (.8 + r.power * .5)); still(sig); hush(300); }

/**
 * Show one syllable and wait until it has really been read. Only a voice
 * counts; after three misses it passes anyway.
 */
async function cast(syl, trouble, sig, onMiss) {
  tablet.className = len(syl); $('#rune').className = ''; $('#rune').textContent = text(syl); desk(true); replay(tablet, 'new'); Object.assign(fx.orb, { on: true, goal: 0, p: 0 });
  const closed = !/[AEIOU]$/.test(syl), miss = () => { trouble[syl] = (trouble[syl] || 0) + 1; };
  return hearIt({ sig, min: 160, full: closed ? 950 : 850, pause: 220, nudge: 'Lies laut!', help: () => speak(spoken(syl), { rate: .7 }), onHelp: miss,
    async wrong(u) {
      let bad = soundsWrong(vowelPart(u.frames, .35, closed ? .35 : 0), vowelOf(syl), me.ear, db.strict);
      if (bad && db.online && onlineAvailable) { await wait(700, sig); if (u.heard.some(h => h.toUpperCase().replace(/[^A-Z]/g, '').replace(/H$/, '') === syl)) bad = false; }
      return bad; },
    async onMiss(n) { miss(); onMiss(); await say(n === 1 ? 'Fast! Schau genau.' : 'Hör mal:'); if (n > 1 && !sig.aborted) await speak(spoken(syl), { rate: .7 }); } });
}

/** The shared loop: listen, glow, judge, retry. */
async function hearIt({ sig, min, full, pause, short, nudge, help, onHelp, wrong, onMiss, onLevel }) {
  let n = 0, heardAt = performance.now(), peak = 0, idle = 0, ear = null;
  // speech output closes the ear, so stop listening while the game talks
  const assist = async () => { heardAt = performance.now() + 2500; onHelp?.(); await help(); heardAt = performance.now(); };
  tablet.onclick = () => { if (performance.now() < (ear || 0)) return; ear = performance.now() + 1500; replay(tablet, 'wob'); assist(); };
  const timer = setInterval(() => { if (performance.now() - heardAt < 9000) return; heardAt = performance.now(); replay(tablet, 'wob'); if (++idle % 3 === 0) assist(); else say(nudge); }, 500);
  try {
    for (;;) {
      peak = 0;
      const u = await listen({ min, full, pause, short, signal: sig, online: !short, onLevel: (p, loud) => { fx.orb.goal = p; fx.orb.loud = p ? loud : 0; if (p) { heardAt = performance.now(); peak = Math.max(peak, loud); } tablet.classList.toggle('hear', p > 0); $('#meter').style.setProperty('--p', p); $('#meter').style.setProperty('--loud', loud); onLevel?.(p); } });
      still(sig); const bad = await wrong(u); still(sig);
      if (!bad || ++n >= 3) return { power: peak, from: { x: fx.orb.x, y: fx.orb.y } };
      hush(900); sfx.fizzle(); fx.smoke(fx.orb.x, fx.orb.y, 14, 10); await onMiss(n); still(sig); heardAt = performance.now();
    }
  } finally { clearInterval(timer); tablet.onclick = null; tablet.classList.remove('hear'); }
}

/** The runes open the iron door. */
async function unlock(five, sig) {
  scene.gems = []; await wait(500, sig); const e = scene.exits()[0], to = { x: e.x, y: innerHeight * .42 };
  for (let i = 0; i < 5; i++) { await fx.shoot(spot($('#runes').children[i]), to, .5, [RUNES[i], '#fff6d8'], 260); still(sig); sfx.lock(i); scene.gems.push(RUNES[i]); await wait(90, sig); }
  await wait(450, sig); replay($('#world'), 'quake'); sfx.door(); fx.dust(12); await scene.slide('open', 1, 1300); still(sig);
}

/** A short film: the script gets waits that end at once when it is skipped. */
async function film(sig, script) {
  const f = $('#film'); let skipped = false; const wake = new Set();
  $('#title').innerHTML = $('#speech').textContent = ''; f.hidden = false; play.hidden = true;
  f.onclick = () => { if (skipped) return; skipped = true; quiet(); wake.forEach(w => w()); };
  const cut = { get skipped() { return skipped; },
    wait: ms => skipped ? Promise.resolve() : new Promise((ok, no) => { const go = () => { clearTimeout(t); wake.delete(go); sig.aborted ? no(new Gone()) : ok(); }, t = setTimeout(go, ms); wake.add(go); sig.addEventListener('abort', go, { once: true }); }),
    do: fn => { if (!skipped) fn(); },
    async talk(line, pitch = .3) { if (skipped) return; $('#speech').textContent = line; mood('roar'); await Promise.all([Promise.race([speak(line, { pitch, rate: .85 }), cut.wait(6000)]), cut.wait(1500)]); svg()?.classList.remove('roar'); $('#speech').textContent = ''; } };
  try { await script(cut); } finally { f.hidden = true; f.onclick = null; if (!sig.aborted) play.hidden = false; }
}
const quake = () => { replay($('#world'), 'quake'); fx.dust(); };
const flash = () => replay($('#flash'), 'go');
const set = (...cls) => { const s = svg(); if (s) s.setAttribute('class', `cr boss ${onStage} ${cls.join(' ')}`); };

async function entrance(b, cut) {
  const mid = () => spot(actor), v = b.id === 'drache' ? .9 : b.id === 'koenig' ? 1.3 : .7;
  if (b.id === 'steingott') { // an old statue. Or is it?
    await cut.wait(1300); cut.do(() => { sfx.rumble(1); quake(); }); await cut.wait(1200);
    cut.do(() => { set('s1'); sfx.sting(); flash(); }); await cut.wait(900); cut.do(() => { quake(); sfx.rumble(1.6); set(); const c = mid(); fx.smoke(c.x, c.y + 120, 40, 170, ['#b8a07a', '#8a7454']); fx.debris(c.x, c.y + 60, 20, 'rock', '#ab7c34'); }); await cut.wait(1300);
  } else if (b.id === 'koenig') { // a heap of bones and a crown
    await cut.wait(1200); cut.do(() => sfx.clatter()); await cut.wait(500); cut.do(() => { set(); sfx.beam(); const c = mid(); fx.smoke(c.x, c.y + 100, 26, 140, ['#7a3ad0', '#4a1e8e']); }); await cut.wait(900); cut.do(() => sfx.clatter()); await cut.wait(1900); cut.do(() => { sfx.thud(); sfx.shield(); flash(); quake(); }); await cut.wait(300);
  } else { // two eyes in the dark
    cut.do(() => { scene.dim = .93; }); await cut.wait(1700); cut.do(() => sfx.hmm()); await cut.wait(1100);
    cut.do(() => { const c = mid(); scene.slide('dim', 0, 350); set('s1', 'roar'); sfx.roar(1.1); flash(); fx.burst(c.x, c.y, 70, 900, b.cols); fx.smoke(c.x, c.y, 26, 160); }); await cut.wait(1000); cut.do(() => { set(); quake(); sfx.thud(); }); await cut.wait(700);
  }
  scene.dim = 0; if (cut.skipped) set();
  await cut.talk(b.wake); cut.do(() => { mood('roar', 1000); sfx.roar(v); quake(); }); await cut.wait(500);
  cut.do(() => { $('#title').innerHTML = `<b>${b.name}</b><i>${b.sub}</i>`; sfx.drums(); }); await cut.wait(2300);
}

async function bossFight(b, five, trouble, sig) {
  await wait(60, sig); // let the boss appear on stage
  await film(sig, cut => entrance(b, cut)); $('#name').textContent = b.name; $('#slots').innerHTML = ''; runeBar(five, 5);
  // 1. charge: every rune breaks a piece off
  for (let i = 0; i < 5; i++) {
    fx.color(RUNES[i]); runeBar(five, 5, i, i); hush(500);
    const r = await cast(five[i], trouble, sig, () => { mood('roar', 700); sfx.grunt(.6, true); });
    await fire(r, sig, 1.2); const piece = actor.querySelector('.x' + (i + 1)); hush(1400);
    sfx.hit(i); sfx.thud(); mood('hurt', 450); replay($('#world'), 'shake'); piece?.classList.add('gone'); const c = spot(actor); fx.debris(c.x, c.y, 9, b.hurl === 'fire' ? 'star' : b.hurl, b.cols[1]);
    runeBar(five, 5, -1, i + 1); actor.style.setProperty('--rage', i + 1); say(b.taunt[i], b.taunt[i], { pitch: .3, rate: .95 }); await wait(850, sig);
    if (i === 1 || i === 3) { // the boss strikes back, the runes protect you
      desk(false); fx.orb.on = false; replay(actor, 'lunge'); mood('roar', 1300); sfx.roar(b.id === 'koenig' ? 1.3 : .8); quake(); await wait(420, sig); const m = spot(actor);
      await fx.hurl(b.hurl, { x: m.x, y: m.y - actor.clientHeight * .12 }, () => { sfx.shield(); replay($('#world'), 'shake'); }); still(sig);
    } else await wait(350, sig);
  }
  // 2. cast: the whole spell in one go
  hideBubble(); mood('roar', 900); sfx.roar(.8); sfx.drums(); quake(); scene.slide('dim', .55, 700); runeBar(five, 5); await wait(1000, sig);
  const N = spellLen(five), rune = $('#rune'); tablet.className = 'all' + (N > 11 ? ' wrap' : ''); tablet.style.setProperty('--n', N); rune.className = 'spell'; rune.innerHTML = spellHtml(five); fx.color('#fff09a'); desk(true); replay(tablet, 'new'); Object.assign(fx.orb, { on: true, goal: 0, p: 0 });
  if (me.book.length < 2) { await say('Und jetzt alle zusammen!'); still(sig); }
  const slow = five.map(spoken).join(', '), light = p => [...rune.children].forEach((e, i) => e.classList.toggle('lit', p * 5 > i + .1));
  await hearIt({ sig, min: 750, full: 2300, pause: 750, short: true, nudge: 'Lies den ganzen Zauberspruch!', help: () => speak(slow, { rate: .7 }), onLevel: light, wrong: u => !!u.short, onMiss: () => { mood('roar', 700); return say('Weiter! Alle fünf Runen!'); } });
  light(1); hush(6000); const from = spot(tablet), to = spot(actor); await wait(250, sig); desk(false); fx.orb.on = false; $('#name').textContent = ''; runeBar(five, 5, -1, 5); sfx.beam();
  await Promise.all([fx.mega({ x: from.x, y: from.y - 60 }, to, RUNES), wait(1000, sig).then(() => { mood('hurt'); quake(); sfx.thud(); })]); still(sig);
  flash(); sfx.thud(); scene.slide('dim', 0, 600);
  // 3. down it goes
  await film(sig, async cut => {
    const c = to; set('dead'); actor.querySelectorAll('.x').forEach(x => x.classList.add('lost'));
    if (b.id === 'steingott') { sfx.crumble(); sfx.rumble(1.8); quake(); for (let i = 0; i < 6; i++) { cut.do(() => { fx.debris(c.x, c.y + i * 14, 12, 'rock', '#c99a48', 560); fx.smoke(c.x, c.y + 110, 12, 170, ['#b8a07a', '#8a7454']); }); await cut.wait(330); } cut.do(() => sfx.squeak()); await cut.wait(900); }
    else if (b.id === 'koenig') { sfx.splat(); fx.smoke(c.x, c.y + 120, 16, 120, ['#7a3ad0', '#4a1e8e']); await cut.wait(900); cut.do(() => sfx.giggle()); await cut.talk(b.bye, .5); await cut.wait(300); set('dead', 'fall'); cut.do(() => { sfx.clatter(); sfx.thud(); }); await cut.wait(1200); }
    else { sfx.balloon(); for (let i = 0; i < 3; i++) { cut.do(() => fx.smoke(c.x, c.y - 10, 12, 40)); await cut.wait(420); } cut.do(() => { sfx.thud(); quake(); }); await cut.wait(1200); cut.do(() => { sfx.squeak(); sfx.rune(); }); await cut.wait(900); }
    if (b.id !== 'koenig') await cut.talk(b.bye, b.id === 'steingott' ? 1.9 : .8);
    sfx.win(); fx.confetti(); $('#title').innerHTML = '<b>Besiegt!</b>'; await cut.wait(1900);
  });
}

// ── the book of magic ──
const WHERE = b => bossOf(b).name;
function pageHtml(e, extra = '', cls = '') {
  const N = spellLen(e.five); return `<div class="book" style="--n:${N}"><div class="pic">${drawBoss(e.boss)}</div><div class="spell ${cls} ${N > 11 ? 'wrap' : ''}">${spellHtml(e.five)}</div>${extra}</div>`;
}

async function reward(grown, sig) {
  play.hidden = true; const e = me.book.at(-1); sfx.page();
  const done = new Promise((ok, no) => { sig.addEventListener('abort', () => no(new Gone()), { once: true }); show(`<div class="page dim"><h2>Ein neuer Zauberspruch!</h2>${pageHtml(e, `<small>${WHERE(e.boss)} besiegt</small>`, 'write')}${grown ? '<p class="sub">✨ Ab jetzt findest du neue Runen! ✨</p>' : ''}<button class="btn" data-do="go">Weiter</button></div>`, { go: ok }); });
  setTimeout(() => { if (!sig.aborted) { sfx.rune(); fx.confetti(); } }, 500); speak('Der Zauberspruch steht jetzt in deinem Buch!');
  await done; hub();
}

/** Leaf through the spells; reading one aloud shows its magic again. */
async function book(at = me.book.length - 1) {
  const sig = begin(), e = me.book[at], b = bossOf(e.boss); sfx.page();
  show(`<button class="round corner l" data-do="back" aria-label="Zurück">🏰</button><div class="page dim"><h2>Dein Zauberbuch</h2>${pageHtml(e, `<small>${b.name}</small><div class="bar"><i></i></div>`)}<div class="nav"><button class="round" data-do="prev" ${at ? '' : 'disabled'} aria-label="Zurückblättern">◀</button>${at + 1} / ${me.book.length}<button class="round" data-do="next" ${at < me.book.length - 1 ? '' : 'disabled'} aria-label="Weiterblättern">▶</button></div></div>`,
    { back: hub, prev: () => guard(book(at - 1)), next: () => guard(book(at + 1)) });
  const el = screen.querySelector('.spell'), bar = screen.querySelector('.bar'), light = p => { bar.style.setProperty('--p', p); [...el.children].forEach((s, i) => s.classList.toggle('lit', p * 5 > i + .1)); };
  await wait(500, sig);
  for (;;) {
    await listen({ min: 750, full: 2300, pause: 750, signal: sig, onLevel: light }); still(sig); light(1); hush(3500); sfx.beam();
    await fx.mega(spot(el), spot(screen.querySelector('.pic')), RUNES); still(sig); flash(); sfx.rune(); fx.confetti();
    // and down goes the boss once more
    const pic = screen.querySelector('.pic svg'); pic.classList.add('dead'); pic.querySelectorAll('.x').forEach(x => x.classList.add('lost')); if (e.boss === 'koenig') { await wait(1500, sig); pic.classList.add('fall'); sfx.clatter(); }
    await wait(4200, sig); light(0); screen.querySelector('.pic').innerHTML = drawBoss(e.boss);
  }
}

// ── parents ──
function parents(id) {
  begin(); const p = db.profiles.find(x => x.id === id) || db.profiles[0];
  const hard = p ? Object.entries(p.syl).filter(([, s]) => s.hard).sort((a, b) => b[1].hard - a[1].hard).slice(0, 10) : [];
  const sw = (key, on, label) => `<label class="sw"><input type="checkbox" data-sw="${key}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
  const chip = (on, act, v, label) => `<button class="chip ${on ? 'on' : ''}" data-do="${act}" data-v="${v}">${label}</button>`, top = screen.scrollTop;
  show(`<button class="round corner l" data-do="home" aria-label="Zurück">🏰</button><div class="page dim"><h2>Für Eltern</h2>
    ${p ? `<div class="row">${db.profiles.map(x => `<button class="btn calm" ${x === p ? 'style="background:#ffc93c"' : ''} data-do="who" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>
    <div class="panel"><h3>${esc(p.name)}</h3><div>Stufe (frühere Stufen kommen weiter vor)</div><div class="row">${STEPS.map((l, i) => chip(i === p.step, 'step', i, `${i + 1}. ${l.hint} · ${l.list[5]}`)).join('')}</div>${sw('auto', p.auto, 'Nächste Stufe von selbst, wenn es gut klappt')}
      <div>Diese Buchstaben kommen vor</div><div class="row">${CONSONANTS.map(c => chip(!p.off.includes(c), 'cons', c, c)).join('')}</div>
      <div>Schreibweise</div><div class="row">${['GROSS', 'klein', 'Gross'].map(s => chip(p.style === s, 'style', s, styled('MA', s))).join('')}</div>
      <div><b>${p.runs}</b> Dungeons geschafft, <b>${Object.keys(p.syl).length}</b> verschiedene Silben gelesen. ${hard.length ? 'Noch schwierig (kommen öfter dran):' : ''}</div><div class="row">${hard.map(([k]) => `<span class="chip warn">${esc(k)}</span>`).join('')}</div>
      <div>Stimme: ${earUsable(p.ear) ? '✅ gelernt' : '⚠️ nicht gelernt oder zu undeutlich. Es zählt jede Stimme.'}</div>
      <div class="row"><button class="btn calm" data-do="teach">🎤 Stimme neu lernen</button><button class="btn calm hold" id="del">🗑 Löschen (halten)</button></div></div>` : ''}
    <div class="panel"><h3>Allgemein</h3>${sw('dys', db.font === 'dys', 'Schrift OpenDyslexic (statt Andika)')}${sw('sound', db.sound, 'Töne und Stimmen')}${sw('strict', db.strict, 'Genauer hinhören (lehnt falsche Vokale eher ab)')}${onlineAvailable ? sw('online', db.online, 'Zusätzlich Spracherkennung des Browsers nutzen (kann Ton an den Browser-Hersteller senden)') : ''}
      <p>Ein Zauber wirkt nur, wenn das Mikrofon eine Stimme hört. Das Spiel erkennt den <b>Vokal</b>, nicht den Konsonanten: MO statt MA fällt auf, LA statt MA nicht. Beim ganzen Zauberspruch hört es nur, ob lang genug gesprochen wurde. Nach drei Fehlversuchen geht es immer weiter. Tippen auf die Silbe liest sie vor.</p></div></div>`,
  { home, who: parents, step: i => { p.step = +i; save(); parents(p.id); }, style: s => { p.style = s; save(); parents(p.id); }, cons: c => { const i = p.off.indexOf(c); if (i >= 0) p.off.splice(i, 1); else if (p.off.length < CONSONANTS.length - 2) p.off.push(c); save(); parents(p.id); },
    teach: async () => { me = p; if (await openMic()) guard(teach(() => parents(p.id))); else say('Das Mikrofon ist nicht erlaubt.'); } });
  screen.scrollTop = top;
  screen.querySelectorAll('[data-sw]').forEach(i => i.onchange = () => { if (i.dataset.sw === 'dys') db.font = i.checked ? 'dys' : 'andika'; else if (i.dataset.sw === 'auto') p.auto = i.checked; else db[i.dataset.sw] = i.checked; applyFont(); save(); });
  if (p) hold($('#del'), () => { db.profiles.splice(db.profiles.indexOf(p), 1); save(); parents(); });
}
home();
