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

Alle Ergebnisse landen von selbst in einer Datei auf dem Mac mini (`techniktest/protokolle/`). Du musst nichts abschreiben.
Sag Claude danach nur: «Der Test ist gemacht.»

### A. Geführter Test, etwa 4 Minuten

Laptop am Fernseher, Bildschirm synchronisiert, beide Bildschirme im Blick. Am Handy **ⓘ** und dann **Geführter Test**. Er führt
durch vier Schritte:
1. **Leitung:** misst von selbst, nichts tun.
2. **Takt:** erst zum Laptop, dann zum Fernseher im Takt tippen. Der Unterschied ist die Verzögerung des Fernsehers.
3. **Licht A und B:** zwei Arten, wie der Scheinwerfer folgt, ohne Angabe, welche welche ist. Ehrlich antworten.
4. **Rückkehr:** das Handy dreimal sperren und entsperren.

Danach **einmal mit AirPlay wiederholen**.

### B. Wachbleiben, freiwillig, zweimal 10 Minuten

1. Handy vom Strom nehmen, automatische Sperre auf den üblichen Wert lassen.
2. Unter **ⓘ** auf **Wachtest ohne Hilfe starten** tippen, das Handy 10 Minuten nicht berühren.
3. Danach **Video vorbereiten**, 8 Sekunden warten, **Wachtest mit Video starten**. Das farbige Feld muss sichtbar bleiben.

### C. Eine Runde mit simulierter Crew

Auf dem Mac mini in einem zweiten Terminal im selben Ordner `node bots.mjs --n 3`, dann am Laptop **Start**. Spiele eine Runde und
wechsle durch alle Stationen, vor allem **Licht** und **Greifarm**. Am Schluss stellt das Handy vier kurze Fragen.

### D. Testbild

Am Laptop die Adresse bei **Testbild** öffnen, über AirPlay und über HDMI, bei Abendlicht. Zeigen **A** oder **D** Streifen oder
Klötzchen? Sind die Kanten bei **B** und **C** sauber? Das ist das Einzige, was du mir selbst schreiben musst.

### Beenden

Am Laptop **Beenden** (oder Taste **Q**), dann das Fenster schliessen. Auf dem Mac mini im Terminal Ctrl+C. Auch wenn du
das Fenster einfach schliesst, ist fast alles gespeichert.

## 3. Spielen, mit mindestens 4 Personen

**Nichts erklären.** Nur sagen: «Bringt das U-Boot nach rechts ins Ziel.» Beobachten, was passiert. Mindestens drei
Runden spielen, eine dauert 3 bis 4 Minuten. **Start** beginnt, **Neustart** unten links bricht ab.

| Station | Was man tut |
|---|---|
| ⚙️ Maschine | Kurbel drehen, zwei von drei Kabeln stecken |
| 🧭 Steuer | Griff ziehen, er bleibt stehen |
| 🔦 Licht | Kegel ziehen, 📡 zeigt Umrisse |
| 🦾 Greifarm | Zielen, laden, kurbeln. Braucht Strom und Licht auf dem Ziel |
| 💧 Pumpe | Auf und ab ziehen |

Unten am Handy tippt man auf eine Station, um zu wechseln. Figuren werden im Test absichtlich schon nach 45 Sekunden müde.

Der Greifarm arbeitet in Schritten: zielen, Schallstoss oder Greifen wählen, kurbeln, dann folgt die Wirkung am Fernseher.

Nach jeder Runde stellt jedes Handy vier Fragen. **Zusätzlich beobachten:** Wird in der Gefahr geredet? Versteht man die
Stationen ohne Erklärung? Schauen alle nur aufs Handy?

## 4. Was genügen muss

| Prüfung | Genügt, wenn | Kommt aus |
|---|---|---|
| Verzögerung HDMI, Leitung plus Bild | meist unter 150 ms, fast immer unter 250 ms | Protokoll |
| Verzögerung AirPlay, Leitung plus Bild | fast immer unter 250 ms | Protokoll |
| Träges Licht | Verzögerung nicht bemerkt und nicht schlechter als direkt | Protokoll |
| Wach ohne Hilfe oder mit Video | 10 Minuten | Protokoll |
| Rückkehr | jedes Mal, höchstens 5 Sekunden | Protokoll |
| Testbild AirPlay | Kanten sauber, Verläufe ohne störende Streifen | du |
| In der Gefahr wird geredet | alle | du |
| Noch eine Runde? | die Mehrheit | Protokoll |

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
