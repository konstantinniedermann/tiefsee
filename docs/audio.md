# Audio «Tiefsee»

Status: **vom Nutzer freigegeben am 27.12.2026.** [N] hat der Nutzer ausdrücklich so entschieden. Der Nutzer erzeugt die Dateien mit einem Werkzeug seiner Wahl. Das Spiel wird
unabhängig davon mit Platzhaltern unter denselben Namen gebaut.

## 1. Klangwelt

**Leise und im Hintergrund, geheimnisvoll** [N]. Teils New Age, teils Neue Klassik [N].

| Farbe | Klänge | Wo |
|---|---|---|
| New Age | Klangschalen, Glasharmonika, atmende Flächen, viel Hall | Tiefe, Erkunden, Sonar, Leuchtfeuer |
| Neue Klassik | Filzklavier, gedämpfte Streicher, Cello | Spannung, Gefahr, Finale, Schluss |
| Schattentheater | Spieluhr, Papier, Holz, sehr sparsam | Titel, Hafen, Szenenwechsel |

- **Ein Motiv** verbindet alles: D F A G E. Es erscheint im Titel, kehrt gross im Finale und hell am Schluss wieder.
- Die Krake ist ein Lebewesen: Herzschlag, Atem und Rufe statt Motor und Alarm.
- Spannung entsteht durch Harmonie und Stille, nicht durch Lautstärke. Kein Horror, das Spiel ist ab 8 Jahren.
- Die Crew soll reden. Alles, was dauernd läuft, bleibt deutlich unter normaler Gesprächslautstärke.

## 2. Vorgaben für alle Dateien

| Punkt | Vorgabe |
|---|---|
| Ablage und Format | `audio/<name>.wav`, 48 kHz. Ist nur MP3 möglich, dann in höchster Qualität |
| Kanäle | Musik und Umgebung stereo, alles andere mono |
| Auswahl | je Klang zwei bis vier Fassungen erzeugen, die beste behalten. Im Zweifel die ruhigere |
| Nacharbeit | Zuschneiden, Schleifen glätten, Lautstärke angleichen und umwandeln übernimmt Claude |
| Rechte | vor dem Erzeugen die Bedingungen des Werkzeugs für private Nutzung prüfen |

**Pegel im Spiel**, leiser nach lauter: *Hintergrund* (kaum bewusst gehört), *leise*, *mittel*, *deutlich* (nur für Hinweise,
auf die man reagieren muss). Musik läuft auf *Hintergrund*, bei Gefahr auf *leise*, und weicht wichtigen Hinweisen kurz aus.

**Prompts:** Jeder ist vollständig und lässt sich einzeln kopieren. Sie sind englisch, weil die meisten Werkzeuge das besser
verstehen. Hat dein Werkzeug ein eigenes Feld für Unerwünschtes, gehört der Teil ab «no» dorthin.

**Reihenfolge:** Priorität 1 (34 Klänge) reicht für das erste spielbare Level. Priorität 2 (20) macht das Spiel vollständig,
3 (2) ist Zugabe.

## 3. Musik (Fernseher)

Die Musik zum Vorspann ist keine einzelne Aufnahme aus dieser Liste. `npm run ton` komponiert sie passend zur Länge der gesprochenen
Seiten (`ton/vorspann.js`) und braucht dafür die Swift-Werkzeuge des Macs. Fehlt sie, spielt `musik-titel`.

Tempo und Tonart passen zusammen, damit das Spiel zwischen `ruhig`, `spannung` und `gefahr` weich überblenden kann. Kann dein
Werkzeug zu einer bestehenden Aufnahme neue Spuren erzeugen, beginne mit `musik-ruhig` und baue die anderen beiden als
Schichten darauf auf.

### `musik-ruhig`

Erkunden. Stimmung: still, geheimnisvoll. Farbe: New Age. Länge 90 s, Schleife ja, Priorität 1.

