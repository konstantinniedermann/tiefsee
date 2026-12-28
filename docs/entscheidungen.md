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
| Roter Faden | Alles Licht im Meer kommt von einem uralten Wesen. Es schläft, das Meer wird dunkel, die Crew weckt es. Boje, Wegweiser, Horn und Graben sind vier Schritte dorthin (`spiel/geschichte.js`) | Zweiter Spieltest: Missionsziel, Tiefe, Strömung und Wesen blieben unklar. Die Geschichte erklärt sie, statt Regeln aufzuzählen |
| Kapitel | Zwei bis drei Papierbilder vor jedem Level. Das Spiel wartet, bis alle am Handy «Weiter» tippen, höchstens 7,5 s je Bild | Niemand muss lesen und spielen zugleich |
| Erste Begegnungen | Tiefe, Quallen, Schlafende und Strömung erklärt der Fernseher je einmal pro Reise, nur in ruhigen Momenten ohne Auftrag | Wissen dann, wenn man es sieht |
| Einbauen | Nach der Abstimmung tun im Hafen alle zwei Handgriffe je Ausbau (`spiel/bauen.js`). Jede Person hat ihren Teil, nach 14 s dürfen Fertige aushelfen, nach 50 s geht es von selbst weiter | Wunsch des Nutzers: gemeinsam entscheiden und gemeinsam bauen, ohne dass jemand die anderen blockiert |
