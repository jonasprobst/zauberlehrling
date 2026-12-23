// Painted worlds. Layers are painted once per size, then only moved, so tablets stay cool.
export const WORLDS = [
  { name: 'Pilzwald', dust: ['#d9ff9a', '#8dffca'], rise: -8, theme: '#2f8f6a' },
  { name: 'Kristallhöhle', dust: ['#a9f1ff', '#e2b8ff'], rise: -5, theme: '#4a5fd0' },
  { name: 'Lavaburg', dust: ['#ffb347', '#ff6a3a'], rise: -34, theme: '#c8452f' },
  { name: 'Sternenturm', dust: ['#ffffff', '#ffe58a'], rise: 7, theme: '#6a45c8' },
];
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const alpha = (h, a) => h.slice(0, 7) + Math.round(a * 255).toString(16).padStart(2, '0');

function layers(w, h, world) {
  const hz = h * 0.6, u = Math.max(w, h) / 100, R = rng(77 + world * 991);
  const mk = paint => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; paint(g); return c; };
  const fill = (g, stops, y0 = 0, y1 = h) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => l.addColorStop(i / (stops.length - 1), s)); return l; };
  const glow = (g, x, y, r, col, a = 0.6) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, alpha(col, a)); q.addColorStop(0.4, alpha(col, a * 0.35)); q.addColorStop(1, alpha(col, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const poly = (g, pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const hill = (g, base, amp, f, seed) => { g.fillStyle = f; g.beginPath(); g.moveTo(-9, h + 9); for (let x = -9; x <= w + 9; x += 8) g.lineTo(x, base + Math.sin(x / u / 9 + seed) * amp + Math.sin(x / u / 4.1 + seed * 3) * amp * 0.4); g.lineTo(w + 9, h + 9); g.fill(); };
  const stars = (g, n, max) => { for (let i = 0; i < n; i++) { g.fillStyle = alpha('#ffffff', 0.25 + R() * 0.7); g.beginPath(); g.arc(R() * w, R() * max, (0.08 + R() * 0.2) * u, 0, 7); g.fill(); } };
  const floorLight = (g, col) => { g.save(); g.translate(w / 2, h * 0.68); g.scale(1, 0.28); glow(g, 0, 0, w * 0.6, col, 0.5); g.restore(); };
  const crystal = (g, x, y, cw, ch, rot, a, b) => { g.save(); g.translate(x, y); g.rotate(rot); poly(g, [[-cw, 0], [-cw, -ch * .72], [0, -ch], [0, 0]], fill(g, [a, b], -ch, 0)); poly(g, [[0, 0], [0, -ch], [cw, -ch * .72], [cw, 0]], fill(g, [b, alpha(b, .75)], -ch, 0)); poly(g, [[-cw, -ch * .72], [0, -ch], [-cw * .2, -ch * .66]], alpha('#ffffff', .55)); g.restore(); };
  const shroom = (g, x, y, s, a, b) => { glow(g, x, y - s, s * 2.2, a, .4); g.fillStyle = fill(g, ['#fff4d6', '#b89a86'], y - s, y); g.beginPath(); g.moveTo(x - s * .16, y - s); g.quadraticCurveTo(x - s * .12, y - s * .4, x - s * .26, y); g.lineTo(x + s * .26, y); g.quadraticCurveTo(x + s * .12, y - s * .4, x + s * .16, y - s); g.fill(); g.fillStyle = fill(g, [a, b], y - s * 1.7, y - s * .8); g.beginPath(); g.moveTo(x - s * .8, y - s * .9); g.bezierCurveTo(x - s * .75, y - s * 2, x + s * .75, y - s * 2, x + s * .8, y - s * .9); g.quadraticCurveTo(x, y - s * .7, x - s * .8, y - s * .9); g.fill(); g.fillStyle = alpha('#ffffff', .6); [[-.35, -1.25, .13], [.15, -1.45, .15], [.45, -1.1, .1]].forEach(([a, b, r]) => { g.beginPath(); g.ellipse(x + a * s, y + b * s, r * s, r * s * .8, 0, 0, 7); g.fill(); }); };

  if (world === 0) return [
    mk(g => { g.fillStyle = fill(g, ['#123a5e', '#1f6f7c', '#6cc49a', '#d9f2a6'], 0, hz); g.fillRect(0, 0, w, h); glow(g, w * .66, h * .24, u * 32, '#fff6b8', .9);
      for (let i = 0; i < 15; i++) { const x = R() * w, t = (1 + R() * 1.6) * u; g.fillStyle = alpha('#2d8580', .5); g.beginPath(); g.moveTo(x - t * .5, 0); g.lineTo(x + t * .5, 0); g.lineTo(x + t, hz + u * 4); g.lineTo(x - t, hz + u * 4); g.fill(); }
      hill(g, hz - u * 2, u * 1.6, '#3d9a7c', 2); }),
    mk(g => { for (const [fx, t] of [[.04, 5.5], [.24, 3], [.79, 3.4], [.98, 6]]) { const x = fx * w, r = t * u; g.fillStyle = fill(g, ['#123d4a', '#1d5a50'], 0, hz); g.beginPath(); g.moveTo(x - r * .6, 0); g.quadraticCurveTo(x - r * .4, hz * .7, x - r * 1.5, hz + u * 5); g.lineTo(x + r * 1.5, hz + u * 5); g.quadraticCurveTo(x + r * .4, hz * .7, x + r * .6, 0); g.fill(); }
      for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h * .1 - u, r = (3 + R() * 5) * u; g.fillStyle = ['#14505a', '#1b6a5e', '#26806a'][i % 3]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = w * (.35 + i * .14); poly(g, [[x, 0], [x + u * 4, 0], [x - u * 13, hz + u * 6], [x - u * 25, hz + u * 6]], fill(g, ['#fff6b838', '#fff6b800'], 0, hz)); } g.restore(); }),
    mk(g => { hill(g, hz, u * .8, fill(g, ['#57b860', '#1f7058', '#0d3a45'], hz, h), 1); floorLight(g, '#eaff9a');
      shroom(g, w * .1, hz + u * 5, u * 7, '#ff8fb8', '#b8367e'); shroom(g, w * .2, hz + u * 7, u * 3.4, '#ffc26b', '#dd6a35'); shroom(g, w * .92, hz + u * 6, u * 8, '#7fe4ff', '#2f78cf'); shroom(g, w * .82, hz + u * 7, u * 3, '#d9a4ff', '#7a43c4');
      for (let i = 0; i < 130; i++) { const x = R() * w, y = hz + u * 3 + R() * (h - hz), s = (1 + R() * 1.7) * u; g.strokeStyle = ['#7fd873', '#3f9e62', '#257457'][i % 3]; g.lineWidth = u * .26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - s, x + (R() - .5) * s, y - s * 1.3); g.stroke(); } }),
  ];
  if (world === 1) return [
    mk(g => { g.fillStyle = fill(g, ['#150f3f', '#2b2a7c', '#4b63c8', '#8fd4f0'], 0, hz); g.fillRect(0, 0, w, h); glow(g, w * .5, hz * .82, u * 42, '#a5ecff', .8);
      for (let i = 0; i < 13; i++) crystal(g, R() * w, hz + u * 3, (1.4 + R() * 2) * u, (10 + R() * 20) * u, (R() - .5) * .5, '#8fb7f5aa', '#4a5fc099'); }),
    mk(g => { for (let i = 0; i < 24; i++) { const x = i / 23 * w, l = (5 + R() * 15) * u, t = (1.6 + R() * 2.6) * u; poly(g, [[x - t, -2], [x + t, -2], [x + t * .15, l]], fill(g, ['#1b1450', '#3f3aa0'], 0, l)); }
      for (const s of [0, 1]) { g.fillStyle = fill(g, ['#150f42', '#2f2a80'], 0, hz); g.beginPath(); const X = q => s ? w - q : q; g.moveTo(X(0), 0); for (let y = 0; y <= h; y += u * 5) g.lineTo(X((5 + R() * 5 + Math.abs(y - hz * .5) / hz * 6) * u), y); g.lineTo(X(0), h); g.fill(); } }),
    mk(g => { hill(g, hz + u, u * .6, fill(g, ['#5d6fd8', '#33318e', '#150f42'], hz, h), 4); floorLight(g, '#a5ecff');
      const cl = (x, y, s, cols) => { glow(g, x, y - s * 5 * u, s * 12 * u, cols[0], .5); [[-2.4, 7, -.45], [2.6, 8, .4], [-1, 12, -.12], [1.2, 9, .14]].forEach(([dx, hh, r]) => crystal(g, x + dx * s * u, y, s * 1.5 * u, hh * s * u, r, cols[0], cols[1])); };
      cl(w * .07, hz + u * 7, 1.6, ['#d9a8ff', '#6a35c8']); cl(w * .94, hz + u * 8, 1.7, ['#9df3ff', '#2a7fd6']); cl(w * .2, hz + u * 4, .7, ['#9df3ff', '#2a7fd6']); cl(w * .82, hz + u * 4, .7, ['#ffb1e6', '#b83aa8']);
      for (let i = 0; i < 40; i++) { g.fillStyle = alpha('#c5e8ff', .08 + R() * .16); g.beginPath(); g.ellipse(R() * w, hz + u * 5 + R() * (h - hz), (1 + R() * 3) * u, u * .35, 0, 0, 7); g.fill(); } }),
  ];
  if (world === 2) return [
    mk(g => { g.fillStyle = fill(g, ['#2a0f33', '#7a1f3f', '#e2582e', '#ffc65a'], 0, hz); g.fillRect(0, 0, w, h); glow(g, w * .5, hz * .9, u * 46, '#ffd76a', .8);
      const v = (x, s) => { poly(g, [[x - s * 26 * u, hz + u * 4], [x - s * 5 * u, hz - s * 24 * u], [x + s * 5 * u, hz - s * 24 * u], [x + s * 27 * u, hz + u * 4]], fill(g, ['#7a2440', '#b03c38'], hz - s * 24 * u, hz)); glow(g, x, hz - s * 25 * u, s * 13 * u, '#ff9a3a', .9); g.strokeStyle = '#ffcf5a'; g.lineWidth = u * .8 * s; g.beginPath(); g.moveTo(x, hz - s * 23 * u); g.quadraticCurveTo(x - s * 4 * u, hz - s * 14 * u, x + s * 3 * u, hz - s * 9 * u); g.quadraticCurveTo(x + s * 6 * u, hz - s * 4 * u, x + s * 2 * u, hz + u * 2); g.stroke(); };
      v(w * .2, .8); v(w * .86, 1); }),
    mk(g => { const t = (x, tw, th, f) => { g.fillStyle = f; g.fillRect(x - tw, hz - th, tw * 2, th + u * 6); for (let i = -2; i <= 2; i++) g.fillRect(x + i * tw * .55 - tw * .2, hz - th - tw * .45, tw * .4, tw * .5); g.fillStyle = '#ffd45e'; for (const k of [.25, .55]) { g.beginPath(); g.ellipse(x, hz - th * (1 - k), tw * .2, tw * .36, 0, 0, 7); g.fill(); } glow(g, x, hz - th * .6, tw * 1.8, '#ffb03a', .35); };
      const f = fill(g, ['#371638', '#5d2140'], hz - u * 36, hz); t(w * .03, u * 6, u * 38, f); t(w * .17, u * 3.6, u * 22, f); t(w * .97, u * 6, u * 42, f); t(w * .83, u * 3.4, u * 20, f); g.fillStyle = f; g.fillRect(0, hz - u * 8, w * .2, u * 14); g.fillRect(w * .8, hz - u * 8, w * .2, u * 14); }),
    mk(g => { hill(g, hz + u, u * .5, fill(g, ['#8e3b45', '#45203f', '#1d0f2a'], hz, h), 3); floorLight(g, '#ffc05a');
      for (const s of [0, 1]) { const X = q => s ? w - q : q; for (const [c, k] of [['#b8261e', 1.5], ['#ff7a24', 1], ['#ffdf6a', .45]]) { g.strokeStyle = c; g.lineWidth = u * 4 * k; g.beginPath(); g.moveTo(X(w * .24), hz + u * 1.5); g.bezierCurveTo(X(w * .02), hz + u * 9, X(w * .26), h - u * 18, X(-u * 3), h - u * 2); g.stroke(); } glow(g, X(w * .1), h * .8, u * 18, '#ff8a2a', .5); }
      for (let i = 0; i < 40; i++) { const x = R() * w, y = hz + u * 4 + R() * (h - hz), s = (.6 + R() * 1.6) * u; poly(g, [[x - s, y], [x - s * .5, y - s * .8], [x + s * .6, y - s * .7], [x + s, y]], i % 2 ? '#6a2f48' : '#34183a'); } }),
  ];
  return [
    mk(g => { g.fillStyle = fill(g, ['#0c0a33', '#2c1c78', '#7a3fb5', '#f08fc0'], 0, hz); g.fillRect(0, 0, w, h); stars(g, 170, hz * .9); const x = w * .76, y = h * .17, r = u * 7; glow(g, x, y, r * 3.4, '#fff0b8', .6); g.fillStyle = fill(g, ['#fffbe2', '#ffd98a'], y - r, y + r); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#eec27a66'; [[-.3, -.2, .2], [.3, .2, .26], [-.2, .45, .13], [.35, -.4, .1]].forEach(([a, b, q]) => { g.beginPath(); g.arc(x + a * r, y + b * r, q * r, 0, 7); g.fill(); });
      const px = w * .17, py = h * .13, pr = u * 3.6; g.fillStyle = fill(g, ['#8fe8ff', '#4a5fd8'], py - pr, py + pr); g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); g.strokeStyle = '#ffd0f0bb'; g.lineWidth = u * .7; g.beginPath(); g.ellipse(px, py, pr * 1.8, pr * .45, -.3, -.35, 3.5); g.stroke(); }),
    mk(g => { const cloud = (x, y, s, f) => { g.fillStyle = f; for (const [dx, dy, r] of [[-7, 0, 4], [-3, -2.6, 5], [2, -3.4, 5.6], [7, -.6, 4.4], [0, 1, 5]]) { g.beginPath(); g.arc(x + dx * s * u, y + dy * s * u, r * s * u, 0, 7); g.fill(); } };
      for (let i = 0; i < 9; i++) cloud(i / 8 * w, hz + u * 2 - R() * u * 3, .9 + R() * .5, i % 2 ? '#a35cc4' : '#8a4cb8'); 
      const tw = (x, s) => { g.fillStyle = fill(g, ['#3a2390', '#5a32a8'], hz - 34 * s * u, hz); g.fillRect(x - 3.4 * s * u, hz - 26 * s * u, 6.8 * s * u, 32 * s * u); poly(g, [[x - 5 * s * u, hz - 26 * s * u], [x, hz - 40 * s * u], [x + 5 * s * u, hz - 26 * s * u]], '#e0508f'); g.fillStyle = '#ffe58a'; for (const yy of [21, 13, 6]) { g.beginPath(); g.ellipse(x, hz - yy * s * u, .9 * s * u, 1.6 * s * u, 0, 0, 7); g.fill(); } }; tw(w * .08, 1.15); tw(w * .93, .95); tw(w * .22, .55); }),
    mk(g => { hill(g, hz + u, u * .9, fill(g, ['#c9a0f0', '#6a42b8', '#2a1a68'], hz, h), 6); floorLight(g, '#fff0c0'); for (let i = 0; i < 26; i++) { g.fillStyle = alpha(i % 2 ? '#e8c8ff' : '#4a2a98', .22); g.beginPath(); g.ellipse(R() * w, hz + u * 5 + R() * (h - hz), (2 + R() * 5) * u, (.6 + R()) * u, 0, 0, 7); g.fill(); }
      for (let i = 0; i < 26; i++) { const x = R() * w, y = hz + u * 5 + R() * (h - hz), s = (.4 + R() * .6) * u; glow(g, x, y, s * 3, '#fff0a0', .5); g.fillStyle = '#fff3c0'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - 1.57, q = k % 2 ? s * .45 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }),
  ];
}

