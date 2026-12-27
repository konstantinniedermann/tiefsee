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

**Noch offen:** AirPlay, Testbild, Android, Wachbleiben, Runde mit Crew samt Gefahr, Spass mit mindestens 4 Personen. Wann was davon nötig wird,
steht in `docs/stand.md`.
