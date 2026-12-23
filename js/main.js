import { db, save, newProfile, record } from './store.js';
import { LEVELS, CONSONANTS, VOWEL_LIST, defaultLetters, pick, pool, plain, spoken } from './words.js';
import { VOWELS, soundsWrong, vowelPart, earUsable } from './ear.js';
import { mic, openMic, listen, learnVowel, speak, quiet, prime, canSpeak, hush, onlineAvailable } from './voice.js';
import { MONSTERS, BOSSES, creature, drawCreature, drawKid, drawOwl, COLORS } from './art.js';
import { Scene, WORLDS, thumb } from './scene.js';
import { Fx, SPELLS } from './fx.js';
import { sfx, audio } from './sound.js';

const $ = s => document.querySelector(s), screen = $('#screen'), fight = $('#fight');
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rnd = a => a[Math.random() * a.length | 0];
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const scene = new Scene($('#bg')), fx = new Fx($('#fx'));
let me = null, job = null; // current child; AbortController of whatever is going on
$('#owl').innerHTML = drawOwl();

addEventListener('resize', () => { scene.resize(); fx.resize(); placeOrb(); });
let last = performance.now();
(function loop(now) { const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; scene.draw(now); fx.draw(now, dt); requestAnimationFrame(loop); })(last);

// ── helpers ──
class Gone extends Error {}
/** Start something new: stops everything that was still running. */
function begin() { job?.abort(); quiet(); hideBubble(); fx.orb.on = false; job = new AbortController(); return job.signal; }
const wait = (ms, sig) => new Promise((ok, no) => { if (sig.aborted) return no(new Gone()); const t = setTimeout(ok, ms); sig.addEventListener('abort', () => { clearTimeout(t); no(new Gone()); }, { once: true }); });
const still = sig => { if (sig.aborted) throw new Gone(); };
const guard = p => p.catch(e => { if (!(e instanceof Gone)) throw e; });
function show(html, handlers = {}) {
  fight.hidden = true; screen.innerHTML = html; screen.scrollTop = 0;
  screen.onclick = e => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; sfx.tap(); handlers[b.dataset.do]?.(b.dataset.v, b); };
}
const tapped = (html, sig) => new Promise((ok, no) => { sig.addEventListener('abort', () => no(new Gone()), { once: true }); const keep = fight.hidden; show(html, { go: v => { screen.innerHTML = ''; ok(v); } }); fight.hidden = keep; });
let bubbleT;
function hideBubble() { $('#bubble').hidden = true; clearTimeout(bubbleT); }
function say(text, voice = text) { const b = $('#bubble'); b.hidden = true; b.textContent = text; void b.offsetWidth; b.hidden = false; clearTimeout(bubbleT); bubbleT = setTimeout(hideBubble, 4200); return speak(voice); }
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function hold(btn, done) { let t; const up = () => { clearTimeout(t); btn.classList.remove('down'); }; btn.onpointerdown = () => { btn.classList.add('down'); t = setTimeout(() => { up(); done(); }, 1200); }; btn.onpointerup = btn.onpointerleave = btn.onpointercancel = up; btn.oncontextmenu = e => e.preventDefault(); }
const applyFont = () => document.body.classList.toggle('dys', db.font === 'dys');
applyFont();

// ── start ──
function home() {
  begin(); scene.set(0);
  show(`<button class="round corner r hold" id="grown" aria-label="Für Eltern, gedrückt halten">⚙️</button><div class="page"><h1>Zauber&shy;lehrling</h1>
    <div class="parade">${['zotti', 'blubb', 'drako', 'huibu'].map(m => `<div>${drawCreature(m)}</div>`).join('')}</div>
    <h2>${db.profiles.length ? 'Wer zaubert heute?' : 'Lies laut und befreie die Monster!'}</h2>
    <div class="row">${db.profiles.map(p => `<button class="kidcard" data-do="play" data-v="${p.id}"><div>${drawKid(p.color)}</div>${esc(p.name)}</button>`).join('')}
    <button class="kidcard plus" data-do="add"><div>＋</div>Neu</button></div></div>`,
  { add: create, play: id => enter(db.profiles.find(p => p.id === id)) });
  hold($('#grown'), parents);
}

