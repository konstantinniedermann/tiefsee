# Stand

**Sessions 1 (Definition), 2 (Look) und 3 (Klärung) sind abgeschlossen, 27.12.2026.** Session 4
(Entwicklung) läuft auf dem Branch `spiel`.

## Was vorliegt

| Datei | Inhalt |
|---|---|
| `docs/plan.md` | **Einstieg für Session 4:** Entscheide, Grenzen, Aufbau, Etappen, Abnahme |
| `docs/spec.md`, `docs/stil.md`, `docs/audio.md` | Was gebaut wird, vom Nutzer freigegeben |
| `docs/techniktest-ergebnisse.md` | Messwerte zu Verzögerung und Zeichenleistung |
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
| 7 | Feinschliff | offen |

## Was nur der Nutzer prüfen kann

Er testet allein, mit einem Handy und Computer-Mitspielern, höchstens 5 Minuten. Alles davon folgt nach Session 4, nichts hält sie auf.

- Einführung verständlich, Schrift lesbar, Figuren am Fernseher erkennbar, Zielen flüssig genug?
- Bleibt das iPhone beim Spielen wach?
- AirPlay statt HDMI, falls gewünscht.
- **Bleibt ungeprüft:** ob das Spiel mit mehreren Personen Spass macht. Das ist das grösste Restrisiko.

Die Klänge erzeugt der Nutzer ohne Zeitdruck nach `docs/audio.md` und legt sie in `audio/` ab.

## Vom Nutzer gewünscht, aber nicht in der ersten Fassung

Vampirkrake, Anglerfisch und Manta als Gefährte mit eigener Stärke. Die Umfrageseite zum Stil ist noch öffentlich und kann weg,
sobald er das will (Repo `tiefsee-stilvergleich`). Blender in `.werkzeuge/` (0,9 GB, nicht in Git) wird nicht mehr gebraucht.

## Prompt für die nächste Session

```
Session 4 (Entwicklung) des Tiefsee-Spiels. Lies docs/stand.md und docs/plan.md, danach docs/spec.md, docs/stil.md und
docs/audio.md vollständig. Der Plan gilt vor allen anderen Dokumenten.

Baue das ganze Spiel in den sieben Etappen des Plans, ohne Halt und ohne Rückfragen. Ich bin nicht erreichbar. Spec, Stil und
Plan sind das freigegebene Design: kein Brainstorming, kein Warten auf Freigaben, auch wenn ein Skill das verlangt.

Arbeite auf dem Branch spiel. Was offen ist, entscheidest du selbst und hältst es in docs/entscheidungen.md fest. Halte die
Grenzen aus Abschnitt 2 des Plans ein.

Teste schlank: Spielbar und ohne Fehler genügt, Stichproben statt aller Kombinationen. Besteht eine Prüfung nach drei
ernsthaften Anläufen nicht, notiere den Mangel und arbeite weiter.

Wichtig sind mir eine Einführung, mit der neue Spielende schnell verstehen, was zu tun ist, und Computer-Mitspieler, damit
ich allein testen kann.

Nach jeder Etappe: Commit, docs/stand.md nachführen, Branch spiel hochladen. Steht in docs/stand.md schon eine begonnene
Etappe, mach dort weiter. Am Ende: Bericht nach Abschnitt 11 des Plans, mit einer Anleitung für meinen Test in höchstens
5 Minuten.
```
