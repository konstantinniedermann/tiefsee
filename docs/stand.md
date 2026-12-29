# Stand

**Sessions 1 (Definition), 2 (Look), 3 (Klärung) und 4 (Entwicklung) sind abgeschlossen, 27.12.2026.** Das ganze Spiel liegt auf
dem Branch `spiel`. Nach dem ersten Spieltest
am 28.12.2026 kam der sanfte Einstieg dazu, nach dem zweiten neue Handgriffe, die Geschichte und das gemeinsame Einbauen.
Der dritte war der erste mit zwei Menschen. Seine elf Punkte sind seit dem 29.12.2026 umgesetzt (Abschnitt «Dritter Spieltest»).
Aus dem vierten Test (29.12.2026, ein Mensch, sieben Computer-Mitspieler) wird in Paketen gearbeitet (Abschnitt «Vierter Spieltest»).

## Was vorliegt

| Datei | Inhalt |
|---|---|
| `docs/plan.md` | Entscheide, Grenzen, Aufbau, Etappen, Abnahme |
| `docs/spec.md`, `docs/stil.md`, `docs/audio.md` | Was gebaut wird, vom Nutzer freigegeben |
| `docs/techniktest-ergebnisse.md` | Messwerte zu Verzögerung und Zeichenleistung |
| `README.md`, `docs/entscheidungen.md` | Starten, Aufbau, Entscheide aus der Entwicklung |
| `docs/startprompt.md` | Ursprünglicher Auftrag. Wo er abweicht, gilt der Plan |
| `package.json` | Freigegebene Pakete, installiert und geprüft |
| `stilproben/`, `techniktest/` | Wegwerfcode, kein Grundstein. Krake mit zwei und drei Decks: `stilproben/bauch.mjs` |

Repo: https://github.com/konstantinniedermann/tiefsee, öffentlich. Spielcode auf dem Branch `spiel`.

## Etappen

| # | Etappe | Stand |
|---|---|---|
| 1 | Verbindung und Spielstand | fertig, `npm run abnahme` |
| 2 | Level 1 spielbar, Einführung, Computer-Mitspieler | fertig, `test/reise.test.js` |
| 3 | Alle Stationen und Aufgaben | fertig, `test/levels.test.js` |
| 4 | Vier Levels, Hafen, Ausbauten, Speichern | fertig, `test/levels.test.js` |
| 5 | Grafik | fertig, Bilder gegen `stil.md` geprüft, rund 1 ms je Bild in WebKit |
| 6 | Ton | fertig mit Platzhaltern, `test/ton.test.js` |
| 7 | Feinschliff | fertig, ganze Reise am Stück in Chromium und WebKit, Prüfung durch `merge-reviewer` eingearbeitet |

## Dritter Spieltest

| Paket | Inhalt |
|---|---|
| Level 1 und Bedienung | rund ein Viertel kürzer, Fels in drei Schritten, Hebel für die Kraft, Lichtregler mit weichem Rand, Doppeltipp zum Tauschen, Vibration, Hilfen bei Liegengebliebenem |
| Pflege | acht kleine Aufgaben mit eigenem Handgriff, Nutzen und Nachteil |
| Action | Jäger, Riesenkrebs, Strudel mit Schwarm, Folgeketten, Regie gegen ruhige Strecken |
| Geschichte | Vorspann und drei Filme im Hafen |
| Eigene Stücke | je Person eines pro Hafen, sichtbar und wirksam |

## Vierter Spieltest

| Paket | Inhalt | Stand |
|---|---|---|
| Vorspann | Buch mit Erzähler, fliessender Übergang ins Level, Pause mit Leertaste | fertig, Bild, Stimme und Musik vom Nutzer abgenommen (29.12.2026) |
| Fehler und Klarheit | «Dorthin!» auf beiden Lichtplätzen, Linse ganz sauber, Lichtkegel mit gleicher Fläche, Namen im Bootsplan, Hilfe erst nach 3 s | fertig, `test/klarheit.test.js`, vom Nutzer noch nicht gespielt |
| Geschichte ab Level 2 | Buchseiten, eigene Völker und Siedlungen, fliessendes Levelende | grob in `spec.md`, Abschnitt 7, wird nach dem Vorspann ausgearbeitet |
| Minispiele | klarer gezeichnet, länger und kniffliger bei grosser Crew, Schatzkarte statt Lauschen, Krakenhaut statt Holzdeck | offen |
| Probleme an Bord | werden schlimmer, lösen neue aus, Farbe nach Dringlichkeit | offen |

Die Erzählerstimme entsteht im Nachbarprojekt `erzaehler`, Ablauf in `erzaehler.md`.

## Bekannte Abweichungen

- Die Levels 2 bis 4 dauern mit Computer-Mitspielern meist 7 bis 11 Minuten, das Ziel sind 8 bis 10. Menschen dürften länger brauchen.
- Ausser dem Vorspann sind alle Klänge berechnete Platzhalter und nicht einzeln abgenommen.
- Stimme und Musik des Vorspanns liegen nur auf diesem Mac, nicht in Git. Ohne sie erscheinen Untertitel zur Titelmusik.
- Die Zeichenzeit ist auf dem Mac mini gemessen, nicht am Gerät, das später am Fernseher hängt.

## Was nur der Nutzer prüfen kann

Er testet allein, mit einem Handy und Computer-Mitspielern, höchstens 5 Minuten. Alles davon folgt nach Session 4, nichts hält sie auf.

- Einführung verständlich, Schrift lesbar, Figuren am Fernseher erkennbar, Zielen flüssig genug?
- Vibriert das Android-Handy jetzt? Unter «?» gibt es «Vibration testen». Beim dritten Test blieb es still, die Ursache ist offen.
- Versteht man «Dorthin!» (drücken, ziehen, loslassen) ohne Erklärung?
- Sind die Levels 2 bis 4 spannend, auch zu zweit? Sind Vorspann und Folgeketten verständlich?
- Gibt das iPhone beim Drücken einen spürbaren Tick?
- Ist der Ruf ans iPhone zu hören, auch bei stummgeschaltetem Gerät?
- Bleibt das iPhone beim Spielen wach?
- AirPlay statt HDMI, falls gewünscht.
- **Bleibt ungeprüft:** ob das Spiel mit mehreren Personen Spass macht. Das ist das grösste Restrisiko.

Die Klänge erzeugt der Nutzer ohne Zeitdruck nach `docs/audio.md` und legt sie in `audio/` ab.

## Vom Nutzer gewünscht, aber nicht in der ersten Fassung

Vampirkrake, Anglerfisch und Manta als Gefährte mit eigener Stärke. Die Umfrageseite zum Stil ist noch öffentlich und kann weg,
sobald er das will (Repo `tiefsee-stilvergleich`). Blender in `.werkzeuge/` (0,9 GB, nicht in Git) wird nicht mehr gebraucht.

## Nächster Schritt

Geschichte ab Level 2, zuerst das Konzept mit dem Nutzer. `main` erst nach Freigabe.