function create() {
  begin(); let color = COLORS[db.profiles.length % COLORS.length], level = 0, name = '';
  const draw = () => {
    show(`<button class="round corner l" data-do="back" aria-label="Zurück">🏠</button><div class="page"><h2>Neuer Zauberlehrling</h2><div style="height:150px;width:130px">${drawKid(color)}</div>
      <input type="text" id="nm" maxlength="12" placeholder="Name" aria-label="Name" autocomplete="off" value="${esc(name)}">
      <div class="row">${COLORS.map(c => `<button class="swatch ${c === color ? 'on' : ''}" style="--s:${c}" data-do="color" data-v="${c}" aria-label="Farbe"></button>`).join('')}</div>
      <p class="sub">Was kannst du schon lesen?</p>
      <div class="row">${LEVELS.map((l, i) => `<button class="level ${i === level ? 'on' : ''}" data-do="level" data-v="${i}"><b>${l.example}</b><small>${l.hint}</small></button>`).join('')}</div>
      <button class="btn" data-do="ok">Los!</button></div>`,
    { back: home, color: c => { color = c; draw(); }, level: l => { level = +l; draw(); }, ok: () => enter(newProfile(name.trim() || 'Zauberkind', color, level)) });
    $('#nm').oninput = e => { name = e.target.value; };
  };
  draw();
}

async function enter(p) {
  me = p; audio(); const sig = begin(); prime(); fx.spell = SPELLS[me.spell];
  show(`<div class="page dim"><h2>Dein Zauberstab braucht deine Stimme</h2><div style="width:180px">${drawOwl()}</div><p class="sub">Bitte das Mikrofon erlauben. 🎤<br><small>Deine Stimme wird nicht gespeichert.</small></p></div>`);
  const ok = await openMic(); if (sig.aborted) return;
  if (!ok) return show(`<div class="page dim"><h2>Ohne Mikrofon</h2><div style="width:160px">${drawOwl()}</div><p class="sub">Die Eule liest vor und du suchst die richtige Rune.<br>Mit Mikrofon macht es mehr Spass: Eltern können es im Browser erlauben.</p><div class="row"><button class="btn calm" data-do="again">Nochmal versuchen</button><button class="btn" data-do="go">Weiter</button></div></div>`, { again: () => enter(p), go: map });
  if (me.ear === null) guard(teach()); else map();
}

// ── the wand learns the child's voice ──
async function teach(back = map) {
  const sig = begin(), ear = {};
  const page = i => show(`<div class="page dim"><h2>Dein Zauberstab lernt dich kennen</h2><div style="height:190px;width:150px">${drawKid(me.color)}</div><p class="sub">${i < 5 ? `Sag ganz lang: <b>${VOWELS[i]}${VOWELS[i].toLowerCase().repeat(4)}</b>` : 'Geschafft!'}</p>
    <div class="gems">${VOWELS.map((v, k) => `<div class="gem ${k < i ? 'ok' : k === i ? 'now' : ''}">${v}</div>`).join('')}</div><div class="bar"><i></i></div><button class="btn calm" data-do="skip">Überspringen</button></div>`,
  { skip: () => { me.ear ??= {}; save(); back(); } });
  for (let i = 0; i < 5; i++) {
    page(i); await speak(i ? VOWELS[i].toLowerCase() + 'h' : 'Sag ganz lang: aah'); still(sig);
    const u = await listen({ min: 550, full: 1000, pause: 300, signal: sig, onLevel: p => screen.querySelector('.bar')?.style.setProperty('--p', p) });
    still(sig); ear[VOWELS[i]] = learnVowel(u.frames);
    sfx.hit(i); hush(700); const g = screen.querySelectorAll('.gem')[i].getBoundingClientRect(); fx.burst(g.x + g.width / 2, g.y + g.height / 2, 26, 330); await wait(650, sig);
  }
  me.ear = ear; save(); page(5); sfx.free(); fx.confetti(); await wait(1500, sig); back();
}