```text
Very quiet ambient underscore, 72 BPM, D minor. Soft felt piano plays single sparse notes, one every two to four seconds, no real melody. Beneath it a warm slowly breathing synth pad and a barely audible bowed double bass drone on D. Now and then a distant glass harmonica tone that fades away. Long natural pauses. Dynamics stay pianissimo throughout, no build-up, no climax. Wide deep reverb as if underwater. Mysterious, calm, curious. Instrumental. Seamless loop, same intensity at start and end, no fade in, no fade out, no drums, no percussion, no vocals, no bright lead melody, no sudden accents.
```

### `musik-spannung`

Schlafende Wesen in der Nähe. Stimmung: angehalten, vorsichtig. Farbe: Neue Klassik. Länge 90 s, Schleife ja, Priorität 1.

```text
Quiet suspenseful neoclassical underscore, 72 BPM, D minor. A muted string quartet holds thin sul tasto chords that shift by one semitone every four bars. A soft felt piano repeats one low note like a slow pulse. Faint bowed vibraphone shimmer above. Very soft single pizzicato notes appear irregularly. Dynamics piano, tension comes from harmony and not from volume. Close intimate recording with long dark reverb. Eerie, holding your breath. Instrumental. Seamless loop, same intensity at start and end, no fade in, no fade out, no drums, no jump scares, no vocals, no loud crescendo.
```

### `musik-gefahr`

Ein Wesen greift an. Stimmung: drängend, aber beherrscht. Farbe: Neue Klassik. Länge 60 s, Schleife ja, Priorität 1.

```text
Restrained driving neoclassical piece, 72 BPM with a double-time pulse, D minor. Low cellos play a steady quiet eighth-note ostinato, felt piano adds a repeating four-note figure, violas enter with long rising tones. A soft deep frame drum like a heartbeat on beats one and three. Dynamics mezzo-piano, constant energy from start to end so it loops. Dark, urgent, elegant, room left for sound effects on top. Instrumental. Seamless loop, same intensity at start and end, no fade in, no fade out, no cymbals, no epic trailer drums, no brass, no vocals, no electric guitar.
```

### `musik-hafen`

Hafen und Abstimmung. Stimmung: warm, geborgen. Farbe: New Age und Neue Klassik. Länge 60 s, Schleife ja, Priorität 1.

```text
Warm gentle background music, 72 BPM, D major. Felt piano plays a simple tender four-bar phrase, answered by a soft solo cello. Beneath it a glowing warm pad and quiet harmonium chords. Occasional small music box notes far in the background. Dynamics piano, relaxed and even. Close, soft, slightly dusty recording. Feeling of relief, lantern light, coming home. Instrumental. Seamless loop, same intensity at start and end, no fade in, no fade out, no drums, no vocals, no accordion, no big climax.
```

### `musik-titel`

Beitritt per QR-Code. Stimmung: einladend, rätselhaft. Farbe: New Age. Länge 60 s, Schleife ja, Priorität 2.

```text
Slow mysterious opening ambience, 72 BPM, D minor. A single music box plays a five-note motif, D F A G E, very slowly with long silence between repeats. Soft singing bowls and a wide airy pad swell and fade underneath. A distant bowed cello joins with one long note. Dynamics pianissimo to piano. Large dark underwater reverb. Like a curtain slowly opening on a shadow theatre. Instrumental. Seamless loop, same intensity at start and end, no fade in, no fade out, no drums, no vocals, no cheerful melody.
```

### `musik-notaufstieg`

Alle pumpen gemeinsam, 20 Sekunden. Stimmung: hoffend, steigend. Farbe: Neue Klassik. Länge 20 s, Schleife nein, Priorität 2.

```text
Twenty second neoclassical rise, 72 BPM, starts in D minor. Begins with a quiet repeated felt piano note and a soft heartbeat drum. Every five seconds one string layer is added, each playing higher. The rhythm grows denser from quarter to eighth to sixteenth notes. Dynamics from pianissimo to mezzo-forte at the very end. Ends open on an unresolved chord with a short reverb tail. Instrumental. no cymbal crash, no brass, no vocals, no resolution at the end.
```

