// What gets read at each level. `vowel` is what the ear listens for (null = any voice).
export const CONSONANTS = ['M','L','S','N','R','F','W','B','D','G','H','J','K','P','T','V','Z'];
export const VOWEL_LIST = ['A','E','I','O','U'];
const EASY = ['M','L','S','N','R','F','W'];
const BLENDS = ['Sch','Bl','Br','Fl','Fr','Gl','Gr','Kl','Kr','Pl','Tr','Schl','Schn'];

export const LEVELS = [
  { name: 'Funke',   example: 'MA',    hint: 'Grosse Buchstaben', easy: true },
  { name: 'Flamme',  example: 'ma',    hint: 'Kleine Buchstaben' },
  { name: 'Blitz',   example: 'Schna', hint: 'Knifflige Anfänge' },
  { name: 'Stern',   example: 'Ho·se', hint: 'Ganze Wörter' },
];

export const WORDS = `Ho-se 👖|Na-se 👃|Ro-se 🌹|Lö-we 🦁|Ha-se 🐰|Ta-xi 🚕|So-fa 🛋️|Au-to 🚗|Ti-ger 🐯|Ka-mel 🐫|Del-fin 🐬|Ku-chen 🍰|Blu-me 🌼|Af-fe 🐵|Kat-ze 🐱|Spin-ne 🕷️|Son-ne ☀️|Schne-cke 🐌|Dra-che 🐉|Vo-gel 🐦|Piz-za 🍕|Be-sen 🧹|Kro-ne 👑|Kä-se 🧀|Ker-ze 🕯️|To-ma-te 🍅|Ba-na-ne 🍌|Ra-ke-te 🚀|Me-lo-ne 🍉|Zi-tro-ne 🍋|E-le-fant 🐘|Ro-bo-ter 🤖|Pin-gu-in 🐧|Gi-tar-re 🎸|Scho-ko-la-de 🍫`
  .split('|').map(w => { const [s, pic] = w.split(' '); return { parts: s.split('-'), pic }; });

export function defaultLetters(level) {
  return { cons: (LEVELS[level].easy ? EASY : CONSONANTS).slice(), vows: VOWEL_LIST.slice() };
}

const cap = s => s[0].toUpperCase() + s.slice(1).toLowerCase();

export function pool(profile) {
  const { level, cons, vows } = profile;
  if (level === 3) return WORDS.map(w => ({ key: w.parts.join(''), parts: w.parts, pic: w.pic, vowel: null }));
  const starts = level === 2 ? BLENDS : cons;
  return starts.flatMap(c => vows.map(v => {
    const s = c + v;
    return { key: s.toUpperCase(), parts: [level === 0 ? s.toUpperCase() : level === 1 ? s.toLowerCase() : cap(s)], vowel: v };
  }));
}

/** Pick n items; ones that were hard before turn up more often. */
export function pick(profile, n, rnd = Math.random) {
  const all = pool(profile), out = [];
  while (out.length < n) {
    let left = all.filter(i => !out.some(o => o.key === i.key));
    // tiny custom letter sets may have to repeat, but never twice in a row
    if (!left.length) left = all.length > 1 ? all.filter(i => i.key !== out.at(-1).key) : all;
    const weight = i => { const s = profile.stats[i.key]; return s ? Math.min(6, Math.max(0.5, 1 + s.miss * 1.5 - s.ok * 0.2)) : 1; };
    let r = rnd() * left.reduce((s, i) => s + weight(i), 0);
    out.push(left.find(i => (r -= weight(i)) <= 0) || left.at(-1));
  }
  return out;
}

export const plain = item => item.parts.join('');
/** Spelling that German speech synthesis reads as a sound, not as letters. */
export const spoken = item => item.vowel ? plain(item).toLowerCase() + 'h' : plain(item);
