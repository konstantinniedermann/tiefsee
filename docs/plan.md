# Plan für Session 4

Ziel: das ganze Spiel in einem Zug bauen, ohne Rückfragen. **Was** gebaut wird, steht in `spec.md`, `stil.md` und `audio.md`.
Dieser Plan legt fest, **wie, in welcher Reihenfolge und wann es fertig ist**. Widersprechen sich die Dokumente, gilt dieser Plan.

[N] hat der Nutzer in Session 3 entschieden. Alles andere darf Session 4 mit Begründung in `docs/entscheidungen.md` ändern.

## 1. Entscheide

| Thema | Entscheid |
|---|---|
| Verbindung [N] | Eigenes Programm im WLAN. Zu Hause läuft es auf dem Mac mini, der Laptop öffnet nur die Fernsehseite. Unterwegs läuft es auf dem Laptop. Kein Cloudflare |
| AirPlay [N] | Offen, nicht zugesagt. HDMI ist der Weg. Kein Aufwand dafür |
| Senden [N] | Handys beim Ziehen 20-mal pro Sekunde, sonst nur bei Änderungen |
| Krake [N] | Wächst mit der Crew: bis 7 Personen klein mit zwei Decks, ab 8 gross mit drittem Deck |
| Ablauf [N] | Alles in einem Zug, kein Halt nach Level 1 |
| Allein spielen [N] | Computer-Mitspieler, weil der Nutzer nur allein testen kann |
| Einführung [N] | Neue Spielende verstehen das Spiel schnell, siehe Abschnitt 5 |
| Prüftiefe [N] | Spielbar und ohne Fehler genügt. Stichproben, nicht jede Kombination |
| Mängel [N] | Nach drei ernsthaften Anläufen mit Messwert notieren und weiterarbeiten. Etappe 7 versucht es nochmals |
| Repo [N] | Öffentlich: `konstantinniedermann/tiefsee` |

## 2. Freigaben und Grenzen

**Erlaubt ohne Rückfrage:** alles im Projektordner, Commits, Hochladen auf den Branch `spiel`, Server und Testbrowser auf diesem Mac.

**Nicht erlaubt:** `main` ändern, Pull Request oder Release anlegen, andere Pakete, Kosten, Dienste oder Konten, Dateien ausserhalb
des Projekts und des Scratchpads ändern, Systemeinstellungen, fremde Prozesse beenden.

**Pakete [N]**, bereits eingetragen und installiert:

| Im Spiel | Nur Entwicklung |
|---|---|
| `ws`, `qrcode-generator` | `playwright`, `typescript`, `@types/node`, `@types/ws`, `@biomejs/biome` |

Kein PixiJS. Das macOS-Programm `afconvert` darf Klänge umwandeln.

**Öffentliches Repo:** keine Adressen aus dem Heimnetz, keine Mailadressen, keine Namen echter Personen, keine Protokolle. Die
anonyme Absenderadresse ist in diesem Repo eingestellt und bleibt so.

## 3. Wo die Arbeit stocken könnte

| Stolperstein | Vorkehrung |
|---|---|
| Skills verlangen Freigaben oder warten auf den Nutzer | Spec, Stil und dieser Plan **sind** das freigegebene Design. Kein Brainstorming, kein Warten in `session-start` |
| Paket-Wächter blockiert `npm init`, `npm create` und unbekannte `npx`-Befehle | Nicht nötig. `npm ci` und `npx tsc`, `npx biome`, `npx playwright` sind geprüft. `package.json` nie im selben Befehl anlegen und benutzen |
| Port belegt (8090 gehört auf diesem Mac einem anderen Dienst) | Ab 8080 den ersten Port suchen, der auf `127.0.0.1` **und** im WLAN frei ist. Startmeldung nennt die Adresse |
| Verdeckte Testfenster drosseln Zeitgeber | Spiellogik läuft in Tests ohne Browser und schneller als Echtzeit. Im Browser Headless-Modus benutzen |
| Kein HTTPS, also keine Wachhalte-Funktion | Unhörbares, sichtbares Video nach dem ersten Tippen, Muster in `techniktest/public/diag.mjs`. Dazu rasche Rückkehr nach dem Sperren. Ob das iPhone so 10 Minuten wach bleibt, ist nicht belegt |
| Klänge fehlen noch | Platzhalter per Skript erzeugen. Das Spiel läuft auch, wenn eine Datei fehlt oder nicht abspielbar ist |
| Schrift für Kinder schwer lesbar | *Grenze Gotisch* bleibt, *Grandstander* ist über einen Schalter vorbereitet. Der Nutzer urteilt am Schluss |
| Kontext wird knapp oder die Session bricht ab | `docs/stand.md` nach jeder Etappe nachführen. Derselbe Prompt setzt die Arbeit fort |