### `musik-finale`

Höhepunkt im Graben. Stimmung: gross, ehrfürchtig. Farbe: Neue Klassik. Länge 90 s, Schleife ja, Priorität 2.

```text
Majestic but controlled neoclassical piece, 72 BPM, D minor. Full string ensemble plays the slow motif D F A G E in long notes. Felt piano runs quiet flowing sixteenth notes below. Low sustained organ-like pad and soft deep frame drum pulse. Glass harmonica shimmers on top. Dynamics mezzo-forte, broad and even so it loops. Cathedral-sized dark reverb. Awe at something enormous in the deep. Instrumental. Seamless loop, same intensity at start and end, no fade in, no fade out, no trailer hits, no choir, no brass fanfare, no vocals.
```

### `musik-schluss`

Schlussbild. Stimmung: dankbar, ruhig. Farbe: Neue Klassik. Länge 45 s, Schleife nein, Priorität 2.

```text
Tender closing piece, 66 BPM, D major. Solo felt piano plays the motif D F# A G E slowly, soft strings enter after ten seconds, a distant music box repeats the motif once more at the end. Dynamics piano, gently fading from second 35. Last piano note rings out for five seconds in a warm room. Peaceful, slightly wistful. Instrumental. no drums, no vocals, no big climax.
```

## 4. Umgebung (Fernseher)

### `umgebung-tiefe`

Grundton draussen; weit, kalt. Länge 60 s, Schleife ja, Pegel Hintergrund, Priorität 1.

```text
Deep ocean ambience at 300 metres. A very low soft rumble around 50 Hz, slow muffled currents that swell every ten seconds, single tiny bubbles far away. Dark, vast, almost silent. Seamless loop, even level, no fade in, no fade out, no melody, no voices, no sudden events.
```

### `umgebung-bauch`

In der Krake; warm, geschützt. Länge 60 s, Schleife ja, Pegel Hintergrund, Priorität 1.

```text
Inside a gentle giant sea creature. Slow breathing, about six seconds per breath, felt more than heard. Soft leathery creaks, a warm low room tone, outside water heavily muffled. Seamless loop, even level, no fade in, no fade out, no melody, no voices, no sudden events.
```

### `umgebung-kelp`

Kelpwald; raschelnd, geheimnisvoll. Länge 60 s, Schleife ja, Pegel Hintergrund, Priorität 2.

```text
Underwater kelp forest. Long soft leaves brush past each other in slow waves, quiet wooden stalk creaks, faint irregular shrimp clicks in the distance, very soft airy shimmer. Seamless loop, even level, no fade in, no fade out, no melody, no voices, no sudden events.
```

### `umgebung-wrack`

Wrackfeld; verlassen. Länge 60 s, Schleife ja, Pegel Hintergrund, Priorität 2.

```text
Old sunken shipwreck. Long hollow metal groans far away, one every eight to twelve seconds, slow timber creaks, a single loose chain moving gently in the current. Seamless loop, even level, no fade in, no fade out, no melody, no voices, no sudden events.
```

### `umgebung-graben`

Graben; bedrückend, ehrfürchtig. Länge 60 s, Schleife ja, Pegel Hintergrund, Priorität 2.

```text
Abyssal trench. Extremely low pressure drone, slow beating between two deep tones, very distant singing-bowl-like resonance, long stretches of near silence. Seamless loop, even level, no fade in, no fade out, no melody, no voices, no sudden events.
```

### `umgebung-hafen`

Hafen; geborgen. Länge 60 s, Schleife ja, Pegel Hintergrund, Priorität 2.

```text
Small underwater harbour at evening. Gentle water lapping, ropes creaking softly, a few tiny glass wind chimes far away, warm quiet room tone. Seamless loop, even level, no fade in, no fade out, no melody, no voices, no sudden events.
```

## 5. Krake und Stationen (Fernseher)

### `krake-herz`

