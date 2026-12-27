# Audio «Tiefsee»

Status: **zur Freigabe.** Der Nutzer erzeugt die Dateien mit einem Werkzeug seiner Wahl. Das Spiel wird unabhängig davon mit
Platzhaltern unter denselben Namen gebaut.

## 1. Klangwelt

Ein Schattentheater unter Wasser: Spieluhr, Bassklarinette, gezupfte Saiten, Harmonium, Holz und Papier. Alles klingt nah und
handgemacht, nichts nach Science-Fiction. Die Krake ist ein Lebewesen, darum gibt es statt Motor und Alarm Herzschlag, Atem und
tiefe Rufe.

- **Warm** im Bauch und im Hafen: Holz, Spieluhr, Harmonium.
- **Kalt** draussen: tiefe Flächen, ferne Rufe, viel Stille.
- Leicht unheimlich, nie Horror. Das Spiel ist ab 8 Jahren.

## 2. Vorgaben für alle Dateien

| Punkt | Vorgabe |
|---|---|
| Ablage | `audio/`, Namen wie unten |
| Format | Lieferung als WAV, 48 kHz. Ist nur MP3 möglich, dann mit höchster Qualität. Die Umwandlung fürs Spiel übernimmt Claude |
| Kanäle | Musik und Umgebung stereo, Effekte mono |
| Lautstärke | nicht übersteuert. Angleichen übernimmt Claude |
| Schleifen | ohne Ein- und Ausblenden. Kleine Knackser am Übergang behebt Claude |
| Gesang, Sprache | keine |
| Rechte | Vor dem Erzeugen die Bedingungen des Werkzeugs für private Nutzung prüfen |

Die Prompts sind englisch, weil die meisten Werkzeuge das besser verstehen. Von jedem Klang zwei bis vier Fassungen erzeugen und
die beste behalten. Längen sind Richtwerte.

**Reihenfolge:** Priorität 1 reicht für das erste spielbare Level. Priorität 2 macht das Spiel vollständig, 3 ist Zugabe.

## 3. Musik (Fernseher)

**Schichten:** Am besten liegen drei Schichten genau übereinander und kommen je nach Gefahr dazu. Das geht nur, wenn das Werkzeug
Einzelspuren (Stems) ausgeben oder zu einer bestehenden Aufnahme neue Spuren erzeugen kann. Sonst sind `ruhig`, `spannung` und
`gefahr` eigenständige Fassungen, die das Spiel überblendet. Tempo und Tonart sind darum überall gleich.

Diesen Satz an jeden Musik-Prompt anhängen: *Instrumental, no vocals, 84 BPM, D minor, dry intimate chamber recording, dark
fairy tale shadow theatre, seamless loop, no fade in, no fade out.*

| Datei | Zweck, Stimmung | Prompt | Länge | Schleife | Prio |
|---|---|---|---|---|---|
| `musik-ruhig` | Erkunden. Still, neugierig | Sparse slow music box melody over soft bowed double bass drone, occasional plucked harp, lots of silence, underwater calm, curious and slightly eerie | 90 s | ja | 1 |
| `musik-spannung` | Schlafende Wesen in der Nähe. Vorsichtig | Quiet pizzicato strings tiptoeing, low bass clarinet, soft ticking wood block, muted music box fragments, suspense while sneaking past something asleep | 90 s | ja | 1 |
| `musik-gefahr` | Wesen greift an. Treibend, nicht panisch | Driving low strings ostinato, hand drums and stomps, bass clarinet riff, hurdy-gurdy accents, urgent but playful, a crew working together | 60 s | ja | 1 |
| `musik-hafen` | Hafen und Abstimmung. Warm, gelöst | Warm slow waltz feeling, harmonium, music box, accordion, plucked strings, cosy lantern-lit harbour at dusk, relief and homecoming, D major | 60 s | ja | 1 |
| `musik-titel` | Beitritt per QR-Code. Einladend, geheimnisvoll | Music box opens a dark fairy tale, joined by bass clarinet and harmonium, gentle mystery, inviting curtain-rising mood | 60 s | ja | 2 |
| `musik-notaufstieg` | Alle pumpen gemeinsam. Dringlich, steigend | Steadily rising strings over accelerating heartbeat drum, breathless and hopeful, tension climbs until the very end | 20 s | nein | 2 |
| `musik-finale` | Höhepunkt im Graben. Gross, feierlich | Full chamber ensemble, pounding low drums, soaring hurdy-gurdy and strings playing the music box theme in grand form, awe and danger in the deep | 90 s | ja | 2 |
| `musik-schluss` | Schlussbild. Dankbar, ruhig | The music box theme returns slowly in D major with warm strings and harmonium, tender ending, last note rings out | 45 s | nein | 2 |

