# Zauberlehrling 🐉

Ein Abenteuer für mutige Zauberer, die lesen lernen: Lies Silben laut, besiege Monster und sprich den grossen Zauberspruch gegen den Boss.

**▶ [Jetzt spielen](https://jonasprobst.github.io/zauberlehrling/)** (Tablet, Handy oder Computer, mit Mikrofon)

## So wird gespielt

1. **Zauberer anlegen** und einmal A, E, I, O und U sagen. So lernt der Zauberstab deine Stimme.
2. **Durch den Dungeon gehen:** Tippe auf die Pfeile. Tippe auch auf die komischen Sachen, die du unterwegs findest!
3. **Monster besiegen:** Lies die Silbe fünfmal laut. Dann gehört die Rune dir.
4. **Boss besiegen:** Lies deine fünf Runen einzeln. Dann kommt der ganze Zauberspruch: immer zwei Runen zusammen. Sie kreisen um den Boss, bis alle fünf oben sind, und dann kracht es!
5. **Zauberbuch füllen:** Jeder Spruch kommt in dein Buch. Lies ihn dort nochmal, und er zaubert wieder.

Tippen greift nie an, nur deine Stimme! Du kommst nicht weiter? Tippe auf die Silbe, dann hörst du sie. Verlieren kann man nicht.

## Für Eltern

Das Zahnrad auf der Startseite gedrückt halten. Dort lassen sich Stufe, Buchstaben, Schreibweise, Schrift (Andika oder OpenDyslexic) und die Länge des Zauberspruchs (2 bis 5 Silben) einstellen, und man sieht, welche Silben noch schwierig sind.

| Stufe | Beispiele |
| --- | --- |
| 1. Offen, weiche Laute | MA, SO, LU |
| 2. Offen, harte Laute | KA, TO, BE |
| 3. Geschlossen | MAL, SIN |
| 4. Zwei Laute, weich | FLO, SCHNE |
| 5. Zwei Laute, hart | BLA, DRO |

Das Spiel merkt sich, was schon gelesen wurde: Neue Silben und schwierige kommen öfter, die vom letzten Dungeon nicht gleich wieder.

**Was das Spiel hört:** Es erkennt, ob jemand spricht, und bei einzelnen Silben, ob der **Vokal** passt. Konsonanten prüft es nicht, beim ganzen Zauberspruch nur die Sprechdauer. Der erste Fehler bleibt still, beim zweiten sagt das Spiel die Silbe vor, danach geht es weiter.

**Datenschutz:** Auf Tablets und Handys wird die Stimme nur auf dem Gerät ausgewertet und nicht aufgenommen. Am Computer hilft zusätzlich die Spracherkennung des Browsers, die Ton an den Browser-Hersteller senden kann; das lässt sich im Elternbereich ausschalten. Spielstände bleiben im Browser.

## Entwicklung

Die Idee hinter dem Spiel steht in [CONCEPT.md](CONCEPT.md). Kein Build, keine Abhängigkeiten. `npm start` startet das Spiel auf http://localhost:8000, `npm test` prüft Gehör, Silbenauswahl und Dungeon.

| Ordner | Inhalt |
| --- | --- |
| `js/scene.js`, `js/films.js`, `js/actor.js` | Räume und Wege, Türszenen, Monster und Bosse |
| `js/art.js`, `js/fx.js`, `js/sound.js` | Bilder laden und färben, Zauber, Töne |
| `js/words.js`, `js/ear.js`, `js/voice.js` | Silben, Vokal-Erkennung, Mikrofon und Vorlesen |
| `img/`, `snd/` | Bilder, Töne und Stimmen, mit KI erzeugt (fal.ai). `snd/s/` sind die Silben, `snd/v/` die Sätze |
| `art/` | Entwürfe und die Testseite für 3.1, vom Spiel nicht benutzt |

Schriften: [Andika](https://software.sil.org/andika/) und [OpenDyslexic](https://opendyslexic.org/), Lizenzen in `fonts/`.
