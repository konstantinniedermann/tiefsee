# Startprompt «Alle an Bord» (Arbeitstitel)

Wir entwickeln ein neues kooperatives Couch-Spiel in der Tiefsee. Dieses Dokument ist der Auftrag und der bisherige
Wissensstand. Es gibt noch keinen Code und kein Git-Repo.

Kennzeichnung: **Fest** hat der Nutzer entschieden. **Vorschlag** darf und soll hinterfragt werden.

## 1. Ablauf

Jede Session endet mit einem Ergebnis in `docs/` und der Freigabe des Nutzers. Die nächste Session beginnt damit, diese
Dateien zu lesen.

| Session | Inhalt | Ergebnis |
|---|---|---|
| 1 Definition | Spielidee, Ablauf, Stationen, Fortschritt, Grenzen | `docs/spec.md`, Techniktest zum Ausprobieren |
| 2 Look | Stil und Grafik zeigen, abnehmen | `docs/stil.md` mit Referenzbildern, `docs/audio.md` mit Audio-Prompts |
| 3 Klärung | Offenes entscheiden, Messwerte auswerten, Freigaben einholen | `docs/plan.md`, startbereit |
| 4 Entwicklung | Autonome Umsetzung mit Subagenten | fertiges, geprüftes Spiel |

In den Sessions 1 bis 3 entsteht kein Spielcode. Ausnahmen sind der Techniktest und Stilproben, beides zum Wegwerfen.

**Techniktest (Vorschlag: Ende Session 1).** Er kommt früh, weil sonst Konzept und Look auf Annahmen stehen. Der Nutzer
probiert ihn auf echten Geräten aus, spätestens Session 3 wertet ihn aus. Umfang:
- Beitritt per QR-Code mit mehreren Handys, einfache Formen genügen.
- Verzögerung vom Tippen bis zum Fernsehbild, über HDMI und über AirPlay.
- Handy sperren, App wechseln, WLAN verlieren, wieder einsteigen.
- 10 Verbindungen gleichzeitig, fehlende Handys simuliert.
- Vorschlag: eine winzige Spielschleife mit zwei bis vier Aufgaben, ohne Grafik. Sie ist die einzige Gelegenheit, vor der
  autonomen Entwicklung mit echten Leuten zu prüfen, ob das Zusammenspiel Spass macht.
- Dunkles Testbild mit weichen und harten Lichtkanten: Was macht AirPlay daraus?

Vor dem Test festlegen, welche Werte genügen und was wir andernfalls am Konzept ändern.

**Vor Session 4 muss vorliegen:** freigegebene Spec, freigegebener Stil, ausgewerteter Techniktest, Liste der erlaubten
Abhängigkeiten, Dienste und Kosten, Regelung zu Repo und Veröffentlichung, prüfbare Abnahmekriterien je Etappe. Dazu
eingerichtete Konten und Zugänge sowie Berechtigungen, die keine Rückfragen mehr auslösen. Session 3 geht den ganzen Plan
darauf durch, wo die autonome Arbeit stocken könnte, und klärt es vorher.

**Session 4** läuft in Etappen mit eigenem Nachweis: Verbindung und Spielstand, ein spielbares Level ohne fertige
Grafik, Stationen, Levels und Ausbau, Grafik, Ton, Feinschliff. Simulierte Crews mit 4 bis 10 Personen spielen jedes
Level automatisch durch. Ob es Spass macht, können sie nicht beurteilen.

**Fest:** Session 4 arbeitet ohne Halt durch, auch stundenlang und über Nacht. Der Nutzer ist nicht erreichbar.
- **Selbst entscheiden:** Alles, was Spec, Stil und Plan offenlassen. Die einfachere, umkehrbare Lösung wählen und mit
  kurzer Begründung in `docs/entscheidungen.md` festhalten.
- **Bei Hindernissen:** Ursache suchen, Alternative versuchen, sonst den Teil zurückstellen, notieren und an unabhängigen
  Teilen weiterarbeiten.
- **Unterbrechen nur**, wenn etwas Wesentliches unerwartet ist und keine sinnvolle Arbeit mehr übrig bleibt, oder wenn
  der nächste Schritt eine nicht erteilte Freigabe braucht: Kosten, Veröffentlichung, Löschen fremder Daten, Bruch einer
  festen Vorgabe. Auch dann zuerst alles andere fertigstellen.