## 4. Aufbau

Reines JavaScript in Modulen, ohne Bauschritt. Typen stehen als JSDoc im Code, `tsc --noEmit` prüft sie.

| Aufgabe | Pfad | Regel |
|---|---|---|
| Spiellogik | `spiel/` | Kennt weder Bild noch Netz noch Uhr. Fester Schritt von 1/30 s, Zufall mit Startwert |
| Levels | `spiel/levels/` | Daten, kein Code: Karte, Lagen, Auftrag, Leuchtfeuer |
| Werte mit [S] | `spiel/werte.js` | Alle an einem Ort |
| Computer-Mitspieler | `bots/` | Sehen nur die Ansicht ihrer Station und senden dieselben Handlungen wie ein Handy |
| Vermittlung | `server/` | Liefert Seiten aus und reicht Nachrichten weiter, kennt das Spiel nicht |
| Fernseher | `fernseher/` | Führt den einzigen Spielstand, zeichnet auf Canvas 2D |
| Handy | `handy/` | Zeigt die Ansicht der Station, rechnet Zielen, Drehen und Takt lokal |
| Zeichnen | `zeichnen/` | Bausteine für beide Seiten |
| Ton | `ton/` | Wiedergabe und Pegel nach `audio.md` |
| Prüfungen | `test/` | siehe Abschnitt 7 |

`stilproben/` und `techniktest/` bleiben unverändert und sind kein Grundstein. Formen und Masse dürfen übernommen werden.

**Nachrichten:** Handy an Fernseher sind Handlungen. Fernseher an Handy sind Ansichten: nur Änderungen, gebündelt, höchstens
10-mal pro Sekunde. Jede Ansicht entsteht in einer einzigen Funktion je Station. So lässt sich prüfen, dass kein Handy zu viel weiss.
Der Server begrenzt die Nachrichtengrösse, der Fernseher prüft jede Handlung auf Gültigkeit.

**Beitritt:** QR-Code mit Adresse und Raumcode, dann Name (höchstens 10 Zeichen) und Hut. Eine Kennung im Handy führt nach einem
Unterbruch zur selben Figur zurück. Lädt die Fernsehseite neu, geht es beim letzten Leuchtfeuer weiter.

**Krake:** Gewachsen wird nur am Leuchtfeuer oder im Hafen, geschrumpft nur im Hafen. Zusammenstösse rechnen immer mit der grossen
Fassung, damit jede Karte für beide passt.

| Klein, bis 7 Personen | Gross, ab 8 Personen |
|---|---|
| ![klein](stil/bauch-klein.png) | ![gross](stil/bauch-gross.png) |

- Jedes Organ steht zwischen zwei Plätzen. Unten Herz und Muskel, darüber Auge und Nerven. Masse in `stilproben/bauch.mjs`.
- Im dritten Deck sind Magen (Kombüse) und Funk. In der kleinen Krake hängen beide unter der Decke, im Bild fehlen sie noch.
- Figuren bleiben in beiden Fassungen gleich gross, rund 95 von 1080 Pixeln.

## 5. Einführung für neue Spielende [N]

