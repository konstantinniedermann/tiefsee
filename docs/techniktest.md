# Techniktest: Anleitung für zu Hause

Wegwerfprogramm mit einfachen Formen. Es zeigt, ob Verbindung, Verzögerung und Zusammenspiel taugen. Der Look ist kein
Thema. Zeitbedarf: rund 30 Minuten allein zum Messen, danach rund 30 Minuten Spielen mit mindestens 4 Personen.

**Du brauchst:** Mac mini (Server), Laptop, HDMI-Kabel, Fernseher mit Apple TV, mindestens ein iPhone und wenn möglich
ein Android-Handy. Alle Geräte sind im **selben WLAN**, nicht im Gastnetz.

## 1. Starten

1. Auf dem Mac mini im Terminal:
   ```
   cd ~/projekte/hobby/tiefsee/techniktest && npm start
   ```
   Fragt macOS, ob `node` eingehende Verbindungen annehmen darf: **Erlauben**. Das Fenster offen lassen, beenden mit
   Ctrl+C.
2. Es erscheinen drei Adressen. Am Laptop die Adresse bei **Fernseher** öffnen.
3. Laptop per HDMI an den Fernseher, Bildschirm **synchronisieren** (nicht erweitern). Taste **F** für Vollbild.
   Netzteil anschliessen: Schaltet der Laptop seinen Bildschirm ab, steht das Spiel. Auf einem Mac hilft zusätzlich
   `caffeinate -d` in einem Terminalfenster, das offen bleibt.
4. Mit dem Handy den QR-Code scannen. Dein Zeichen erscheint am Fernseher.

**Fehlen Mitspielende?** Auf dem Mac mini in einem zweiten Terminal im selben Ordner: `node bots.mjs --n 3`. Die Zahl
bestimmt, wie viele simulierte Personen mitspielen.

## 2. Messen, allein

### A. Verzögerung

1. Am Handy oben rechts auf **ⓘ**, dann **Verzögerung messen**. Beide Werte notieren.
2. Am Laptop Taste **U**: Eine grosse Uhr läuft, auf Laptop und Fernseher gleichzeitig.
3. Mit einem Handy **5 Fotos** machen, auf denen beide Bildschirme zu sehen sind. Die Differenz der Zahlen ist die
   Verzögerung des Fernsehers in Millisekunden. Verwischte Fotos weglassen.
4. Dasselbe über **AirPlay** statt HDMI wiederholen (Bildschirm synchronisieren).
5. Handywert und Fotowert zusammenzählen. Am Fernseher den Spielmodus einschalten, falls vorhanden, und vergleichen.

Die Messung gilt für einzelne Tipps. Beim **Ziehen** am Steuer, am Licht oder beim Zielen sendet das Handy höchstens viermal
pro Sekunde, das kann bis zu 250 ms dazugeben. Fühlt sich nur das Ziehen träge an, liegt es daran und nicht am WLAN.

### B. Wachbleiben

1. Handy vom Strom nehmen, automatische Sperre auf den üblichen Wert lassen.
2. Unter **ⓘ** auf **Wachtest ohne Hilfe starten** tippen, das Handy 10 Minuten liegen lassen, nicht berühren.
3. Danach **Video vorbereiten** tippen, 8 Sekunden warten, dann **Wachtest mit Video starten**. Das farbige Feld muss
   sichtbar bleiben, daneben keine Musik abspielen.
4. Das Protokoll darunter zeigt, ob und wann das Handy eingeschlafen ist.

### C. Aussteigen und zurückkommen

Während einer laufenden Runde, je Handy insgesamt 10 Mal, gemischt:
- Handy sperren, 10 Sekunden warten, entsperren.
- In eine andere App wechseln und zurück.
- WLAN aus, 20 Sekunden warten, wieder ein.

Danach muss das Spiel ohne Zutun weitergehen, mit demselben Zeichen. Unter **ⓘ** steht die Dauer der letzten Rückkehr,
gemessen ab dem Entsperren oder ab dem Moment, in dem das Handy das WLAN wieder meldet.
Nach mehr als 15 Sekunden kann die Station neu vergeben sein, das ist gewollt.

