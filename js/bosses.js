// The big ones. Pictures: img/<id>-idle|attack|hit|laugh|weak|dead|bye.webp and img/hall-<id>.webp.
// eyes: where they sit in the idle picture (%), so they can glow in the dark behind the iron door.
export const BOSSES = [
  { id: 'steingott', name: 'Steingott', sub: 'Schläft seit tausend Jahren', hurl: 'rock', eyes: [[39, 40.5], [60, 40.5]], bits: ['#d8a83e', '#a87a28', '#8b96a8', '#ff8a2e'], wake: 'Wer weckt mich da?', taunt: ['Grrr! Mein Turm!', 'Ich zerbrösel dich!', 'Das kitzelt nur!', 'Jetzt bin ich wach!', 'Oh, oh!'], bye: 'Na gut. Dann schlaf ich weiter.' },
  { id: 'koenig', name: 'Knochenkönig', sub: 'Herrscher über alle Klapperknochen', hurl: 'bone', eyes: [[44.2, 32.3], [55.4, 32.3]], bits: ['#ffc62e', '#f3e6c4', '#9b4be0'], wake: 'Knie nieder vor dem König!', taunt: ['He! Das war neu!', 'Klapper, klapper, ich krieg dich!', 'Mein Stab! Frechheit!', 'Du kleiner Zauberzwerg!', 'Nicht die Krone!'], bye: 'Nicht auf meine Unterhose gucken!' },
  { id: 'drache', name: 'Drachenmutter', sub: 'Feuer im Bauch, Ei im Nest', hurl: 'fire', eyes: [[41.5, 32.5], [58, 32.5]], bits: ['#e2452e', '#ff9a3e', '#8d94a8'], wake: 'Wer stört mein Ei?', taunt: ['Aua, mein Horn!', 'Ich röste dich wie Toast!', 'Das war ein Geschenk!', 'Mir wird ganz heiss!', 'Hust, hust!'], bye: 'Oh! Mein Baby ist geschlüpft!' },
];
export const boss = id => BOSSES.find(b => b.id === id);
