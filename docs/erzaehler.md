# Erzählerstimme «Tiefsee»

Die Stimme entsteht lokal im Nachbarprojekt `../erzaehler` mit Qwen3-TTS. Vorlage ist dort `proben/probe_3.wav`, etwas älter gemacht
(`tiefsee/stimme.wav`).

| Schritt | Befehl oder Ort |
|---|---|
| Seiten sprechen | im Projekt `erzaehler`: `uv run tiefsee/seiten.py`, einzelne Seiten mit Namen dahinter, etwa `uv run tiefsee/seiten.py volk boje` |
| Stimme wechseln | andere Vorlage nach `erzaehler/tiefsee/stimme.wav`, ihr Wortlaut nach `stimme.txt` |
| Aufnahmen | landen als `audio/erzaehler-<seite>.wav` in diesem Projekt, nicht in Git |
| Ins Spiel übernehmen | hier `npm run ton`, danach richten sich Seiten und Musik nach der Länge der Aufnahmen |

**Texte:** Die Blöcke unten sind die Vorlage für die Stimme. Sie entsprechen `spiel/geschichte.js`, aber mit «ß», sonst werden Vokale
leicht zu kurz gesprochen. Wer einen Text ändert, ändert beide Stellen.

### Seite `erzaehler-ort`

```text
Es war einmal, tief unten im Meer, ein Hang, der war so groß, dass niemand je sein Ende gesehen hatte. Man nannte ihn die Neige. Aus ihrer Tiefe stiegen seit jeher leuchtende Funken auf, und niemand wusste, woher sie kamen. Ganz oben am Rand aber lag eine kleine Stadt mit spitzen Dächern. Sie hieß Zwielicht.
```

### Seite `erzaehler-funken`

```text
Dort fing man die Funken ein, draußen am Riff, in großen Bojen. War eine Boje voll, kam ihre Glut in die Laterne hoch über der Stadt. Die bündelte das Licht und bewahrte es auf, für alle Straßen und alle Stuben.
```

### Seite `erzaehler-volk`

```text
In Zwielicht lebte das Volk der Schemen. Schemen sind lebendige Schatten. Und weil es ohne Licht keinen Schatten gibt, hüteten sie jeden Funken wie einen Schatz.
```

### Seite `erzaehler-ambra`

```text
Doch die Bojen lagen weit draußen im Dunkeln, und allein kam niemand hin. Dafür gab es Ambra. Sie war eine uralte Krake, und in ihrem Bauch brannte ein warmes Licht. Die Schemen stiegen ein, gaben ihrem alten Herzen den Takt und leuchteten ihr den Weg. Und Ambra schwamm hinaus und holte mit ihren langen Armen die Bojen ein. Nur gemeinsam brachten sie das Licht nach Hause.
```

### Seite `erzaehler-schwund`

```text
Lange ging das gut. Doch in letzter Zeit stiegen immer weniger Funken auf. Manche Boje blieb leer. Die Leuchtfische zogen fort, und am Riff verloren die Korallen ihre Farbe. Etwas hatte sich verändert, tief unten im Meer. Und in Zwielicht begann man, sich Sorgen zu machen.
```

### Seite `erzaehler-boje`

```text
Weil die Bojen nahe am Riff immer öfter leer blieben, musste man nun auch die weit entfernten einholen. Eine von ihnen trieb tief hinter dem Riff in der Strömung, so weit draußen, wie schon lange niemand mehr gewesen war.
```

### Seite `erzaehler-crew`

```text
Da traten ein paar Mutige vor und stiegen in Ambras Bauch. Und dort gab es für alle etwas zu tun.
```

### Seite `erzaehler-herz`

```text
Am Herzen gibt man ihr den Takt, ruhig und gleichmäßig. Das schenkt ihr Kraft, und diese Kraft verteilt man.
```

### Seite `erzaehler-steuer`

```text
Am Steuer zeigt man ihren Armen, wohin die Reise geht.
```

### Seite `erzaehler-licht`

```text
Am Licht lenkt man die Lampe und nutzt das Sonar, um sich im Dunkeln zurechtzufinden.
```

### Seite `erzaehler-arm`

```text
Ambra überlässt den Schemen die Steuerung eines ihrer Tentakel. Damit greift man, was draußen im Wasser treibt, und holt es an Bord.
```

### Seite `erzaehler-schall`

```text
Doch nicht alles im Meer ist freundlich. Manches hat Hunger, und manches versperrt den Weg. Dagegen hilft der Schall: Ein kräftiger Stoß vertreibt Angreifer und sprengt Felsen aus dem Weg.
```

### Seite `erzaehler-aufbruch`

```text
In Ambras Bauch begann jemand, den Takt zu schlagen. Einmal. Zweimal. Da öffnete die alte Krake die Augen, ließ den Hafen los, und schwamm hinaus ins Dunkel.
```
