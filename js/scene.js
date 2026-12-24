// The dungeon, seen through the hero's eyes. Every room is painted once in
// perspective with a real hole where the arch is. The next room shows through
// that hole, so walking is one continuous zoom from room to room.
import { DECO, PLACES } from './deco.js';

const THEMES = {
  stein: { wall: [128, 92, 62], floor: [104, 80, 62], ceil: [66, 46, 38], arch: [168, 124, 80], fog: '20,11,10', light: '#ffab4a' },
  gruft: { wall: [82, 88, 122], floor: [70, 72, 98], ceil: [40, 42, 66], arch: [116, 122, 160], fog: '9,10,26', light: '#6fd6ff' },
  moos: { wall: [82, 106, 76], floor: [78, 90, 66], ceil: [40, 54, 44], arch: [118, 142, 92], fog: '8,18,15', light: '#ffc65a' },
  lila: { wall: [104, 72, 118], floor: [84, 60, 96], ceil: [50, 32, 64], arch: [146, 102, 160], fog: '17,8,28', light: '#ff8ae0' },
  glut: { wall: [104, 54, 50], floor: [86, 44, 42], ceil: [46, 22, 28], arch: [156, 78, 54], fog: '24,5,8', light: '#ff6a2a' },
};
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const pickOf = (a, r) => a[Math.floor(r() * a.length)];
const mix = (c, f, add = 0) => `rgb(${c.map(v => Math.max(0, Math.min(255, v * f + add)) | 0)})`;

/** Lay out a whole dungeon: a different number of rooms before every monster. */
export function planDungeon(monsters, boss, rnd = Math.random) {
  const themes = ['stein', 'gruft', 'moos', 'lila'].sort(() => rnd() - 0.5), rooms = [{ kind: 'gate', theme: 'stein' }];
  let shape = '', bag = [];
  const deco = n => { const out = []; while (out.length < n) { if (!bag.length) bag = Object.keys(DECO).sort(() => rnd() - 0.5); const d = bag.pop(); if (!out.some(o => DECO[o].at === DECO[d].at)) out.push(d); } return out; };
  const walk = (n, theme, forkOk = true) => { for (let i = 0; i < n; i++) {
    let s; do s = pickOf(['gang', 'gang', 'halle', 'saeulen', 'bach', ...(forkOk ? ['fork', 'fork'] : [])], rnd); while (s === shape); shape = s;
    rooms.push({ kind: 'walk', shape: s, theme, deco: deco(s === 'gang' ? 2 : 3) }); } };
  monsters.forEach((monster, i) => {
    const theme = themes[Math.floor(i * 0.8) % 4];
    walk(i ? 1 + Math.floor(rnd() ** 2.6 * 3) : 1, theme);
    // a fork never opens straight onto a monster: you should see it waiting
    if (rooms.at(-1).shape === 'fork') { shape = 'fork'; walk(1, theme, false); }
    rooms.push({ kind: 'monster', shape: 'halle', theme, monster, deco: [pickOf(['gemaelde', 'augen', 'arm', 'kerzenschaedel'], rnd)] });
  });
  walk(1 + Math.floor(rnd() * 2), 'glut', false);
  rooms.push({ kind: 'door', shape: 'halle', theme: 'glut', deco: [] }, { kind: 'boss', shape: 'boss', theme: 'glut', boss, deco: [] });
  rooms.forEach(r => { r.seed = 1 + Math.floor(rnd() * 1e6); });
  return rooms;
}

const DEPTH = { gang: 0.34, halle: 0.46, saeulen: 0.4, bach: 0.38, fork: 0.5, boss: 0.52, gate: 0.94 };

