# Erzählerstimme «Tiefsee»

Eingaben für [Qwen3-TTS](https://huggingface.co/spaces/Qwen/Qwen3-TTS). Bis Aufnahmen da sind, spricht eine Computerstimme des Macs.

**Warum zwei Schritte:** «Voice Design» erfindet bei jedem Klick eine neue Stimme. Darum entsteht sie einmal, und «Voice Clone»
spricht damit alle übrigen Seiten.

**Schreibweise:** In den Texten steht absichtlich «ß», sonst spricht das Modell «gross» und «Strasse» leicht mit kurzem Vokal aus.

## Schritt 1: Stimme erfinden, Reiter «Voice Design»

**Language:** `German`

**Voice Description:**

```text
An older man in his late sixties, native German speaker with clear standard German pronunciation and no regional accent. Deep, warm, slightly husky baritone. He tells an old fairy tale to listeners sitting close to him: intimate, calm and unhurried, almost quiet, with a gentle smile in the voice. Slow pace, natural pauses after every sentence, soft falling sentence endings. A hint of mystery in dark passages, never dramatic, never theatrical, not like an announcer or an audiobook advert. Close, dry studio recording without music, reverb or background noise.
```

**Text to Synthesize** (zugleich Seite 1, speichern als `erzaehler-ort`):

```text
Es war einmal, tief unten im Meer, ein Hang, der war so groß, dass niemand je sein Ende gesehen hatte. Man nannte ihn die Neige. Aus ihrer Tiefe stiegen seit jeher leuchtende Funken auf, und niemand wusste, woher sie kamen. Ganz oben am Rand aber lag eine kleine Stadt mit spitzen Dächern. Sie hieß Zwielicht.
```

So oft wiederholen, bis die Stimme gefällt. Diese eine Aufnahme ist die Vorlage für alles Weitere.

## Schritt 2: Übrige Seiten sprechen, Reiter «Voice Clone (Base)»

| Feld | Eingabe |
|---|---|
| Referenz-Audio | die Aufnahme `erzaehler-ort` aus Schritt 1 |
| Referenz-Text | genau der Text aus Schritt 1 |
| «Use x-vector only» | aus |
| Language | `German` |
| Modellgrösse | `1.7B` |
| Zieltext | je einer der folgenden Texte |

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
Nur eine Boje war noch voll. Die Strömung hatte sie losgerissen und weit hinters Riff getragen. Ihre Glut würde die Laterne noch lange leuchten lassen. Jemand musste sie holen.
```

### Seite `erzaehler-crew`

```text
Da traten ein paar Mutige vor und stiegen in Ambras Bauch. Und dort gab es für alle etwas zu tun.
```

### Seite `erzaehler-herz`

```text
Am Herzen gibt man ihr den Takt, ruhig und gleichmäßig. Das schenkt ihr Kraft, und die teilt man ein.
```

### Seite `erzaehler-steuer`

```text
Am Steuer zeigt man ihren Armen, wohin die Reise geht, und wie schnell.
```

### Seite `erzaehler-licht`

```text
Am Licht lenkt man den Strahl der Lampe. Wohin er nicht reicht, hilft das Sonar: Man schickt einen Ruf ins Dunkel, und wo er auf Felsen oder Tiere trifft, kommt ein Echo zurück. So sieht man für einen Augenblick, was sich dort verbirgt.
```

### Seite `erzaehler-arm`

```text
Einen von Ambras Tentakeln darf man selbst führen. Damit greift man, was draußen im Wasser treibt, und holt es an Bord.
```

### Seite `erzaehler-schall`

```text
Doch nicht alles im Meer ist freundlich. Manches hat Hunger, und manches versperrt den Weg. Dagegen hilft der Schall: Ein kräftiger Stoß vertreibt Angreifer und sprengt Felsen aus dem Weg.
```

### Seite `erzaehler-aufbruch`

```text
In Ambras Bauch begann jemand, den Takt zu schlagen. Einmal. Zweimal. Da öffnete die alte Krake die Augen, ließ den Hafen los, und schwamm hinaus ins Dunkel.
```

## Schritt 3: Ins Spiel übernehmen

Dateien unter ihrem Namen in `audio/` ablegen, etwa `audio/erzaehler-volk.wav`, dann `npm run ton`. Das Buch richtet sich
danach nach der Länge der Aufnahmen: Eine Seite blättert erst um, wenn sie fertig gesprochen ist.
