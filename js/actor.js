// The creature in the room: one picture per pose, all standing on the same shadow.
import { src, want, calm } from './art.js';

// how far down the feet are in each picture (default .955); every pose is moved so that they meet the shadow
const FEET = { 'guard-idle': .92, 'guard-hit': .919, 'guard-dead': .915, 'bat-dead': .918, 'toad-idle': .916, 'toad-hit': .916, 'toad-dead': .865, 'ritter-dead': .919, 'pilz-idle': .862, 'pilz-hit': .882, 'pilz-dead': .865, 'hund-idle': .912, 'hund-hit': .914, 'hund-dead': .912, 'slime-idle': .89, 'slime-hit': .889, 'slime-dead': .842, 'knochiger-idle': .93, 'knochiger-hit': .931, 'knochiger-dead': .906,
  'steingott-idle': .916, 'steingott-attack': .934, 'steingott-hit': .915, 'steingott-laugh': .916, 'steingott-weak': .916, 'drache-dead': .938, 'koenig-bye': .906,
  'ratte-idle': .967, 'ratte-attack': .967, 'ratte-hit': .967, 'ratte-laugh': .967, 'ratte-weak': .967, 'gack-idle': .972, 'gack-attack': .972, 'gack-hit': .972, 'gack-laugh': .972, 'gack-weak': .972, 'gack-dead': .972, 'gack-bye': .965 };
export const SMALL = ['idle', 'hit', 'dead'], BIG = ['idle', 'attack', 'hit', 'laugh', 'weak', 'dead', 'bye'];
const shift = (id, pose) => ((.955 - (FEET[`${id}-${pose}`] ?? .955)) * 100).toFixed(1);
export const poseImg = (id, pose, cls = '') => `<img class="${cls}" data-p="${pose}" src="${src(`${id}-${pose}`)}" alt="" decoding="sync" draggable="false" style="transform:translateY(${shift(id, pose)}%)">`;
export const wantPoses = (id, big) => want(...(big ? BIG : SMALL).map(p => `${id}-${p}`));

export class Actor {
  constructor(el, scene) { this.el = el; this.scene = scene; this.id = ''; }
  /** Bring on whoever lives in the current room. */
  enter() {
    const r = this.scene.room, id = !r.done && (r.monster || r.boss) || ''; this.id = id; this.big = !!r.boss; this.rest = 'idle'; clearTimeout(this.t); this.el.hidden = !id; if (!id) return;
    this.el.className = id + (this.big ? ' big' : ''); this.el.getAnimations().forEach(a => a.cancel());
    this.el.innerHTML = `<div class="shadow"></div><div class="body"><div class="breath">${(this.big ? BIG : SMALL).map(p => poseImg(id, p)).join('')}</div></div>`; this.pose('idle'); this.place(); this.scene.now.querySelector('.peek')?.remove();
  }
  place() { if (!this.id) return; const { s, x, y } = this.scene.spot(this.big); Object.assign(this.el.style, { width: s + 'px', height: s + 'px', left: x - s / 2 + 'px', top: y + 'px' }); }
  get body() { return this.el.querySelector('.body') || this.el; }
  /** Show a pose; with ms, go back to the resting pose afterwards. */
  pose(p, ms) { clearTimeout(this.t); for (const i of this.el.querySelectorAll('img')) i.classList.toggle('on', i.dataset.p === p); if (ms) this.t = setTimeout(() => this.pose(this.rest), ms); }
  get mid() { const { s, x, y } = this.scene.spot(this.big); return { x, y: y + s * .52, s }; }
  move(frames, ms, o = {}) { return calm() ? new Promise(f => setTimeout(f, Math.min(ms, 300))) : this.body.animate(frames, { duration: ms, easing: 'ease-out', ...o }).finished; }
  ouch(ms = 420) { return this.move([{ transform: 'scale(.9,1.08)', filter: 'brightness(3)' }, { transform: 'translate(9%,-7%) rotate(9deg)', filter: 'brightness(1.3)', offset: .3 }, { transform: 'translate(5%,0) rotate(4deg)', filter: 'none', offset: .65 }, { transform: 'none' }], ms); }
  giggle(ms = 850) { return this.move([0, 1, 0, 1, 0, 1, 0].map(k => ({ transform: `translateY(${-k * 2.5}%) scale(${1 + k * .02},${1 - k * .02})` })), ms); }
  lunge(ms = 800) { return this.move([{ transform: 'scale(.9)' }, { transform: 'scale(1.18) translateY(4%)', offset: .3 }, { transform: 'scale(1.14) translateY(3%)', offset: .75 }, { transform: 'none' }], ms); }
  /** Off the ground like a spring; `n` jumps in a row. */
  bounce(n = 1, ms = 620) {
    const f = [{ transform: 'none', easing: 'ease-in-out' }]; for (let i = 0; i < n; i++) f.push({ transform: 'scale(1.1,.78)', offset: (i + .22) / n, easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: 'translateY(-17%) scale(.93,1.1)', offset: (i + .56) / n, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: 'scale(1.12,.84)', offset: (i + .84) / n, easing: 'ease-out' }, { transform: 'none', offset: (i + 1) / n, easing: 'ease-in-out' });
    return this.move(f, n * ms, { easing: 'linear' });
  }
  drop(ms = 340) { return this.move([{ transform: 'translateY(-9%)' }, { transform: 'none', offset: .5 }, { transform: 'translateY(-2.5%)', offset: .72 }, { transform: 'none' }], ms); }
  hop(ms = 320) { return this.move([{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.06)', offset: .5 }, { transform: 'none' }], ms); }
}