Leistung der Maschine, das Spiel ändert das Tempo. Länge 1 s, Schleife nein, Pegel leise, Priorität 1.

```text
One deep heartbeat of a huge creature. Two soft round thumps 0.3 seconds apart, the second quieter, energy below 100 Hz, muffled through thick tissue. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `krake-schwimmen`

Fahrt; gleitend. Länge 8 s, Schleife ja, Pegel leise, Priorität 1.

```text
Large octopus gliding through water. Two slow smooth whooshes per loop, silky and low, no splashing, no bubbles. Seamless loop. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `krake-treffer`

Rammstoss trifft; dumpf. Länge 2 s, Schleife nein, Pegel deutlich, Priorität 1.

```text
Heavy dull underwater impact on a soft body, a deep thud followed by a wooden creak and a short low sorrowful groan, decays within two seconds. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `krake-ruf`

Freude, Ankunft; sanft. Länge 3 s, Schleife nein, Pegel mittel, Priorität 2.

```text
Friendly call of a giant octopus. A low bowed-cello-like tone that glides up a fifth, breathy and warm, long underwater reverb. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `laterne-schwenk`

Lichtkegel dreht sich; schwer. Länge 4 s, Schleife ja, Pegel leise, Priorität 1.

```text
Heavy old brass lantern turning slowly on an oiled joint. Low smooth metal friction with a tiny soft click every half second. Seamless loop. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `ping`

Sonar; gläsern, rätselhaft. Länge 3 s, Schleife nein, Pegel mittel, Priorität 1.

```text
One soft struck glass bowl at about 880 Hz under water, gentle attack, pure tone, slowly fading for three seconds with a slight pitch waver. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `ping-echo`

Etwas gefunden; fern. Länge 2 s, Schleife nein, Pegel leise, Priorität 2.

```text
Two faint glass tones answering from far away, the second one a fourth higher, heavily filtered by water, long tail. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `schallstoss-laden`

Vorankündigung; Atem holen. Länge 2 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Rising tension for exactly two seconds. A bowed cymbal and a deep inhale of a large creature swell together from silence, then cut off abruptly. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `schallstoss`

Vertreibt das Wesen; mächtig, weich. Länge 2 s, Schleife nein, Pegel deutlich, Priorität 1.

```text
Soft powerful pressure wave under water. A deep gong-like bloom without a hard attack, a low sweep downward, ripples spreading outward. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `arm-strecken`

Greifarm fährt aus. Länge 1.5 s, Schleife nein, Pegel leise, Priorität 1.

```text
A long tentacle stretches through water. Smooth leathery stretch rising slightly in pitch with a soft swish. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `arm-greifen`

Zange packt zu. Länge 1 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Firm gentle grip under water. Three quick soft suction pops followed by one muted wooden clack. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `arm-daneben`

Griff verfehlt. Länge 1 s, Schleife nein, Pegel leise, Priorität 2.

```text
A grip slips off. One soft suction cup release, a short downward slide, two small bubbles. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `strom-stecken`

Verbindung gelegt. Länge 0.7 s, Schleife nein, Pegel leise, Priorität 1.

```text
A soft organic click like a shell closing, followed by a short warm shimmer of glass. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `leck`

Wasser dringt ein. Länge 6 s, Schleife ja, Pegel mittel, Priorität 1.

```text
Thin steady stream of water running into a small wooden room, with irregular drips. Clearly audible but not harsh. Seamless loop. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `leck-dicht`

Leck geschlossen. Länge 1.2 s, Schleife nein, Pegel leise, Priorität 2.

```text
A wet leather patch is pressed on, the water stream chokes within half a second, one last drip. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `schritte`

Figur wechselt die Station. Länge 2 s, Schleife ja, Pegel Hintergrund, Priorität 2.

```text
Light quick footsteps in soft shoes on old wood, four steps per second, small person, very quiet. Seamless loop. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `gaehnen`

Figur wird müde. Länge 1.5 s, Schleife nein, Pegel leise, Priorität 2.

