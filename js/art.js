// Pictures: loading, and colouring the few that change colour.
export const COLORS = ['#ff5d6c', '#ff9f2e', '#ffd23a', '#4fcf70', '#35b8f0', '#a56bff', '#ff7ac8'];
export const src = n => `img/${n}.webp`;
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

const imgs = {}, coloured = {}, ready = {};
export const load = n => imgs[n] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete imgs[n]; no(new Error('img ' + n)); }; i.src = src(n); });
/** Fetch ahead; a missing picture must never stop the game. */
export const want = (...names) => Promise.all(names.map(n => load(n).catch(() => {})));

const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const colour = (n, c, change) => coloured[n + c] ??= load(n).then(i => {
  const e = document.createElement('canvas'); e.width = i.naturalWidth; e.height = i.naturalHeight;
  const g = e.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0);
  const d = g.getImageData(0, 0, e.width, e.height), p = d.data, q = rgb(c); for (let j = 0; j < p.length; j += 4) if (p[j + 3]) change(p, j, q);
  g.putImageData(d, 0, 0); return ready[n + c] = e;
}).catch(e => { delete coloured[n + c]; throw e; });
/** Magic is drawn in greys: black stays black, grey takes the colour, white stays white. */
export const tint = (n, c) => colour(n, c, (p, j, q) => { const v = p[j] / 255; for (let k = 0; k < 3; k++) p[j + k] = v < .5 ? q[k] * v * 2 : v < .8 ? q[k] + (255 - q[k]) * (v - .5) * 1.1 : q[k] + (255 - q[k]) * (.33 + (v - .8) * 3.35); });
/** The hero's clothes are drawn in magenta and take the child's colour. */
export const dye = (n, c) => colour(n, c, (p, j, q) => { const k = Math.min(p[j], p[j + 2]) - p[j + 1]; if (k > 22) { p[j] += k * (q[0] / 255 - 1); p[j + 1] += k * q[1] / 255; p[j + 2] += k * (q[2] / 255 - 1); } });
/** A tinted picture if it is there already; otherwise it is made for next time. */
export const tinted = (n, c) => ready[n + c] || (tint(n, c).catch(() => {}), null);

/** Paint a picture that is still being made into a canvas. */
/** `px` draws it that small already: browsers scale big canvases down roughly. */
export function fill(canvas, making, px = 1e4) { making.then(i => { canvas.width = Math.min(px, i.width) | 0; canvas.height = canvas.width * i.height / i.width; const g = canvas.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, canvas.width, canvas.height); }).catch(() => {}); return canvas; }
export const canvas = making => fill(document.createElement('canvas'), making);