- **Stand sichern:** Kleine Commits je Etappe und `docs/stand.md` laufend nachführen, damit die Arbeit nach einem Abbruch
  ohne Rückfrage weitergeht.
- **Am Ende:** Bericht mit Nachweisen, eigenen Entscheidungen, Zurückgestelltem und dem, was der Nutzer an echten Geräten
  prüfen soll.

## 2. Das Spiel

### Fest
- Eine Crew steuert gemeinsam ein U-Boot durch eine gefährliche Tiefsee.
- Rund die Hälfte des Spiels läuft auf den Handys, die andere am gemeinsamen Fernseher.
- Kern ist der Wechsel: Am Fernseher geschieht etwas. Einzelne lösen Aufgaben auf dem Handy, reden miteinander und
  stimmen sich ab. Das Ergebnis wirkt sichtbar am Fernseher, dort folgt etwas Gemeinsames.
- Optimiert für 4 Personen, mitmachen können bis zu 10.
- Levels sind abschliessbar. Dazwischen wird das U-Boot ausgebaut.
- Die Levels werden schwerer und die Aufgaben spannender. Erreichtes bringt spürbare Erleichterung und positives Feedback.
- Inspiration ist «Lovers in a Dangerous Spacetime», aber eigenständig: keine Figuren, Grafiken, Namen oder Levels
  übernehmen. Hunde sind kein Thema.

### Vorschläge
- **Vier Hauptstationen**, die mit 4 Personen das ganze Spiel tragen, zum Beispiel Steuer, Scheinwerfer und Sonar,
  Maschine, Greifarm und Abwehr.
- **Ab der fünften Person** kommen kurze, nützliche Zusatzaufgaben dazu: Leck flicken, Funkspruch entschlüsseln, Probe
  untersuchen. Das Level wird dosiert schwerer. Kein Level darf eine Zusatzaufgabe voraussetzen, die mit 4 niemand
  übernehmen kann.
- **Rollen wechseln** zwischen den Abschnitten, damit niemand den ganzen Abend nur aushilft.
- **Verteiltes Wissen:** Eine Person sieht die Gefahr, eine andere hat das Mittel dagegen. So entsteht Gespräch.
- **Spannungsbogen je Level:** ruhiger Einstieg, steigender Druck, Höhepunkt, sicherer Hafen. Im Hafen wird es hell und
  warm, die Musik löst sich, die Crew sieht ihre Leistung und wählt den Ausbau gemeinsam.
- **Ausbau verändert das Spiel**, nicht nur Zahlen: weiterer Lichtkegel, zweiter Greifarm, stiller Antrieb. Man soll ihn
  am Boot sehen.
- **Scheitern** ist kurz und versöhnlich. Etwas Fortschritt bleibt.

### Leitplanken
- In einer Minute verstanden, ohne Anleitung zu lesen.
- Niemand muss Fernseher und Handy gleichzeitig genau beobachten. Der Blick wird bewusst gelenkt.
- Niemand wartet lange untätig.
- Wer geht oder kommt, unterbricht das Spiel nicht. Stationen werden zusammengelegt oder aufgeteilt.

## 3. Dunkelheit als Spielprinzip und als Vereinfachung

**Fest:** Die Beschränkungen der Tiefsee sollen Spielprinzip sein und zugleich den Aufwand senken. Das Spiel soll tief
und reich wirken, obwohl wenig gerechnet und gezeichnet wird.

| Im Spiel | Spart |
|---|---|
| Nur Lichtkegel und Leuchtendes sind sichtbar | Ausgearbeitete Grafik braucht es nur dort, wo Licht hinfällt |
| Gegner schlafen, bis Licht oder Lärm sie weckt | Ferne Wesen brauchen kein Verhalten, nur Ort und Zustand |
| Das Sonar zeigt Umrisse und Punkte, gern unscharf | Einfache Daten statt eines zweiten Bilds der Welt |
| Umrisse und Augen im Dunkeln deuten Grosses an | Eine Silhouette statt einer animierten Figur |
| Schwebstoffe, Tintenwolken und Engstellen begrenzen die Sicht | Wenige Objekte gleichzeitig, Nachladen fällt nicht auf |
| Wasser bremst, das Boot ist träge | Verzögerung am Fernseher fällt weniger auf |

