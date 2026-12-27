# Stand

**Session 1 (Definition) ist abgeschlossen, 27.12.2026.** Als Nächstes: Session 2 (Look).

**Session 2 läuft.** Zwischenstand Stil:

- Toon (A) und Modellwelt aus Blender (C) sind ausgeschieden: zu wenig Charakter, zu bekannt. Der Linolschnitt (B) gefiel als
  ungewohnte Idee. Der Nutzer sucht eine Grafik, die sich klar von gängigen Mustern abhebt und die Geschichte mitträgt.
- **Entschieden: Lebendes Boot im Schattenmärchen** (Nr. 4 der Umfrage). Seitlich gezeichnete Tiere sind verworfen, weil sie
  beim Richtungswechsel rückwärts schwimmen würden. Das Boot wird ein von vorne gezeichnetes, zentrales Tier: Der Innenraum
  bleibt aufrecht, Arme, Blick und Laterne folgen der Richtung. Die erste Runde (Krake, Qualle, Kugelfisch,
  `stilproben/tier.mjs`) war zu kindlich: keine Kulleraugen, kein Lächeln, weniger runde Formen. Zweite Runde, strenger:
  Krake, Vampirkrake, Anglerfisch, Manta (`stilproben/bilder/flotte-*-tv.png`, Bewegung in `stilproben/clips/flotte.mp4`).
- **Entschieden: Das Boot ist die Krake** (`stilproben/bilder/flotte-krake-tv.png`). Vampirkrake, Anglerfisch und Manta sind
  mögliche spätere Erweiterungen: Gefährte mit eigener Stärke, pro Level wählbar. Alle teilen denselben Innenraum.
- Die Krake wendet nicht, sie schwimmt in jede Richtung gleich. In der Spezifikation (Abschnitt 3) ist «wendet nur nach
  links oder rechts» damit überholt und noch nachzuführen.
- Umfrage mit fünf Antworten, breit gestreut: je zwei Stimmen für Schattenmärchen, Seekarte, Lebendes Boot im Schattenmärchen
  und Modellwelt, je eine für Lebendes Boot, Glasfenster, Gesticktes Meer, Linolschnitt und Toon.
- Zur Wahl standen Schattenmärchen, Seekarte, Lebendes Boot, Glasfenster, Gesticktes Meer und Linolschnitt (streng oder bunt).
- Vergleich mit Clips, Handybildern und Messwerten: `stilproben/vergleich.html`. Neu erzeugen, falls sie fehlt, im Ordner
  `stilproben/`: `uv run --with pillow python vergleich.py`.
- Meinungsumfrage, öffentlich: https://konstantinniedermann.github.io/tiefsee-stilvergleich/ (eigenes Repo
  `tiefsee-stilvergleich`, erzeugt mit `stilproben/umfrage.py`). Neu dabei: Lebendes Boot im Schattenmärchen, die Empfehlung.
  Die Seite sammelt nichts, Rückmeldungen kommen als Nachricht an den Nutzer.
- Neue Pakete und Werkzeuge sind für die Stilsuche freigegeben, sofern frei verfügbar und erprobt. Blender liegt in
  `.werkzeuge/` (nicht in Git).

## Was vorliegt

| Datei | Inhalt |
|---|---|
| `docs/startprompt.md` | Auftrag und Ablauf aller Sessions |
| `docs/spec.md` | Spezifikation, vom Nutzer freigegeben |
| `docs/techniktest.md` | Anleitung für den Techniktest |
| `docs/techniktest-ergebnisse.md` | Messwerte und offene Prüfungen |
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
| Testbild über AirPlay ansehen | 2 Minuten | Abnahme des Stils in Session 2, nur falls AirPlay wichtig ist | Harte Lichtstufen, wie im Stil vorgeschlagen |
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
Wir starten Session 2 (Look) des Tiefsee-Spiels. Lies zuerst docs/stand.md, docs/startprompt.md, docs/spec.md und
docs/techniktest-ergebnisse.md vollständig.

Zeige mir drei klar verschiedene Stilrichtungen, eine davon Toon, je mit einem Bild vom Fernseher und einem vom Handy,
gleiche Spielszene zum Vergleichen. Dazu je Farbwelt, Formensprache, Licht, Schrift und Bewegung. Sag offen, wie die
Grafik entsteht und ob sich die Qualität über das ganze Spiel halten lässt.

Lege mir jede Entscheidung einzeln vor, mit Auswahl und Empfehlung. Prüfe und simuliere selbst, was geht. Brauchst du
einen Test von mir, sag es vor dem betroffenen Schritt und halte ihn unter 5 Minuten.

Ergebnis: docs/stil.md mit Referenzbildern und docs/audio.md mit Audio-Prompts, beides zur Freigabe. Kein Spielcode.
Führe am Ende docs/stand.md nach und gib mir den Prompt für Session 3.
```