export function thumb(canvas, world) {
  const g = canvas.getContext('2d'); layers(canvas.width, canvas.height, world).forEach(l => g.drawImage(l, 0, 0));
}

export class Scene {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.world = 0; this.walk = 0; this.ls = []; this.dust = Array.from({ length: 44 }, () => [Math.random(), Math.random(), Math.random()]); this.resize(); }
  resize() { const d = Math.min(1.5, devicePixelRatio || 1); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.paint(); }
  paint() { this.ls = layers(this.c.width, this.c.height, this.world); }
  set(world) { if (world !== this.world) { this.world = world; this.paint(); } }
  /** Step into the picture; `mid` runs while it is dark. */
  async stroll(mid) {
    const run = (from, to, ms) => new Promise(r => { const t0 = performance.now(); const id = setInterval(() => { const t = Math.min(1, (performance.now() - t0) / ms); this.walk = from + (to - from) * t * t * (3 - 2 * t); if (t === 1) { clearInterval(id); r(); } }, 16); });
    await run(0, 1, 620); mid?.(); await run(-1, 0, 520);
  }
  draw(t) {
    const { g, c } = this, w = c.width, h = c.height, wk = this.walk;
    this.ls.forEach((l, i) => {
      const s = 1.05 + (wk > 0 ? wk * (.15 + i * .32) : wk * -(.04 + i * .05)), dx = Math.sin(t / 5200 + i) * w * .004 * (i + 1), dy = wk ? Math.abs(Math.sin(wk * 9)) * h * .008 * i : 0;
      g.drawImage(l, w / 2 - w * s / 2 + dx, h * .6 - h * .6 * s + dy + h * .01, w * s, h * s);
    });
    const W = WORLDS[this.world]; g.globalCompositeOperation = 'lighter';
    this.dust.forEach(([a, b, z], i) => {
      const x = ((a + Math.sin(t / 3000 + i) * .02) % 1) * w, y = (((b + t / 1000 * W.rise / 900 * (.5 + z)) % 1) + 1) % 1 * h, r = (1.5 + z * 3.5) * h / 900, p = .35 + .65 * Math.sin(t / 700 + i * 2) ** 2;
      g.fillStyle = W.dust[i % 2]; g.globalAlpha = p * .16; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill(); g.globalAlpha = p * .85; g.beginPath(); g.arc(x, y, r * .8, 0, 7); g.fill();
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (wk) { g.fillStyle = `rgba(10,6,34,${Math.abs(wk) ** 1.6})`; g.fillRect(0, 0, w, h); }
  }
}