**Realistisch bleiben:** Die Spiellogik eines solchen 2D-Spiels ist selten der Engpass. Teuer sind grosse
halbtransparente Flächen, Weichzeichner und viele Lichter, auch wenn das Bild dunkel ist. Der grösste Gewinn liegt bei
Grafikaufwand, Übersicht und wenigen gleichzeitigen Objekten.

**Was im Dunkeln liegt, gehört auch nicht auf die Handys:** Der Gastgeber schickt nur, was die Station wissen darf.

## 4. Look

**Fest:** Deutlich anspruchsvoller und stimmiger als ein typisches Hobbyspiel. Fernseher und Handy gehören zur selben
Welt, das Handy ist ein Instrument an Bord und kein Webformular. Toon-Grafik ist eine Option.

**Vorschlag:** Toon mit klaren Umrissen, wenigen Farbtönen und Licht in zwei bis drei harten Stufen. Das passt auch zur
Technik: Weiche dunkle Verläufe können durch die Videokompression von AirPlay streifig werden, harte Stufen vertragen
das besser. Der Techniktest soll es belegen.

In Session 2 drei klar verschiedene Richtungen zeigen, eine davon Toon. Je mit einem Bild vom Fernseher und einem vom
Handy, dazu Farbwelt, Formensprache, Licht, Schrift und Bewegung. Offen sagen, wie die Grafik entsteht und ob sich die
Qualität über das ganze Spiel halten lässt.

### Kniffe mit viel Wirkung und wenig Aufwand
- **Licht als Maske:** Eine dunkle Ebene, aus der Lichtkegel als vorbereitete Formen ausgeschnitten werden. Keine echte
  Lichtberechnung.
- **Vorgemaltes Leuchten:** Ein weicher Schein als Bild, additiv gezeichnet, statt Weichzeichner über den ganzen Schirm.
- **Farbe durch Licht:** Ausserhalb des Kegels nur Blautöne, im Kegel erscheinen die echten Farben.
- **Parallax:** Drei bis fünf Ebenen aus Silhouetten, nach hinten heller und blasser. Gibt Tiefe fast umsonst.
- **Heller Rand:** Eine Lichtkante an Figuren trennt sie vom Hintergrund.
- **Schwebstoffe:** Wenige wiederverwendete Teilchen, im Lichtkegel sichtbar.
- **Bewegung per Formel:** Tentakel, Pflanzen und Quallen schwingen mit Sinuskurven statt Einzelbildern.
- **Leichte Wasserverzerrung** nur auf Hintergrundebenen. Lichtflecken als wandernde Kachel.
- **Farbwelten:** Dieselben Formen wirken je Zone mit anderer Palette neu.
- **Sparsame Akzente:** Kurzes Einfrieren, Kamerawackeln, Luftblasen, Lichtblitz. Bei reduzierter Bewegung abschaltbar.
- **U-Boot im Querschnitt:** Warmes Licht innen, kaltes Dunkel aussen. Das Boot ist der Blickfang und verdient die
  meiste Arbeit.

### Grenzen
- Auf 3 m Distanz lesbar, auch in einem nicht ganz dunklen Wohnzimmer. Dunkel heisst dunkelblau, nicht schwarz.
- Wichtiges nie nur über Farbe unterscheiden.
- Höchstens wenige bewegte Lichter gleichzeitig. Budgets für Bildzeit, Lichter, Teilchen und Ladegrösse festlegen und
  auf dem Gastgeber-Gerät messen.

## 5. Technische Ausgangslage

Recherchestand Dezember 2026. Punkte nachprüfen, von denen eine Entscheidung abhängt.

- Alles läuft im Browser, ohne App Store, Installation oder Konto. Beitritt per QR-Code und Raumcode.
- Der Apple TV ist nur Anzeige. tvOS bietet Apps keine öffentliche Web-Ansicht.
- Ein eigenes Gastgeber-Gerät (Laptop, Mac oder iPad) zeigt das Bild per HDMI oder AirPlay. Ein gespiegeltes Handy kann
  nicht mitspielen, weil seine private Ansicht am Fernseher erschiene.
- Zu AirPlay fehlt eine verlässliche Messung. Blogs nennen meist 80 bis 220 ms, ein Entwickler berichtet von 1 bis 2 s.
  Vorläufige Grenze: Am Fernseher muss alles mit 250 ms Verzögerung gut spielbar sein. Nach der Messung anpassen.
- Was Präzision oder schnelles Reagieren verlangt, läuft lokal auf dem Handy mit sofortiger Rückmeldung. Übertragen wird
  das Ergebnis.