// ── map ──
function map() {
  begin(); scene.set(Math.min(me.world, 3));
  const friends = Object.keys(me.album).length;
  show(`<button class="round corner l" data-do="home" aria-label="Zurück">🏠</button><div class="page"><h2>Wohin, ${esc(me.name)}?</h2>
    <div class="worlds">${WORLDS.map((w, i) => `<button class="world ${i === me.world ? 'next' : ''}" data-do="go" data-v="${i}" ${i > me.world ? 'disabled' : ''}><canvas width="240" height="280"></canvas><div>${drawCreature(BOSSES[i].id, { mood: me.album[BOSSES[i].id] ? 'joy' : 'cursed' })}</div>${i > me.world ? '<em>🔒</em>' : ''}<span>${w.name}</span></button>`).join('')}</div>
    <div class="row"><button class="btn" data-do="album">📖 Freunde ${friends}/${MONSTERS.length + BOSSES.length}</button></div>
    <div class="row">${SPELLS.map((s, i) => `<button class="spell ${i === me.spell ? 'on' : ''}" data-do="spell" data-v="${i}" aria-label="${s.name}" ${me.reads < s.need ? 'disabled' : ''}>${me.reads < s.need ? `🔒<small>${s.need - me.reads}</small>` : s.icon}</button>`).join('')}</div></div>`,
  { home, album, go: w => guard(quest(+w)), spell: (i, b) => { me.spell = +i; save(); fx.spell = SPELLS[i]; screen.querySelectorAll('.spell').forEach(x => x.classList.toggle('on', x === b)); const r = b.getBoundingClientRect(); fx.burst(r.x + 36, r.y + 36, 40, 420); } });
  screen.querySelectorAll('.world canvas').forEach((c, i) => thumb(c, i));
}

function album() {
  begin();
  const card = m => { const a = me.album[m.id]; return a ? ['n', 's'].filter(k => a[k]).map(k => `<button class="stick ${k === 's' ? 'shiny' : ''}" data-do="poke" data-v="${m.id}"><div>${drawCreature(m.id, { shiny: k === 's' })}</div>${m.name}</button>`).join('') : `<div class="stick"><div class="shadow">${drawCreature(m.id)}</div>???</div>`; };
  show(`<button class="round corner l" data-do="map" aria-label="Zurück">🗺️</button><div class="page dim"><h2>Meine Freunde</h2><div class="album">${[...MONSTERS, ...BOSSES].map(card).join('')}</div></div>`,
    { map, poke: (id, b) => { sfx.voice(seed(id), true); speak(creature(id).name); const r = b.getBoundingClientRect(); fx.burst(r.x + r.width / 2, r.y + r.height / 2, 22, 300); } });
}
const seed = id => [...id].reduce((s, c) => s * 7 + c.charCodeAt(0), 1) % 97;

// ── adventure ──
const mood = m => $('#puppet svg').setAttribute('class', 'cr ' + m);
const spot = el => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
function placeOrb() {
  if (fight.hidden) return; const r = $('#hero').getBoundingClientRect();
  Object.assign(fx.orb, r.width ? { x: r.x + r.width * .89, y: r.y + r.height * .33 } : (t => ({ x: t.right, y: t.top }))($('#tablet').getBoundingClientRect()));
}
function present(id, opt) { hideBubble(); $('#puppet').innerHTML = drawCreature(id, { mood: 'cursed', ...opt }); $('#puppet').className = ''; replay($('#puppet'), 'in'); $('#monster').classList.toggle('boss', !!creature(id).boss); $('#name').textContent = creature(id).name; $('#curse').style.setProperty('--left', 1); }
const desk = on => $('#desk').classList.toggle('off', !on);
const trail = n => { $('#trail').innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); };

