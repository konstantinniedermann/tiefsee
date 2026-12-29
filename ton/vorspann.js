// Die Musik zum Vorspann. Sie folgt dem Buch: Jede Seite beginnt auf einem Taktanfang und hat ihre eigene Stimmung.
// Warm und neugierig wie am Kamin, F-Dur im wiegenden Sechsachteltakt. Das Motiv D F A G E zieht sich durch.
import { rnd } from '../zeichnen/stift.js';

/** Akkorde: Bass, dann die Töne darüber (MIDI) */
const A = {
  F: [41, 53, 57, 60, 65],
  Fa: [45, 53, 57, 60, 65],
  Fmaj: [41, 53, 57, 60, 64],
  F6: [41, 53, 57, 60, 62],
  Ce: [40, 52, 55, 60, 64],
  C: [36, 52, 55, 60, 64],
  Csus: [36, 53, 55, 60, 62],
  Dm: [38, 53, 57, 60, 62],
  Dmc: [36, 53, 57, 62, 65],
  B: [46, 53, 58, 62, 65],
  Bmaj: [46, 53, 57, 62, 65],
  Gm: [43, 53, 58, 62, 65],
  Am: [45, 52, 57, 60, 64],
  Es: [39, 55, 58, 62, 67],
  G: [43, 55, 59, 62, 65],
};
/** @typedef {keyof typeof A} Akkord */
/** Takte ungefähr so lang, in Sekunden. Kleine Abweichungen klingen wie freies Spiel. */
const TAKT = 2.35;

/**
 * Je Seite: folge wird auf die Länge verteilt und endet immer auf ihrem letzten Akkord.
 * Zahlen sind Anschlagsstärken. melodie: [Instrument, Takt (negativ: vom Ende), Achtel, Note, Länge in Achteln, Stärke]
 * @type {Record<string, any>}
 */
