// The big ones. Their lines are recorded: snd/v/<id>-wake|0-4|bye.mp3, and snd/v/<id>.mp3 says who they are; the text is only shown when the sound is off.
// Pictures: img/<id>-idle|attack|hit|laugh|weak|dead|bye.webp and img/hall-<id>.webp.
// eyes: where they sit in the idle picture (%), so they can glow in the dark behind the iron door.
export const BOSSES = [
  { id: 'steingott', name: 'Steingott', hurl: 'rock', eyes: [[39, 40.5], [60, 40.5]], bits: ['#d8a83e', '#a87a28', '#8b96a8', '#ff8a2e'], wake: 'Wer weckt mich da?', me: 'Ich bin der Steingott!', taunt: ['Grrr! Mein Turm!', 'Ich zerbrösel dich!', 'Hihi! Das kitzelt nur!', 'Jetzt bin ich wach!', 'Oh, oh!'], bye: 'Na gut. Dann schlaf ich weiter.' },
  { id: 'koenig', name: 'Knochenkönig', hurl: 'bone', eyes: [[44.2, 32.3], [55.4, 32.3]], bits: ['#ffc62e', '#f3e6c4', '#9b4be0'], wake: 'Knie nieder vor dem König!', me: 'Ich bin der Knochenkönig!', taunt: ['He! Das war neu!', 'Klapper, klapper, ich krieg dich!', 'Mein Stab! Frechheit!', 'Du kleiner Zauberzwerg!', 'Nicht die Krone!'], bye: 'Nicht auf meine Unterhose gucken!' },
  { id: 'drache', name: 'Drachenmutter', hurl: 'fire', eyes: [[41.5, 32.5], [58, 32.5]], bits: ['#e2452e', '#ff9a3e', '#8d94a8'], wake: 'Wer stört mein Ei?', me: 'Ich bin die Drachenmutter!', taunt: ['Aua, mein Horn!', 'Ich röste dich wie Toast!', 'Das war ein Geschenk!', 'Mir wird ganz heiss!', 'Hust, hust!'], bye: 'Oh! Mein Baby ist geschlüpft!' },
];
export const boss = id => BOSSES.find(b => b.id === id);