export class Scene {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.rooms = []; this.i = 0; this.e = 0; this.side = 0; this.open = 0; this.gems = []; this.dim = 0; this.resize(); }
  resize() {
    const d = Math.min(1.5, devicePixelRatio || 1); this.w = this.c.width = Math.round(innerWidth * d); this.h = this.c.height = Math.round(innerHeight * d); this.d = d;
    this.land = this.w > this.h * 1.1; this.vp = { x: this.w * (this.land ? 0.65 : 0.5), y: this.h * (this.land ? 0.42 : 0.4) };
    this.rooms.forEach(r => { delete r.img; }); this.prepare();
  }
  start(rooms) { this.rooms = rooms; this.i = 0; this.e = 0; this.side = 0; this.open = 0; this.gems = []; this.dim = 0; this.prepare(); }
  get room() { return this.rooms[this.i]; }
  get ahead() { return this.rooms[this.i + 1]; }
  prepare() { this.rooms.forEach((r, k) => { if (k < this.i || k > this.i + 1) delete r.img; }); for (const r of [this.room, this.ahead]) if (r && !r.img) this.paint(r); }
  depth(r) { return DEPTH[r.shape || r.kind]; }
  offs(r) { return r.shape === 'fork' ? [-1, 1].map(s => s * this.w * 0.5 * (this.land ? 0.36 : 0.5) * DEPTH.fork) : [0]; }

  /** Perspective: x,y in -1..1 across the entrance, z = distance. */
  P(x, y, z) { const s = 1 / (1 + z), { vp, w, h } = this; return [vp.x + ((x + 1) / 2 * w - vp.x) * s, vp.y + ((y + 1) / 2 * h - vp.y) * s, s]; }

  hole(g, r, off = 0, grow = 0) {
    const k = this.depth(r), fork = r.shape === 'fork', W = Math.min(this.w * (this.land ? 0.55 : 1), this.h * 0.8) * k * (fork ? 0.19 : 0.33) + grow;
    const x = this.vp.x + off, b = this.vp.y + (this.h - this.vp.y) * k + 1, t = b - (b - (this.vp.y - this.vp.y * k)) * (fork ? 0.72 : 0.8) - grow;
    g.moveTo(x - W, b); g.lineTo(x - W, t + W * 0.8); g.bezierCurveTo(x - W, t - W * 0.1, x - W * 0.45, t, x, t - W * 0.12); g.bezierCurveTo(x + W * 0.45, t, x + W, t - W * 0.1, x + W, t + W * 0.8); g.lineTo(x + W, b); g.closePath();
    return { x, t, b, W };
  }

  paint(room) {
    const { w, h, vp } = this, T = THEMES[room.theme], R = rng(room.seed || 7), img = room.img = document.createElement('canvas'); img.width = w; img.height = h;
    const g = img.getContext('2d'), k = this.depth(room), zb = 1 / k - 1, P = (x, y, z) => this.P(x, y, z), px = this.d * Math.min(innerWidth, innerHeight) / 500;
    const quad = (a, b, c, d, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); };
    const shade = z => 1.08 - 0.5 * Math.min(1, z / 2.2);
    if (room.kind === 'gate') return this.paintGate(g, room, T, R, px);
    g.fillStyle = mix(T.ceil, 0.35); g.fillRect(0, 0, w, h);

    // side walls and ceiling: rows of single stones with a lit edge
    const rows = 6, stones = (side) => { for (let r = 0; r < rows; r++) { let z = -(r % 2) * 0.17 - 0.05; while (z < zb) { const len = 0.26 + R() * 0.2, z0 = Math.max(-0.05, z), z1 = Math.min(zb, z + len); z += len; if (z1 - z0 < 0.02) continue;
      const y0 = -1 + 2 * r / rows, y1 = y0 + 2 / rows, m = 0.012, f = shade((z0 + z1) / 2) * (0.82 + R() * 0.32) * (1 - Math.abs(r - 2.6) * 0.045);
      quad(P(side, y0 + m, z0 + m), P(side, y0 + m, z1 - m), P(side, y1 - m, z1 - m), P(side, y1 - m, z0 + m), mix(T.wall, f));
      quad(P(side, y0 + m, z0 + m), P(side, y0 + m, z1 - m), P(side, y0 + m * 4, z1 - m), P(side, y0 + m * 4, z0 + m), mix(T.wall, f, 26));
      quad(P(side, y1 - m * 4, z0 + m), P(side, y1 - m * 4, z1 - m), P(side, y1 - m, z1 - m), P(side, y1 - m, z0 + m), mix(T.wall, f * 0.66));
      if (R() < 0.12) { const a = P(side, y0 + 0.05, (z0 + z1) / 2), b = P(side, y0 + 0.17, z0 + (z1 - z0) * 0.35), c = P(side, y1 - 0.05, (z0 + z1) / 2); g.strokeStyle = mix(T.wall, f * 0.42); g.lineWidth = 2.4 * px * a[2]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke(); }
    } } };
    for (let x = 0; x < 5; x++) for (let z = 0; z < zb; z += 0.3) { const x0 = -1 + x * 0.4, z1 = Math.min(zb, z + 0.3); quad(P(x0 + 0.01, -1, z + 0.01), P(x0 + 0.39, -1, z + 0.01), P(x0 + 0.39, -1, z1 - 0.01), P(x0 + 0.01, -1, z1 - 0.01), mix(T.ceil, shade(z) * (0.8 + R() * 0.35))); }
    stones(-1); stones(1);
    for (let z = 0.28; z < zb; z += 0.62) { quad(P(-1, -1, z), P(1, -1, z), P(1, -0.86, z), P(-1, -0.86, z), mix(T.arch, shade(z) * 0.62)); quad(P(-1, -0.86, z), P(1, -0.86, z), P(1, -0.86, z + 0.09), P(-1, -0.86, z + 0.09), mix(T.arch, shade(z) * 0.3)); }

    // floor
    for (let x = 0; x < 6; x++) for (let z = -0.05, n = 0; z < zb; z += 0.24, n++) { const o = n % 2 ? 0.17 : 0, x0 = Math.max(-1, -1 + x / 3 - o), x1 = Math.min(1, -1 + (x + 1) / 3 - o + (x === 5 ? o : 0)), z1 = Math.min(zb, z + 0.24), f = shade(z) * (0.8 + R() * 0.32), m = 0.008;
      quad(P(x0, 1, z), P(x1, 1, z), P(x1, 1, z1), P(x0, 1, z1), mix(T.floor, 0.38)); quad(P(x0 + m, 1, z + m), P(x1 - m, 1, z + m), P(x1 - m, 1, z1 - m), P(x0 + m, 1, z1 - m), mix(T.floor, f)); quad(P(x0 + m, 1, z1 - m * 3), P(x1 - m, 1, z1 - m * 3), P(x1 - m, 1, z1 - m), P(x0 + m, 1, z1 - m), mix(T.floor, f, 24)); }
    if (room.shape === 'bach') { // a slimy stream with a plank bridge
      quad(P(-0.42, 1, -0.05), P(0.42, 1, -0.05), P(0.42, 1, zb), P(-0.42, 1, zb), mix(T.floor, 0.28)); const l = g.createLinearGradient(0, h, 0, vp.y); l.addColorStop(0, '#2f9a68'); l.addColorStop(1, '#0f4a4a'); quad(P(-0.36, 1, -0.05), P(0.36, 1, -0.05), P(0.36, 1, zb), P(-0.36, 1, zb), l);
      for (let z = 0.05; z < zb; z += 0.2) { const t = (R() - 0.5) * 0.05; quad(P(-0.5, 0.97 + t, z), P(0.5, 0.97 - t, z), P(0.5, 0.97 - t, z + 0.13), P(-0.5, 0.97 + t, z + 0.13), mix([126, 84, 50], shade(z) * (0.8 + R() * 0.3))); quad(P(-0.5, 0.97 + t, z), P(0.5, 0.97 - t, z), P(0.5, 1, z), P(-0.5, 1, z), mix([70, 42, 28], shade(z))); }
    }
    if (['door', 'boss'].includes(room.kind)) { quad(P(-0.34, 0.995, -0.05), P(0.34, 0.995, -0.05), P(0.34, 0.995, zb), P(-0.34, 0.995, zb), '#c98a2e'); quad(P(-0.3, 0.995, -0.05), P(0.3, 0.995, -0.05), P(0.3, 0.995, zb), P(-0.3, 0.995, zb), '#7d1626'); }

    // far wall
    const a = P(-1, -1, zb), b = P(1, 1, zb), bw = b[0] - a[0], bh = b[1] - a[1], fz = shade(zb);
    g.fillStyle = mix(T.wall, 0.3); g.fillRect(a[0], a[1], bw, bh);
    for (let r = 0; r < 9; r++) { const n = Math.max(4, Math.round(bw / bh * 7)); for (let c = -1; c < n; c++) { const sw = bw / n, x0 = Math.max(a[0], a[0] + (c + (r % 2) / 2) * sw), x1 = Math.min(b[0], a[0] + (c + 1 + (r % 2) / 2) * sw), sh = bh / 9, f = fz * (0.95 + R() * 0.34); if (x1 - x0 < 3) continue; g.fillStyle = mix(T.wall, f); g.fillRect(x0 + 1.5, a[1] + r * sh + 1.5, x1 - x0 - 3, sh - 3); g.fillStyle = mix(T.wall, f, 22); g.fillRect(x0 + 1.5, a[1] + r * sh + 1.5, x1 - x0 - 3, sh * 0.13); g.fillStyle = mix(T.wall, f * 0.68); g.fillRect(x0 + 1.5, a[1] + (r + 1) * sh - sh * 0.14, x1 - x0 - 3, sh * 0.1); } }

    // pillars stand in front of the walls
    if (['saeulen', 'boss'].includes(room.shape)) for (const z of [0.95, 0.5, 0.12]) { if (z > zb - 0.1) continue; for (const s of [-1, 1]) { const w0 = 0.15, x0 = s * 0.8, A = P(x0 - w0, -1, z), B = P(x0 + w0, 1, z), pw = B[0] - A[0], l = g.createLinearGradient(A[0], 0, B[0], 0), lit = s < 0 ? [1.15, 0.45] : [0.45, 1.15]; l.addColorStop(0, mix(T.arch, shade(z) * lit[1])); l.addColorStop(0.5, mix(T.arch, shade(z) * 1.05)); l.addColorStop(1, mix(T.arch, shade(z) * lit[0]));
      g.fillStyle = l; g.fillRect(A[0], A[1], pw, B[1] - A[1]); g.fillStyle = mix(T.arch, shade(z) * 0.4); for (let q = 1; q < 6; q++) g.fillRect(A[0], A[1] + (B[1] - A[1]) * q / 6 + (q % 2) * 4 * px, pw, 2.5 * px * A[2]);
      g.fillStyle = l; for (const [y, hh] of [[A[1], 0.07], [B[1] - (B[1] - A[1]) * 0.07, 0.07]]) { g.fillRect(A[0] - pw * 0.14, y, pw * 1.28, (B[1] - A[1]) * hh); } } }

    // soft shadows in the corners, warm light around the torches
    const edge = (p, q, wd) => { g.strokeStyle = `rgba(${T.fog},.16)`; for (let i = 5; i > 0; i--) { g.lineWidth = wd * i / 5; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); } };
    for (const x of [-1, 1]) for (const y of [-1, 1]) edge(P(x, y, -0.05), P(x, y, zb), 46 * px); edge(a, [b[0], a[1]], 26 * px); edge([a[0], b[1]], b, 20 * px); edge(a, [a[0], b[1]], 22 * px); edge([b[0], a[1]], b, 22 * px);
    room.torches = room.kind === 'boss' ? [[-0.8, 0.02, 0.5], [0.8, 0.02, 0.5], [-0.8, 0.02, 0.12], [0.8, 0.02, 0.12]] : room.shape === 'saeulen' ? [[-0.8, 0, 0.5], [0.8, 0, 0.5]] : [[-0.97, -0.08, 0.62], [0.97, -0.08, 0.62]];
    g.globalCompositeOperation = 'soft-light'; for (const t of room.torches) { const [x, y, s] = P(...t), r = 330 * px * s * 1.5, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, T.light); q.addColorStop(1, T.light + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';

    // the way on
    if (room.kind !== 'boss') for (const off of this.offs(room)) {
      g.fillStyle = mix(T.arch, fz * 0.4); g.beginPath(); this.hole(g, room, off, 17 * px * k * 2.2); g.fill();
      g.save(); g.beginPath(); const o = this.hole(g, room, off, 14 * px * k * 2.2); g.clip(); g.translate(o.x, o.t + o.W * 0.9); for (let i = 0; i < 40; i++) { const an = i * Math.PI / 9 + 0.06, L = o.b; g.fillStyle = mix(T.arch, fz * (0.95 + R() * 0.35)); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * L, Math.sin(an) * L); g.lineTo(Math.cos(an + 0.31) * L, Math.sin(an + 0.31) * L); g.fill(); } g.restore();
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); this.hole(g, room, off); g.fill(); g.globalCompositeOperation = 'source-over';
    }
    // where the decorations hang or stand
    room.things = (room.deco || []).map(id => { const spots = PLACES[DECO[id].at], [x, y, z] = pickOf(room.shape === 'fork' && spots.fork ? spots.fork : spots, R); return { id, x, y, z: Math.min(z, zb - 0.02), seed: R() * 9, poke: 0 }; }).sort((p, q) => q.z - p.z);
  }

  paintGate(g, room, T, R, px) { // outside: night sky, castle wall, big gate
    const { w, h, vp } = this, l = g.createLinearGradient(0, 0, 0, h * 0.75); ['#0a0a2a', '#251a58', '#6a3370'].forEach((c, i) => l.addColorStop(i / 2, c)); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + R() * 0.7})`; g.fillRect(R() * w, R() * h * 0.4, 2.4 * px * R(), 2.4 * px * R()); }
    const mx = this.land ? w * 0.2 : w * 0.8, my = h * 0.12, mr = 44 * px, m = g.createRadialGradient(mx, my, 0, mx, my, mr * 4); m.addColorStop(0, '#fff3c8'); m.addColorStop(0.24, '#fff3c8'); m.addColorStop(0.26, '#ffe9a855'); m.addColorStop(1, '#ffe9a800'); g.fillStyle = m; g.fillRect(0, 0, w, h * 0.6);
    const top = h * 0.2, bot = h * 0.86, sh = 34 * px; g.fillStyle = mix(T.wall, 0.3); g.fillRect(0, top, w, bot - top);
    for (let y = top, r = 0; y < bot; y += sh, r++) for (let x = -(r % 2) * 38 * px; x < w; ) { const sw = (58 + R() * 34) * px, f = (0.5 + 0.32 * (y - top) / (bot - top)) * (0.85 + R() * 0.3); g.fillStyle = mix(T.wall, f); g.fillRect(x + 1.5, y + 1.5, sw - 3, sh - 3); g.fillStyle = mix(T.wall, f, 18); g.fillRect(x + 1.5, y + 1.5, sw - 3, 4 * px); x += sw; }
    for (let x = -20 * px; x < w; x += 92 * px) { g.fillStyle = mix(T.wall, 0.55); g.fillRect(x, top - 42 * px, 56 * px, 44 * px); g.fillStyle = mix(T.wall, 0.75); g.fillRect(x, top - 42 * px, 56 * px, 6 * px); }
    const f = g.createLinearGradient(0, bot, 0, h); f.addColorStop(0, '#3c2c34'); f.addColorStop(1, '#15101c'); g.fillStyle = f; g.fillRect(0, bot, w, h - bot);
    const W = Math.min(w * 0.3, h * 0.2), b = bot + 4 * px, t = b - W * 2.5; room.gate = { x: vp.x, W, b, t };
    const path = q => { g.beginPath(); g.moveTo(vp.x - W - q, b); g.lineTo(vp.x - W - q, t + W); g.arc(vp.x, t + W, W + q, Math.PI, 0); g.lineTo(vp.x + W + q, b); g.closePath(); };
    g.fillStyle = mix(T.arch, 0.35); path(34 * px); g.fill(); g.save(); path(29 * px); g.clip(); g.translate(vp.x, t + W); for (let i = 0; i < 24; i++) { const an = i * Math.PI / 11 + 0.04; g.fillStyle = mix(T.arch, 0.78 + R() * 0.3); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * h, Math.sin(an) * h); g.lineTo(Math.cos(an + 0.25) * h, Math.sin(an + 0.25) * h); g.fill(); } g.restore();
    // a grinning skull as keystone
    g.fillStyle = '#e8d9b0'; const ky = t - 14 * px, q = 25 * px; g.beginPath(); g.ellipse(vp.x, ky, q, q * 0.95, 0, 0, 7); g.fill(); g.fillRect(vp.x - q * 0.55, ky + q * 0.5, q * 1.1, q * 0.7); g.fillStyle = '#2a1420'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(vp.x + s * q * 0.4, ky, q * 0.27, q * 0.32, 0, 0, 7); g.fill(); } for (let i = -1; i < 2; i++) g.fillRect(vp.x + i * q * 0.3 - 1, ky + q * 0.62, 2.5 * px, q * 0.5);
    g.globalCompositeOperation = 'destination-out'; path(0); g.fill(); g.globalCompositeOperation = 'source-over';
    room.torches = []; room.things = []; room.flames = [-1, 1].map(s => [vp.x + s * (W + 62 * px), t + W * 1.25, 1.35]);
  }

  /** Where the arrows go, in CSS pixels. */
  exits() { const r = this.room; if (r.kind === 'gate') return []; return this.offs(r).map(o => ({ x: (this.vp.x + o) / this.d, y: (this.vp.y + (this.h - this.vp.y) * this.depth(r)) / this.d })); }

  walk(side = 0, ms = 1150) {
    if (this.busy) return this.busy;
    this.side = side; const t0 = performance.now();
    return this.busy = new Promise(done => { const step = () => { const t = Math.min(1, (performance.now() - t0) / ms); this.e = t * t * (3 - 2 * t); if (t < 1) return setTimeout(step, 12); this.i++; this.e = 0; this.side = 0; this.open = 0; this.busy = null; this.prepare(); done(); }; step(); });
  }
  slide(key, to, ms) { const from = this[key], t0 = performance.now(); return new Promise(done => { const s = () => { const t = Math.min(1, (performance.now() - t0) / ms); this[key] = from + (to - from) * t * t * (3 - 2 * t); t < 1 ? setTimeout(s, 12) : done(); }; s(); }); }

  poke(x, y) { x *= this.d; y *= this.d; const hit = (this.room?.things || []).filter(t => t.hit && Math.hypot(t.hit[0] - x, t.hit[1] - y) < Math.max(38 * this.d, t.hit[2])).sort((a, b) => a.z - b.z)[0]; if (hit) hit.poke = performance.now(); return hit && DECO[hit.id]; }

  /** Draw one room; m = {s, x, y}: scale around the vanishing point plus shift. */
  drawRoom(r, m, t, main) {
    const { g, vp, w, h } = this, T = THEMES[r.theme]; g.setTransform(m.s, 0, 0, m.s, vp.x - vp.x * m.s + m.x, vp.y - vp.y * m.s + m.y);
    if (r.kind === 'boss' || (r.kind !== 'gate' && !main)) { g.fillStyle = `rgb(${T.fog})`; g.beginPath(); for (const o of r.kind === 'boss' ? [0] : this.offs(r)) if (r.kind !== 'boss') this.hole(g, r, o); g.fill(); }
    g.drawImage(r.img, 0, 0);
    if (r.kind === 'gate') this.drawGate(r, main ? this.open : 0, t);
    if (r.kind === 'door') this.drawDoor(r, main ? this.open : 0, t);
    const px = this.d * Math.min(innerWidth, innerHeight) / 500;
    const flame = (x, y, s, i) => { const f = 1 + Math.sin(t / 90 + i * 2) * 0.09 + Math.sin(t / 37 + i) * 0.06, u = 15 * px * s; g.fillStyle = '#3a2430'; g.fillRect(x - u * 0.22, y, u * 0.44, u * 2.1); g.fillStyle = '#8a6a4a'; g.fillRect(x - u * 0.55, y - u * 0.05, u * 1.1, u * 0.42);
      g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, y - u, 0, x, y - u, u * 9 * f); q.addColorStop(0, T.light + '88'); q.addColorStop(0.35, T.light + '26'); q.addColorStop(1, T.light + '00'); g.fillStyle = q; g.fillRect(x - u * 10, y - u * 11, u * 20, u * 20); g.globalCompositeOperation = 'source-over';
      const cold = r.theme === 'gruft'; for (const [c, k] of [[cold ? '#2a7fe0' : '#ff5a1e', 1], [cold ? '#6fd6ff' : '#ffa62e', 0.7], [cold ? '#eaffff' : '#fff0a0', 0.38]]) { const H = u * 2.7 * k * f, W = u * 0.85 * k, sw = Math.sin(t / 130 + i) * u * 0.22; g.fillStyle = c; g.beginPath(); g.moveTo(x - W, y); g.bezierCurveTo(x - W * 1.1, y - H * 0.5, x - W * 0.2 + sw, y - H * 0.6, x + sw, y - H); g.bezierCurveTo(x + W * 0.3 + sw, y - H * 0.6, x + W * 1.1, y - H * 0.5, x + W, y); g.quadraticCurveTo(x, y + W * 0.5, x - W, y); g.fill(); } };
    (r.torches || []).forEach((p, i) => { const [x, y, s] = this.P(...p); flame(x, y, s * 1.5, i); }); (r.flames || []).forEach((p, i) => flame(...p, i));
    for (const o of r.things || []) { const [x, y, s] = this.P(o.x, o.y, o.z), u = px * s * 1.7, age = (performance.now() - o.poke) / 1000; g.save(); g.translate(x, y); g.scale(u, u); if (Math.abs(o.x) === 1) g.transform(0.62, 0, 0, 1, 0, 0); if (o.x > 0) g.scale(-1, 1); g.lineCap = g.lineJoin = 'round'; DECO[o.id].draw(g, t / 1000 + o.seed, o.poke && age < 2.5 ? age : -1); g.restore(); if (main) o.hit = [x, y + (DECO[o.id].cy || 0) * u, 42 * u]; }
  }

  panel(r, side, open, wood) { // one leaf of a double door, swinging inwards
    const { g } = this, px = this.d * Math.min(innerWidth, innerHeight) / 500, o = r.box, W = o.W * (1 - open * 0.86), x = side < 0 ? o.x - o.W : o.x + o.W - W; g.save(); g.beginPath(); o.clip(); g.clip(); g.fillStyle = wood ? '#6a4128' : '#2f2b3a'; g.fillRect(x, o.t - o.W * 0.2, W, o.b - o.t + o.W * 0.2);
    for (let i = 0; i < 4; i++) { g.fillStyle = wood ? ['#7d4f30', '#6f4529'][i % 2] : ['#3d384b', '#353042'][i % 2]; g.fillRect(x + W * i / 4 + 1, o.t - o.W * 0.2, W / 4 - 2, o.b - o.t + o.W * 0.2); }
    for (const q of [0.28, 0.72]) { const y = o.t + (o.b - o.t) * q, hh = o.W * 0.13; g.fillStyle = wood ? '#2c2430' : '#171420'; g.fillRect(x, y, W, hh); g.fillStyle = wood ? '#8d8698' : '#c79a3e'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + W * (i + 0.5) / 3, y + hh / 2, hh * 0.24, 0, 7); g.fill(); } }
    g.fillStyle = `rgba(0,0,0,${open * 0.55})`; g.fillRect(x, o.t - o.W, W, o.b); g.restore();
  }
  drawGate(r, open, t) { const { x, W, b, t: top } = r.gate, g = this.g; r.box = { x, W, b, t: top, clip: () => { g.moveTo(x - W, b); g.lineTo(x - W, top + W); g.arc(x, top + W, W, Math.PI, 0); g.lineTo(x + W, b); g.closePath(); } }; this.panel(r, -1, open, true); this.panel(r, 1, open, true); if (open < 0.05) for (const s of [-1, 1]) { g.strokeStyle = '#c79a3e'; g.lineWidth = W * 0.05; g.beginPath(); g.arc(x + s * W * 0.2, top + W * 1.5, W * 0.13, 0, 7); g.stroke(); } }
  drawDoor(r, open, t) {
    const g = this.g; g.beginPath(); const o = this.hole(g, r); r.box = { ...o, clip: () => this.hole(g, r) }; this.panel(r, -1, open); this.panel(r, 1, open);
    if (open > 0.02) return; // the lock: a skull with one socket per rune
    const u = o.W / 100, y = o.t + (o.b - o.t) * 0.5; g.save(); g.translate(o.x, y); g.scale(u, u); g.fillStyle = '#8a6420'; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.fillStyle = '#d9a441'; g.beginPath(); g.arc(0, -2, 60, 0, 7); g.fill(); g.fillStyle = '#2a1420'; g.beginPath(); g.arc(0, 0, 47, 0, 7); g.fill();
    g.fillStyle = '#eadcb8'; g.beginPath(); g.ellipse(0, -5, 27, 25, 0, 0, 7); g.fill(); g.fillRect(-15, 10, 30, 19); g.fillStyle = '#2a1420'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 11, -5, 7.5, 9, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,70,40,${0.5 + Math.sin(t / 400) * 0.4})`; g.beginPath(); g.arc(s * 11, -4, 3.5, 0, 7); g.fill(); g.fillStyle = '#2a1420'; } for (const q of [-7, 0, 7]) g.fillRect(q - 1, 18, 2, 11);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.62, x = Math.cos(a) * 66, yy = Math.sin(a) * 66, c = this.gems[i]; g.fillStyle = '#5a3d12'; g.beginPath(); g.arc(x, yy, 14, 0, 7); g.fill(); g.fillStyle = c || '#1c1322'; g.beginPath(); g.arc(x, yy, 10, 0, 7); g.fill(); if (c) { g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(x, yy, 0, x, yy, 36); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(x - 36, yy - 36, 72, 72); g.globalCompositeOperation = 'source-over'; } } g.restore();
  }

  /** Returns where a creature in this/the next room stands: {scale, x, y, dark}. */
  draw(t) {
    const { g, w, h, vp, room, ahead, e } = this; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0a0610'; g.fillRect(0, 0, w, h); if (!room?.img) return null;
    const k = this.depth(room), gate = room.kind === 'gate', S = gate ? 1 + e * 2.6 : (1 / k) ** e, kk = gate ? 1 / (1 + 2.6) : k, bob = this.busy ? Math.sin(e * Math.PI * 4) * h * 0.006 : 0, offs = this.offs(room), off = room.shape === 'fork' ? offs[this.side] : 0;
    const gy = gate ? (room.gate.b - vp.y) - (h - vp.y) * kk : 0; let spot = null;
    if (ahead?.img && room.kind !== 'boss' && (!['door', 'gate'].includes(room.kind) || this.open > 0.01)) (e > 0 && offs.length > 1 ? [off] : offs).forEach(o => {
      const m = { s: kk * S, x: (o - off * e) * S + 0, y: gy * S * (1 - e) + bob }; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      if (offs.length > 1 && !e) { g.beginPath(); g.rect(o < 0 ? 0 : vp.x, 0, o < 0 ? vp.x : w, h); g.clip(); }
      this.drawRoom(ahead, m, t, false); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${THEMES[ahead.theme].fog},${0.6 * (1 - e)})`; g.fillRect(0, 0, w, h); g.restore();
      if (ahead.kind === 'monster' && offs.length === 1) spot = { s: m.s, x: m.x / this.d, y: m.y / this.d, dark: 1 - e, ahead: true }; });
    g.globalAlpha = e > 0.62 ? Math.max(0, 1 - (e - 0.62) / 0.36) : 1; this.drawRoom(room, { s: S, x: -off * e * S, y: bob }, t, true); g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, 0, 0);
    // a slow breath of torchlight, then darkness towards the edges
    const q = g.createRadialGradient(vp.x, vp.y + h * 0.1, h * 0.2, vp.x, vp.y + h * 0.1, h * 0.85); q.addColorStop(0, 'rgba(6,3,12,0)'); q.addColorStop(1, `rgba(6,3,12,${0.74 + Math.sin(t / 700) * 0.03})`); g.fillStyle = q; g.fillRect(0, 0, w, h);
    if (this.dim) { g.fillStyle = `rgba(4,2,12,${this.dim})`; g.fillRect(0, 0, w, h); }
    if (!spot && ['monster', 'boss'].includes(room.kind) && !e) spot = { s: 1, x: 0, y: 0, dark: 0 };
    return spot;
  }
}