Ziel: Wer noch nie gespielt hat, tut nach einer Minute das Richtige. Bilder und Bewegung zuerst, höchstens ein kurzer Satz dazu.

1. **Am Fernseher beim Warten:** eine Schleife von rund 25 Sekunden in drei Bildern. Wir sind die Crew im Bauch der Krake. Dein Handy
   ist deine Station. Redet miteinander, denn jede Person weiss etwas anderes.
2. **Am Handy beim ersten Besuch einer Station:** eine Hand macht die Bewegung vor, darunter ein Satz («Zieh, um zu leuchten»). Sie
   verschwindet, sobald die Bewegung einmal gelungen ist. Währenddessen passiert nichts Gefährliches.
3. **Level 1 als Lehrgang:** Die Krake liegt still, bis Ziel und Stationen klar sind. Dann kommt eine Station nach der anderen, später
   Tauschen, Abwehr und Leck. Der Fernseher nennt jeweils, wer was tut und wozu. Details in `entscheidungen.md`, «Sanfter Einstieg».
4. **Jederzeit:** Der Knopf «?» am Handy zeigt die Karte der aktuellen Station: was du tust, was nur du siehst, wen du brauchst.
5. **Später Dazugekommene** sehen Punkt 2, ohne das Spiel anzuhalten. Wer das Spiel kennt, überspringt die Einführung am Fernseher.

## 6. Allein spielen und testen [N]

- Im Startbild am Fernseher lassen sich **0 bis 9 Computer-Mitspieler** zuschalten, auch mitten im Spiel. Ein Handy genügt.
- Sie besetzen freie Plätze. Tippt ein Mensch auf ihre Station, machen sie sofort Platz und suchen sich etwas anderes.
- Sie ersetzen das Gespräch durch **Sprechblasen am Fernseher**, kurz und mit Symbol: «Links ist frei», «Strom für den Arm!»
- Sie spielen durchschnittlich gut, reagieren verzögert und lassen dem Menschen die spannenden Aufgaben.
- **Testmenü** mit Taste T am Fernseher: Level und Leuchtfeuer wählen, Ausbauten setzen, Gefahr auslösen, Bildzeit anzeigen.

Dieselben Computer-Mitspieler führen die automatischen Prüfungen durch.

## 7. Etappen und Abnahme [N]

`npm run abnahme` prüft alles bisher Gebaute in höchstens rund zwei Minuten, unabhängige Teile gleichzeitig. Dazu `tsc` und `biome`.
Neue Tests entstehen für Regeln, die leicht kaputtgehen, und für gefundene Fehler. Keine Tests für Selbstverständliches.

| # | Etappe | Fertig, wenn |
|---|---|---|
| 1 | Verbindung und Spielstand | 10 simulierte Handys spielen eine Minute ohne Abbruch. Ein getrenntes Handy ist in unter 5 s zurück in derselben Figur. Keine Ansicht enthält fremdes Wissen |
| 2 | Level 1 spielbar, einfache Formen, mit Einführung und Computer-Mitspielern | Ein Mensch am Testbrowser und drei Computer-Mitspieler kommen vom QR-Code bis in den Hafen |
| 3 | Alle Stationen, Doppelplätze, Zulieferer, Extrajobs, Müdigkeit, Tausch, Notaufstieg | Level 1 läuft mit 2, 4 und 10 Personen durch |
| 4 | Vier Levels, Hafen, Ausbauten, Speichern | Jedes Level mit 2, 4 und 10 Personen je dreimal geschafft, einmal mit Kommen und Gehen. Drei verschiedene Ausbau-Wege schaffbar. Crew-Code stellt den Stand her |
| 5 | Grafik | Alle Orte, Wesen, Ausbauten, beide Kraken und alle Handystationen gezeichnet und im Bild gegen `stil.md` geprüft. Budgets eingehalten |
| 6 | Ton | Alle 56 Namen angeschlossen, Platzhalter vorhanden, eigene Dateien ohne Codeänderung austauschbar |
| 7 | Feinschliff | Ganze Reise mit 4 Personen am Stück im Testbrowser ohne Fehler. Eine Prüfung durch `merge-reviewer`, schwere Befunde behoben. README und Bericht |

