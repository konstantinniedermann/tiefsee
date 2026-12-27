# Stand

**Sessions 1 (Definition) und 2 (Look) sind abgeschlossen, 27.12.2026.** Stil und Audio-Liste sind freigegeben. Als Nächstes:
Session 3 (Klärung).

## Entscheide des Nutzers in Session 2

- **Name:** Der Arbeitstitel «Tiefsee» bleibt. Weder Veröffentlichung noch kommerzielle Nutzung sind geplant.
- **Stil:** Lebendes Boot im Schattenmärchen. Die Grafik soll sich von gängigen Mustern abheben. Toon und Modellwelt waren zu
  bekannt.
- **Boot:** Eine Krake, von vorne gezeichnet, die in jede Richtung gleich schwimmt. Seitlich gezeichnete Tiere fielen weg, weil
  sie rückwärts schwimmen würden.
- **Nicht kindlich:** keine Kulleraugen, kein Lächeln, wenig Rundes.
- **Ausbau Stiller Antrieb:** dezenter Flaum an den Armen, nicht die Haut dazwischen.
- **Klang:** leise und im Hintergrund, geheimnisvoll, teils New Age, teils Neue Klassik.
- **Später möglich:** Vampirkrake, Anglerfisch und Manta als Gefährte mit eigener Stärke, pro Level wählbar. Alle teilen denselben
  Innenraum. Nicht in der ersten Fassung.

Eine Umfrage mit fünf Antworten war breit gestreut. Die Seite dazu ist öffentlich und kann weg, sobald der Nutzer das will:
https://konstantinniedermann.github.io/tiefsee-stilvergleich/ (eigenes Repo `tiefsee-stilvergleich`).

Neue Pakete und Werkzeuge waren für die Stilsuche freigegeben. Blender liegt noch in `.werkzeuge/` (nicht in Git), wird für den
gewählten Stil aber nicht gebraucht.

## Was vorliegt

| Datei | Inhalt |
|---|---|
| `docs/startprompt.md` | Auftrag und Ablauf aller Sessions |
| `docs/spec.md` | Spezifikation, vom Nutzer freigegeben |
| `docs/techniktest.md` | Anleitung für den Techniktest |
| `docs/techniktest-ergebnisse.md` | Messwerte und offene Prüfungen |
| `docs/stil.md`, `docs/stil/` | Stil mit Referenzbildern und Bewegungsclip, vom Nutzer freigegeben |
| `docs/audio.md` | 52 Klänge mit Prompts, vom Nutzer freigegeben. Er erzeugt sie selbst, ohne Zeitdruck |
| `stilproben/` | Wegwerfcode der Stilsuche, kein Grundstein für das Spiel. Referenzbilder: `node finalbilder.mjs`, Zeichnung der Tiere in `flotte.mjs` |
| `techniktest/` | Wegwerfprogramm, kein Grundstein für das Spiel. Start: `npm start` |

## Entscheide des Nutzers nach dem Test

- Die Bedienung per Handy und Laptop funktioniert grundsätzlich. Es geht ohne weitere Tests weiter.
- Lange Tests allein und ohne Spielinhalt macht der Nutzer nicht. Was sich simulieren oder automatisch prüfen lässt, prüft
  Claude.
- Braucht ein Schritt wirklich eine Prüfung durch den Nutzer, fragt Claude **vor** diesem Schritt danach, kurz und gebündelt.
- Entscheidungen legt Claude immer mit Auswahl und Empfehlung vor, eine nach der anderen.

## Was noch den Nutzer braucht, und wann

| Prüfung | Aufwand | Spätestens vor | Bis dahin gilt |
|---|---|---|---|
| Testbild über AirPlay ansehen | 2 Minuten | Session 3, nur falls AirPlay unterstützt werden soll | Harte Lichtstufen, im Stil so festgelegt. HDMI ist der Weg |
| Bleibt das iPhone 10 Minuten wach, ohne Berühren? | nebenbei | Wahl des Verbindungswegs in Session 3 | Offen, entscheidet mit über Laptop-Programm oder Cloudflare |
| Verzögerung über AirPlay (geführter Test) | 4 Minuten | Session 3, nur falls AirPlay unterstützt werden soll | HDMI ist der Weg, AirPlay nicht zugesagt |
| Macht das Zusammenspiel Spass, mit mindestens 4 Personen? | ein Abend | **offen, Entscheid in Session 3** | Grösstes Restrisiko, nicht simulierbar |

**Zum Spasstest:** Startprompt und Spec verlangen ihn vor Session 4. Der Nutzer kann ihn derzeit nicht machen. Session 3 legt
ihm deshalb die Wahl vor. Empfehlung: Session 4 zweiteilen, zuerst ein spielbares Level mit Inhalt, dann ein Abend mit
Leuten, danach der autonome Rest.

**Zum Licht:** Träge war im Test besser als direkt, die Verzögerung aber noch «etwas» bemerkbar. Session 3 entscheidet, wie oft
Handys beim Ziehen senden. Häufiger wirkt flüssiger, sprengt aber eher die Gratisgrenze von Cloudflare und spricht dann für
das Programm auf dem Laptop.

## Was Claude selbst prüfen kann

- Spielbarkeit mit 2 bis 10 simulierten Personen, Leerlauf, Rundendauer, Kommen und Gehen.
- Verbindung, Wiedereinstieg und Nachrichtenmenge mit simulierten Handys.
- Aussehen von Fernseh- und Handyseite in WebKit per Bildschirmfoto. `requestAnimationFrame` und Zeitgeber werden in
  verdeckten Testfenstern gedrosselt; ohne Gegenmassnahme sieht das wie ein Fehler im Spiel aus.

Nicht ersetzbar: echte Verzögerung am Fernseher, Verhalten gesperrter Handys, Spass.

## Prompt für die nächste Session

```
Wir starten Session 3 (Klärung) des Tiefsee-Spiels. Lies zuerst docs/stand.md, docs/startprompt.md, docs/spec.md,
docs/stil.md, docs/audio.md und docs/techniktest-ergebnisse.md vollständig.

Ziel ist docs/plan.md: ein Plan, mit dem Session 4 das Spiel ohne Rückfragen bauen kann. Geh ihn darauf durch, wo die
autonome Arbeit stocken könnte, und kläre das vorher.

Zu entscheiden sind mindestens: Verbindungsweg (Programm auf dem Laptop oder Cloudflare), AirPlay ja oder nein, wie oft
Handys beim Zielen senden, erlaubte Abhängigkeiten, Budgets für Bildzeit und Ladegrösse, Repo und Berechtigungen, prüfbare
Abnahme je Etappe. Dazu, ob Session 4 zweigeteilt wird: zuerst ein spielbares Level und ein Abend mit Leuten, danach der Rest.
Prüfe ausserdem, ob zehn Figuren im Bauch der Krake Platz haben und aus 3 m erkennbar sind.

Lege mir jede Entscheidung einzeln vor, mit Auswahl und Empfehlung. Prüfe und simuliere selbst, was geht. Brauchst du
einen Test von mir, sag es vor dem betroffenen Schritt und halte ihn unter 5 Minuten. Kein Spielcode.
Führe am Ende docs/stand.md nach und gib mir den Prompt für Session 4.
```