### D. Zehn Verbindungen

Mit `node bots.mjs --n 9` und deinem Handy 10 Minuten laufen lassen, Runden mit der Leertaste neu starten. Ruckelt etwas?
Unten rechts am Fernseher steht die Zahl der Nachrichten pro Minute.

### E. Testbild

Am Laptop die Adresse bei **Testbild** öffnen, über AirPlay und über HDMI, bei Abendlicht. Zeigen **A** oder **D** Streifen oder
Klötzchen? Sind die Kanten bei **B** und **C** sauber? Am besten je ein Foto.

## 3. Spielen, mit mindestens 4 Personen

**Nichts erklären.** Nur sagen: «Bringt das U-Boot nach rechts ins Ziel.» Beobachten, was passiert. Mindestens drei
Runden spielen, eine dauert 3 bis 4 Minuten. Leertaste startet, **R** beginnt neu.

| Station | Was man tut |
|---|---|
| ⚙️ Maschine | Kurbel drehen, zwei von drei Kabeln stecken |
| 🧭 Steuer | Griff ziehen, er bleibt stehen |
| 🔦 Licht | Kegel ziehen, 📡 zeigt Umrisse |
| 🦾 Greifarm | Zielen, Schallstoss oder Greifen. Braucht Strom und Licht auf dem Ziel |
| 💧 Pumpe | Auf und ab ziehen |

Unten am Handy tippt man auf eine Station, um zu wechseln. Figuren werden im Test absichtlich schon nach 45 Sekunden müde.

**Danach alle fragen:**
1. Wollt ihr noch eine Runde? (Die wichtigste Frage.)
2. Wann hattest du nichts zu tun?
3. Wann musstest du mit jemandem reden?
4. Hast du verstanden, was du tun sollst, und wie schnell?
5. Müde werden und wechseln: lustig oder lästig?
6. Wohin hast du geschaut, mehr aufs Handy oder auf den Fernseher?

## 4. Ergebnisse eintragen

| Prüfung | Genügt, wenn | Dein Ergebnis |
|---|---|---|
| Verzögerung HDMI (Handy + Foto) | meist unter 150 ms, fast immer unter 250 ms | |
| Verzögerung AirPlay (Handy + Foto) | fast immer unter 250 ms | |
| Wach ohne Hilfe, je Handy | 10 Minuten | |
| Wach mit Video, je Handy | 10 Minuten | |
| Rückkehr | 10 von 10 Mal, höchstens 5 Sekunden | |
| Zehn Verbindungen | 10 Minuten ohne Abbruch | |
| Testbild AirPlay | Kanten sauber, Verläufe ohne störende Streifen | |
| In der Gefahr wird geredet | alle | |
| Spürbares Warten | niemand | |
| Noch eine Runde? | die Mehrheit | |

Was folgt, wenn etwas nicht genügt, steht in `docs/spec.md`, Abschnitt 11. Ausgewertet wird spätestens in Session 3.

## 5. Wenn etwas klemmt

- **Handy findet die Seite nicht:** anderes WLAN, Gastnetz oder die Firewall-Frage auf dem Mac mini wurde abgelehnt. Manche
  Router trennen Geräte voneinander («Client-Isolation»).
- **«Warte auf den Fernseher»:** Die Fernsehseite am Laptop ist geschlossen.
- **Alles steht still, ohne Meldung:** Die Fernsehseite ist im Hintergrund. Sie muss sichtbar bleiben.
- **Adresse belegt:** mit `PORT=8200 npm start` starten. Simulierte Mitspielende dann mit
  `node bots.mjs --n 3 --url ws://127.0.0.1:8200/ws`.
- **Kein Ton:** Der Ton kommt vom Laptop und erst nach dem ersten Tastendruck.

**Bekannte Vereinfachungen:** keine Levels, kein Ausbau, kein Notaufstieg. Doppelplätze teilen sich noch dieselbe
Bedienung. Der Server ist nur für das eigene WLAN gedacht.
