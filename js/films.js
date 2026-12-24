// The cutscenes at the doors. `cut.play` runs an animation that ends at once
// when the film is skipped, `cut.wait` a pause that does the same.
import { sfx, sound } from './sound.js';
import { canvas, tint, calm } from './art.js';
import { RUNES } from './fx.js';

const O = { fill: 'forwards' }, rect = e => e.getBoundingClientRect(), mid = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** Outside: the kid casts at the skull, its eyes glow, the gate opens, in we run, the torches flare up. */
export async function gateFilm(cut, { scene, fx }) {
  const e = scene.now, k = e.querySelector('.kid'), eyes = [...e.querySelectorAll('.eye')], [l, r] = e.querySelectorAll('.doors img');
  await cut.wait(250); k.classList.add('cast'); cut.do(() => sound('cast')); cut.play(k, [{ transform: 'scale(1.08,.9)' }, { transform: 'scale(.96,1.06)', offset: .5 }, { transform: 'none' }], { duration: calm() ? 1 : 260 }); await cut.wait(150);
  if (!cut.skipped) { const a = rect(k), b = eyes.map(rect), to = { x: (b[0].left + b[1].right) / 2, y: b[0].top + b[0].height / 2 }; await cut.race(fx.shoot({ x: a.left + a.width * .775, y: a.top + a.width * .165 }, to, .8, RUNES[0], 340)); cut.do(() => sound('hit')); }
  for (const i of eyes) i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, ...O }); await cut.wait(380); k.classList.remove('cast'); cut.do(() => sound('gate'));
  await swing(cut, l, r, 1250, 78, 'cubic-bezier(.5,0,.3,1)');
  const H = e.clientHeight; cut.do(() => sfx.step());
  await cut.play(k, calm() ? [{ opacity: 1 }, { opacity: 0 }] : Array.from({ length: 9 }, (_, j) => { const t = j / 8; return { transform: `translateY(${-H * .185 * t - (j % 2) * H * .018}px) scale(${1 - t * .52}) rotate(${j % 2 ? j % 4 === 1 ? 4 : -4 : 0}deg)`, opacity: t > .95 ? 0 : 1, filter: `brightness(${1 - t * .55})` }; }), { duration: calm() ? 200 : 950, ...O });
  await scene.walk(0, 1200, 1, cut.play); await cut.wait(900); cut.do(() => sound('torches')); await cut.wait(120); await scene.light(cut.play);
}
const swing = (cut, l, r, ms, deg, easing) => { const f = s => [{ transform: 'none', filter: 'none' }, { transform: `rotateY(${s * 5}deg)`, offset: .22 }, { transform: `rotateY(${s * deg}deg)`, filter: 'brightness(.5)' }], o = { duration: calm() ? 300 : ms, easing, ...O }; return Promise.all([cut.play(l, f(1), o), cut.play(r, f(-1), o)]); };

const SOCK = [[23, 38.6], [33.8, 25.7], [49.9, 20.8], [66, 25.7], [76.7, 38.6]]; // the five holes in the skull lock
/**
 * The iron door: each rune is spoken while it rises and flies into the sleeping
 * skull lock. Then the lock wakes up, spins, falls off, and in we go.
 */
