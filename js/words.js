// Which syllables are read. The order of the steps follows syllable-based
// reading training (Reuter-Liehr): open before closed, sounds you can hold
// before hard ones, clusters last. The list itself is our own.
export const STEPS = [
  { hint: 'Offen, weiche Laute', list: 'MA ME MI MO MU LA LE LI LO LU SA SE SI SO SU NA NE NI NO NU RA RE RI RO RU FA FE FI FO FU WA WE WI WO' },
  { hint: 'Offen, harte Laute', list: 'BA BE BI BO BU DA DE DI DO DU GA GE GI GO GU KA KE KI KO KU PA PE PI PO PU TA TE TI TO TU HA HE HI HO HU ZA ZE ZI ZO ZU JA JO JU' },
  { hint: 'Geschlossen', list: 'MAL MAN MIN MOS MUS LAM LIN LON LUS SAL SIL SIN SON NAS NIL ROL RIN RUM FAL FEN FIN WAL WIN WOL BAL BEN BIN BUS DAM DIN DOR GAR GOL KAN KIN KOM KUR PAN PIL POL TAN TIN TON TUR HAL HIN HUN' },
  { hint: 'Zwei Laute, weich', list: 'FLA FLE FLI FLO FLU FRA FRE FRI FRO SCHLA SCHLI SCHLO SCHLU SCHMA SCHMI SCHMU SCHNA SCHNE SCHNI SCHNU SCHRA SCHRI SCHRO SCHWA SCHWI' },
  { hint: 'Zwei Laute, hart', list: 'BLA BLE BLI BLO BLU BRA BRE BRI BRO BRU DRA DRE DRI DRO GLA GLI GLO GRA GRE GRI GRO GRU KLA KLE KLI KLO KRA KRE KRI KRO KRU PLA PLI PLO TRA TRE TRI TRO TRU STRA STRO' },
].map(s => ({ ...s, list: s.list.split(' ') }));

export const CONSONANTS = 'M L S N R F W B D G K P T H Z J'.split(' ');
export const vowelOf = s => s.match(/[AEIOU]/)[0];
export const onsetOf = s => s.split(/[AEIOU]/)[0];
export const show = (s, style) => style === 'klein' ? s.toLowerCase() : style === 'Gross' ? s[0] + s.slice(1).toLowerCase() : s;

/** What this child may get, given the step and the letters adults allow. */
export function pool(p, step = p.step) {
  const ok = s => [...s.replace('SCH', 'S')].every(c => 'AEIOU'.includes(c) || !p.off.includes(c));
  return STEPS.slice(0, step + 1).flatMap((st, i) => st.list.filter(ok).map(s => ({ s, step: i })));
}

const family = s => s.startsWith('SCH') ? 'SCH' : onsetOf(s);
const TWINS = ['BD', 'DB', 'GK', 'KG', 'BP', 'PB', 'DT', 'TD', 'MN', 'NM'];
/** Easily confused beginnings (BA/DA) should not meet in one dungeon. */
const clash = (a, b) => vowelOf(a) === vowelOf(b) && TWINS.includes(onsetOf(a) + onsetOf(b));

/**
 * Five syllables for the next dungeon: up to two that were difficult, the rest
 * the ones not seen for longest. Nothing from the last dungeon comes back
 * unless the letters allowed leave no other choice.
 */