async function quest(world) {
  const sig = begin(), read = [], freed = [];
  screen.innerHTML = ''; $('#hero').innerHTML = drawKid(me.color); desk(false); $('#puppet').innerHTML = $('#name').textContent = ''; $('#curse').style.setProperty('--left', 0);
  scene.set(world); fight.hidden = false; fight.classList.toggle('pickmode', mic.state !== 'on'); trail(0); sfx.door();
  const others = MONSTERS.filter(m => m.world < world), left = shuffle([...MONSTERS.filter(m => m.world === world), ...shuffle(others).slice(0, 1)]);
  const items = pick(me, 9);
  await scene.stroll(); still(sig);
  for (let n = 0; n < 3; n++) {
    const two = left.slice(0, 2); fight.hidden = true;
    say(n ? 'Welche Tür jetzt?' : 'Hinter welche Tür schauen wir?');
    const id = await tapped(`<div class="page"><h2>Wähle eine Tür!</h2><div class="doors">${two.map(m => `<button class="door shadow" data-do="go" data-v="${m.id}" aria-label="Tür">${drawCreature(m.id, { mood: 'cursed' })}</button>`).join('')}</div></div>`, sig);
    left.splice(left.findIndex(m => m.id === id), 1); fight.hidden = false; $('#puppet').innerHTML = $('#name').textContent = ''; sfx.door();
    const shiny = !!me.album[id]?.n && Math.random() < (me.album[id].s ? .25 : .6);
    await scene.stroll(); still(sig); present(id, { shiny }); sfx.voice(seed(id));
    const mine = items.slice(n * 3, n * 3 + 3);
    if (!n && me.reads < 12 && mic.state === 'on') { await wait(700, sig); await say('Lies laut, was auf der Tafel steht!'); still(sig); }
    await battle(id, mine, sig, read); trail(n + 1);
    await befriend(id, shiny, sig); freed.push([id, shiny]);
  }
  // the boss is beaten with what was just learned, hardest first
  const boss = BOSSES[world], last5 = [...read].sort((a, b) => b.miss - a.miss).slice(0, 5).map(r => r.item);
  $('#puppet').innerHTML = $('#name').textContent = '';
  await scene.stroll(); still(sig); hush(2200); sfx.boss(); replay(fight, 'quake'); present(boss.id); replay($('#flash'), 'go');
  await wait(700, sig); await say(`${boss.name} ist verzaubert! Lies ganz laut!`); still(sig);
  await battle(boss.id, shuffle(last5), sig, []); trail(4);
  await befriend(boss.id, false, sig); freed.push([boss.id, false]);
  const first = me.world === world; if (first) me.world = world + 1; save();
  fight.hidden = true; sfx.win(); fx.confetti();
  speak('Super gelesen! Alle sind frei!');
  await tapped(`<div class="page dim"><h1>Geschafft!</h1><div class="parade">${freed.map(([id, s]) => `<div>${drawCreature(id, { shiny: s })}</div>`).join('')}</div><h2>${first && world < 3 ? `Neue Welt: ${WORLDS[world + 1].name}!` : first ? 'Du bist jetzt ein grosser Zauberer!' : 'Alle sind frei!'}</h2><p class="sub">Du hast schon ${me.reads} Zauber gelesen. ✨</p><button class="btn" data-do="go">Weiter</button></div>`, sig);
  map();
}

async function battle(id, items, sig, log) {
  const pips = n => { $('#pips').innerHTML = items.map((_, i) => `<i class="${i < n ? 'done' : ''}"></i>`).join(''); };
  pips(0); await wait(650, sig);
  for (let i = 0; i < items.length; i++) {
    const r = await cast(items[i], id, sig); log.push({ item: items[i], miss: r.miss });
    fx.orb.on = false; hush(1100); sfx.cast();
    await fx.shoot(r.from, spot($('#monster')), .85 + r.power * .5); still(sig);
    sfx.hit(i); mood('hit'); replay($('#puppet'), 'ouch'); replay(fight, 'shake'); $('#curse').style.setProperty('--left', 1 - (i + 1) / items.length); pips(i + 1);
    if (items[i].pic) $('#rune').innerHTML = `<span class="pic">${items[i].pic}</span>`;
    await wait(items[i].pic ? 1000 : 480, sig); if (i < items.length - 1) mood('cursed');
  }
  desk(false); $('#picks').innerHTML = '';
}