Beim Hafen gilt «D major» statt des angehängten «D minor», beim Schluss ebenso. Notaufstieg und Schluss sind keine Schleifen, dort
«seamless loop, no fade in, no fade out» weglassen.

## 4. Umgebung (Fernseher)

| Datei | Zweck, Stimmung | Prompt | Länge | Schleife | Prio |
|---|---|---|---|---|---|
| `umgebung-tiefe` | Grundton draussen. Weit, kalt | Deep underwater ambience, slow low rumble, distant muffled currents, rare bubbles, vast and dark, no music | 60 s | ja | 1 |
| `umgebung-bauch` | Innen in der Krake. Warm, lebendig | Inside a giant gentle sea creature, soft wet creaks, slow breathing, warm muffled room tone, cosy not disgusting, no music | 60 s | ja | 1 |
| `umgebung-kelp` | Kelpwald. Raschelnd | Underwater kelp forest, long leaves brushing and swaying, soft creaking stalks, tiny clicks of shrimp, no music | 60 s | ja | 2 |
| `umgebung-wrack` | Wrackfeld. Verlassen | Sunken shipwreck underwater, groaning metal and timber, slow chain clinks, hollow resonance, no music | 60 s | ja | 2 |
| `umgebung-graben` | Graben. Bedrückend | Abyssal trench, extremely low pressure drone, very distant whale-like moans, near silence, no music | 60 s | ja | 2 |
| `umgebung-hafen` | Hafen. Geborgen | Small underwater harbour town at evening, gentle lapping, soft bells, distant friendly murmur without words, creaking ropes, no music | 60 s | ja | 2 |

## 5. Krake und Stationen (Fernseher)

| Datei | Zweck, Stimmung | Prompt | Länge | Schleife | Prio |
|---|---|---|---|---|---|
| `krake-herz` | Leistung der Maschine, das Spiel ändert das Tempo | Single deep warm heartbeat of a huge creature, soft double thump, close and round | 1 s | nein | 1 |
| `krake-schwimmen` | Fahrt | Large octopus swimming, smooth muscular water whooshes, slow rhythm | 8 s | ja | 1 |
| `krake-treffer` | Rammstoss trifft | Heavy dull underwater body impact, timber-like creak, short pained low groan of a large creature | 2 s | nein | 1 |
| `krake-ruf` | Freude, Ankunft | Friendly low call of a giant octopus, like a bass clarinet blended with a whale, warm rising tone | 3 s | nein | 2 |
| `laterne-schwenk` | Lichtkegel dreht sich | Heavy brass lantern turning on a creaking joint, slow, small ratchet clicks | 4 s | ja | 1 |
| `ping` | Sonar ausgelöst | Single clear sonar ping played on a glass bell underwater, long soft reverb tail | 3 s | nein | 1 |
| `ping-echo` | Etwas gefunden | Faint answering glass chime, two soft notes, distant and watery | 1.5 s | nein | 2 |
| `schallstoss-laden` | Aufladen, Vorankündigung | Rising low hum building tension, bowed cymbal and deep breath in, stops abruptly | 2 s | nein | 1 |
| `schallstoss` | Stoss vertreibt das Wesen | Powerful soft underwater shockwave, deep horn-like blast with rippling water, not an explosion | 2 s | nein | 1 |
| `arm-strecken` | Greifarm fährt aus | Long tentacle stretching through water, leathery stretch and swish | 1.5 s | nein | 1 |
| `arm-greifen` | Zange packt zu | Firm wet grab with suction cup pops and a wooden clack | 1 s | nein | 1 |
| `arm-daneben` | Griff verfehlt | Suction cups slipping off, small comical squeak and bubble | 1 s | nein | 2 |
| `strom-stecken` | Verbindung gelegt | Soft organic plug click with a short warm electric tingle | 0.7 s | nein | 1 |
| `leck` | Wasser dringt ein | Steady stream of water spraying into a small wooden room, drips | 6 s | ja | 1 |
| `leck-dicht` | Leck geschlossen | Wet slap of a patch, water stream choking off, final drip | 1.2 s | nein | 2 |
| `schritte` | Figur wechselt die Station | Quick light footsteps of a small person on soft wood | 2 s | ja | 2 |
| `gaehnen` | Figur wird müde | Small gentle natural human yawn, sleepy, close | 1.5 s | nein | 2 |
| `schnarchen` | Figur eingenickt | Quiet peaceful snoring, small person, soft | 4 s | ja | 3 |

