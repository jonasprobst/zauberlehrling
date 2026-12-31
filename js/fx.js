// Everything that glows, flies and bursts, drawn on a canvas above the scene.
import { tinted, calm } from './art.js';
export const RUNES = ['#ff9a1e', '#2f9dff', '#e6b800', '#b45cff', '#ff4f9a'];
const glows = {};
function glow(col) {
  if (!glows[col]) { const c = glows[col] = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffffff'); q.addColorStop(.22, col); q.addColorStop(.5, col + '55'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  return glows[col];
}
const DARK = '#140d1c';
const shapes = {
  bit(g, s) { g.lineWidth = Math.max(2, s * .3); g.strokeStyle = DARK; g.lineJoin = 'round'; g.beginPath(); g.rect(-s * .5, -s * .38, s, s * .76); g.fill(); g.stroke(); },
  drop(g, s) { g.lineWidth = Math.max(2, s * .3); g.strokeStyle = DARK; g.beginPath(); g.arc(0, 0, s * .5, 0, 7); g.fill(); g.stroke(); },
  star(g, s) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? s * .45 : s; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); },
  paper(g, s) { g.fillRect(-s, -s * .5, s * 2, s); },
  rock(g, s) { g.lineWidth = s * .16; g.lineJoin = 'round'; g.strokeStyle = DARK; g.beginPath(); [[-.9, -.3], [-.3, -.9], [.6, -.75], [1, .1], [.5, .85], [-.6, .75]].forEach(q => g.lineTo(q[0] * s, q[1] * s)); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff55'; g.beginPath(); g.moveTo(-.7 * s, -.3 * s); g.lineTo(-.25 * s, -.75 * s); g.lineTo(.45 * s, -.6 * s); g.lineTo(-.1 * s, -.2 * s); g.fill(); },
  bone(g, s) { for (const [c, w] of [[DARK, .16], ['#f3e6c0', 0]]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = s * (.38 + w * 2); g.beginPath(); g.moveTo(-s * .7, 0); g.lineTo(s * .7, 0); g.stroke(); for (const x of [-1, 1]) for (const y of [-1, 1]) { g.beginPath(); g.arc(x * s * .8, y * s * .24, s * (.27 + w), 0, 7); g.fill(); } } },
};
// what the bosses throw, in its own colours
const inked = (g, w, col, path) => { g.lineWidth = w; g.lineJoin = 'round'; g.strokeStyle = DARK; g.fillStyle = col; g.beginPath(); path(); g.closePath(); g.fill(); g.stroke(); };
Object.assign(shapes, {
  egg(g, s) { inked(g, s * .14, '#f7ead0', () => { g.moveTo(0, -s); g.bezierCurveTo(s * .55, -s, s * .8, 0, s * .72, s * .3); g.bezierCurveTo(s * .62, s * .95, -s * .62, s * .95, -s * .72, s * .3); g.bezierCurveTo(-s * .8, 0, -s * .55, -s, 0, -s); }); g.fillStyle = '#b98a5c'; for (const [x, y, r] of [[-.3, -.2, .09], [.25, .1, .12], [.05, -.55, .07], [-.15, .45, .1], [.42, -.25, .06]]) { g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fill(); } g.fillStyle = '#ffffffaa'; g.beginPath(); g.ellipse(-s * .3, -s * .5, s * .1, s * .22, .5, 0, 7); g.fill(); },
  cheese(g, s) { inked(g, s * .14, '#ffe07a', () => { g.moveTo(-s, -s * .1); g.lineTo(s * .35, -s * .75); g.lineTo(s, -s * .1); }); inked(g, s * .14, '#ffc42e', () => { g.rect(-s, -s * .1, s * 2, s * .75); }); g.fillStyle = '#d18a12'; for (const [x, y, r] of [[-.55, .25, .17], [.1, .4, .12], [.5, .15, .2], [.3, -.38, .1]]) { g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fill(); } },
  slime(g, s) { inked(g, s * .14, '#6fd12e', () => { g.moveTo(-s * .75, 0); g.bezierCurveTo(-s * .8, -s * .7, -s * .2, -s * .9, s * .1, -s * .7); g.bezierCurveTo(s * .7, -s * .85, s, -s * .2, s * .75, s * .1); g.bezierCurveTo(s * .72, s * .7, s * .42, s * .62, s * .38, s * .3); g.bezierCurveTo(s * .3, s * 1.15, -s * .12, s * 1.1, -s * .14, s * .38); g.bezierCurveTo(-s * .24, s * .8, -s * .7, s * .75, -s * .75, 0); }); g.fillStyle = '#e6ffb0'; g.beginPath(); g.ellipse(-s * .32, -s * .4, s * .2, s * .1, -.6, 0, 7); g.fill(); },
  feather(g, s) { g.lineWidth = Math.max(1.5, s * .12); g.strokeStyle = DARK; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * .55, -s * .1, 0, s * .7); g.quadraticCurveTo(-s * .55, -s * .1, 0, -s); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -s * .5); g.lineTo(0, s); g.stroke(); },
});
// what is left of it on the shield: splinters, colour of the splash
const LANDS = { egg: [[['bit', '#fff3dc'], ['drop', '#ffb81e']], '#ffc62e'], cheese: [[['cheese', '#ffc42e'], ['drop', '#ffd95e']], '#ffc62e'], slime: [[['drop', '#6fd12e']], '#7fe03a'] };
const rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];
const PARTY = ['#ff5d6c', '#ffb02e', '#ffe75a', '#58d878', '#46b8ff', '#b27bff'];

