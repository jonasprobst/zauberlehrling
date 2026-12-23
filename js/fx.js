// Magic: glowing particles, the growing orb, spells in flight, confetti.
export const SPELLS = [
  { name: 'Sterne', icon: '⭐', need: 0, cols: ['#ffe066', '#fff6c8', '#ffb52e'], shape: 'star' },
  { name: 'Feuer', icon: '🔥', need: 20, cols: ['#ff5a2a', '#ffb02e', '#fff09a'], shape: 'dot', rise: -260 },
  { name: 'Eis', icon: '❄️', need: 50, cols: ['#8fe9ff', '#ffffff', '#4a9dff'], shape: 'flake' },
  { name: 'Herzen', icon: '💖', need: 90, cols: ['#ff6fae', '#ffc1dd', '#ff3f7d'], shape: 'heart' },
  { name: 'Regenbogen', icon: '🌈', need: 150, cols: ['#ff5d6c', '#ffb02e', '#ffe75a', '#58d878', '#46b8ff', '#b27bff'], shape: 'star' },
];
const glows = {};
function glow(col) {
  if (!glows[col]) { const c = glows[col] = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffffff'); q.addColorStop(.22, col); q.addColorStop(.5, col + '55'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  return glows[col];
}
const shapes = {
  star(g, s) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? s * .45 : s; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); },
  heart(g, s) { g.beginPath(); g.moveTo(0, s * .9); g.bezierCurveTo(-s * 1.6, -s * .2, -s * .7, -s * 1.2, 0, -s * .4); g.bezierCurveTo(s * .7, -s * 1.2, s * 1.6, -s * .2, 0, s * .9); g.fill(); },
  flake(g, s) { g.lineWidth = s * .25; g.beginPath(); for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.moveTo(0, 0); g.lineTo(0, -s); g.moveTo(-s * .3, -s * .8); g.lineTo(0, -s * .5); g.lineTo(s * .3, -s * .8); } g.stroke(); },
  paper(g, s) { g.fillRect(-s, -s * .5, s * 2, s); },
};
const rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];

export class Fx {
  constructor(c) { this.c = c; this.g = c.getContext('2d'); this.ps = []; this.rings = []; this.orb = { x: 0, y: 0, p: 0, show: 0 }; this.spell = SPELLS[0]; this.resize(); }
  resize() { this.d = Math.min(1.5, devicePixelRatio || 1); this.c.width = innerWidth * this.d; this.c.height = innerHeight * this.d; }
  add(p) { if (this.ps.length < 420) this.ps.push({ vx: 0, vy: 0, g: 0, drag: 1.5, rot: rand(0, 6), vr: rand(-5, 5), age: 0, ...p }); }
  burst(x, y, n = 40, power = 520, spell = this.spell) {
    for (let i = 0; i < n; i++) { const a = rand(0, 6.28), v = rand(.15, 1) * power; this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, size: rand(5, 15), life: rand(.5, 1.2), col: any(spell.cols), shape: i % 3 ? spell.shape : 'dot', g: spell.rise || 300, drag: 2.6 }); }
    this.rings.push({ x, y, age: 0, col: spell.cols[0], r: power * .42 });
  }
  puff(x, y) { for (let i = 0; i < 16; i++) { const a = rand(0, 6.28); this.add({ x, y, vx: Math.cos(a) * rand(30, 130), vy: Math.sin(a) * 80 - 60, size: rand(9, 22), life: rand(.5, 1), col: any(['#b7aee0', '#8c83c0']), shape: 'smoke', g: -60 }); } }
  confetti() { for (let i = 0; i < 130; i++) this.add({ x: rand(0, innerWidth), y: rand(-innerHeight * .6, -10), vx: rand(-40, 40), vy: rand(120, 300), size: rand(5, 10), life: rand(2.6, 4.6), col: any(SPELLS[4].cols), shape: i % 4 ? 'paper' : 'star', g: 60, drag: .3, vr: rand(-9, 9), solid: true }); }
  /** Fly from a to b along an arc; resolves on impact. */
  shoot(a, b, power = 1) {
    return new Promise(done => { const t0 = performance.now(), ms = 460, bend = rand(-.25, .25) * innerWidth;
      this.shot = now => { const t = Math.min(1, (now - t0) / ms), e = t * t * (1.6 - .6 * t), x = a.x + (b.x - a.x) * e + Math.sin(e * Math.PI) * bend * .5, y = a.y + (b.y - a.y) * e - Math.sin(e * Math.PI) * innerHeight * .1;
        for (let i = 0; i < 5; i++) this.add({ x: x + rand(-9, 9), y: y + rand(-9, 9), vx: rand(-70, 70), vy: rand(-70, 70), size: rand(4, 12) * power, life: rand(.25, .7), col: any(this.spell.cols), shape: i % 2 ? this.spell.shape : 'dot' });
        this.blob(x, y, 62 * power); if (t === 1) { this.shot = null; this.burst(b.x, b.y, 48, 560 * power); done(); } }; });
  }
  blob(x, y, r) { this.spell.cols.slice(0, 3).forEach((c, i) => { const q = r * (1.5 - i * .4); this.g.drawImage(glow(c), x - q, y - q, q * 2, q * 2); }); }
  draw(now, dt) {
    const g = this.g; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.globalCompositeOperation = 'lighter';
    const o = this.orb; o.show += ((o.on ? 1 : 0) - o.show) * Math.min(1, dt * 9); o.p += (o.goal - o.p || 0) * Math.min(1, dt * 14);
    if (o.show > .02) { const r = (13 + o.p * 40 + (o.loud || 0) * 12 + Math.sin(now / 130) * 2.5) * o.show; this.blob(o.x, o.y, r);
      if (o.p > .03) for (let i = 0; i < 2; i++) { const a = rand(0, 6.28), q = r + rand(30, 70); this.add({ x: o.x + Math.cos(a) * q, y: o.y + Math.sin(a) * q, vx: -Math.cos(a) * q * 2.6, vy: -Math.sin(a) * q * 2.6, size: rand(3, 8), life: .36, col: any(this.spell.cols), shape: this.spell.shape, drag: 0 }); } }
    this.shot?.(now);
    this.rings = this.rings.filter(r => { r.age += dt * 2.2; if (r.age >= 1) return false; g.strokeStyle = r.col; g.globalAlpha = 1 - r.age; g.lineWidth = 16 * (1 - r.age); g.beginPath(); g.arc(r.x, r.y, r.r * (1 - (1 - r.age) ** 3), 0, 7); g.stroke(); return true; });
    this.ps = this.ps.filter(p => { p.age += dt; if (p.age >= p.life) return false; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const a = Math.min(1, (1 - p.age / p.life) * 1.8), s = p.size; g.globalAlpha = a; g.globalCompositeOperation = p.solid || p.shape === 'smoke' ? 'source-over' : 'lighter';
      if (p.shape === 'dot') g.drawImage(glow(p.col), p.x - s * 1.4, p.y - s * 1.4, s * 2.8, s * 2.8);
      else if (p.shape === 'smoke') { g.globalAlpha = a * .5; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, s * (1 + p.age), 0, 7); g.fill(); }
      else { if (!p.solid) { g.globalAlpha = a * .5; g.drawImage(glow(p.col), p.x - s * 1.6, p.y - s * 1.6, s * 3.2, s * 3.2); g.globalAlpha = a; } g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = g.strokeStyle = p.col; shapes[p.shape](g, s); g.restore(); }
      return true; });
    g.globalAlpha = 1;
  }
}