/** Show one rune and wait until it has really been read. */
async function cast(item, id, sig) {
  if (mic.state !== 'on') return choose(item, sig);
  const word = !item.vowel, n = item.parts.length, tab = $('#tablet');
  tab.className = word ? 'word' : ''; tab.style.setProperty('--n', Math.max(3, plain(item).length));
  if (!word && plain(item).length > 2) { tab.className = 'word'; }
  $('#rune').innerHTML = word ? item.parts.map(p => `<span>${p}</span>`).join('') : plain(item);
  if (!word) $('#rune').style.color = 'var(--ink)'; else $('#rune').style.color = '';
  desk(true); replay(tab, 'new'); placeOrb(); setTimeout(placeOrb, 480); Object.assign(fx.orb, { on: true, goal: 0, p: 0 });
  let miss = 0, helped = false, heardAt = performance.now(), peak = 0, idle = 0;
  const help = async () => { helped = true; heardAt = performance.now(); await say('Sprich mir nach: ' + plain(item), 'Sprich mir nach!'); if (!sig.aborted) await speak(spoken(item), { rate: .7 }); heardAt = performance.now(); };
  $('#owl').onclick = () => help();
  tab.onclick = () => { replay(tab, 'wob'); say('Tippen zaubert nicht. Lies laut!'); };
  const nudge = setInterval(() => { if (performance.now() - heardAt < 9000) return; heardAt = performance.now(); replay(tab, 'wob'); if (++idle % 3 === 0) help(); else say('Lies laut, dann wächst dein Zauber!'); }, 500);
  try {
    for (;;) {
      peak = 0;
      const u = await listen({ min: word ? 130 * n : 170, full: word ? 420 * n : 850, pause: word ? 650 : 260, signal: sig, online: true,
        onLevel: (p, loud) => { fx.orb.goal = p; fx.orb.loud = p ? loud : 0; if (p) { heardAt = performance.now(); peak = Math.max(peak, loud); } tab.classList.toggle('hear', p > 0); const m = $('#meter').style; m.setProperty('--p', p); m.setProperty('--loud', loud); } });
      still(sig);
      let wrong = soundsWrong(vowelPart(u.frames), item.vowel, me.ear, db.strict);
      if (wrong && db.online && onlineAvailable) { await wait(700, sig); const t = plain(item).toUpperCase(); if (u.heard.some(h => h.toUpperCase().replace(/[^A-ZÄÖÜ]/g, '').replace(/H$/, '') === t)) wrong = false; }
      if (!wrong || miss >= 2) { // after two misses the child is always believed
        if (miss || helped) { me.reads++; if (!miss) record(me, item.key, false); save(); } else record(me, item.key, true);
        return { miss, power: peak, from: { x: fx.orb.x, y: fx.orb.y } };
      }
      miss++; record(me, item.key, false); hush(900); sfx.fizzle(); fx.puff(fx.orb.x, fx.orb.y); sfx.voice(seed(id), true); replay($('#puppet'), 'giggle');
      if (miss === 1) await say('Fast! Schau nochmal genau.'); else await help();
      still(sig); heardAt = performance.now();
    }
  } finally { clearInterval(nudge); tab.onclick = $('#owl').onclick = null; tab.classList.remove('hear'); }
}

/** Without a microphone: the owl reads, the child finds the rune. */
async function choose(item, sig) {
  const others = shuffle(pool(me).filter(i => i.key !== item.key)).slice(0, 2), box = $('#picks'); let miss = 0;
  box.innerHTML = shuffle([item, ...others]).map(i => `<button data-k="${i.key}">${plain(i)}</button>`).join('');
  const read = () => say(canSpeak() ? 'Welche Rune ist das?' : 'Lass dir vorlesen: ' + plain(item), spoken(item)); read(); $('#owl').onclick = read;
  return new Promise((ok, no) => { sig.addEventListener('abort', () => no(new Gone()), { once: true });
    box.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.k === item.key) { box.onclick = null; miss ? (me.reads++, save()) : record(me, item.key, true); ok({ miss, power: .5, from: spot(b) }); } else { miss++; record(me, item.key, false); b.disabled = true; sfx.fizzle(); replay($('#puppet'), 'giggle'); read(); } }; });
}

async function befriend(id, shiny, sig) {
  const a = me.album[id] ??= {}, isNew = !(shiny ? a.s : a.n); a[shiny ? 's' : 'n'] = (a[shiny ? 's' : 'n'] || 0) + 1; save();
  mood('joy'); replay($('#flash'), 'go'); $('#puppet').className = 'jump'; const c = spot($('#monster')); fx.burst(c.x, c.y, 90, 820); sfx.free(); sfx.voice(seed(id), true);
  await wait(1500, sig); fight.hidden = true;
  const { name } = creature(id); speak(`${name} ist frei!`);
  await tapped(`<div class="page dim"><h2>${name} ist frei!</h2><div class="halo"><div class="friend">${drawCreature(id, { shiny })}</div></div><p class="sub">${isNew ? (shiny ? '✨ Ein Glitzer-Monster! ✨' : '📖 Neu in deinem Freundebuch!') : 'Schön, dich wiederzusehen!'}</p><button class="btn" data-do="go">Weiter</button></div>`, sig);
  fight.hidden = false; $('#puppet').innerHTML = $('#name').textContent = '';
}
$('#leave').onclick = () => { sfx.tap(); map(); };