- **Zielwerte aus denselben Läufen**, keine eigenen Testreihen: 8 bis 10 Minuten je Level, Leerlauf höchstens 20 s, in Gefahr 10 s.
  Eine Abweichung wird einmal nachgestellt und sonst im Bericht genannt.
- Nach jeder Etappe: Commit, `docs/stand.md` nachführen, Branch `spiel` hochladen, Marke `etappe-N` setzen.
- Ab Etappe 2 ist der Branch nach jeder Etappe spielbar.

## 8. Budgets [N]

| Was | Grenze |
|---|---|
| Zeichenzeit je Bild bei 1080p | 1,3 ms auf dem Mac mini in WebKit, das sind rund 8,5 ms am MacBook Pro |
| Bewegte Lichter, Teilchen | höchstens 6 und 400 |
| Ladegrösse Handy | 0,5 MB samt Schrift und Klängen |
| Ladegrösse Fernseher | 2 MB, dazu 20 MB Ton |

Gemessen wird wie in `stilproben/player.html`, Funktion `tempo`: 40 Bilder zeichnen, dann einen Bildpunkt lesen, Zeit durch 40.
Sinkt die Bildrate im Spiel unter 50, verringert es zuerst die Teilchen und dann die Auflösung.

## 9. Inhalt der Levels

Ausgangspunkt, frei veränderbar. Level 2 steht ausführlich in `spec.md`, Abschnitt 8.

| Level | Ablauf |
|---|---|
| 1 Riffkante | Einstieg im Hafen: Herz gibt Kraft, Licht ruft, Steuer fährt los, Arm greift das erste Fundstück. Ruhige Fahrt zum Leuchtfeuer. Jemand gähnt, Tausch. Neugieriges Wesen, erster Schallstoss. Boje greifen und heimbringen |
| 2 Kelpwald | Schlafende Wesen umfahren, Licht und Lärm dosieren. Rammstoss. Grosses Wesen aus den Ranken befreien |
| 3 Wrackfeld | Strömung zwischen Masten, erste Engstelle, Lecks. Kisten mit dem Horn im Wrack: Licht hält, Arm greift, Steuer gleicht die Strömung aus. Flucht, während das Wrack kippt |
| 4 Graben | Ein Ruf führt in die Tiefe. Dunkelheit, Wesen, Strömung und Lecks im Wechsel. Finale: Alle Stationen antworten nacheinander auf den Ruf, das riesige Wesen erwacht friedlich, Gold bricht auf. Schlussbild |

**Wesen:** wenige, dafür gute. Quallen, der Rammfisch aus dem Referenzbild, das schlafende Wesen am Grund, das verhedderte Wesen und das
Wesen im Graben. Farbe und Anbauten schaffen Abwechslung.

## 10. Ton

- Rohdateien des Nutzers liegen in `audio/`, wie in `audio.md` festgelegt. Der Ordner ist nicht in Git.
- `npm run ton` schneidet, gleicht an und wandelt um. Fehlt eine Rohdatei, entsteht ein Platzhalter.
- Ins öffentliche Repo kommen nur Platzhalter. Eigene Klänge erst, wenn der Nutzer bestätigt, dass ihre Rechte das erlauben.

## 11. Am Ende

Der Bericht nennt: was läuft und womit belegt, notierte Mängel, eigene Entscheidungen, Zurückgestelltes. Dazu eine **Anleitung für den
Nutzer allein, höchstens 5 Minuten:** starten, Handy verbinden, drei Computer-Mitspieler zuschalten, Level 1 beginnen. Er achtet auf
Verständlichkeit, Schrift, Verzögerung und Spass.

`main` übernimmt den Branch erst nach seiner Freigabe.
