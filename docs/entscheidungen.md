# Entscheidungen aus der Entwicklung

Was Session 4 selbst entschieden hat, mit Begründung. Freigegebene Vorgaben stehen in `plan.md`, `spec.md` und `stil.md`.

| Thema | Entscheid | Warum |
|---|---|---|
| Karten | Freiraum aus Schläuchen zwischen Knoten statt gezeichneter Wände | Zusammenstoss, Sonar, Hauptweg und Bild folgen aus denselben wenigen Daten |
| Kraft statt Strom | Ein Vorrat, den das Herz im Takt füllt und drei Adern leeren. Hastiges Drücken führt zu Herzrasen. Im Code heisst er weiter `strom` | Die Krake lebt, ein Generator passt nicht zu ihr |
| Form zeigt Handgriff | Erhabener Knopf: tippen. Leerer Ring: halten. Rillen und Umriss: ziehen. Gebogene Pfeile: drehen. Ring zum Herz: im Takt. Belag: wischen. Jede Aufgabe hat nur einen Handgriff | Zweiter Spieltest: unklar, was man drücken, halten oder ziehen muss. Verworfen: alles auf zwei Handgriffe kürzen, die Vielfalt soll bleiben |
| Hilfe bei Fehlversuchen | Das Element wackelt, ab dem zweiten Mal macht eine Hand es mit dem passenden Wort vor, ab dem vierten wird es leichter (`handy/hilfe.js`). Nur auf dem eigenen Handy, bis zum Platzwechsel | Rückmeldung soll sich nicht mit der für andere überlappen |
| Steuer | Der goldene Griff am Rad ist die Schwimmrichtung, ein Hebel regelt das Tempo in drei Stufen. Zu zweit teilt man sich Rad und Hebel | Rad für links und rechts plus Tiefenregler verstand niemand |
| Wozu und Wirkung | Jede Nebenaufgabe nennt oben am Handy zuerst ihren Zweck, am Schluss ihre Wirkung | Der Sinn der Aufgaben war unklar |
| Zielpfeil am Steuer | Zeigt gerade zum nächsten Ziel, nicht um Wände herum | Sonst bräuchte das Steuer kein Sonar. Kommt das Boot 24 s nicht weiter, zeigt er eine Weile genau den Weg |
| «Dorthin!» | Tippen auf das Sonar setzt eine Richtungsansage, die alle am Fernseher sehen | Computer-Mitspieler hören nicht zu. Hilft auch in lauten Runden |
| Rückkehr | Kennung im Handy, der Server macht daraus eine Kurzform | Gleiche Figur auch nach einem Neustart des Servers |
| Dauer der Levels | Drei zusätzliche Aufgaben: Fels wegstossen, Dinge sammeln, stillhalten. Strecken 16 % länger, Rammer brauchen zwei Stösse | Die Levels waren mit 5 Minuten zu kurz. Mehr gemeinsames Tun statt langsamerer Fahrt |
| Halt bei Aufträgen | Die Krake hält sich am Einsatzort selbst fest | Zu zweit trieb die Strömung das Boot weg, sobald niemand am Steuer sass |
| Auftrag beim Befreien | Er wandert zwischen Licht und Arm, je nachdem, wer gerade gebraucht wird | Zu zweit blieb der Arm sonst leer |
| Sanfter Einstieg | Level 1 wartet auf die Crew: Ziel zeigen, alle probieren, dann eine Station nach der anderen (`spiel/einstieg.js`). Nach 45 s geht es von selbst weiter. Müdigkeit ab dem ersten, Nebenaufgaben ab dem zweiten Leuchtfeuer. Wer vor dem ersten Leuchtfeuer neu lädt, beginnt den Einstieg von vorn | Erster Spieltest: zu viel gleichzeitig, das Warum fehlte. Verworfen: nur weniger Meldungen (erklärt nichts), Üben im Warteraum (zeigt das Zusammenspiel nicht) |
| Eine Hauptsache | Der Fernseher zeigt Gefahr, Auftrag oder Meldung, nie zwei davon, und höchstens eine Sprechblase (`hauptsache` in `spiel/ansicht.js`) | Wer neu ist, kann noch nicht filtern |
| Ruf ans Handy | Goldener Rand, Aufleuchten und ein eigener Ton je Station, nur für Personen, die gebraucht werden. Einmal Wiederholung nach 8 s. Vibration nur auf Android | Safari am iPhone kennt keine Vibration für Webseiten |
| «Ruf» statt «Ping» | Auf den Bildschirmen heisst es Ruf und Echo, im Code weiter `ping` | Niemand verstand das Wort |
| Einführung | Vier Bilder im Warteraum, dann der sanfte Einstieg im ersten Level. Am Handy zeigt eine Hand jede Bewegung, bis sie einmal gelungen ist. Das «?» erklärt die Station | Lernen beim Tun, niemand liest eine Anleitung |
| Wach bleiben | Ein vorgefertigtes Video von 12 s mit unhörbarem Ton liegt bei, statt es auf dem Handy aufzunehmen | Startet beim Beitritt sofort. Ob das iPhone damit wach bleibt, prüft der Nutzer |
| Ein Raum je Server | Ein Server führt genau ein Spiel | Es steht ein Fernseher im Wohnzimmer |
| Eigene Klänge | Landen in `ton/eigen/`, das Git nicht kennt. Platzhalter liegen in `ton/klang/` | So gelangt keine Aufnahme aus Versehen ins öffentliche Repo |
| Platzhalterklänge | Berechnet aus Sinus und Rauschen, ohne fremde Quellen | Keine Rechtefragen |
| Zweiter Bildschirm | Eine zweite Fernsehseite übernimmt nur nach einem Klick | Sonst verdrängt ein versehentlich geöffneter Tab das laufende Spiel |
| Sichern | Ein Leuchtfeuer sichert erst, wenn kein Auftrag läuft | Ein halb gesicherter Auftrag war nach dem Zurücksetzen unlösbar |
| Roter Faden | Weil die nahen Bojen leer bleiben, holen die Schemen eine weit entfernte für Zwielicht, kommen nicht mehr heim und gehen dem Schwinden der Funken Siedlung um Siedlung auf den Grund (`spiel/geschichte.js`). Vom Schlafenden erfährt man erst unten | Vierter Spieltest: Wer sind wir, wozu das Licht, warum die Reise? Ein kleines Ziel zu Beginn trägt, das grosse wächst daraus. Ersetzt den Auftrag, von Anfang an das uralte Wesen zu wecken |
| Filme statt Kapitelbilder | Vor Level 2 bis 4 je rund 20 s: was erreicht ist, dann hinab zum nächsten Ziel. Eine Kamera ohne Schnitt, überspringen nur gemeinsam | Dritter Spieltest: Die Geschichte war nicht klar. Bewegung erklärt mehr als Bildtafeln, niemand muss blättern |
| Erste Begegnungen | Tiefe, Quallen, Schlafende und Strömung erklärt der Fernseher je einmal pro Reise, nur in ruhigen Momenten ohne Auftrag | Wissen dann, wenn man es sieht |
| Einbauen | Nach der Abstimmung tun im Hafen alle zwei Handgriffe je Ausbau (`spiel/bauen.js`). Jede Person hat ihren Teil, nach 14 s dürfen Fertige aushelfen, nach 50 s geht es von selbst weiter | Wunsch des Nutzers: gemeinsam entscheiden und gemeinsam bauen, ohne dass jemand die anderen blockiert |
| Level 1 kürzer | Das Einsammeln der Laternen entfällt, die Strecke ist 14 % kürzer, die Wartezeiten im Einstieg sind knapper. Zu zweit simuliert 26 % kürzer | Dritter Spieltest mit zwei Menschen: als Übungslevel zu lang |
| Fels in drei Schritten | Heranschwimmen, anleuchten, sprengen. Hauptsache und Pfeil wandern mit, am Fels stehen die nötigen Stösse, jeder Treffer sprengt Stücke ab. Niemand schwimmt mehr hindurch | Dritter Spieltest: Das Sprengen war nicht klar. Ohne Steuer trieb die Krake durch den Fels |
| Hebel am Herz | Drei Hebel mit vier Stellungen statt Knöpfe. Fehlt freie Kraft, sinkt der höchste andere sichtbar mit | Dritter Spieltest: Man sah nicht, dass Kraft nur verteilt wird |
| Regler am Licht | Breit und kurz bis schmal und tief, die Fläche bleibt gleich. Als beleuchtet zählt, was bis zur Mitte des weichen Rands liegt | Wunsch des Nutzers. Gleiche Fläche hält die Wahl offen, sonst wäre eine Stellung immer die beste |
| Doppeltipp für besetzte Plätze | Auch bei Computer-Mitspielern. Der erste Tipp fragt nach, eine offene Anfrage lässt sich zurückziehen, je Person gibt es nur eine | Dritter Spieltest: Man löste den Tausch aus Versehen aus |
| Vibration | Drei Muster, mindestens 5 s Abstand, Test auf der «?»-Karte (`spiel/beben.js`, `handy/hilfe.js`). Impulse unter 20 ms gibt es nicht mehr | Ein Android-Gerät blieb still, die Ursache ist unbekannt. Der Test zeigt, ob es am Browser liegt |
| Hilfen bei Liegengebliebenem | Nach 10 s ein Satz mit Grund und Handgriff, am Fernseher und bei einer Person (`spiel/anstoss.js`). Tiefster Rang unter den Hauptsachen | Dritter Spieltest: Der Sinn der kleinen Aufträge war nicht klar |
| Pflege statt Punkte | Sieben kleine Aufgaben und das Nähen, jede mit eigenem Handgriff. Gepflegt wirkt es eine Weile, liegen gelassen bremst es | Dritter Spieltest: mehr Minispiele, und der Sinn muss spürbar sein. Eine Wirkung im Spiel erklärt mehr als ein Text |
| Linse statt Auge | Die bestehende Aufgabe «Auge freiwischen» heisst «Linse putzen» | Der Nutzer nannte sie so, und es geht um das Licht der Laterne |
| Adern statt Rohre | Der Extrajob «Rohre» entfällt, das Entwirren der Adern ersetzt ihn | Zwei ähnliche Aufgaben am Herz hätten sich gestört |
| Grossereignisse in Schritten | Jäger, Riesenkrebs und Strudel sind Listen aus Schritten für einzelne Stationen, in zwei Anläufen. Zu zweit und zu dritt nacheinander, ab vier Personen zugleich | Zu zweit kann niemand vier Stationen halten. Dieselben Daten tragen beide Fälle |
| Folgeketten | Jede Kette besteht aus vorhandenen Aufgaben (Algen, Wunde, Linse), die schlimmer werden. Eine zur Zeit, jede Stufe lässt sich stoppen | Idee des Nutzers: Krebs verletzt, Wunde entzündet sich, Ungeziefer kommt. Neue Regeln muss dafür niemand lernen |
| Regie | Nach 25 s Ruhe zu zweit, 20 zu dritt, 16 ab vier Personen geschieht etwas Kleines. Sie wartet bei schwacher Hülle, offenen Problemen, Schlafenden und verirrter Crew | Dritter Spieltest: zu zweit an der unteren Grenze der Spannung |
| Eigene Stücke | Acht Stücke, jede Person wählt je Hafen eines von dreien. Der Kapitänshut schmückt den eigenen Hut, statt ihn zu ersetzen. Nicht im Crew-Code, Fehlendes wählt man beim Beitritt nach | Wunsch aus dem dritten Spieltest. Figuren erkennt man am Hut, und der Code soll vierstellig bleiben |
| Buch als Vorspann | Bewegte Bilder auf Buchseiten (`fernseher/buch.js`), das letzte Bild zeichnet dasselbe Level wie das Spiel danach. Die Anzeigen schieben sich erst nach dem Film herein | Vierter Spieltest: Der Schnitt vom Vorspann ins Level war zu schnell. Verworfen: Überblenden, es bleibt ein Bildwechsel |
| Seiten folgen der Stimme | Eine Seite dauert so lange wie ihre Aufnahme. Die Längen stehen zu Beginn des Films fest | Aufnahmen lassen sich tauschen, ohne Zeiten im Code anzupassen |
| Platzhalterstimme | `npm run ton` erzeugt sie mit der Computerstimme des Macs in `ton/stimme/`, nicht in Git. Ohne Stimme erscheinen Untertitel | Die Systemstimme gehört Apple und soll nicht ins öffentliche Repo |
| Hafengrund | Unter den Häusern am Start und Ziel ist der Boden immer sichtbar | Ausserhalb des Lichts bleibt Fels verborgen, die beleuchteten Häuser schienen zu schweben |
| Tentakel statt Greifarm | Der Platz heisst überall «Tentakel» | Es ist eines von Ambras eigenen Tentakeln, das die Crew selbst führt. Ein Greifarm klingt nach Maschine |
| Vorspann ohne Verluste | Kein Erlöschen, keine zurückgelassenen Hüte. Umwelt und Tiere zeigen, dass sich etwas verändert | Rückmeldung zum ersten Schnitt: zu düster, und der Hinweis auf die Umwelt trägt die spätere Geschichte |
| Erzählerstimme | Mit Qwen3-TTS geklont aus einer Probe des Nutzers, die vorher tiefer und brüchiger gerechnet wurde. Danach leicht gedehnt, mit längeren Pausen | Die Probe gefiel, klang aber zu jung. Eine Vorlage für alle Seiten hält die Stimme gleich |