const SEITEN = {
  titel: {
    folge: ['Fmaj', 'Csus'],
    harfe: 46,
    streicher: 26,
    lauf: true,
    melodie: [
      ['celesta', 0, 2, 74, 2, 52],
      ['celesta', 0, 4, 77, 2, 56],
      ['celesta', 1, 0, 81, 2, 60],
      ['celesta', 1, 2, 79, 2, 54],
      ['celesta', 1, 4, 76, 4, 48],
    ],
  },
  ort: {
    folge: ['F', 'Fmaj', 'Ce', 'Dm', 'Bmaj', 'Am', 'Gm', 'Csus', 'B', 'C', 'F'],
    harfe: 48,
    streicher: 30,
    bass: 40,
    melodie: [
      ['cello', 3, 0, 57, 6, 44],
      ['cello', 4, 0, 58, 5, 42],
      ['cello', 5, 0, 60, 6, 46],
      ['cello', 6, 0, 58, 6, 44],
      ['klarinette', -3, 0, 65, 3, 44],
      ['klarinette', -3, 3, 69, 3, 48],
      ['klarinette', -2, 0, 67, 4, 48],
      ['klarinette', -2, 4, 64, 2, 42],
      ['klarinette', -1, 0, 65, 6, 46],
    ],
  },
  funken: {
    folge: ['F', 'Ce', 'Dm', 'B', 'F', 'Gm', 'C'],
    harfe: 52,
    gitarre: 34,
    streicher: 28,
    bass: 42,
    funkelt: 44,
    melodie: [
      ['klarinette', 0, 0, 72, 3, 44],
      ['celesta', -1, 0, 79, 2, 52],
      ['celesta', -1, 2, 84, 4, 50],
    ],
  },
  volk: {
    folge: ['F', 'B', 'F', 'G', 'C'],
    gitarre: 54,
    zupf: 48,
    bass: 46,
    streicher: 20,
    melodie: [
      ['klarinette', 0, 0, 69, 1, 56],
      ['klarinette', 0, 1, 72, 2, 60],
      ['klarinette', 0, 3, 74, 1, 58],
      ['klarinette', 0, 4, 72, 2, 54],
      ['klarinette', 2, 0, 69, 2, 46],
      ['klarinette', 2, 2, 67, 1, 44],
      ['klarinette', 2, 3, 65, 3, 46],
      ['klarinette', -1, 0, 67, 2, 54],
      ['klarinette', -1, 2, 69, 1, 54],
      ['klarinette', -1, 3, 72, 3, 56],
    ],
  },
  ambra: {
    folge: ['Dm', 'Bmaj', 'F', 'B', 'Fa', 'Gm', 'F', 'B', 'C', 'Dm', 'B', 'C', 'F'],
    harfe: 50,
    streicher: 36,
    bass: 46,
    melodie: [
      ['cello', 2, 0, 53, 3, 54],
      ['cello', 2, 3, 57, 3, 56],
      ['cello', 3, 0, 62, 6, 60],
      ['cello', 4, 0, 60, 4, 56],
      ['cello', 4, 4, 57, 2, 52],
      ['cello', 5, 0, 58, 6, 54],
      ['cello', 7, 0, 62, 3, 56],
      ['cello', 7, 3, 65, 3, 60],
      ['cello', 8, 0, 64, 6, 58],
      ['horn', -3, 0, 62, 3, 46],
      ['horn', -3, 3, 65, 3, 50],
      ['horn', -2, 0, 67, 6, 52],
      ['horn', -1, 0, 69, 6, 50],
      ['celesta', -1, 0, 84, 3, 46],
      ['celesta', -1, 3, 81, 3, 42],
    ],
  },
  schwund: {
    folge: ['F', 'Dm', 'Bmaj', 'Gm', 'Dm', 'Am', 'Bmaj', 'Gm', 'Csus'],
    harfe: 38,
    streicher: 26,
    bass: 32,
    duenn: true,
    melodie: [
      ['klarinette', 1, 0, 69, 6, 38],
      ['klarinette', 2, 0, 65, 6, 36],
      ['cello', 4, 0, 57, 6, 42],
      ['cello', 5, 0, 55, 6, 40],
      ['klarinette', -1, 0, 65, 3, 42],
      ['klarinette', -1, 3, 67, 3, 44],
    ],
  },
  boje: {
    folge: ['Dm', 'Dmc', 'B', 'C', 'Dm', 'G', 'C'],
    gitarre: 46,
    zupf: 40,
    streicher: 28,
    bass: 42,
    melodie: [
      ['horn', 3, 0, 60, 3, 40],
      ['horn', 3, 3, 64, 3, 42],
      ['horn', 4, 0, 65, 6, 44],
      ['celesta', -1, 0, 74, 1, 48],
      ['celesta', -1, 1, 77, 1, 50],
      ['celesta', -1, 2, 81, 1, 54],
      ['celesta', -1, 3, 79, 3, 52],
    ],
  },
  crew: {
    folge: ['F', 'Ce', 'B', 'C'],
    gitarre: 56,
    zupf: 52,
    streicher: 32,
    bass: 50,
    melodie: [
      ['klarinette', 0, 0, 65, 2, 56],
      ['klarinette', 0, 2, 69, 1, 56],
      ['klarinette', 0, 3, 72, 3, 60],
      ['klarinette', -1, 0, 74, 2, 56],
      ['klarinette', -1, 2, 72, 1, 54],
      ['klarinette', -1, 3, 67, 3, 52],
    ],
  },
  herz: {
    folge: ['F', 'Fa', 'B', 'C'],
    gitarre: 48,
    zupf: 44,
    streicher: 28,
    bass: 48,
    puls: 54,
    melodie: [['cello', -1, 0, 60, 6, 50]],
  },
  steuer: {
    folge: ['Dm', 'C'],
    gitarre: 52,
    zupf: 50,
    streicher: 30,
    bass: 50,
    puls: 40,
    melodie: [
      ['klarinette', -1, 3, 67, 1, 52],
      ['klarinette', -1, 4, 69, 2, 54],
    ],
  },
  licht: { folge: ['B', 'Fa', 'Gm'], gitarre: 44, harfe: 44, streicher: 32, bass: 46, puls: 38, funkelt: 46, melodie: [] },
  arm: {
    folge: ['F', 'Dm', 'B', 'C'],
    gitarre: 50,
    zupf: 52,
    streicher: 30,
    bass: 48,
    puls: 40,
    melodie: [
      ['klarinette', 0, 0, 72, 3, 50],
      ['klarinette', 0, 3, 69, 3, 48],
      ['klarinette', -1, 3, 74, 1, 52],
      ['klarinette', -1, 4, 76, 2, 54],
    ],
  },
  schall: {
    folge: ['Dm', 'Es', 'Dm', 'Gm', 'B', 'C', 'F'],
    zupf: 52,
    gitarre: 40,
    streicher: 40,
    bass: 54,
    puls: 56,
    melodie: [
      ['cello', 0, 0, 50, 6, 56],
      ['cello', 1, 0, 51, 6, 58],
      ['cello', 2, 0, 50, 6, 54],
      ['horn', -3, 0, 58, 3, 54],
      ['horn', -3, 3, 62, 3, 58],
      ['horn', -2, 0, 64, 6, 60],
      ['horn', -1, 0, 65, 5, 58],
    ],
  },
  // Das Motiv in voller Grösse, zum ersten Mal für alle
  aufbruch: {
    folge: ['B', 'C', 'Dm', 'B', 'C', 'F'],
    harfe: 58,
    gitarre: 44,
    streicher: 50,
    bass: 54,
    puls: 50,
    melodie: [
      ['horn', -4, 0, 62, 3, 62],
      ['horn', -4, 3, 65, 3, 66],
      ['horn', -3, 0, 69, 6, 72],
      ['horn', -2, 0, 67, 6, 66],
      ['horn', -1, 0, 64, 2, 58],
      ['horn', -1, 2, 65, 6, 62],
      ['cello', -4, 0, 50, 3, 58],
      ['cello', -4, 3, 53, 3, 60],
      ['cello', -3, 0, 57, 6, 64],
      ['cello', -2, 0, 55, 6, 60],
      ['cello', -1, 0, 53, 6, 58],
      ['celesta', -3, 0, 81, 3, 50],
      ['celesta', -2, 0, 79, 3, 48],
      ['celesta', -1, 2, 77, 4, 48],
    ],
  },
};
const INSTRUMENTE = {
  harfe: { programm: 46, laut: 0.8, seite: -0.3, hall: 26 },
  gitarre: { programm: 24, laut: 0.62, seite: 0.28, hall: 16 },
  bass: { programm: 32, laut: 0.55, seite: 0, hall: 10 },
  streicher: { programm: 48, laut: 0.42, seite: 0.1, hall: 34 },
  zupf: { programm: 45, laut: 0.5, seite: -0.15, hall: 24 },
  celesta: { programm: 8, laut: 0.42, seite: 0.35, hall: 34 },
  klarinette: { programm: 71, laut: 0.4, seite: -0.2, hall: 28 },
  cello: { programm: 42, laut: 0.55, seite: 0.2, hall: 28 },
  horn: { programm: 60, laut: 0.42, seite: -0.1, hall: 36 },
  puls: { programm: 47, laut: 0.5, seite: 0, hall: 26 },
};
/** Nachklang nach dem letzten Bild, darin beginnt schon das Spiel */
export const AUSKLANG = 6;