- Der Gastgeber führt den einzigen gültigen Spielstand. Die Spiellogik bleibt frei von Darstellung und Netzwerk, damit
  simulierte Crews sie testen können.
- Verbindung zuerst per WebSocket über einen kleinen Vermittlungsserver. WebRTC höchstens später, die Berichte zu Safari
  sind widersprüchlich.
- Kandidat für den Server: Cloudflare Durable Objects. Gratis sind 100 000 Anfragen und 13 000 GB-s pro Tag. Eingehende
  WebSocket-Nachrichten werden 20:1 verrechnet; unbestätigt ist, ob das auch im Gratisplan gilt. Auch Nachrichten des
  Gastgebers an den Server zählen als eingehend.
- Sparsam senden: Änderungen statt Dauerstrom, Nachrichten bündeln. 10 Handys mit je 15 Nachrichten/s ergäben 540 000 pro
  Stunde. Das Budget für 4 und 10 Personen mit und ohne 20:1 durchrechnen.
- Safari auf dem iPhone kennt die Vibrations-API nicht. Rückmeldung über Bild und Ton. Ton braucht zuerst ein Antippen.
- Handys sperren sich, wechseln die App und verlieren das WLAN. Wiedereinstieg in dieselbe Rolle ist Pflicht. Prüfen, wie
  der Bildschirm wach bleibt.
- Der Fortschritt der Crew braucht einen Speicherort. Browserspeicher kann verloren gehen: Sicherung vorsehen, etwa einen
  Crew-Code. Keine Konten.
- Handys im Hochformat, grosse Flächen, einhändig bedienbar, iPhone und Android.

## 6. Audio

**Fest:** Der Nutzer lässt Musik und Effekte generieren und liefert die Dateien. Claude schreibt die Prompts, sobald
Konzept und Stil stehen.

`docs/audio.md` enthält je Klang: Dateiname, Zweck, Prompt, Länge, Schleife ja/nein, Stimmung, Wiedergabe am Fernseher
oder am Handy, Format, Priorität. Musik möglichst in Schichten planen, die sich mit der Gefahr aufbauen; klären, ob das
Werkzeug des Nutzers passende Schichten liefern kann, sonst ruhige und angespannte Fassung überblenden.

Session 4 wartet nicht auf Audio: Platzhalter mit denselben Dateinamen, später ausgetauscht. Handys klingen sparsam, sonst
wird es bei 10 Geräten Lärm.

## 7. Grenzen der ersten Fassung

- Umfang in Session 1 festlegen. Vorschlag: 5 bis 6 Levels von je 6 bis 10 Minuten, 4 Hauptstationen, 3 bis 4
  Zusatzaufgaben, rund 8 Ausbauten.
- Nicht dabei: Spiel über das Internet an getrennten Orten, zwei Boote gegeneinander, Verräter-Modus, Level-Editor,
  Konten, Tracking, Käufe.
- Neue Abhängigkeiten, Dienste, Kosten und Veröffentlichungen erst nach Freigabe. Keine privaten Angaben im Repo.
- Spezifikation und Plan liegen in diesem Projekt bewusst im Repo unter `docs/`.

## 8. Auftrag für Session 1

Nutze die Brainstorming-Phase. Stelle Fragen einzeln und gib jeweils eine Empfehlung ab. Widersprich, wo du eine Vorgabe
für falsch hältst.

1. Fasse in wenigen Sätzen zusammen, was du verstanden hast. Nenne die drei grössten Risiken für den Spielspass und die
   drei grössten technischen.
2. Kläre zuerst: Alter der Mitspielenden und ob alle lesen können, Stimmung (hektisch oder gemütlich), Gastgeber-Gerät,
   Dauer eines Spielabends, kleinste Crew (auch 2 oder 3?).
3. Arbeite mit dem Nutzer Spielschleife, Stationen, Aufgaben, Ausbau und Schwierigkeitskurve aus.
4. Beschreibe ein Level Minute für Minute, einmal mit 4 und einmal mit 10 Personen: Wer sieht was, wer tut was, wer
   redet mit wem?
5. Halte das Ergebnis samt Grenzen in `docs/spec.md` fest und lass es freigeben.
6. Baue danach den Techniktest und erkläre dem Nutzer Schritt für Schritt, was er zu Hause ausprobieren soll.

Beginne mit Punkt 1 und der ersten Frage.
