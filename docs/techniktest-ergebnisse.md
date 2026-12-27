# Techniktest: Ergebnisse

## Lauf 1, 27.12.2026: eine Person, iPhone im WLAN, MacBook Pro per HDMI

| Prüfung | Ergebnis | Urteil |
|---|---|---|
| Leitung Handy–Laptop und zurück | meist 30 ms, 95 % unter 196 ms, höchstens 212 ms | Mittelwert sehr gut, Ausreisser auffällig |
| Fernseher gegenüber Laptop | rund 14 ms mehr, Streuung der Tipps gross | HDMI unproblematisch |
| Summe HDMI, einzelner Tipp | meist rund 45 ms, 95 % unter rund 210 ms, ohne die eigene Bildverzögerung des Laptops | Leitung und Fernseher unproblematisch |
| Gesamt beim Ziehen | nicht gemessen; dazu kommen bis zu 250 ms, weil das Handy Richtungen nur viermal pro Sekunde sendet | **offen**, Grenze 150 / 250 ms wohl überschritten |
| Bildrate am Laptop | 17 ms je Bild | genügt |
| Licht direkt | Verzögerung stört | nur mit vier Werten pro Sekunde geprüft, mit häufigerem Senden offen |
| Licht träge | Verzögerung etwas bemerkt, besser als direkt | besser, Ziel «nicht bemerkt» noch nicht erreicht |
| Rückkehr nach Sperren | 0,2 / 0,3 / 0,1 s | genügt bisher, 3 von 3 |
| Wach mit Video | nach 0,8 min von Hand beendet | keine Aussage, 10 Minuten unberührt wiederholen |

Nicht aussagekräftig: Die Spielzeiten des Laufs. Die Runde lief während des geführten Tests weiter (behoben).

**Vermutung zu den Ausreissern:** Das Funkmodul des Handys schläft zwischen seltenen Nachrichten kurz ein. Der geführte
Test enthält dafür eine Gegenprobe, sie ist noch nicht gelaufen.

**Noch offen:** AirPlay, Android, Wachbleiben, Spass mit mehreren Personen. Was davon wann zählt, steht in `docs/stand.md`.

## Zeichenleistung, 27.12.2026: Schattenmärchen mit neun bewegten Armen in 1080p, Safari

| Prüfung | MacBook Pro am Fernseher | Mac mini M4 (WebKit) |
|---|---|---|
| Nur Stil | 17 ms je Bild, 0,2 % verspätet | 17 ms, keines verspätet |
| Dazu 12 Lichter und 800 Teilchen | 17 ms je Bild, keines verspätet | 17 ms, keines verspätet |
| Reine Zeichenzeit des Stils, ohne Arme, Lichter und Teilchen | 4,3 ms | 0,65 ms |

Urteil des Nutzers: «hat sehr sauber ausgesehen». Der Laptop zeichnet rund 6,6-mal langsamer. Budgets gelten darum am Laptop und werden
für Messungen auf dem Mac mini umgerechnet (`plan.md`, Abschnitt 8). Es ist je eine Messung, der Faktor ist ein Richtwert.

## Zielen: Finger bis Fernsehbild, gerechnet aus Lauf 1, ohne Trägheit des Scheinwerfers

| Sendungen pro Sekunde | im Mittel | 95 % unter |
|---|---|---|
| 4 | 164 ms | 277 ms |
| 10 | 89 ms | 137 ms |
| **20, gewählt** | 64 ms | 92 ms |
| 30 | 55 ms | 77 ms |

Lokal hielten zehn simulierte Handys mit je 20 Sendungen pro Sekunde 15 Sekunden ohne Stau (95 % unter 1 ms, 3 % Prozessorlast).