/** @param {{k: string, von: number, d: number}[]} seiten */
export function noten(seiten) {
  const z = rnd(77);
  /** @type {Record<string, number[][]>} */
  const N = Object.fromEntries(Object.keys(INSTRUMENTE).map((k) => [k, []]));
  // Kein Mensch spielt genau auf den Punkt
  const spiel = (wer, t, note, dauer, stark) =>
    N[wer].push([Math.max(0, t + (z() - 0.5) * 0.022), note, dauer, Math.round(stark * (0.92 + z() * 0.16))]);
  for (const { k, von, d } of seiten) {
    const q = SEITEN[k];
    if (!q) continue;
    const n = Math.max(2, Math.round(d / TAKT));
    const takt = d / n;
    const a = takt / 6;
    for (let i = 0; i < n; i++) {
      const [tief, ...T] = A[/** @type {Akkord} */ (q.folge[i === n - 1 ? q.folge.length - 1 : i % (q.folge.length - 1)])];
      const t = von + i * takt;
      const wiege = [0, 1, 2, 3, 2, 1];
      if (q.harfe)
        wiege.forEach((w, j) => {
          if (q.duenn && j % 2) return;
          spiel('harfe', t + j * a, w ? T[w] : tief + 12, a * 5, q.harfe * (j ? 0.82 : 1));
        });
      if (q.gitarre)
        [0, 2, 3, 1, 3, 2].forEach((w, j) => {
          if (j !== 4 || i % 2)
            spiel(
              'gitarre',
              t + j * a,
              w ? T[w] : T[0] - 12 >= 40 ? T[0] - 12 : T[0],
              a * 3.4,
              q.gitarre * [1, 0.7, 0.78, 0.9, 0.66, 0.74][j],
            );
        });
      if (q.bass) {
        spiel('bass', t, tief, a * 3.2, q.bass);
        if (!q.duenn && i % 2) spiel('bass', t + a * 5, tief + (tief < 41 ? 7 : -5), a, q.bass * 0.7);
      }
      if (q.streicher)
        for (const w of T.slice(0, 3)) spiel('streicher', t - 0.04, w + (w < 55 ? 12 : 0), takt * 1.06, q.streicher);
      if (q.zupf)
        for (const j of [1, 2, 4, 5])
          spiel('zupf', t + j * a, T[j % 3 === 1 ? 1 : 2], a * 0.8, q.zupf * (j % 3 === 1 ? 0.95 : 0.72));
      if (q.puls) {
        spiel('puls', t, 41, a * 2, q.puls);
        spiel('puls', t + a, 41, a * 2, q.puls * 0.6);
      }
      if (q.funkelt) for (const [j, w] of [[1, 1], [3, 2], [4, 3]]) if ((i + j) % 2) spiel('celesta', t + j * a, T[w] + 24, a * 3, q.funkelt * 0.8); // biome-ignore format: Achtel und Ton
    }
    if (q.lauf)
      [53, 57, 60, 64, 65, 69, 72, 76, 77].forEach((w, j) => spiel('harfe', von + 0.15 + j * 0.075, w, 2.5, 34 + j * 3));
    for (const [wer, i, j, note, l, stark] of q.melodie) {
      const b = i < 0 ? n + i : i;
      if (b >= 0 && b < n) spiel(wer, von + b * takt + j * a, note, l * a * 0.97, stark);
    }
  }
  // Der letzte Klang bleibt offen stehen und führt hinab ins Spiel
  const ende = seiten.at(-1);
  if (ende) {
    const t = ende.von + ende.d;
    for (const w of [53, 60, 65]) spiel('streicher', t, w, 3.4, 40);
    [41, 53, 60, 65, 69, 72, 77].forEach((w, j) => spiel('harfe', t + j * 0.11, w, 4, 46 - j * 2));
  }
  return Object.entries(INSTRUMENTE).map(([k, o]) => ({ ...o, noten: N[k].sort((x, y) => x[0] - y[0]) }));
}

