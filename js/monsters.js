// The small ones. Pictures: img/<id>-idle|hit|dead.webp; `end` is the sound they make when beaten.
// Voices: snd/v/<id>-hi|bye.mp3, and `voice` is the pitch of their grunts.
export const MONSTERS = [
  { id: 'slime', name: 'Schleimblob', end: 'splat', voice: 0.7, bits: ['#7ee04a', '#4db52c', '#c6ff8d'] },
  { id: 'knochiger', name: 'Knochiger', end: 'clatter', voice: 1.1, bits: ['#f3e6c4', '#d9c595', '#b8c0cc'] },
  { id: 'bat', name: 'Flederbiest', end: 'drop', voice: 1.8, bits: ['#8a4fc0', '#5e3190', '#c79aee'] },
  { id: 'guard', name: 'Steinwächter', end: 'crumble', voice: 0.5, bits: ['#7f8ba0', '#59647a', '#6fd6ff'] },
  { id: 'wurm', name: 'Wurmkopf', end: 'sink', voice: 0.9, bits: ['#f08aa6', '#c65b7c', '#7a5236'] },
  { id: 'toad', name: 'Sumpfkröte', end: 'balloon', voice: 0.6, bits: ['#6e9a3a', '#4b7326', '#d9e08a'] },
  { id: 'ritter', name: 'Schleimritter', end: 'clatter', voice: 1, bits: ['#aeb8c8', '#6bd63e', '#e0453f'] },
  { id: 'pilz', name: 'Pilzgeist', end: 'poof', voice: 1.4, bits: ['#e0453f', '#fff', '#cbb8f0'] },
  { id: 'sandwurm', name: 'Sandwurm', end: 'sink', voice: 0.5, bits: ['#d8a24a', '#a87328', '#f3d38a'] },
  { id: 'hund', name: 'Geisterhund', end: 'fetch', voice: 1.2, bits: ['#8fdcff', '#d6f4ff', '#4a9fd8'] },
];