export async function doorFilm(cut, { scene, fx, row, syllables, voice, shake }) {
  const e = scene.now, L = e.querySelector('.lock'), D = L.firstChild, k = e.querySelector('.kid'), [l, r] = e.querySelectorAll('.doors img'), peek = e.querySelector('.peek'), Z = 1.9;
  row.innerHTML = syllables.map((t, i) => `<div class="stone" style="animation-delay:${-i * .35}s"><b style="--n:${t.length}">${t}</b></div>`).join(''); [...row.children].forEach((q, i) => q.prepend(canvas(tint('rune', RUNES[i]))));
  await cut.play(scene.cam, [{ transform: 'none' }, { transform: `scale(${Z})` }], { duration: calm() ? 1 : 600, easing: 'ease-in-out', ...O });
  for (let i = 0; i < 5; i++) {
    const q = row.children[i]; let hit = null;
    if (!cut.skipped) {
      const talk = cut.race(voice(i)); q.style.zIndex = 2; q.classList.add('up');
      await cut.play(q, [{ transform: 'none' }, { transform: 'translateY(-26%) scale(1.5)' }], { duration: calm() ? 1 : 200, easing: 'ease-out', ...O }); await cut.wait(330); cut.do(() => sound('cast', { rate: 1 + i * .08, vol: .6 }));
      const a = { left: q.offsetLeft + row.offsetLeft, top: q.offsetTop + row.offsetTop, w: q.offsetWidth }, b = rect(L); hit = { x: b.left + b.width * SOCK[i][0] / 100, y: b.top + b.height * SOCK[i][1] / 100, w: b.width };
      await cut.play(q, [{ transform: 'translateY(-26%) scale(1.5)' }, { transform: `translate(${hit.x - a.left - a.w / 2}px,${hit.y - a.top - a.w / 2}px) scale(${b.width * .13 / a.w}) rotate(${calm() ? 0 : 360}deg)` }], { duration: calm() ? 200 : 300, easing: 'ease-in', ...O }); q.style.visibility = 'hidden';
      cut.do(() => { sound('socket', { rate: 1 + i * .12 }); fx.boom(hit.x, hit.y, hit.w * .5, RUNES[i], 300); fx.bits(hit.x, hit.y, [RUNES[i], '#ffffff'], 6, .4); });
      set(D, i); cut.play(D, [{ transform: 'scale(.95)' }, { transform: 'none' }], { duration: 130 }); await talk; await cut.wait(90);
    } else set(D, i);
  }
  row.innerHTML = ''; L.querySelectorAll('.zz').forEach(z => z.remove()); await cut.wait(200); L.classList.add('up'); cut.do(() => sound('wake'));
  await cut.play(D, [0, -1, 1, -1, 1, -.5, 0].map(v => ({ transform: `rotate(${calm() ? 0 : v * 5}deg) scale(${1 + Math.abs(v) * .07})` })), { duration: 430 }); await cut.wait(350); cut.do(() => sound('spin'));
  await cut.play(D, [{ transform: 'none' }, { transform: `rotate(${calm() ? 0 : 1080}deg)` }], { duration: calm() ? 200 : 680, easing: 'cubic-bezier(.5,0,.2,1)' }); cut.do(() => sound('lid'));
  if (calm()) await cut.play(L, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, ...O });
  else { const h = L.offsetHeight, w = L.offsetWidth, f = (x, y, a, offset, easing) => ({ transform: `translate(${x * w}px,${y * h}px) rotate(${a}deg)`, offset, easing }); cut.play(L, [f(0, 0, 0, 0, 'ease-in'), f(.02, 1.25, 14, .25, 'ease-out'), f(.2, .85, 50, .36, 'ease-in'), f(.4, 1.27, 95, .48, 'ease-out'), f(.62, 1.1, 140, .56, 'ease-in'), f(.85, 1.29, 190, .65, 'ease-in'), f(3.6, 1.6, 720, 1)], { duration: 1150, ...O }); await cut.wait(780); }
  cut.do(() => { sound('iron'); shake(); const b = rect(l); for (const y of [.05, .5, .95]) fx.bits(b.right, b.top + b.height * y, ['#8a7a72', '#ff8a2e', '#5a4a48'], 6, .6); });
  await swing(cut, l, r, 1200, 80, 'cubic-bezier(.6,0,.3,1)'); cut.do(shake); await cut.wait(120);
  peek?.querySelectorAll('i').forEach(i => i.animate([{ opacity: 0, scale: '1 .1' }, { opacity: 1, scale: '1 1' }], { duration: 220, ...O })); await cut.wait(620);
  if (k) { const H = e.clientHeight; cut.do(() => sfx.step()); await cut.play(k, calm() ? [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }] : [{ transform: `translateY(${H * .12}px)`, opacity: 1, offset: 0 }, { transform: 'none', opacity: 1, offset: .18 }, { transform: 'scale(1.05,.93)', opacity: 1, offset: .38 }, ...Array.from({ length: 8 }, (_, j) => { const t = (j + 1) / 8; return { transform: `translateY(${-H * .135 * t - ((j + 1) % 2) * H * .014}px) scale(${1 - t * .5}) rotate(${(j + 1) % 2 ? j % 4 ? 4 : -4 : 0}deg)`, opacity: t > .95 ? 0 : 1, filter: `brightness(${1 - t * .5})`, offset: .38 + t * .62 }; })], { duration: calm() ? 300 : 1150, ...O }); }
  await scene.walk(0, 1200, Z, cut.play);
}
function set(D, i) { const g = canvas(tint('rune', RUNES[i])); g.style.cssText = `left:${SOCK[i][0]}%;top:${SOCK[i][1]}%`; D.append(g); }
