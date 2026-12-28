# Stand

**Sessions 1 (Definition), 2 (Look), 3 (Klärung) und 4 (Entwicklung) sind abgeschlossen, 27.12.2026.** Das ganze Spiel liegt auf
dem Branch `spiel`. Nach dem ersten Spieltest
am 28.12.2026 kam der sanfte Einstieg dazu, nach dem zweiten neue Handgriffe. Offen sind ein dritter Test, die Geschichte,
der gemeinsame Einbau der Verbesserungen und die Freigabe für `main`.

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

## Bekannte Abweichungen

- Ein Level dauert mit Computer-Mitspielern 7 bis 11 Minuten, das Ziel sind 8 bis 10. Menschen dürften länger brauchen.
- Alle Klänge sind berechnete Platzhalter und von niemandem angehört.
- Die Zeichenzeit ist auf dem Mac mini gemessen, nicht am Gerät, das später am Fernseher hängt.

## Was nur der Nutzer prüfen kann

Er testet allein, mit einem Handy und Computer-Mitspielern, höchstens 5 Minuten. Alles davon folgt nach Session 4, nichts hält sie auf.

- Einführung verständlich, Schrift lesbar, Figuren am Fernseher erkennbar, Zielen flüssig genug?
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

Der Nutzer spielt mit den neuen Handgriffen und nennt, was noch unklar ist. Danach, jeweils zuerst besprochen: die Geschichte
(Missionsziel, Tiefe, Strömung, Wesen), dann das gemeinsame Einbauen einer gewählten Verbesserung. `main` erst nach Freigabe.
