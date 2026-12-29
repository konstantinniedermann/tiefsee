// Alle 56 Klänge aus docs/audio.md: Länge in Sekunden, Schleife, Pegel. Musik und Umgebung sind stereo.
const K = (sekunden, pegel, schleife = false) => ({ sekunden, pegel, schleife });
export const PEGEL = { hintergrund: 0.13, leise: 0.26, mittel: 0.5, deutlich: 0.85 };
/** @type {Record<string, {sekunden: number, pegel: string, schleife: boolean}>} */
export const KLAENGE = {
  'musik-ruhig': K(90, 'hintergrund', true),
  'musik-spannung': K(90, 'hintergrund', true),
  'musik-gefahr': K(60, 'leise', true),
  'musik-hafen': K(60, 'hintergrund', true),
  'musik-titel': K(60, 'hintergrund', true),
  'musik-notaufstieg': K(20, 'leise'),
  'musik-finale': K(90, 'leise', true),
  'musik-schluss': K(45, 'leise'),
  'umgebung-tiefe': K(60, 'hintergrund', true),
  'umgebung-bauch': K(60, 'hintergrund', true),
  'umgebung-kelp': K(60, 'hintergrund', true),
  'umgebung-wrack': K(60, 'hintergrund', true),
  'umgebung-graben': K(60, 'hintergrund', true),
  'umgebung-hafen': K(60, 'hintergrund', true),
  'krake-herz': K(1, 'leise'),
  'krake-schwimmen': K(8, 'leise', true),
  'krake-treffer': K(2, 'deutlich'),
  'krake-ruf': K(3, 'mittel'),
  'laterne-schwenk': K(4, 'leise', true),
  ping: K(3, 'mittel'),
  'ping-echo': K(2, 'leise'),
  'schallstoss-laden': K(2, 'mittel'),
  schallstoss: K(2, 'deutlich'),
  'arm-strecken': K(1.5, 'leise'),
  'arm-greifen': K(1, 'mittel'),
  'arm-daneben': K(1, 'leise'),
  'strom-stecken': K(0.7, 'leise'),
  leck: K(6, 'mittel', true),
  'leck-dicht': K(1.2, 'leise'),
  schritte: K(2, 'hintergrund', true),
  gaehnen: K(1.5, 'leise'),
  schnarchen: K(4, 'hintergrund', true),
  'wesen-schlaf': K(6, 'leise', true),
  'wesen-erwacht': K(2, 'deutlich'),
  'wesen-angriff': K(1.5, 'deutlich'),
  'wesen-flucht': K(2, 'mittel'),
  'wesen-gross': K(5, 'mittel'),
  'wesen-gross-frei': K(5, 'mittel'),
  warnung: K(1, 'deutlich'),
  leuchtfeuer: K(3, 'mittel'),
  fund: K(1, 'leise'),
  'auftrag-geschafft': K(5, 'mittel'),
  gescheitert: K(4, 'leise'),
  'ausbau-waechst': K(3, 'mittel'),
  'figur-kommt': K(0.8, 'leise'),
  kulisse: K(2, 'leise'),
  'handy-tipp': K(0.1, 'leise'),
  'handy-gut': K(0.4, 'leise'),
  'handy-schlecht': K(0.3, 'leise'),
  'handy-kurbel': K(0.1, 'leise'),
  'handy-dran': K(0.5, 'mittel'),
  'handy-dran-steuer': K(0.7, 'mittel'),
  'handy-dran-licht': K(0.8, 'mittel'),
  'handy-dran-maschine': K(0.7, 'mittel'),
  'handy-dran-arm': K(0.7, 'mittel'),
  'handy-tausch': K(0.6, 'leise'),
};
/** Schleifen tragen vorn und hinten so viel Überhang, damit der Verlust beim Packen nicht knackt */
export const UEBERHANG = 0.12;
export const datei = (name, eigene) => `/ton/${eigene.includes(name) ? 'eigen' : 'klang'}/${name}.m4a`;
/** Seiten, die der Erzähler liest. Texte in spiel/geschichte.js, Anleitung für eigene Aufnahmen in docs/erzaehler.md. */
export const stimmdatei = (k) => `/ton/stimme/erzaehler-${k}.m4a`;
/** Musik, Kamin und Papier zum ganzen Vorspann, gebaut in ton/vorspann.js */
export const VORSPANN = '/ton/stimme/vorspann.m4a';