```text
A small quiet natural yawn, breath only, mostly through the nose, sleepy and close. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

### `schnarchen`

Figur eingenickt. Länge 4 s, Schleife ja, Pegel Hintergrund, Priorität 3.

```text
Very quiet peaceful breathing of a sleeping person, slight soft snore on the inhale, one breath per four seconds. Seamless loop. Single isolated sound, clean recording, soft onset, no music, no voice, no background noise.
```

## 6. Wesen (Fernseher)

### `wesen-schlaf`

Etwas schläft; ruhig, gross. Länge 6 s, Schleife ja, Pegel leise, Priorität 1.

```text
Slow breathing of a very large sleeping sea creature. Three second low inhale, three second bubbling exhale, calm and deep. Seamless loop. Single isolated creature sound, no music, no human voice, no horror scream, dark underwater reverb.
```

### `wesen-erwacht`

Augen gehen auf; unheimlich. Länge 2 s, Schleife nein, Pegel deutlich, Priorität 1.

```text
Breathing stops, half a second of silence, then one sharp deep inhale with a faint rising bowed-metal tone. Single isolated creature sound, no music, no human voice, no horror scream, dark underwater reverb.
```

### `wesen-angriff`

Kündigt den Vorstoss an. Länge 1.5 s, Schleife nein, Pegel deutlich, Priorität 1.

```text
Something large rushes closer through water. A low growl under a fast growing whoosh, loudest at the end, then cut. Single isolated creature sound, no music, no human voice, no horror scream, dark underwater reverb.
```

### `wesen-flucht`

Vertrieben; erschrocken. Länge 2 s, Schleife nein, Pegel mittel, Priorität 1.

```text
A startled low whimper gliding downward, then a quick tail stroke and a whoosh that fades into the distance. Single isolated creature sound, no music, no human voice, no horror scream, dark underwater reverb.
```

### `wesen-gross`

Verheddertes Wesen; einsam, traurig. Länge 5 s, Schleife nein, Pegel mittel, Priorität 2.

```text
Lonely call of an enormous gentle sea creature. One long low whale-like tone that bends slightly down, a pause, then a shorter quieter answer to itself. Single isolated creature sound, no music, no human voice, no horror scream, dark underwater reverb.
```

### `wesen-gross-frei`

Es ist befreit; erlöst. Länge 5 s, Schleife nein, Pegel mittel, Priorität 2.

```text
The same enormous creature relieved. A warm whale-like tone gliding upward into a soft two-note song, then one powerful slow tail stroke. Single isolated creature sound, no music, no human voice, no horror scream, dark underwater reverb.
```

## 7. Ereignisse (Fernseher)

### `warnung`

Gefahr in 2 Sekunden. Länge 1 s, Schleife nein, Pegel deutlich, Priorität 1.

```text
Two low felt piano notes, D then E flat, 0.3 seconds apart, with a dark bowed string underneath. Clear and serious, not shrill. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

### `leuchtfeuer`

Stand gesichert; beruhigend. Länge 3 s, Schleife nein, Pegel mittel, Priorität 1.

```text
One singing bowl struck softly, a warm open fifth D and A blooms and slowly fades, with a quiet breath of flame at the start. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

### `fund`

Material eingesammelt. Länge 1 s, Schleife nein, Pegel leise, Priorität 1.

```text
Three light rising glass notes, D F A, delicate and quick, with a short shimmering tail. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

### `auftrag-geschafft`

Höhepunkt gelungen; gelöst. Länge 5 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Felt piano and strings resolve from D minor to a glowing D major chord, a music box plays D F# A on top. Quiet joy, no fanfare. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

### `gescheitert`

Zurück zum Leuchtfeuer; tröstlich. Länge 4 s, Schleife nein, Pegel leise, Priorität 2.