/**
 * Mischt Musik, Kamin und Papier. Unter der Stimme tritt alles zurück, beim Umblättern kommt es nach vorn.
 * @param {Float32Array[]} musik links und rechts
 * @param {{k: string, von: number, d: number, stimme: number, blatt: boolean}[]} seiten stimme: Länge der Aufnahme
 */
export function mische(musik, rate, seiten) {
  const n = musik[0].length;
  const ganz = seiten.at(-1);
  const aufbruch = ganz ? ganz.von : 0;
  const ende = ganz ? ganz.von + ganz.d : n / rate;
  const z = rnd(5);
  const aus = [new Float32Array(n), new Float32Array(n)];
  // Musik auf gleiche Lautheit
  let s = 0;
  for (let i = 0; i < n; i++) s += musik[0][i] ** 2 + musik[1][i] ** 2;
  const g = 0.052 / (Math.sqrt(s / n / 2) || 1);
  let zurueck = 1;
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = i / rate;
    while (j < seiten.length - 1 && t >= seiten[j + 1].von) j++;
    const q = seiten[j];
    const da = t - (q?.von ?? 0);
    const spricht = q && da > 0.45 && da < 0.7 + q.stimme;
    zurueck += ((spricht ? 0.52 : 1.05) - zurueck) / (rate * (spricht ? 0.22 : 0.4));
    const blende = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (n / rate - t) / 3.5));
    for (const c of [0, 1]) aus[c][i] = musik[c][i] * g * zurueck * blende;
  }
  /** Rauschen zwischen zwei Grenzen, laut(u) und Seite(u) über die Dauer */
  const rausche = (ab, dauer, tief, hoch, laut, seite) => {
    const von = Math.max(0, Math.round(ab * rate));
    const m = Math.round(dauer * rate);
    let a = 0;
    let b = 0;
    for (let i = 0; i < m && von + i < n; i++) {
      const u = i / m;
      const x = z() * 2 - 1;
      a += (x - a) * (1 - Math.exp((-6.283 * hoch) / rate));
      b += (a - b) * (1 - Math.exp((-6.283 * tief) / rate));
      const y = (a - b) * laut(u, i / rate);
      const p = seite(u);
      aus[0][von + i] += y * Math.sqrt((1 - p) / 2);
      aus[1][von + i] += y * Math.sqrt((1 + p) / 2);
    }
  };
  // Kamin: leises Glühen, dazu Knistern. Er bleibt zurück, sobald die Reise beginnt.
  const kamin = (t) => Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (aufbruch + ganz.d * 0.6 - t) / (ganz.d * 0.5)));
  rausche(
    0,
    ende,
    60,
    320,
    (_u, t) => 0.05 * kamin(t) * (0.8 + 0.2 * Math.sin(t * 1.7) * Math.sin(t * 0.61)),
    () => 0,
  );
  for (let t = 0.6; t < ende; t += -Math.log(1 - z() * 0.98) * 0.28) {
    const stark = z() ** 5;
    const seite = (z() - 0.5) * 0.9;
    const f = 1400 + z() * 3600;
    rausche(
      t,
      0.006 + stark * 0.03,
      f * 0.6,
      f * 1.6,
      (u) => (0.05 + stark * 0.3) * kamin(t) * (1 - u) ** 3,
      () => seite,
    );
  }
  // Papier: anheben, durch die Luft, auflegen. Der Deckel ist schwerer.
  for (const q of seiten) {
    if (!q.blatt) continue;
    const deckel = q.k === 'ort';
    const wandert = (u) => 0.55 - u * 1.1;
    const kraus = rnd(q.k.length * 7 + 3);
    let k = 0;
    rausche(q.von + 0.1, 1.5, 900, 5200, (u, t) => {
      if (t * 90 > k) k = Math.ceil(t * 90) + kraus() * 2;
      return 0.075 * Math.sin(Math.PI * u) ** 1.3 * (0.55 + 0.45 * Math.sin(k * 12.9898) ** 2);
    }, wandert); // biome-ignore format: Rascheln in kleinen Stufen
    rausche(
      q.von + 1.55,
      deckel ? 0.35 : 0.2,
      deckel ? 50 : 160,
      deckel ? 260 : 900,
      (u) => (deckel ? 0.5 : 0.16) * (1 - u) ** 3,
      () => -0.5,
    );
  }
  // Mit dem Aufbruch rauscht das Meer herein
  rausche(
    aufbruch,
    n / rate - aufbruch,
    40,
    380,
    (u, t) => 0.1 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 1.5 * (0.85 + 0.15 * Math.sin(t * 0.9)),
    () => 0,
  );
  return aus.map((k) => k.map((v) => Math.tanh(v * 1.1) / 1.1));
}
