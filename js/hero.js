// The young wizard, on the start screen.
let uid = 0;

function kit() {
  const id = 'a' + (++uid) + '_', defs = []; let n = 0;
  const grad = (tag, attr, stops) => {
    const g = id + n++;
    defs.push(`<${tag} id="${g}" ${attr}>${stops.map((c, i) => { const [col, op] = c.split('/'); return `<stop offset="${i / (stops.length - 1)}" stop-color="${col}"${op ? ` stop-opacity="${op}"` : ''}/>`; }).join('')}</${tag}>`);
    return `url(#${g})`;
  };
  const k = {
    defs,
    ball: (...s) => grad('radialGradient', 'cx=".5" cy=".45" r=".68" fx=".34" fy=".22"', s),
    glow: (...s) => grad('radialGradient', '', s),
    down: (...s) => grad('linearGradient', 'x2="0" y2="1"', s),
    side: (...s) => grad('linearGradient', 'x2="1" y2=".25"', s),
    eye(x, y, r, iris, skin, tilt = 0) {
      const c = id + n++;
      defs.push(`<clipPath id="${c}"><circle cx="${x}" cy="${y}" r="${r + .6}"/></clipPath>`);
      return `<g class="eye"><circle cx="${x}" cy="${y}" r="${r}" fill="${k.ball('white', 'white', 'rgb(196,205,232)')}"/>
        <g clip-path="url(#${c})"><g class="pup"><circle cx="${x}" cy="${y}" r="${r * .66}" fill="${k.glow(iris, iris, 'rgb(20,14,40)')}"/>
        <circle cx="${x}" cy="${y}" r="${r * .38}" fill="rgb(18,12,34)"/><circle cx="${x - r * .25}" cy="${y - r * .28}" r="${r * .22}" fill="white"/><circle cx="${x + r * .24}" cy="${y + r * .26}" r="${r * .1}" fill="white" opacity=".8"/></g>
        <g class="lid"><rect x="${x - r * 1.6}" y="${y - r * 2.4}" width="${r * 3.2}" height="${r * 2.05}" fill="${skin}" transform="rotate(${tilt} ${x} ${y})"/></g></g></g>`;
    },
    eyes: (x, y, gap, r, iris, skin) => k.eye(x - gap, y, r, iris, skin, 20) + k.eye(x + gap, y, r, iris, skin, -20),
    mouth: (x, y, w, fang = true) => `
      <g class="m-sad"><path d="M${x - w} ${y + w * .35}Q${x} ${y - w * .45} ${x + w} ${y + w * .35}" fill="none" stroke="rgb(45,18,50)" stroke-width="${Math.max(3, w * .2)}" stroke-linecap="round"/>
        ${fang ? `<path d="M${x - w * .55} ${y + w * .06}l${w * .14} ${w * .42}l${w * .2} ${-w * .5}zM${x + w * .55} ${y + w * .06}l${-w * .14} ${w * .42}l${-w * .2} ${-w * .5}z" fill="white"/>` : ''}</g>
      <g class="m-joy"><path d="M${x - w} ${y - w * .15}Q${x} ${y + w * .12} ${x + w} ${y - w * .15}Q${x + w * .85} ${y + w} ${x} ${y + w}Q${x - w * .85} ${y + w} ${x - w} ${y - w * .15}Z" fill="rgb(95,18,48)"/>
        <ellipse cx="${x}" cy="${y + w * .72}" rx="${w * .5}" ry="${w * .28}" fill="rgb(255,120,140)"/>
        ${fang ? `<path d="M${x - w * .6} ${y - w * .06}l${w * .16} ${w * .32}l${w * .18} ${-w * .26}zM${x + w * .6} ${y - w * .06}l${-w * .16} ${w * .32}l${-w * .18} ${-w * .26}z" fill="white"/>` : ''}</g>
      <ellipse class="m-oh" cx="${x}" cy="${y + w * .25}" rx="${w * .38}" ry="${w * .5}" fill="rgb(95,18,48)"/>`,
    cheeks: (x, y, gap, r = 9) => `<g class="cheek" fill="rgb(255,95,130)" opacity=".5"><ellipse cx="${x - gap}" cy="${y}" rx="${r}" ry="${r * .65}"/><ellipse cx="${x + gap}" cy="${y}" rx="${r}" ry="${r * .65}"/></g>`,
    shine: (x, y, rx, ry, rot = -25, o = .45) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="white" opacity="${o}"/>`,
    mirror: s => `${s}<g transform="translate(200 0) scale(-1 1)">${s}</g>`,
    limb: (cls, s, ox, oy) => `<g class="${cls}" style="transform-origin:${ox}px ${oy}px">${s}</g>`,
  };
  return k;
}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const star = (x, y, r, fill, inner = .5, rot = 0) => `<polygon fill="${fill}" points="${range(10, i => { const a = Math.PI * i / 5 - Math.PI / 2 + rot, q = i % 2 ? r * inner : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)} `; })}" stroke="${fill}" stroke-width="${r * .22}" stroke-linejoin="round"/>`;

export const COLORS = ['#ff5d6c', '#ff9f2e', '#ffd23a', '#4fcf70', '#35b8f0', '#a56bff', '#ff7ac8'];

export function drawKid(color, wand = true) {
  const k = kit(), dark = color, robe = k.side(color, color, 'rgb(40,20,80)');
  return `<svg class="kid" viewBox="0 0 160 200" aria-hidden="true"><ellipse cx="72" cy="192" rx="50" ry="7" fill="rgb(10,5,30)" opacity=".35"/><g class="breathe">
    <path d="M46 118Q22 160 24 190Q72 200 120 190Q122 160 98 118Z" fill="${robe}"/>${star(56, 168, 6, '#ffe58a')}${star(90, 158, 5, '#ffe58a')}${star(74, 180, 4, '#ffe58a')}
    <path d="M50 132Q34 146 38 162" stroke="${dark}" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="39" cy="166" r="8" fill="#ffd9b8"/>
    ${wand ? `<path d="M116 122L142 66" stroke="#8a5533" stroke-width="7" stroke-linecap="round"/><path d="M136 80L142 66" stroke="#ffe58a" stroke-width="7" stroke-linecap="round"/>` : ''}
    <path d="M96 130Q112 132 118 118" stroke="${dark}" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="119" cy="114" r="8.5" fill="#ffd9b8"/>
    <circle cx="72" cy="92" r="37" fill="${k.ball('#ffeeda', '#ffd2ac', '#e0986f')}"/><path d="M36 88Q34 66 50 60L96 60Q112 68 108 90Q98 74 86 76Q60 80 36 88Z" fill="#7a4526"/>
    <g class="eye"><ellipse cx="66" cy="97" rx="5" ry="7" fill="rgb(40,24,40)"/><circle cx="64.500" cy="94" r="1.900" fill="white"/></g><g class="eye"><ellipse cx="91" cy="97" rx="5" ry="7" fill="rgb(40,24,40)"/><circle cx="89.500" cy="94" r="1.900" fill="white"/></g>
    <path d="M70 110Q80 119 89 109" stroke="rgb(130,50,50)" stroke-width="3.500" fill="none" stroke-linecap="round"/><g fill="#ff8a8a" opacity=".5"><ellipse cx="55" cy="107" rx="6" ry="4"/><ellipse cx="100" cy="106" rx="5" ry="4"/></g>
    <path d="M18 72Q46 54 74 55Q104 56 126 72Q98 82 72 80Q44 82 18 72Z" fill="${dark}"/><path d="M40 64Q52 26 64 8Q84 -4 100 14Q86 14 88 24Q98 44 104 63Q72 74 40 64Z" fill="${robe}"/><path d="M40 64Q72 74 104 63L101 54Q72 64 43 54Z" fill="#ffe58a"/>${star(70, 36, 7, '#ffe58a')}</g><defs>${k.defs.join('')}</defs></svg>`;
}

