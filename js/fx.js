// Everything that glows, flies and bursts, drawn on a canvas above the scene.
const glows = {};
function glow(col) {
  if (!glows[col]) { const c = glows[col] = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffffff'); q.addColorStop(.22, col); q.addColorStop(.5, col + '55'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  return glows[col];
}
const DARK = '#22131f';
const shapes = {
  star(g, s) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? s * .45 : s; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); },
  paper(g, s) { g.fillRect(-s, -s * .5, s * 2, s); },
  rock(g, s) { g.lineWidth = s * .16; g.lineJoin = 'round'; g.strokeStyle = DARK; g.beginPath(); [[-.9, -.3], [-.3, -.9], [.6, -.75], [1, .1], [.5, .85], [-.6, .75]].forEach(q => g.lineTo(q[0] * s, q[1] * s)); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff55'; g.beginPath(); g.moveTo(-.7 * s, -.3 * s); g.lineTo(-.25 * s, -.75 * s); g.lineTo(.45 * s, -.6 * s); g.lineTo(-.1 * s, -.2 * s); g.fill(); },
  bone(g, s) { for (const [c, w] of [[DARK, .16], ['#f3e6c0', 0]]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = s * (.38 + w * 2); g.beginPath(); g.moveTo(-s * .7, 0); g.lineTo(s * .7, 0); g.stroke(); for (const x of [-1, 1]) for (const y of [-1, 1]) { g.beginPath(); g.arc(x * s * .8, y * s * .24, s * (.27 + w), 0, 7); g.fill(); } } },
};
const rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];
const PARTY = ['#ff5d6c', '#ffb02e', '#ffe75a', '#58d878', '#46b8ff', '#b27bff'];