// ── parents ──
function parents(id) {
  begin(); const p = db.profiles.find(x => x.id === id) || db.profiles[0];
  const hard = p ? Object.entries(p.stats).filter(([, s]) => s.miss).sort((a, b) => b[1].miss - a[1].miss).slice(0, 8) : [];
  const chips = (all, on, act) => all.map(c => `<button class="chip ${on.includes(c) ? 'on' : ''}" data-do="${act}" data-v="${c}">${c}</button>`).join('');
  const sw = (key, on, text) => `<label class="sw"><input type="checkbox" data-sw="${key}" ${on ? 'checked' : ''}><span>${text}</span></label>`;
  const top = screen.scrollTop;
  show(`<button class="round corner l" data-do="home" aria-label="Zurück">🏠</button><div class="page dim"><h2>Für Eltern</h2>
    <div class="panel"><h3>Allgemein</h3>${sw('dys', db.font === 'dys', 'Schrift OpenDyslexic (statt Andika)')}${sw('sound', db.sound, 'Töne und Eulenstimme')}${sw('strict', db.strict, 'Genauer hinhören (lehnt falsche Vokale eher ab)')}${onlineAvailable ? sw('online', db.online, 'Zusätzlich Spracherkennung des Browsers nutzen (kann Ton an den Browser-Hersteller senden)') : ''}
      <p>Ein Zauber wirkt nur, wenn das Mikrofon eine Stimme hört. Das Spiel erkennt dabei den <b>Vokal</b>, nicht den Konsonanten: MA statt MO fällt auf, MA statt LA nicht. Bei ganzen Wörtern hört es nur, ob lang genug gesprochen wurde. Nach zwei Fehlversuchen glaubt es dem Kind immer.</p></div>
    ${p ? `<div class="row">${db.profiles.map(x => `<button class="btn calm" ${x === p ? 'style="background:#ffc93c"' : ''} data-do="who" data-v="${x.id}">${esc(x.name)}</button>`).join('')}</div>
    <div class="panel"><h3>${esc(p.name)}</h3><div>Lesestufe</div><div class="row">${LEVELS.map((l, i) => `<button class="chip ${i === p.level ? 'on' : ''}" data-do="level" data-v="${i}">${l.example} · ${l.hint}</button>`).join('')}</div>
      ${p.level < 2 ? `<div>Konsonanten</div><div class="row">${chips(CONSONANTS, p.cons, 'cons')}</div>` : ''}${p.level < 3 ? `<div>Vokale</div><div class="row">${chips(VOWEL_LIST, p.vows, 'vows')}</div>` : ''}
      <div><b>${p.reads}</b> Zauber gelesen. ${hard.length ? 'Noch schwierig (kommt öfter dran):' : ''}</div><div class="row">${hard.map(([k]) => `<span class="chip warn">${esc(k)}</span>`).join('')}</div>
      <div>Stimme: ${earUsable(p.ear) ? '✅ gelernt' : '⚠️ nicht gelernt oder zu undeutlich. Es zählt jede Stimme.'}</div>
      <div class="row"><button class="btn calm" data-do="teach">🎤 Stimme neu lernen</button><button class="btn calm hold" id="del">🗑 Löschen (halten)</button></div></div>` : ''}</div>`,
  { home, who: parents, level: l => { p.level = +l; Object.assign(p, defaultLetters(p.level)); save(); parents(p.id); },
    cons: c => flip(p.cons, c), vows: c => flip(p.vows, c), teach: async () => { me = p; if (await openMic()) guard(teach(() => parents(p.id))); else say('Das Mikrofon ist nicht erlaubt.'); } });
  const flip = (list, c) => { const i = list.indexOf(c); if (i < 0) list.push(c); else if (list.length > 1) list.splice(i, 1); save(); parents(p.id); };
  screen.scrollTop = top;
  screen.querySelectorAll('[data-sw]').forEach(i => i.onchange = () => { if (i.dataset.sw === 'dys') db.font = i.checked ? 'dys' : 'andika'; else db[i.dataset.sw] = i.checked; applyFont(); save(); });
  if (p) hold($('#del'), () => { db.profiles.splice(db.profiles.indexOf(p), 1); save(); parents(); });
}
home();
