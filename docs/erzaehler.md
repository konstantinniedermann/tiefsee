# Erzählerstimme «Tiefsee»

Eingaben für [Qwen3-TTS](https://huggingface.co/spaces/Qwen/Qwen3-TTS). Bis Aufnahmen da sind, spricht eine Computerstimme des Macs.

**Warum zwei Schritte:** «Voice Design» erfindet bei jedem Klick eine neue Stimme. Darum entsteht sie einmal, und «Voice Clone»
spricht damit alle übrigen Seiten.

**Schreibweise:** In den Texten steht absichtlich «ß», sonst spricht das Modell «gross» und «vergass» leicht mit kurzem Vokal aus.

## Schritt 1: Stimme erfinden, Reiter «Voice Design»

**Language:** `German`

**Voice Description:**

```text
An older man in his late sixties, native German speaker with clear standard German pronunciation and no regional accent. Deep, warm, slightly husky baritone. He tells an old fairy tale to listeners sitting close to him: intimate, calm and unhurried, almost quiet, with a gentle smile in the voice. Slow pace, natural pauses after every sentence, soft falling sentence endings. A hint of mystery in dark passages, never dramatic, never theatrical, not like an announcer or an audiobook advert. Close, dry studio recording without music, reverb or background noise.
```

**Text to Synthesize** (zugleich Seite 1, speichern als `erzaehler-ort`):

```text
Es war einmal, tief unten im Meer, ein Hang, der war so groß, dass niemand je sein Ende gesehen hatte. Man nannte ihn die Neige. Je tiefer man kam, desto dunkler wurde es. Und ganz oben am Rand stand eine kleine Stadt mit spitzen Dächern. Sie hieß Zwielicht.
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

### Seite `erzaehler-volk`

```text
Dort lebte das Volk der Schemen. Schemen sind lebendige Schatten, und jeder trägt einen Hut, den kein anderer hat. Ein Schatten aber braucht Licht. Nicht zum Sehen, sondern zum Dasein. Wo es ausgeht, wird ein Schemen erst blass, dann dünn wie Rauch. Und am Ende bleibt nur der Hut.
```

### Seite `erzaehler-funken`

```text
Ihr Licht kam aus der Tiefe. Von dort stiegen Funken auf, seit jeher, und niemand wusste, woher. Die Schemen fingen sie draußen am Riff in Bojen ein. War eine Boje voll, holten sie sie heim und gaben die Glut in die große Lampe über der Stadt.
```

### Seite `erzaehler-ambra`

```text
Hinaus ans Riff kam nur, wer mit Ambra reiste. Ambra war eine uralte Krake, und in ihrem Bauch brannte ein warmes Licht. Dort war ein Schemen sicher, mitten im Dunkeln. Doch auch Ambra brauchte die Schemen. Denn ihr altes Herz vergaß zu schlagen, wenn ihm niemand den Takt gab. So konnte keiner ohne den anderen sein.
```

### Seite `erzaehler-schwund`

```text
Lange ging das gut. Doch in letzter Zeit stiegen immer weniger Funken auf. Boje um Boje blieb leer. Die Lampe wurde schwächer, und in den äußersten Gassen fand man am Morgen die ersten Hüte.
```

### Seite `erzaehler-boje`

```text
Nur eine Boje war noch voll. Die Strömung hatte sie losgerissen und weit hinters Riff getragen. Holte sie niemand, dann ging in Zwielicht das Licht aus.
```

### Seite `erzaehler-crew`

```text
Da traten ein paar Mutige vor und stiegen in Ambras Bauch. Denn eine Krake lenkt man nicht. Man hilft ihr.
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
Am Licht dreht man ihre Laterne. Und wo es ganz dunkel ist, ruft man hinaus und hört, was das Echo erzählt.
```

### Seite `erzaehler-arm`

```text
Und am Greifarm holt man, was man braucht. Kommt etwas zu nahe, verjagt es ein Stoß aus Schall.
```

### Seite `erzaehler-wechsel`

```text
Wer müde wird, tauscht den Platz. Und wer etwas sieht, der sagt es laut. Denn keiner von ihnen sieht alles.
```

### Seite `erzaehler-aufbruch`

```text
In Ambras Bauch begann jemand, den Takt zu schlagen. Einmal. Zweimal. Da öffnete die alte Krake die Augen, ließ den Hafen los, und schwamm hinaus ins Dunkel.
```

## Schritt 3: Ins Spiel übernehmen

Dateien unter ihrem Namen in `audio/` ablegen, etwa `audio/erzaehler-volk.wav`, dann `npm run ton`. Das Buch richtet sich
danach nach der Länge der Aufnahmen: Eine Seite blättert erst um, wenn sie fertig gesprochen ist.