export class Fx {
  constructor(c) { this.c = c; this.g = c.getContext('2d'); this.ps = []; this.rings = []; this.acts = []; this.orb = { x: 0, y: 0, p: 0, show: 0 }; this.guard = { on: 0, show: 0, cols: PARTY, hit: 0 }; this.ring = { stones: [], a: 0, v: 0, puff: 1, x: 0, y: 0, rx: 100, ry: 100, w: 70, fast: false }; this.color('#ffd23a'); this.resize(); }
  resize() { this.d = Math.min(1.5, devicePixelRatio || 1); this.c.width = innerWidth * this.d; this.c.height = innerHeight * this.d; }
  color(c) { this.cols = [c, '#fff6d8', c]; }
  add(p) { if (this.ps.length < 460) this.ps.push({ vx: 0, vy: 0, g: 0, drag: 1.5, rot: rand(0, 6), vr: rand(-5, 5), age: 0, ...p }); }
  burst(x, y, n = 40, power = 520, cols = this.cols) {
    for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(.15, 1) * power; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: rand(5, 15), life: rand(.4, 1.1), col: any(cols), shape: i % 3 ? 'star' : 'dot', g: 300, drag: 2.6 }); }
    this.rings.push({ x, y, age: 0, col: cols[0], r: power * .42 });
  }
  debris(x, y, n, shape, col = '#b8a07a', power = 420) { for (let i = 0; i < n; i++) this.add({ x: x + rand(-40, 40), y: y + rand(-30, 30), vx: rand(-1, 1) * power, vy: rand(-1.3, -.2) * power, size: rand(6, 17), life: rand(.8, 1.5), col, shape, g: 1300, drag: .5, vr: rand(-10, 10), solid: true }); }
  /** White feathers that sail down slowly. */
  feathers(x, y, n = 10) { if (calm()) n = 3; for (let i = 0; i < n; i++) this.add({ x, y, vx: rand(-420, 420), vy: rand(-420, -60), size: rand(9, 17), life: rand(1.2, 2.2), col: '#ffffff', shape: 'feather', g: 190, drag: 1.7, vr: rand(-3, 3), solid: true }); }
  smoke(x, y, n = 16, spread = 60, col = ['#8f83a8', '#6a5f84']) { for (let i = 0; i < n; i++) this.add({ x: x + rand(-spread, spread), y: y + rand(-12, 12), vx: rand(-90, 90), vy: rand(-110, -20), size: rand(12, 34), life: rand(.7, 1.5), col: any(col), shape: 'smoke', g: -60 }); }
  dust(n = 24) { for (let i = 0; i < n; i++) this.add({ x: rand(0, innerWidth), y: rand(-60, 20), vy: rand(80, 260), size: rand(3, 9), life: rand(1, 2), col: any(['#a58a68', '#6e5a48']), shape: 'rock', g: 500, drag: .2, solid: true }); }
  confetti() { for (let i = 0; i < 120; i++) this.add({ x: rand(0, innerWidth), y: rand(-innerHeight * .6, -10), vx: rand(-40, 40), vy: rand(120, 300), size: rand(5, 10), life: rand(2.6, 4.6), col: any(PARTY), shape: i % 4 ? 'paper' : 'star', g: 60, drag: .3, vr: rand(-9, 9), solid: true }); }
  /** Run draw(t 0..1) on every frame for ms. */
  act(ms, draw) { return new Promise(done => { this.acts.push({ t0: performance.now(), ms, draw, done }); }); }

  /** Inked splinters in the creature's colours. */
  bits(x, y, cols, n = 14, power = 1) { if (calm()) n = Math.ceil(n / 4); for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(160, 560) * power; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220 * power, size: rand(7, 19), life: rand(.55, 1), col: any(cols), shape: i % 2 ? 'bit' : 'drop', g: 1100, drag: .9, vr: rand(-9, 9), solid: true }); } }
  /** The splash where a bolt lands. */
  boom(x, y, size, col, ms = 400) {
    const a = rand(0, 1.6), z = [[0, .15], [.28, 1.12], [.6, 1], [1, 1.18]];
    return this.act(ms, t => { const e = tinted('boom', col), g = this.g; if (!e) return; const i = t < .28 ? 0 : t < .6 ? 1 : 2, k = (t - z[i][0]) / (z[i + 1][0] - z[i][0]), s = size * (z[i][1] + (z[i + 1][1] - z[i][1]) * k); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = t > .6 ? (1 - t) / .4 : 1; g.translate(x, y); g.rotate(a + t * .35); g.drawImage(e, -s / 2, -s / 2, s, s); g.restore(); });
  }
  /** One comic bolt, its tip at x,y, pointing along dx,dy. */
  bolt(x, y, dx, dy, w, col) { const e = tinted('bolt', col), g = this.g; if (!e) return this.blob(x, y, w * .5, [col, '#fff6d8']); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.translate(x, y); g.rotate(Math.atan2(dy, dx) + Math.PI / 2); g.drawImage(e, -w / 2, -w * 1.98 * .228, w, w * 1.98); g.restore(); }

  /** Fly from a to b; via = sideways swing. Resolves on impact. */
  shoot(a, b, power = 1, col = this.cols[0], ms = 300, { via = 0, end = .62, w = Math.min(innerWidth, innerHeight) * .24 } = {}) {
    const X = b.x - a.x, Y = b.y - a.y, L = Math.hypot(X, Y) || 1, at = t => { const o = Math.sin(t * Math.PI) * via; return [a.x + X * t - Y / L * o, a.y + Y * t + X / L * o]; };
    let left = 0;
    return this.act(ms, t => { const e = t * t * .7 + t * .3, [x, y] = at(e), [u, v] = at(Math.min(1, e + .02)), [p, q] = at(Math.max(0, e - .02)), z = e < .25 ? .45 + e * 2.2 : 1 - (e - .25) / .75 * (1 - end);
      this.bolt(x, y, u - p, v - q, w * z * power, col); if (e > left) { left += .2; this.bits(x, y, [col, '#ffffff'], 3, .35); } });
  }

  /** The boss strikes back: things fly at the player and break on the rune shield. */
  async hurl(kind, from, onHit) {
    this.guard.on = 1; const n = 4;
    const goal = i => ({ x: innerWidth * (.5 + (i - (n - 1) / 2) * .2), y: innerHeight * (.66 + (i % 2) * .08) });
    const land = q => { this.guard.hit = 1; onHit?.(); const [bits, splash] = LANDS[kind] || [[[kind, '#a9b0c6']], '#46b8ff']; bits.forEach(([shape, col]) => this.debris(q.x, q.y, Math.ceil(9 / bits.length), shape, col)); this.boom(q.x, q.y, Math.min(innerWidth, innerHeight) * .5, splash, 350); };
    if (kind === 'fire') { // a stream of comic flames
      const W = innerWidth, S = Math.min(W, innerHeight); await Promise.all(Array.from({ length: 10 }, async (_, i) => { await new Promise(r => setTimeout(r, i * 110)); const b = { x: W * .5 + (from.x - W * .5) * .5 + Math.sin(i * 1.9) * W * .24, y: innerHeight * (.68 + (i % 3) * .05) }, c = i % 2 ? '#ffb02e' : '#ff6a1e';
        await this.shoot(from, b, 1, c, 420, { end: 1.9, w: S * .2, via: Math.sin(i * 2.7) * 40 }); this.guard.hit = 1; this.boom(b.x, b.y, S * .42, c, 320); if (i % 4 === 1) onHit?.(); })); }
    else await Promise.all(Array.from({ length: n }, async (_, i) => { await new Promise(r => setTimeout(r, i * 170)); const b = goal(i), spin = rand(5, 9), S = Math.min(innerWidth, innerHeight) * .12;
      await this.act(620, t => { const e = t * t, g = this.g, x = from.x + (b.x - from.x) * e, y = from.y + (b.y - from.y) * e - Math.sin(t * Math.PI) * innerHeight * .16; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(t * spin); g.fillStyle = '#8b96b4'; shapes[kind](g, S * (.25 + e * 1.1)); g.restore(); if (t === 1) land(b); }); }));
    await new Promise(r => setTimeout(r, 350)); this.guard.on = 0;
  }

  /** A rune stone with its syllable. */
  stone(x, y, w, col, txt) {
    if (w < 2) return; const g = this.g, i = tinted('rune', col); this.blob(x, y, w * .7, [col, '#fff6d8']); g.save(); g.globalCompositeOperation = 'source-over'; if (i) g.drawImage(i, x - w / 2, y - w / 2, w, w);
    g.font = `700 ${(txt.length > 4 ? .19 : txt.length > 3 ? .21 : txt.length > 2 ? .29 : .37) * w}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#22123a'; g.fillText(txt, x, y); g.restore();
  }
  /** A stone { i, col, txt, from } flies up and joins the circle around the boss. */
  join(s) { this.ring.fast = false; this.ring.puff = 1; if (!this.ring.stones.length) this.ring.v = 0; this.ring.stones.push({ ...s, t: 0 }); }
  seat(s) { const r = this.ring, a = r.a + s.i * 1.2566 - 2.2; return { x: r.x + Math.cos(a) * r.rx * r.puff, y: r.y + Math.sin(a) * r.ry * r.puff }; }
  drawRing(dt) {
    const r = this.ring, n = r.stones.length; if (!n) return; const g = this.g, slow = calm();
    r.v += ((r.fast && !slow ? 13 : slow ? .3 : .45 + n * .28) - r.v) * Math.min(1, dt * (r.fast ? 1.6 : 2.5)); r.a += r.v * dt;
    // the magic circle itself: a tail of light behind every stone
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (const s of r.stones) { if (s.t < 1) continue; const a = r.a + s.i * 1.2566 - 2.2, len = Math.min(1.15, .35 + r.v * .12); for (let k = 0; k < 6; k++) { g.strokeStyle = s.col; g.globalAlpha = .55 * (1 - k / 6); g.lineWidth = r.w * .3 * (1 - k / 7); g.beginPath(); g.ellipse(r.x, r.y, r.rx * r.puff, r.ry * r.puff, 0, a - len * (k + 1) / 6, a - len * k / 6); g.stroke(); } }
    g.globalAlpha = 1;
    for (const s of r.stones) { s.t = Math.min(1, s.t + dt / .65); const q = this.seat(s), e = s.t * s.t * (3 - 2 * s.t), x = s.from.x + (q.x - s.from.x) * e, y = s.from.y + (q.y - s.from.y) * e - Math.sin(e * Math.PI) * 50; this.stone(x, y, r.w * (.8 + .35 * Math.sin(e * Math.PI) + .2 * e), s.col, s.txt);
      if (!slow && (s.t < 1 || Math.random() < .12 + r.v * .04)) this.add({ x, y, vx: rand(-60, 60), vy: rand(-60, 60), size: rand(4, 10), life: .45, col: s.col, shape: 'star' }); }
  }
  /** The circle spins up, swells, and one stone after the other crashes into `b`. */
  async release(b, onHit) {
    const r = this.ring, S = Math.min(innerWidth, innerHeight), all = [...r.stones].sort((p, q) => p.i - q.i); r.fast = true;
    await this.act(calm() ? 500 : 1500, t => { r.puff = t < .8 ? 1 - .12 * Math.sin(t / .8 * Math.PI / 2) : .88 + (t - .8) * 1.4; });
    await Promise.all(all.map(async (s, k) => { await new Promise(f => setTimeout(f, k * 170)); if (!r.stones.includes(s)) return; const a = this.seat(s); r.stones = r.stones.filter(q => q !== s); await this.shoot(a, b, 1.3, s.col, 260, { via: S * .12, end: .85 }); if (k === all.length - 1) return; onHit?.(k, false); this.boom(b.x + (k - 1.5) * S * .13, b.y + (k % 2 ? 1 : -1) * S * .08, S * .5, s.col, 320); this.bits(b.x, b.y, [s.col, '#ffffff'], 8, 1); }));
    onHit?.(4, true); this.boom(b.x, b.y, S * 1.6, '#ffc62e', 850); this.bits(b.x, b.y, [...RUNES, '#ffffff'], 40, 1.7); this.rings.push({ x: b.x, y: b.y, age: 0, col: '#fff6d8', r: S * .8 }); await new Promise(f => setTimeout(f, 500));
  }

  /** The whole spell in the book: five colours spiral together, then all five bolts fly at once. */
  async mega(a, b, cols = RUNES, onHit) {
    const S = Math.min(innerWidth, innerHeight);
    if (!calm()) await this.act(700, t => cols.forEach((c, i) => { const an = i * 1.257 + t * 8, r = (1 - t) * Math.min(innerWidth, 700) * .42 + 12, x = a.x + Math.cos(an) * r, y = a.y + Math.sin(an) * r * .7; this.blob(x, y, 40 + t * 20, [c, '#fff6d8']); this.add({ x, y, size: rand(5, 13), life: .4, col: c, shape: 'star' }); }));
    await Promise.all(cols.map(async (c, i) => { await new Promise(r => setTimeout(r, i * 110)); onHit?.(i, false); await this.shoot(a, b, 1.25, c, 520, { via: (i - 2) * Math.min(innerWidth, 700) * .13, end: .8 }); if (i < 4) this.boom(b.x + (i - 1.5) * S * .12, b.y, S * .4, c, 300); }));
    onHit?.(4, true); this.boom(b.x, b.y, S * 1.5, '#ffc62e', 800); this.bits(b.x, b.y, [...cols, '#ffffff'], 36, 1.6);
  }

  blob(x, y, r, cols = this.cols) { cols.slice(0, 3).forEach((c, i) => { const q = r * (1.5 - i * .4); this.g.drawImage(glow(c), x - q, y - q, q * 2, q * 2); }); }

  draw(now, dt) {
    const g = this.g; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, innerWidth, innerHeight);
    const s = this.guard; s.show += (s.on - s.show) * Math.min(1, dt * 8); s.hit = Math.max(0, s.hit - dt * 3);
    if (s.show > .02) { g.globalCompositeOperation = 'lighter'; const w = innerWidth, h = innerHeight, R = Math.max(w * .72, h * .42), cy = h * .62 + R * 1.05 - R * .35 * s.show; const q = g.createRadialGradient(w / 2, cy, R * .5, w / 2, cy, R); q.addColorStop(0, '#6ab8ff00'); q.addColorStop(1, s.hit > .1 ? '#fff6d8' : '#6ab8ff'); g.globalAlpha = s.show * (.2 + s.hit * .4); g.fillStyle = q; g.beginPath(); g.arc(w / 2, cy, R, 0, 7); g.fill();
      s.cols.forEach((c, i) => { const a = -Math.PI + (i + .06) * Math.PI / 5; g.strokeStyle = c; for (const [lw, al] of [[22, .25], [7, .95]]) { g.globalAlpha = al * s.show; g.lineWidth = lw + s.hit * 9; g.beginPath(); g.arc(w / 2, cy, R, a, a + Math.PI / 5 * .88); g.stroke(); } }); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
    const o = this.orb; o.show += ((o.on ? 1 : 0) - o.show) * Math.min(1, dt * 9); o.p += ((o.goal || 0) - o.p) * Math.min(1, dt * 14);
    if (o.show > .02) { const r = (12 + o.p * 42 + (o.loud || 0) * 12 + Math.sin(now / 130) * 2.5) * o.show; this.blob(o.x, o.y, r);
      if (o.p > .03) for (let i = 0; i < 2; i++) { const a = rand(0, 6.28), q = r + rand(30, 70); this.add({ x: o.x + Math.cos(a) * q, y: o.y + Math.sin(a) * q, vx: -Math.cos(a) * q * 2.6, vy: -Math.sin(a) * q * 2.6, size: rand(3, 8), life: .36, col: any(this.cols), shape: 'star', drag: 0 }); } }
    this.drawRing(dt);
    const over = []; this.acts = this.acts.filter(a => { const t = Math.min(1, Math.max(0, (now - a.t0) / a.ms)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; a.draw(t); if (t === 1) over.push(a.done); return t < 1; }); over.forEach(f => f());
    g.globalCompositeOperation = 'lighter';
    this.rings = this.rings.filter(r => { r.age += dt * 2.2; if (r.age >= 1) return false; g.strokeStyle = r.col; g.globalAlpha = 1 - r.age; g.lineWidth = 16 * (1 - r.age); g.beginPath(); g.arc(r.x, r.y, r.r * (1 - (1 - r.age) ** 3), 0, 7); g.stroke(); return true; });
    this.ps = this.ps.filter(p => { p.age += dt; if (p.age >= p.life) return false; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const a = Math.min(1, (1 - p.age / p.life) * 1.8), z = p.size; g.globalAlpha = a; g.globalCompositeOperation = p.solid || p.shape === 'smoke' ? 'source-over' : 'lighter';
      if (p.shape === 'dot') g.drawImage(glow(p.col), p.x - z * 1.4, p.y - z * 1.4, z * 2.8, z * 2.8);
      else if (p.shape === 'smoke') { g.globalAlpha = a * .5; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, z * (1 + p.age), 0, 7); g.fill(); }
      else { if (!p.solid) { g.globalAlpha = a * .5; g.drawImage(glow(p.col), p.x - z * 1.6, p.y - z * 1.6, z * 3.2, z * 3.2); g.globalAlpha = a; } g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = g.strokeStyle = p.col; shapes[p.shape](g, z); g.restore(); }
      return true; });
    g.globalAlpha = 1;
  }
}