export function pickFive(p, rnd = Math.random) {
  const st = s => p.syl[s] || { hard: 0, seen: 0 }, out = [];
  const all = pool(p).map(x => ({ ...x, r: rnd() }));
  // strictness: 0 = only different, 1 = not from the last dungeon, 2 = also well mixed
  const fits = (x, strict) => !out.includes(x.s) && (strict < 1 || !p.runs || st(x.s).seen !== p.runs)
    && (strict < 2 || (out.filter(o => vowelOf(o) === vowelOf(x.s)).length < 2 && !out.some(o => clash(o, x.s) || family(o) === family(x.s))));
  const take = (list, n, strict = 2) => { for (const x of list) { if (n <= 0) break; if (fits(x, strict)) { out.push(x.s); n--; } } };
  take(all.filter(x => st(x.s).hard > 0).sort((a, b) => st(b.s).hard - st(a.s).hard || a.r - b.r), 2);
  // new ones: mostly from the current step, one from easier ones
  const fresh = l => l.sort((a, b) => st(a.s).seen - st(b.s).seen || a.r - b.r);
  take(fresh(all.filter(x => x.step === p.step)), out.length ? 2 : 3);
  take(fresh(all.filter(x => x.step < p.step)), 5 - out.length);
  take(fresh([...all]), 5 - out.length);
  for (const strict of [1, 0]) take(fresh([...all]), 5 - out.length, strict);
  while (out.length < 5) out.push(all[Math.floor(rnd() * all.length)].s);
  return out.map(s => [rnd(), s]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}

// Two syllables that happen to make a real word or a name. Spells are nonsense, so these are left out.
const REAL = new Set('BADE BAKE BALI BALKAN BALLON BALTE BASAL BASE BEBEN BETA BETON BINDE BINSE BLASE BLUME BLUSE BONI BOSON BOTE BRISE BRITE BRUNO BUBEN BUDE BUSSE BUTAN DAHIN DALI DAME DARUM DATA DATO DAZU DEKAN DEMO DIPOL DITO DOGE DOKU DORA DOSE DRAMA DROBEN DROGE FALKE FALLE FALTE FAMOS FATA FIBU FILE FINNE FINTE FLORA FORUM FOTO FRAGE FUTUR GABE GABI GALA GARBE GARBO GARDE GARNI GAZE GEBEN GEMA GETAN GINA GIRO GLOBAL GLOBUS GOLDA GOTE GRABEN GRETE GRUBE GRUBEN GURU HABE HABEN HAFEN HALDE HALLO HALTE HASE HEBEN HEFE HERA HERUM HINDU HINZU HIWI HODE HOHE HOLE HOSE HUGO HUMAN HUMUS HUNDE HUNNE HUPE HURE JAPAN JOGA JOTA JUDA JUDE JUDO JULI JUNI JURA JURE JUTE KADI KALI KAMIN KANNE KANTE KANTON KANU KARIN KARO KILO KINO KITA KLAGE KLEBE KLEBEN KLIMA KOBRA KOKA KOMA KOMBI KOMMA KRAKE KRETA KRIMI KRIPO KRISE KRONE KRUME KUBA KUBEN KUBUS KUFE KULI KURDE LABEN LADE LAGE LAGO LAMA LAMPE LARA LEBEN LENA LESE LIDO LIGA LILA LILO LIMA LIMO LINDE LINKE LINSE LIRA LIRE LISA LOBEN LOGO LORE LUKE LUPE MADE MAKRO MALE MALI MALO MALTA MALUS MAMI MANKO MANNA MANTRA MARA MEMO METRO MIDI MIKRO MILA MIME MINE MINI MIRA MITI MODE MODI MOFA MOLE MUSE MUSSE NABE NAME NANO NASA NASE NATO NATUR NAZI NEBEN NEGRO NERO NINA NORA NOTA PABLO PAGE PANNE PAPI PARA PATE PEDRO PERU PETRA PILLE PISA PLATIN PLATO POLLE POPE PORE POSE POTI PUFA PUMA PUTE PUTIN RABE RASA REBE REDE RIGA RINDE RINNE ROBE ROBIN ROLLE ROLLI ROMA ROMAN ROSA ROSE RUBIN RUDI RUFEN RUHE RUNE RUTE SADO SAFE SAGA SAGE SALBE SALBEN SALDO SALON SALTO SAME SARI SATAN SATIN SCHLAFEN SCHNAKE SCHWABE SCHWADE SENIL SERUM SIGI SILBE SILKE SILO SINA SINTI SODA SOFA SOGAR SOJA SOLE SOLI SOLO SOLON SONDE SONJA SONNE STRAFE STRAFEN SUMO SUSE TABU TALON TANGO TANJA TANNE TANTE TARA TELE TIKI TIMO TINA TINTE TIROL TITAN TITO TOBEN TOFU TOGO TONNE TORI TOTE TRABEN TRAFO TRAGE TROJA TRUHE TUBE TUBUS TURBO TURIN WABE WADE WADI WALZE WARE WARUM WEBEN WEHE WIKI WOGE WOHIN WOLGA WOLKE WOLLE WORIN WORUM WOTAN WOZU ZEBRA ZETA ZOFE ZONE ZOTE ZUMAL ZUSE'.split(' '));

/**
 * The spell that has to be read in one go: `n` of the five runes, in their order.
 * Prefers syllables that went well in this dungeon, then short ones. Returns their places.
 */
export function pickWord(five, trouble = {}, n = 2, rnd = Math.random) {
  if (n >= five.length) return five.map((_, i) => i);
  const sets = five.reduce((all, _, i) => all.concat(all.map(s => [...s, i])), [[]]).filter(s => s.length === n);
  const cost = s => s.reduce((c, i) => c + (trouble[five[i]] || 0) * 10 + five[i].length, 0) + s.slice(1).filter((x, k) => REAL.has(five[s[k]] + five[x])).length * 1000;
  return sets.map(s => [cost(s), rnd(), s]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2];
}

/** After a dungeon: `trouble` maps syllable -> misses or requests for help. */
export function learn(p, five, trouble) {
  p.runs++;
  for (const s of new Set(five)) {
    const e = p.syl[s] ??= { hard: 0, seen: 0, n: 0 };
    e.seen = p.runs; e.n++;
    e.hard = trouble[s] ? Math.min(6, e.hard + trouble[s]) : Math.max(0, e.hard - 1);
  }
  const now = pool(p).filter(x => x.step === p.step), known = now.filter(x => p.syl[x.s]?.n && !p.syl[x.s].hard);
  if (p.auto && p.step < STEPS.length - 1 && known.length >= now.length * 0.6) { p.step++; return true; }
  return false;
}
