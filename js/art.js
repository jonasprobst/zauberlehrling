// Every creature is a puppet: body + eyes that blink and look + three mouths.
// CSS classes on the root switch moods: .cursed (scowl), .hit (oh!), .joy (grin).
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

export const MONSTERS = [
  { id: 'blubb', name: 'Blubb', world: 0, draw(k) {
    const b = k.ball('#e6ff9c', '#8fe04a', '#2f9a4a', '#136048');
    return `<path d="M22 184Q14 150 34 112Q50 52 100 46Q150 52 166 112Q186 150 178 184Q168 194 152 186Q138 178 124 187Q100 197 78 187Q62 178 48 187Q32 194 22 184Z" fill="${b}"/>
      <path d="M96 48Q88 26 104 18Q118 14 116 28Q112 40 112 48Z" fill="#8fe04a"/><circle cx="108" cy="17" r="9" fill="${b}"/>
      <g fill="white" opacity=".32"><circle class="bub" cx="52" cy="150" r="7"/><circle class="bub b2" cx="146" cy="142" r="9"/><circle class="bub b3" cx="128" cy="166" r="5"/><circle class="bub b2" cx="70" cy="172" r="4"/></g>
      ${k.shine(62, 82, 9, 22, 32)}${k.shine(82, 60, 6, 9, 60)}${k.cheeks(100, 134, 46)}${k.eyes(100, 108, 25, 22, 'rgb(255,150,30)', '#57b244')}${k.mouth(100, 142, 20)}`; } },
  { id: 'pilzi', name: 'Pilzi', world: 0, draw(k) {
    const stem = k.ball('#fff8e4', '#f6dfb6', '#c99a6c'), cap = k.ball('#ff9d7a', '#ee4038', '#a3123c', '#5e0a36');
    return `${k.mirror(`<ellipse cx="72" cy="184" rx="20" ry="11" fill="#b98558"/>`)}
      <path d="M56 100Q50 142 48 164Q54 186 100 186Q146 186 152 164Q150 142 144 100Z" fill="${stem}"/>
      ${k.limb('armL', '<path d="M54 134Q30 134 24 152" stroke="#ecd0a2" stroke-width="13" stroke-linecap="round" fill="none"/>', 54, 134)}${k.limb('armR', '<path d="M146 134Q170 134 176 152" stroke="#d9b588" stroke-width="13" stroke-linecap="round" fill="none"/>', 146, 134)}
      <path d="M22 98Q100 128 178 98Q160 116 100 118Q40 116 22 98Z" fill="#8c2540"/>
      <path d="M12 96Q14 18 100 14Q186 18 188 96Q182 108 100 110Q18 108 12 96Z" fill="${cap}"/>
      <g fill="${k.ball('white', '#fff3df', '#e2b9a8')}"><ellipse cx="62" cy="52" rx="17" ry="14"/><ellipse cx="116" cy="38" rx="14" ry="11"/><ellipse cx="152" cy="70" rx="15" ry="13"/><ellipse cx="98" cy="82" rx="13" ry="10"/><ellipse cx="34" cy="86" rx="10" ry="9"/></g>
      ${k.shine(48, 34, 7, 16, 48, .4)}${k.cheeks(100, 152, 37, 8)}${k.eyes(100, 134, 20, 16, 'rgb(70,150,240)', '#e6c598')}${k.mouth(100, 160, 14)}`; } },
  { id: 'zotti', name: 'Zotti', world: 0, draw(k) {
    const f = k.ball('#a9f0dc', '#35b7a6', '#136f7c', '#0a4258');
    const fur = (r, n, len) => { let d = ''; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, m = a - Math.PI / n, R = r + (i % 2 ? len : len * .55); d += (i ? `Q${(100 + Math.cos(m) * (r - 3)).toFixed(1)} ${(118 + Math.sin(m) * (r - 3)).toFixed(1)} ` : 'M') + `${(100 + Math.cos(a + .09) * R).toFixed(1)} ${(118 + Math.sin(a + .09) * R).toFixed(1)}`; } return d + 'Z'; };
    return `${k.mirror(`<path d="M52 60Q34 46 38 20Q62 28 70 50Z" fill="${k.down('#fff0cb', '#e0a95e', '#8d5a3c')}"/><ellipse cx="74" cy="184" rx="21" ry="11" fill="#0f5e6c"/>`)}
      <path d="${fur(62, 34, 15)}" fill="${f}"/><path d="${fur(46, 26, 10)}" fill="#d8fff2" opacity=".16"/>
      <g stroke="#0d6272" stroke-width="3" stroke-linecap="round" fill="none" opacity=".45"><path d="M58 152q5 10 12 6M128 158q8 6 14-3M92 170q8 6 14 0"/></g>
      ${k.shine(66, 78, 7, 15, 45, .35)}${k.cheeks(100, 134, 42)}${k.eye(100, 104, 31, 'rgb(255,105,150)', '#2a9a94', 0)}${k.mouth(100, 148, 20)}`; } },
  { id: 'flatti', name: 'Flatti', world: 1, draw(k) {
    const b = k.ball('#d9b8ff', '#8a5be0', '#4a2a9c', '#2a1666'), w = k.side('#3b1f86', '#7f52da');
    return `${['wingL', 'wingR'].map((c, i) => `<g ${i ? 'transform="translate(200 0) scale(-1 1)"' : ''}>${k.limb(c === 'wingL' ? 'wing' : 'wing', `<path d="M62 104Q38 50 4 52Q12 74 4 96Q18 94 22 112Q34 106 40 126Q52 118 66 134Z" fill="${w}"/><path d="M62 106Q36 74 6 54M62 110Q40 96 8 94M62 116Q46 110 24 112" stroke="#2f1772" stroke-width="3" fill="none" opacity=".6"/>`, 64, 112)}</g>`).join('')}
      ${k.mirror(`<path d="M62 74Q46 34 58 18Q82 28 92 60Z" fill="#6a40c4"/><path d="M68 66Q58 40 62 30Q76 38 84 58Z" fill="#ff9ecb"/><path d="M82 170q-4 14-12 14M86 172q0 12 0 15M88 170q6 8 9 13" stroke="#4a2a9c" stroke-width="6" stroke-linecap="round" fill="none"/>`)}
      <ellipse cx="100" cy="118" rx="50" ry="56" fill="${b}"/><ellipse cx="100" cy="146" rx="31" ry="25" fill="#e8d2ff" opacity=".5"/>
      ${k.shine(72, 82, 8, 16, 38)}${k.cheeks(100, 124, 37, 8)}${k.eyes(100, 102, 22, 20, 'rgb(255,205,50)', '#7044cc')}${k.mouth(100, 134, 15)}`; } },
  { id: 'krixi', name: 'Krixi', world: 1, draw(k) {
    const s = k.ball('#ffe3c9', '#ff9f87', '#cf4e78'), c1 = k.side('#d6fbff', '#48c8f0', '#1b62c4'), c2 = k.side('#f5dcff', '#b678ff', '#5a2bc0');
    const cry = (x, y, w, h, r, f) => `<g transform="rotate(${r} ${x} ${y})"><polygon points="${x - w},${y} ${x - w},${y - h * .7} ${x},${y - h} ${x + w},${y - h * .7} ${x + w},${y}" fill="${f}" stroke="white" stroke-opacity=".35" stroke-width="1.5" stroke-linejoin="round"/><polygon points="${x - w},${y - h * .7} ${x},${y - h} ${x - w * .1},${y - h * .6} ${x - w * .1},${y} ${x - w},${y}" fill="white" opacity=".28"/></g>`;
    return `<circle cx="132" cy="100" r="70" fill="${k.glow('#8fe9ff/.55', '#8fe9ff/0')}"/>
      ${cry(94, 146, 15, 78, -34, c2)}${cry(170, 150, 15, 74, 36, c1)}${cry(116, 146, 19, 112, -10, c1)}${cry(150, 148, 18, 100, 16, c2)}${cry(133, 154, 17, 70, 3, c1)}
      <path d="M12 178Q10 128 50 122Q84 124 92 146Q150 136 184 166Q196 182 176 186L34 187Q14 188 12 178Z" fill="${s}"/>
      <path d="M92 146Q132 138 172 156Q140 152 96 162Z" fill="#a83a6a" opacity=".4"/>
      <path d="M36 128Q28 104 26 92M62 126Q66 102 72 92" stroke="#ff9f87" stroke-width="9" stroke-linecap="round"/>
      ${k.shine(26, 146, 5, 13, 15)}${k.cheeks(47, 164, 27, 7)}${k.eye(26, 84, 17, 'rgb(60,200,150)', '#ee7f80', 20)}${k.eye(73, 84, 17, 'rgb(60,200,150)', '#ee7f80', -20)}${k.mouth(48, 158, 14, false)}`; } },
  { id: 'wumo', name: 'Wumo', world: 1, draw(k) {
    const c = [k.ball('#ffe2f0', '#ff86bd', '#c23b8e'), k.ball('#fff0c4', '#ffc24d', '#d9772a')];
    return `<ellipse cx="100" cy="184" rx="84" ry="10" fill="#1b1240" opacity=".35"/>
      ${[[168, 164, 21], [142, 160, 25], [112, 160, 28]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c[i % 2]}"/><ellipse cx="${x - 7}" cy="${y + r - 2}" rx="7" ry="5" fill="#8d2d74"/><ellipse cx="${x + 8}" cy="${y + r - 2}" rx="7" ry="5" fill="#8d2d74"/>`).join('')}
      <circle cx="184" cy="150" r="9" fill="${c[1]}"/><circle cx="80" cy="152" r="31" fill="${c[1]}"/>
      <path d="M50 50Q42 26 26 24M92 48Q98 24 116 22" stroke="#a83083" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="25" cy="23" r="9" fill="${c[1]}"/><circle cx="117" cy="21" r="9" fill="${c[1]}"/>
      <circle cx="72" cy="94" r="54" fill="${c[0]}"/>${k.shine(40, 64, 8, 17, 38)}${k.cheeks(70, 110, 39)}${k.eyes(70, 88, 22, 20, 'rgb(130,80,240)', '#ea66a8')}${k.mouth(70, 122, 17)}`; } },
  { id: 'funki', name: 'Funki', world: 2, draw(k) {
    return `<circle cx="100" cy="116" r="96" fill="${k.glow('#ffb03a/.7', '#ff5a1e/0')}"/>
      <g class="flick"><path d="M100 188Q34 188 30 134Q30 104 50 84Q52 102 64 104Q58 58 98 8Q100 46 124 62Q134 50 132 36Q168 74 170 132Q168 188 100 188Z" fill="${k.down('#ffd23a', '#ff7a22', '#e32b2b')}"/></g>
      <g class="flick f2"><path d="M100 188Q50 188 48 142Q50 116 68 104Q74 116 82 112Q82 84 102 58Q108 86 130 98Q152 118 152 146Q150 188 100 188Z" fill="${k.down('#fff6b0', '#ffd84a', '#ff9d2a')}"/></g>
      ${k.cheeks(100, 150, 38)}${k.eyes(100, 128, 22, 19, 'rgb(225,50,50)', '#ffae38')}${k.mouth(100, 156, 16)}`; } },
  { id: 'drako', name: 'Drako', world: 2, draw(k) {
    const b = k.ball('#ffc2a1', '#f0593f', '#a81f45', '#5c0f3c'), w = k.down('#ffc65c', '#e0632f');
    return `<path d="M140 168Q182 176 184 138Q186 122 178 114" stroke="#c4344a" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M178 122L164 104L190 98Z" fill="#ffc65c" stroke="#ffc65c" stroke-width="5" stroke-linejoin="round"/>
      ${[0, 1].map(i => `<g ${i ? 'transform="translate(200 0) scale(-1 1)"' : ''}>${k.limb('wing', `<path d="M60 128Q40 84 8 84Q18 102 12 120Q26 118 30 134Q42 130 60 148Z" fill="${w}"/>`, 60, 136)}</g>`).join('')}
      ${k.mirror(`<ellipse cx="72" cy="183" rx="21" ry="12" fill="#a81f45"/><g fill="#ffe9c0"><circle cx="58" cy="187" r="4"/><circle cx="68" cy="190" r="4"/><circle cx="79" cy="190" r="4"/></g>`)}
      <ellipse cx="100" cy="146" rx="45" ry="42" fill="${b}"/><path d="M76 134Q100 120 124 134Q130 184 100 186Q70 184 76 134Z" fill="#ffdf9e"/><path d="M78 148h44M77 160h46M80 172h40" stroke="#e59d5a" stroke-width="3" stroke-linecap="round"/>
      ${k.mirror(`<path d="M62 44Q44 32 46 8Q70 14 80 36Z" fill="${k.down('#fff3cf', '#ffc65c')}"/>`)}<path d="M90 28L100 6L110 28Z" fill="#ffc65c" stroke="#ffc65c" stroke-width="4" stroke-linejoin="round"/>
      <path d="M44 74Q44 26 100 24Q156 26 156 74Q160 122 100 124Q40 122 44 74Z" fill="${b}"/><ellipse cx="100" cy="100" rx="38" ry="20" fill="#ff9b74" opacity=".6"/><g fill="#7a1540"><ellipse cx="90" cy="88" rx="3.5" ry="2.6"/><ellipse cx="110" cy="88" rx="3.5" ry="2.6"/></g>
      ${k.shine(66, 42, 7, 15, 52)}${k.cheeks(100, 96, 44, 8)}${k.eyes(100, 66, 26, 20, 'rgb(90,210,90)', '#d8443f')}${k.mouth(100, 101, 16)}`; } },
  { id: 'brocki', name: 'Brocki', world: 2, draw(k) {
    const s = k.ball('#c9c3dc', '#77708f', '#3e3858', '#221d38'), crack = d => `<path d="${d}" stroke="#ff7a1e" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" stroke="#ffe27a" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    return `${k.mirror(`<path d="M58 160h34l4 26q-20 6-42 0z" fill="#4c4566"/>`)}
      ${k.limb('armL', `<path d="M42 104Q14 112 12 138" stroke="#645d7e" stroke-width="20" stroke-linecap="round" fill="none"/><circle cx="16" cy="148" r="20" fill="${s}"/>`, 44, 104)}${k.limb('armR', `<path d="M158 104Q186 112 188 138" stroke="#4c4566" stroke-width="20" stroke-linecap="round" fill="none"/><circle cx="184" cy="148" r="20" fill="${s}"/>`, 156, 104)}
      <path d="M54 48L84 26L124 28L152 50L164 100L154 154L118 174L74 172L44 150L36 98Z" fill="${s}" stroke="#5b5476" stroke-width="7" stroke-linejoin="round"/>
      <path d="M54 48L84 26L124 28L100 48Z" fill="#ece8f8" opacity=".32"/><path d="M36 98L54 48L68 66L56 110Z" fill="white" opacity=".1"/>
      <path d="M72 28Q76 12 92 14Q100 4 112 14Q126 12 126 28Q100 38 72 28Z" fill="#6fcf62"/>
      ${crack('M46 130L62 138L58 154L74 164')}${crack('M158 74L144 82L148 98')}${crack('M122 170L128 154L142 150')}
      ${k.cheeks(100, 118, 42, 8)}${k.eyes(100, 92, 23, 19, 'rgb(255,130,30)', '#6a6384')}${k.mouth(100, 130, 18)}`; } },
  { id: 'huibu', name: 'Huibu', world: 3, draw(k) {
    return `<circle cx="100" cy="104" r="98" fill="${k.glow('#bfe6ff/.55', '#9fc4ff/0')}"/>
      <g class="bobb"><path d="M34 178Q28 120 36 82Q46 22 100 20Q154 22 164 82Q172 120 166 178Q160 194 148 180Q138 168 126 182Q114 196 100 180Q86 196 74 182Q62 168 52 180Q40 194 34 178Z" fill="${k.down('#ffffff', '#dfeeff', '#9ab8f5', '#7c7be0')}"/>
      ${k.limb('armL', '<path d="M40 112Q18 110 16 90" stroke="#dbeaff" stroke-width="17" stroke-linecap="round" fill="none"/>', 42, 112)}${k.limb('armR', '<path d="M160 112Q182 110 184 90" stroke="#b9cffa" stroke-width="17" stroke-linecap="round" fill="none"/>', 158, 112)}
      ${k.shine(58, 56, 8, 20, 28, .9)}${k.cheeks(100, 104, 44)}${k.eyes(100, 80, 24, 20, 'rgb(95,90,235)', '#c3d8fb')}${k.mouth(100, 116, 18, false)}</g>`; } },
  { id: 'luno', name: 'Luno', world: 3, draw(k) {
    const b = k.ball('#8ea0ff', '#4a4fc4', '#28246e', '#171242');
    return `<path d="M148 174Q190 168 178 122Q172 104 184 92" stroke="#39389c" stroke-width="16" fill="none" stroke-linecap="round"/>${star(185, 86, 12, '#ffdf6b')}
      ${k.mirror(`<path d="M50 70Q38 32 46 12Q74 22 90 48Z" fill="#41429f"/><path d="M56 60Q48 36 52 26Q68 34 78 50Z" fill="#ff9ecb"/><ellipse cx="76" cy="183" rx="17" ry="10" fill="#5e67d8"/>`)}
      <ellipse cx="100" cy="150" rx="46" ry="37" fill="${b}"/><path d="M42 84Q42 36 100 34Q158 36 158 84Q158 132 100 134Q42 132 42 84Z" fill="${b}"/>
      <path d="M106 42a17 17 0 1 0 10 25a14 14 0 1 1-10-25z" fill="#ffe58a"/>
      <g fill="#ffe58a">${star(70, 152, 6, '#ffe58a')}${star(128, 160, 5, '#ffe58a')}${star(102, 146, 4, '#ffe58a')}</g>
      <path d="M22 98l24 4M22 112l24-2M178 98l-24 4M178 112l-24-2" stroke="#c9d2ff" stroke-width="3" stroke-linecap="round"/>
      <path d="M94 104h12l-6 7z" fill="#ff9ecb" stroke="#ff9ecb" stroke-width="3" stroke-linejoin="round"/>
      ${k.shine(60, 56, 6, 13, 45, .35)}${k.cheeks(100, 112, 44, 8)}${k.eyes(100, 88, 27, 19, 'rgb(255,215,70)', '#3d3fae')}${k.mouth(100, 117, 12)}`; } },
  { id: 'okti', name: 'Okti', world: 3, draw(k) {
    const b = k.ball('#ffd9f4', '#f07ad6', '#9a35b8', '#4f1a84');
    const arm = (d, c, x) => k.limb(c, `<path d="${d}" stroke="${b}" stroke-width="20" fill="none" stroke-linecap="round"/>`, x, 136);
    return `${arm('M60 134Q22 142 18 118', 'armL', 60)}${arm('M140 134Q178 142 182 118', 'armR', 140)}
      <g stroke="#b04cc4" stroke-width="21" fill="none" stroke-linecap="round"><path d="M66 140Q52 182 26 172"/><path d="M134 140Q148 182 174 172"/></g><g stroke="#cf60cc" stroke-width="22" fill="none" stroke-linecap="round"><path d="M86 146Q86 184 66 182"/><path d="M114 146Q114 184 134 182"/></g>
      <path d="M38 98Q36 22 100 20Q164 22 162 98Q160 152 100 154Q40 152 38 98Z" fill="${b}"/>
      ${star(72, 46, 8, '#fff1a6')}${star(134, 54, 6, '#fff1a6')}${star(106, 34, 5, '#fff1a6')}
      ${k.shine(54, 68, 7, 16, 28)}${k.cheeks(100, 122, 44)}${k.eyes(100, 96, 25, 22, 'rgb(40,190,200)', '#d862cc')}${k.mouth(100, 130, 16, false)}`; } },
];

export const BOSSES = [
  { id: 'knorr', name: 'König Knorr', boss: true, world: 0, draw(k) {
    const b = k.side('#c58a55', '#8a5533', '#4a2a22'), leaf = k.ball('#c9f26b', '#55b04a', '#1c6548', '#0d3f3c');
    return `${k.mirror(`<path d="M66 168Q50 190 22 190L84 190Z" fill="#5d3829"/>`)}
      ${k.limb('armL', `<path d="M56 116Q22 118 14 78M22 98Q8 98 2 88M17 88Q26 76 26 66" stroke="#7a4a2f" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="12" cy="70" r="12" fill="${leaf}"/>`, 56, 116)}${k.limb('armR', `<path d="M144 116Q178 118 186 78M178 98Q192 98 198 88M183 88Q174 76 174 66" stroke="#5d3829" stroke-width="13" fill="none" stroke-linecap="round"/><circle cx="188" cy="70" r="12" fill="${leaf}"/>`, 144, 116)}
      <path d="M52 70Q46 130 54 188Q100 196 146 188Q154 130 148 70Z" fill="${b}"/><g stroke="#4a2a22" stroke-width="3.5" fill="none" opacity=".55" stroke-linecap="round"><path d="M64 132Q60 160 68 184M136 128Q142 160 132 184M84 172Q82 182 86 188M116 174Q118 182 114 188"/></g>
      <g fill="${leaf}"><circle cx="46" cy="56" r="25"/><circle cx="154" cy="56" r="25"/><circle cx="74" cy="40" r="27"/><circle cx="126" cy="40" r="27"/><circle cx="100" cy="46" r="28"/></g>
      <path d="M62 32L58 4L78 18L100 -4L122 18L142 4L138 32Q100 42 62 32Z" fill="${k.down('#fff0a0', '#ffc02e', '#d47a16')}"/><circle cx="100" cy="22" r="6" fill="#e8395e"/><circle cx="76" cy="25" r="4" fill="#3fb6e8"/><circle cx="124" cy="25" r="4" fill="#3fb6e8"/>
      ${k.cheeks(100, 122, 38)}${k.eyes(100, 98, 24, 21, 'rgb(150,225,50)', '#90593a')}<path d="M92 112Q100 104 108 112Q112 128 100 128Q88 128 92 112Z" fill="#6b3f2a"/>${k.mouth(100, 146, 24)}`; } },
  { id: 'kristalla', name: 'Kristalla', boss: true, world: 1, draw(k) {
    const ice = k.side('#f0ffff', '#7fdcf5', '#2d6fd6', '#2a2f9a'), v = k.side('#ffe6ff', '#c78aff', '#5a2bc0');
    const sh = (p, f) => `<polygon points="${p}" fill="${f}" stroke="white" stroke-opacity=".55" stroke-width="2" stroke-linejoin="round"/>`;
    return `<circle cx="100" cy="100" r="100" fill="${k.glow('#9beaff/.6', '#7fa8ff/0')}"/>
      ${sh('48,110 6,52 34,64 40,24 66,82', v)}${sh('152,110 194,52 166,64 160,24 134,82', v)}
      ${sh('56,120 100,92 144,120 176,186 132,178 100,192 68,178 24,186', ice)}<polygon points="100,92 144,120 132,178 100,192" fill="#1f3fb0" opacity=".25"/><polygon points="56,120 100,92 88,150 68,178" fill="white" opacity=".28"/>
      ${k.limb('armL', sh('54,124 18,128 8,150 28,144 58,140', ice), 56, 130)}${k.limb('armR', sh('146,124 182,128 192,150 172,144 142,140', ice), 144, 130)}
      <path d="M48 72Q48 32 100 30Q152 32 152 72Q150 120 100 124Q50 120 48 72Z" fill="${k.ball('white', '#d3f3ff', '#86b6f2', '#5a6fd8')}"/>
      ${sh('54,46 46,8 70,26 84,-2 100,20 116,-2 130,26 154,8 146,46 100,36', ice)}<circle cx="100" cy="29" r="6" fill="#ff5da8"/>
      ${k.cheeks(100, 94, 38)}${k.eyes(100, 76, 24, 20, 'rgb(190,70,255)', '#a9d3f8')}${k.mouth(100, 104, 16)}`; } },
  { id: 'magmor', name: 'Magmor', boss: true, world: 2, draw(k) {
    const b = k.ball('#8a6a8c', '#4c3350', '#2a1a36', '#150c20'), lava = k.down('#fff09a', '#ff9a2a', '#e8301e'), w = k.down('#ff8a2e', '#8c1630');
    return `<circle cx="100" cy="112" r="100" fill="${k.glow('#ff7a2a/.55', '#ff3a1a/0')}"/>
      ${[0, 1].map(i => `<g ${i ? 'transform="translate(200 0) scale(-1 1)"' : ''}>${k.limb('wing', `<path d="M58 120Q40 40 0 30Q12 60 2 84Q18 84 18 106Q32 104 36 126Q48 124 60 142Z" fill="${w}"/><path d="M58 118Q34 70 2 34M58 122Q34 100 6 84M58 128Q42 118 20 106" stroke="#3d1430" stroke-width="5" fill="none"/>`, 60, 128)}</g>`).join('')}
      ${k.mirror(`<ellipse cx="66" cy="182" rx="27" ry="13" fill="#2a1a36"/><g fill="${lava}"><path d="M44 190l5-12 6 12zM58 192l5-12 6 12zM73 191l5-12 6 12z"/></g>`)}
      <ellipse cx="100" cy="144" rx="54" ry="46" fill="${b}"/><path d="M72 128Q100 112 128 128Q138 184 100 188Q62 184 72 128Z" fill="${lava}"/><path d="M74 142h52M70 156h60M72 170h56" stroke="#a82418" stroke-width="4" stroke-linecap="round"/>
      ${k.mirror(`<path d="M58 44Q22 38 24 0Q46 22 84 26Z" fill="${lava}"/>`)}
      <path d="M36 72Q38 22 100 18Q162 22 164 72Q168 124 100 128Q32 124 36 72Z" fill="${b}"/><path d="M84 20L92 0L100 18L108 0L116 20Z" fill="${lava}" stroke="#ff9a2a" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#ff8a2a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M46 92l10 6-2 12M154 92l-10 6 2 12M64 32l6 8M136 32l-6 8"/></g><g fill="#ff9a2a"><ellipse cx="88" cy="88" rx="5" ry="3.5"/><ellipse cx="112" cy="88" rx="5" ry="3.5"/></g>
      ${k.shine(60, 40, 6, 14, 52, .3)}${k.cheeks(100, 98, 50)}${k.eyes(100, 64, 30, 22, 'rgb(255,190,30)', '#432c48')}${k.mouth(100, 105, 25)}`; } },
  { id: 'nox', name: 'Zauberer Nox', boss: true, world: 3, draw(k) {
    const robe = k.side('#7a4ee0', '#3f2196', '#1c0d52'), hat = k.side('#8a5cf0', '#4a26a8', '#1f0f5a');
    return `<circle cx="100" cy="106" r="98" fill="${k.glow('#b98aff/.6', '#5a3aff/0')}"/>
      <path d="M182 60L166 188" stroke="#d9a441" stroke-width="7" stroke-linecap="round"/>${star(184, 44, 17, '#ffe06a')}
      <path d="M54 112Q20 150 18 190Q60 180 100 190Q140 180 182 190Q180 150 146 112Z" fill="${robe}"/><path d="M100 130L84 188Q100 192 116 188Z" fill="#ffcf52" opacity=".85"/>
      ${star(48, 164, 7, '#ffe58a')}${star(148, 160, 6, '#ffe58a')}${star(66, 142, 4, '#ffe58a')}
      ${k.limb('armL', `<path d="M56 126Q26 132 20 158" stroke="#5a32c0" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="19" cy="166" r="11" fill="#9fe0c8"/>`, 58, 126)}<path d="M144 126Q166 126 172 118" stroke="#331a80" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="175" cy="114" r="11" fill="#86ceb8"/>
      <path d="M48 84Q48 48 100 46Q152 48 152 84Q152 134 100 138Q48 134 48 84Z" fill="${k.ball('#e2ffee', '#9fe0c8', '#4a9aa4')}"/>
      <path d="M58 116Q60 176 100 180Q140 176 142 116Q122 104 100 114Q78 104 58 116Z" fill="${k.down('#ffffff', '#d3d6f5', '#9d9fdc')}"/>
      <path d="M22 68Q60 46 100 46Q140 46 178 68Q140 82 100 80Q60 82 22 68Z" fill="#2c1570"/><path d="M52 60Q72 20 86 -4Q112 -14 142 4Q124 4 122 14Q138 40 148 60Q100 72 52 60Z" fill="${hat}"/><path d="M52 58Q100 70 147 57L143 47Q100 58 58 47Z" fill="#ffcf52"/>${star(98, 28, 9, '#ffe58a')}
      ${k.cheeks(100, 110, 40)}${k.eyes(100, 92, 24, 19, 'rgb(255,80,140)', '#86cdb8')}${k.mouth(100, 126, 17)}`; } },
];

const SHINY = { flatti: 75, krixi: 200, kristalla: 100, funki: 190, huibu: 80, nox: 90, luno: 100, brocki: 180 };
const everyone = [...MONSTERS, ...BOSSES];
export const creature = id => everyone.find(m => m.id === id);

function shift(hex, deg) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const m = [[.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928], [.213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283], [.213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072]];
  return '#' + m.map(q => Math.round(Math.max(0, Math.min(1, q[0] * r + q[1] * g + q[2] * b)) * 255).toString(16).padStart(2, '0')).join('');
}

export function drawCreature(id, { mood = 'joy', shiny = false } = {}) {
  const k = kit(); let body = creature(id).draw(k), defs = k.defs.join('');
  // only six-digit colours are "skin"; eyes and mouths use rgb() and keep their colour
  if (shiny) [body, defs] = [body, defs].map(t => t.replace(/#[0-9a-f]{6}\b/g, h => shift(h, SHINY[id] || 140)));
  const twinkle = shiny ? [[24, 40], [172, 30], [180, 140], [20, 128]].map(([x, y], i) => `<g class="twk" style="animation-delay:${i * .4}s">${star(x, y, 8, 'white', .25)}</g>`).join('') : '';
  return `<svg class="cr ${mood}" viewBox="-12 -20 224 220" aria-hidden="true"><defs>${defs}</defs><ellipse cx="100" cy="189" rx="76" ry="9" fill="rgb(10,5,30)" opacity=".32"/><g class="breathe">${body}</g>${twinkle}</svg>`;
}

export const COLORS = ['#ff5d6c', '#ff9f2e', '#ffd23a', '#4fcf70', '#35b8f0', '#a56bff', '#ff7ac8'];

export function drawKid(color, wand = true) {
  const k = kit(), dark = shift(color, 0), robe = k.side(color, color, 'rgb(40,20,80)');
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

export function drawOwl() {
  const k = kit();
  return `<svg class="owl joy" viewBox="0 0 120 120" aria-hidden="true"><g class="breathe"><path d="M24 34L20 8L48 22L72 22L100 8L96 34Q110 62 98 92Q84 114 60 114Q36 114 22 92Q10 62 24 34Z" fill="${k.ball('#ffd9a0', '#d18a4a', '#7a4326')}"/>
    <ellipse cx="60" cy="86" rx="25" ry="25" fill="#ffeccb"/><path d="M46 78q5 6 10 0M64 78q5 6 10 0M55 90q5 6 10 0M46 100q5 5 10 0M64 100q5 5 10 0" stroke="#d18a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M18 60Q8 82 26 98Q34 78 28 62ZM102 60Q112 82 94 98Q86 78 92 62Z" fill="#8f5230"/><circle cx="41" cy="46" r="21" fill="#fff3dc"/><circle cx="79" cy="46" r="21" fill="#fff3dc"/>${k.eye(41, 46, 16, 'rgb(255,170,30)', '#d18a4a')}${k.eye(79, 46, 16, 'rgb(255,170,30)', '#d18a4a')}
    <path d="M52 56h16l-8 14z" fill="#ff9a2e" stroke="#ff9a2e" stroke-width="3" stroke-linejoin="round"/><path d="M40 112v5M48 114v4M72 114v4M80 112v5" stroke="#ff9a2e" stroke-width="5" stroke-linecap="round"/></g><defs>${k.defs.join('')}</defs></svg>`;
}