```text
A music box slows down over four falling notes, a soft pad catches the last one and stays warm. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

### `ausbau-waechst`

Ausbau erscheint am Tier. Länge 3 s, Schleife nein, Pegel mittel, Priorität 2.

```text
Organic growth. Soft leather and wood stretching for two seconds while glass harmonics slowly rise, ending in one gentle chime. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

### `figur-kommt`

Jemand tritt bei. Länge 0.8 s, Schleife nein, Pegel leise, Priorität 2.

```text
A light flick of stiff paper followed by one warm felt piano note. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

### `kulisse`

Szenenwechsel. Länge 2 s, Schleife nein, Pegel leise, Priorität 3.

```text
Large paper stage flats slide slowly past each other, soft rustle from left to right, a muted wooden stop at the end. Short isolated cue in D, soft natural instruments, no drums, no vocals, no game-show or arcade character.
```

## 8. Handy

Zehn Handys klingen gleichzeitig. Darum nur kurze, leise Klänge und nie Musik.

### `handy-tipp`

Knopf gedrückt. Länge 0.1 s, Schleife nein, Pegel leise, Priorität 1.

```text
One soft fingertip tap on wood. Extremely short isolated interface sound, very quiet, dry, no reverb tail, no electronic beep.
```

### `handy-gut`

Handgriff gelungen. Länge 0.4 s, Schleife nein, Pegel leise, Priorität 1.

```text
One small glass note, high A, gentle attack, fades quickly. Extremely short isolated interface sound, very quiet, dry, no reverb tail, no electronic beep.
```

### `handy-schlecht`

Handgriff misslungen. Länge 0.3 s, Schleife nein, Pegel leise, Priorität 1.

```text
One muted low wooden knock, dull and friendly. Extremely short isolated interface sound, very quiet, dry, no reverb tail, no electronic beep.
```

### `handy-kurbel`

Eine Raste beim Drehen, ein Schlag beim Pumpen. Länge 0.1 s, Schleife nein, Pegel leise, Priorität 1.

```text
One tiny wooden ratchet click, soft and dry. Extremely short isolated interface sound, very quiet, dry, no reverb tail, no electronic beep.
```

### `handy-dran`

Diese Person wird gebraucht. Länge 0.5 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Two soft felt piano notes rising a fourth, A then D, clear and inviting. Extremely short isolated interface sound, very quiet, dry, no reverb tail, no electronic beep.
```

### `handy-dran-steuer`

Ruf an die Person am Steuer. Länge 0.7 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Three soft felt piano notes swaying down and up again, D, A, D. Extremely short isolated interface sound, clear, dry, no reverb tail, no electronic beep.
```

### `handy-dran-licht`

Ruf an die Person am Licht. Länge 0.8 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Two bright glass harmonica notes rising a fifth. Extremely short isolated interface sound, clear, dry, no reverb tail, no electronic beep.
```

### `handy-dran-maschine`

Ruf an die Person an der Maschine. Länge 0.7 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Two warm knocks on hollow wood like a heartbeat, then one low felt piano note. Extremely short isolated interface sound, clear, dry, no reverb tail, no electronic beep.
```

### `handy-dran-arm`

Ruf an die Person am Arm. Länge 0.7 s, Schleife nein, Pegel mittel, Priorität 1.

```text
Two quick muted cello plucks, then one an octave higher. Extremely short isolated interface sound, clear, dry, no reverb tail, no electronic beep.
```

### `handy-tausch`

Tauschanfrage. Länge 0.6 s, Schleife nein, Pegel leise, Priorität 2.

```text
Two gentle knocks on hollow wood, then one soft glass note. Extremely short isolated interface sound, very quiet, dry, no reverb tail, no electronic beep.
```

## 9. Hinweise

- Klänge unter einer Sekunde können manche Werkzeuge nicht erzeugen. Dann länger erzeugen, Claude schneidet zu.
- Kein wichtiger Hinweis hängt allein am Ton. Zu jedem Klang gehört ein sichtbares Zeichen.
- Handys geben Ton erst nach dem ersten Antippen aus. Das geschieht beim Beitreten.