export class Fx {
  constructor(c) { this.c = c; this.g = c.getContext('2d'); this.ps = []; this.rings = []; this.acts = []; this.orb = { x: 0, y: 0, p: 0, show: 0 }; this.guard = { on: 0, show: 0, cols: PARTY, hit: 0 }; this.color('#ffd23a'); this.resize(); }
  resize() { this.d = Math.min(1.5, devicePixelRatio || 1); this.c.width = innerWidth * this.d; this.c.height = innerHeight * this.d; }
  color(c) { this.cols = [c, '#fff6d8', c]; }
  add(p) { if (this.ps.length < 460) this.ps.push({ vx: 0, vy: 0, g: 0, drag: 1.5, rot: rand(0, 6), vr: rand(-5, 5), age: 0, ...p }); }
  burst(x, y, n = 40, power = 520, cols = this.cols) {
    for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(.15, 1) * power; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: rand(5, 15), life: rand(.4, 1.1), col: any(cols), shape: i % 3 ? 'star' : 'dot', g: 300, drag: 2.6 }); }
    this.rings.push({ x, y, age: 0, col: cols[0], r: power * .42 });
  }
  debris(x, y, n, shape, col = '#b8a07a', power = 420) { for (let i = 0; i < n; i++) this.add({ x: x + rand(-40, 40), y: y + rand(-30, 30), vx: rand(-1, 1) * power, vy: rand(-1.3, -.2) * power, size: rand(6, 17), life: rand(.8, 1.5), col, shape, g: 1300, drag: .5, vr: rand(-10, 10), solid: true }); }
  smoke(x, y, n = 16, spread = 60, col = ['#8f83a8', '#6a5f84']) { for (let i = 0; i < n; i++) this.add({ x: x + rand(-spread, spread), y: y + rand(-12, 12), vx: rand(-90, 90), vy: rand(-110, -20), size: rand(12, 34), life: rand(.7, 1.5), col: any(col), shape: 'smoke', g: -60 }); }
  dust(n = 24) { for (let i = 0; i < n; i++) this.add({ x: rand(0, innerWidth), y: rand(-60, 20), vy: rand(80, 260), size: rand(3, 9), life: rand(1, 2), col: any(['#a58a68', '#6e5a48']), shape: 'rock', g: 500, drag: .2, solid: true }); }
  confetti() { for (let i = 0; i < 120; i++) this.add({ x: rand(0, innerWidth), y: rand(-innerHeight * .6, -10), vx: rand(-40, 40), vy: rand(120, 300), size: rand(5, 10), life: rand(2.6, 4.6), col: any(PARTY), shape: i % 4 ? 'paper' : 'star', g: 60, drag: .3, vr: rand(-9, 9), solid: true }); }
  /** Run draw(t 0..1) on every frame for ms. */
  act(ms, draw) { return new Promise(done => { this.acts.push({ t0: performance.now(), ms, draw, done }); }); }

  /** Fly from a to b along an arc; resolves on impact. */
  shoot(a, b, power = 1, cols = this.cols, ms = 300) {
    const bend = rand(-.2, .2) * innerWidth;
    return this.act(ms, t => { const e = t * t * (1.6 - .6 * t), x = a.x + (b.x - a.x) * e + Math.sin(e * Math.PI) * bend * .5, y = a.y + (b.y - a.y) * e - Math.sin(e * Math.PI) * innerHeight * .08;
      for (let i = 0; i < 5; i++) this.add({ x: x + rand(-9, 9), y: y + rand(-9, 9), vx: rand(-70, 70), vy: rand(-70, 70), size: rand(4, 12) * power, life: rand(.2, .55), col: any(cols), shape: i % 2 ? 'star' : 'dot' });
      this.blob(x, y, 58 * power, cols); if (t === 1) this.burst(b.x, b.y, 40, 520 * power, cols); });
  }

  /** The boss strikes back: things fly at the player and break on the rune shield. */
  async hurl(kind, from, onHit) {
    this.guard.on = 1; const n = kind === 'fire' ? 1 : 4;
    const goal = i => ({ x: innerWidth * (.5 + (i - (n - 1) / 2) * .2), y: innerHeight * (.66 + (i % 2) * .08) });
    const land = q => { this.guard.hit = 1; onHit?.(); if (kind === 'fire') this.smoke(q.x, q.y, 20, innerWidth * .25); else this.debris(q.x, q.y, 9, kind, '#a9b0c6'); this.burst(q.x, q.y, 16, 480, this.guard.cols); };
    if (kind === 'fire') { const b = goal(0); await this.act(1500, t => { const reach = Math.min(1, t * 3); for (let i = 0; i < 9 && t < .85; i++) { const s = rand(0, 1) * reach; this.add({ x: from.x + (b.x - from.x) * s + rand(-1, 1) * (20 + s * innerWidth * .26), y: from.y + (b.y - from.y) * s, vx: rand(-60, 60), vy: rand(80, 330), size: rand(12, 26) + s * 44, life: rand(.2, .45), col: any(['#ff5a1e', '#ffb02e', '#fff09a', '#ff8a1e']), shape: 'dot' }); } if (reach === 1 && t < .85) this.guard.hit = Math.max(this.guard.hit, .7); }); land(b); }
    else await Promise.all(Array.from({ length: n }, async (_, i) => { await new Promise(r => setTimeout(r, i * 170)); const b = goal(i), spin = rand(5, 9), S = Math.min(innerWidth, innerHeight) * .12;
      await this.act(620, t => { const e = t * t, g = this.g, x = from.x + (b.x - from.x) * e, y = from.y + (b.y - from.y) * e - Math.sin(t * Math.PI) * innerHeight * .16; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.translate(x, y); g.rotate(t * spin); g.fillStyle = '#8b96b4'; shapes[kind](g, S * (.25 + e * 1.1)); g.restore(); if (t === 1) land(b); }); }));
    await new Promise(r => setTimeout(r, 350)); this.guard.on = 0;
  }

  /** The whole spell: five colours spiral together, then one huge beam. */
  async mega(a, b, cols) {
    await this.act(900, t => cols.forEach((c, i) => { const an = i * 1.257 + t * 9, r = (1 - t) * Math.min(innerWidth, 700) * .42 + 12, x = a.x + Math.cos(an) * r, y = a.y + Math.sin(an) * r * .7; this.blob(x, y, 40 + t * 20, [c, '#fff6d8']); this.add({ x, y, size: rand(5, 13), life: .5, col: c, shape: 'star' }); }));
    let boom = 0;
    await this.act(1300, t => { const g = this.g, grow = Math.min(1, t * 5), fade = t > .8 ? (1 - t) * 5 : 1, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      cols.forEach((c, i) => { for (const [w, al] of [[34, .22], [13, .85]]) { g.strokeStyle = c; g.globalAlpha = al * fade; g.lineWidth = w; g.beginPath(); for (let k = 0; k <= 16; k++) { const s = k / 16 * grow, o = Math.sin(s * 11 - t * 30 + i * 1.257) * 38 * Math.sin(s * Math.PI) + rand(-3, 3); g.lineTo(a.x + dx * s + nx * o, a.y + dy * s + ny * o); } g.stroke(); } });
      g.strokeStyle = '#fff'; g.globalAlpha = .9 * fade; g.lineWidth = 20 + Math.sin(t * 60) * 7; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(a.x + dx * grow, a.y + dy * grow); g.stroke(); g.restore();
      if (grow === 1 && t - boom > .09) { boom = t; this.burst(b.x + rand(-50, 50), b.y + rand(-50, 50), 22, 700, [any(cols), any(cols), '#fff6d8']); } });
    this.burst(b.x, b.y, 110, 1000, cols);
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
