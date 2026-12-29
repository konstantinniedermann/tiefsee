# Tiefsee

Ein Koop-Spiel für 2 bis 10 Personen auf dem Sofa. Der Fernseher zeigt eine Riesenkrake, in deren Bauch die Crew lebt. Jedes Handy
ist eine Station: Steuer, Licht und Sonar, Herz, Greifarm. Jede Person weiss etwas anderes, also müsst ihr reden.

## Starten

Braucht Node 22 oder neuer. Fernseher und Handys müssen im selben WLAN sein.

```sh
npm install
npm start
```

Das Terminal zeigt die Adresse für den Fernseher. Dort erscheint ein QR-Code für die Handys. Computer-Mitspieler kommen im
Warteraum mit **+** dazu, damit geht es auch allein.

- **T** am Laptop öffnet das Testmenü: Levels und Leuchtfeuer anspringen, Ausbauten, Gefahren, Zeitraffer, klare Schrift, Ton aus.
- **F** schaltet auf Vollbild.
- Der Stand wird an jedem Leuchtfeuer gesichert. Der Crew-Code aus dem Hafen setzt die Reise auf jedem Gerät fort.

## Eigene Klänge

Das Spiel bringt einfache Platzhalter mit. Eigene Aufnahmen kommen als `audio/<name>.wav` oder `.mp3` dazu, die Namen stehen in
[docs/audio.md](docs/audio.md). Danach `npm run ton` (nur auf dem Mac, nutzt `afconvert`). Eigene Aufnahmen bleiben ausserhalb von Git.

Der Vorspann ist vertont. `npm run ton` legt dafür eine Computerstimme an, eigene Aufnahmen entstehen nach
[docs/erzaehler.md](docs/erzaehler.md). Ohne Stimme erscheinen Untertitel, `U` schaltet sie um. Die Leertaste am Fernsehgerät ist die Pause.

## Aufgabe → Pfade

| Aufgabe | Pfade |
|---|---|
| Regeln, Balance, Levels | `spiel/`, Zahlen in `spiel/werte.js`, Orte in `spiel/levels/` |
| Geschichte, Vorspann und Filme, erste Begegnungen | `spiel/geschichte.js`, Bilder in `fernseher/geschichte.js` |
| Grossereignisse, Folgeketten, Regie | `spiel/gross.js`, `spiel/kette.js`, `spiel/regie.js`, Bilder in `zeichnen/gross.js` |
| Eigene Stücke je Person | `spiel/stuecke.js`, gezeichnet in `zeichnen/figur.js` |
| Einbauen im Hafen | `spiel/bauen.js`, Handgriffe in `handy/bauen.js` |
| Pflege und kleine Aufgaben | `spiel/pflege.js`, Wirkung in `spiel/wohl.js`, Handgriffe in `handy/pflege.js` |
| Computer-Mitspieler | `bots/` |
| Bild am Fernseher | `fernseher/`, Figuren und Wesen in `zeichnen/` |
| Handystationen | `handy/instrumente.js`, Beitritt und Verbindung in `handy/haupt.js` |
| Wer sieht was | `spiel/ansicht.js` |
| Verbindung | `server/server.js`, `fernseher/leitung.js` |
| Ton | `ton/` |

```mermaid
flowchart LR
  H[Handys] <-->|Handlungen, Ansicht| S[Server]
  S <--> F[Fernseher, führt das Spiel]
  F --> B[Computer-Mitspieler]
```

## Prüfen

`npm run abnahme` prüft Typen, Stil, Regeln, Verbindung, Ton und einen Durchlauf im Browser. Dafür braucht es einmalig den
Testbrowser von Playwright (Chromium). Die ganze Reise am Stück spielt `node test/ganze-reise.js`.

## Mehr

[Stand](docs/stand.md) · [Spielidee](docs/spec.md) · [Stil](docs/stil.md) · [Entscheidungen](docs/entscheidungen.md)

Schriften: Grenze Gotisch und Grandstander, beide unter der SIL Open Font License (`schrift/`).