## 6. Wesen (Fernseher)

| Datei | Zweck, Stimmung | Prompt | Länge | Schleife | Prio |
|---|---|---|---|---|---|
| `wesen-schlaf` | Warnt, dass etwas schläft | Slow heavy breathing of a large sleeping sea monster, bubbling exhale, calm | 6 s | ja | 1 |
| `wesen-erwacht` | Augen gehen auf | Sudden deep inhale of a large creature, low growl rising, eerie but not horror | 2 s | nein | 1 |
| `wesen-angriff` | Kündigt den Vorstoss an | Fast rushing water with a guttural fish-like roar, approaching quickly | 1.5 s | nein | 1 |
| `wesen-flucht` | Vertrieben | Startled creature whimper, quick swish swimming away into the distance | 2 s | nein | 1 |
| `wesen-gross` | Verheddertes Wesen in Level 2 | Sad gentle moan of an enormous trapped sea creature, whale-like, lonely | 5 s | nein | 2 |
| `wesen-gross-frei` | Es ist befreit | Joyful deep whale-like song, relief, powerful tail stroke through water | 5 s | nein | 2 |

## 7. Ereignisse (Fernseher)

| Datei | Zweck, Stimmung | Prompt | Länge | Schleife | Prio |
|---|---|---|---|---|---|
| `warnung` | Gefahr in 2 Sekunden | Two urgent low notes on bass clarinet and wood block, clear attention signal, short | 1 s | nein | 1 |
| `leuchtfeuer` | Stand gesichert | Warm bell chord with soft flame ignition, safe and reassuring | 2 s | nein | 1 |
| `fund` | Material eingesammelt | Bright small music box arpeggio, three rising notes | 1 s | nein | 1 |
| `auftrag-geschafft` | Höhepunkt gelungen | Triumphant short chamber fanfare with music box, hand drum and accordion, joyful | 4 s | nein | 1 |
| `gescheitert` | Zurück zum Leuchtfeuer | Descending music box slowing down as if winding out, gentle, encouraging | 3 s | nein | 2 |
| `ausbau-waechst` | Ausbau erscheint am Tier | Magical organic growth, stretching wood and leather, sparkling chimes at the end | 3 s | nein | 2 |
| `figur-kommt` | Jemand tritt bei | Paper puppet popping onto stage, soft paper flick and one friendly note | 0.8 s | nein | 2 |
| `kulisse` | Szenenwechsel | Large paper stage sets sliding, wooden pulley, soft thud | 2 s | nein | 3 |

## 8. Handy

Zehn Handys klingen gleichzeitig. Darum nur kurze, leise Klänge und nie Musik. Vieles hört man besser gemeinsam am Fernseher.

| Datei | Zweck, Stimmung | Prompt | Länge | Schleife | Prio |
|---|---|---|---|---|---|
| `handy-tipp` | Knopf gedrückt | Very short soft wooden tap | 0.1 s | nein | 1 |
| `handy-gut` | Handgriff gelungen | Tiny music box pluck, single bright note | 0.4 s | nein | 1 |
| `handy-schlecht` | Handgriff misslungen | Tiny muted low wooden knock, soft, not annoying | 0.3 s | nein | 1 |
| `handy-kurbel` | Eine Raste beim Kurbeln | Single small wooden ratchet click | 0.1 s | nein | 1 |
| `handy-dran` | Diese Person wird gebraucht | Two quick soft music box notes rising, friendly attention | 0.5 s | nein | 1 |
| `handy-tausch` | Tauschanfrage | Gentle double knock on wood followed by one soft note | 0.6 s | nein | 2 |

## 9. Hinweise

- **Priorität 1 umfasst 30 Klänge.** Mehr braucht es bis zum ersten spielbaren Level nicht.
- Klänge unter einer Sekunde können manche Werkzeuge nicht erzeugen. Dann länger erzeugen lassen, Claude schneidet zu.
- Kein wichtiger Hinweis hängt allein am Ton. Zu jedem Klang gehört ein sichtbares Zeichen.
- Handys geben Ton erst nach dem ersten Antippen aus. Das geschieht beim Beitreten.
