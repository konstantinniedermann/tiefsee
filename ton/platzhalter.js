// Erzeugt schlichte Platzhalter für alle Klänge aus Sinus und Rauschen, in der Klangwelt von docs/audio.md.
export const RATE = 24000;
const TAU = Math.PI * 2;
const H = (n) => 440 * 2 ** ((n - 69) / 12);
// Töne in MIDI-Nummern: D3 = 50
const [D2, D3, F3, A3, D4, E4, F4, G4, A4, D5, E5, F5, Fis5, A5] = [38, 50, 53, 57, 62, 64, 65, 67, 69, 74, 76, 77, 78, 81];
const MOTIV = [D4, F4, A4, G4, E4];

class Spur {
  constructor(sek, schleife, saat) {
    this.n = Math.round(sek * RATE);
    this.b = new Float32Array(this.n);
    this.schleife = schleife;
    this.s = saat;
  }
  z() {
    this.s = (this.s * 1103515245 + 12345) & 0x7fffffff;
    return this.s / 0x7fffffff;
  }
  /** Ruft f(t, i) über die Dauer auf und mischt dazu. Schleifen laufen am Ende vorn weiter. */
  misch(ab, dauer, f) {
    const a = Math.round(ab * RATE);
    const m = Math.round(dauer * RATE);
    for (let i = 0; i < m; i++) {
      let k = a + i;
      if (k >= this.n) {
        if (!this.schleife) return;
        k %= this.n;
      }
      this.b[k] += f(i / RATE, i / m);
    }
  }
  /** Angeschlagener Ton: Klavier, Glas, Schale */
  ton(ab, note, dauer, laut = 0.3, art = 'klavier') {
    const f = H(note);
    const teil = {
      klavier: [1, 0.35, 0.14, 0.05],
      glas: [1, 0.05, 0.22, 0.02],
      uhr: [1, 0, 0.3, 0.12],
      schale: [1, 0.3, 0.05, 0.16],
    }[art];
    const mal = { klavier: [1, 2, 3, 4], glas: [1, 2, 2.76, 5.4], uhr: [1, 2, 4, 6.3], schale: [1, 1.005, 2.02, 2.71] }[art];
    const an = { klavier: 0.012, glas: 0.02, uhr: 0.004, schale: 0.03 }[art];
    this.misch(ab, dauer, (t, u) => {
      let y = 0;
      for (let k = 0; k < 4; k++)
        y += teil[k] * Math.sin(TAU * f * mal[k] * t) * Math.exp((-t * (1.6 + k * 1.8) * 2.2) / Math.max(dauer, 0.4));
      return y * laut * Math.min(1, t / an) * Math.min(1, (1 - u) * 8);
    });
  }
  /** Liegender Ton: Streicher oder Fläche */
  liege(ab, note, dauer, laut = 0.1, hell = 0.3) {
    const f = H(note);
    const p = this.z() * TAU;
    this.misch(ab, dauer, (t, u) => {
      const w = TAU * f * t + p + Math.sin(t * 4.3) * 0.12;
      const y = Math.sin(w) + hell * Math.sin(2 * w + 0.4) + hell * 0.5 * Math.sin(3 * w * 1.001) + 0.5 * Math.sin(w * 1.004 + 1);
      return y * laut * Math.sin(Math.PI * Math.min(1, u)) ** 0.7;
    });
  }
  /** Gleitender Ton */
  gleit(ab, von, bis, dauer, laut, huelle = (u) => Math.sin(Math.PI * u), hell = 0.25) {
    let w = 0;
    this.misch(ab, dauer, (_t, u) => {
      w += (TAU * von * (bis / von) ** u) / RATE;
      return (Math.sin(w) + hell * Math.sin(2 * w) + hell * 0.4 * Math.sin(3 * w)) * laut * huelle(u);
    });
  }
  /** Gefiltertes Rauschen zwischen zwei Grenzfrequenzen */
  rausch(ab, dauer, tief, hoch, laut, huelle = (u, _t) => Math.sin(Math.PI * u)) {
    let a = 0;
    let b = 0;
    let c = 0;
    this.misch(ab, dauer, (t, u) => {
      const h = typeof hoch === 'function' ? hoch(u) : hoch;
      const x = this.z() * 2 - 1;
      const ka = 1 - Math.exp((-TAU * h) / RATE);
      a += (x - a) * ka;
      b += (a - b) * ka;
      c += (b - c) * (1 - Math.exp((-TAU * tief) / RATE));
      return (b - c) * laut * huelle(u, t) * Math.sqrt(4000 / Math.max(h, 60));
    });
  }
  stoss(ab, f, laut, dauer = 0.35) {
    let w = 0;
    this.misch(ab, dauer, (t) => {
      w += (TAU * (f + f * 0.9 * Math.exp(-t * 30))) / RATE;
      return Math.sin(w) * laut * Math.min(1, t * 160) * Math.exp((-t * 5) / dauer);
    });
  }
  /** Hall aus vier Rückkopplungen. Schleifen drehen eine Runde zum Einschwingen. */
  hall(menge, sek = 2.4) {
    if (!menge) return this;
    const aus = new Float32Array(this.n);
    for (const d of [0.0497, 0.0671, 0.0833, 0.1031]) {
      const l = Math.round(d * RATE);
      const r = new Float32Array(l);
      const g = 10 ** ((-3 * d) / sek);
      let dumpf = 0;
      for (let i = this.schleife ? -Math.min(this.n, RATE * 6) : 0; i < this.n; i++) {
        const q = ((i % this.n) + this.n) % this.n;
        const k = (((i % l) + l) % l) | 0;
        const y = r[k];
        dumpf += (y - dumpf) * 0.45;
        r[k] = this.b[q] + dumpf * g;
        if (i >= 0) aus[i] += y * 0.25;
      }
    }
    for (let i = 0; i < this.n; i++) this.b[i] = this.b[i] * (1 - menge * 0.5) + aus[i] * menge;
    return this;
  }
}
const ab = (k) => (u) => Math.exp(-u * k);
const an = (k) => (u) => u ** k * (u > 0.97 ? (1 - u) / 0.03 : 1);
const immer = () => 1;

/** Ein Schlag dauert bei 72 Schlägen pro Minute 5/6 Sekunde. Alle Schleifen gehen damit ohne Rest auf. */
const S = 5 / 6;
/** @type {Record<string, (s: Spur, n: number) => any>} */
const BAU = {
  'musik-ruhig': (s, n) => {
    for (let i = 0; i < n / 10; i++) {
      s.liege(i * 10, D2, 14, 0.1, 0.5);
      s.liege(i * 10 + 3, [D3, F3, A3][i % 3], 13, 0.06);
      s.liege(i * 10 + 5, [A3, D4, F4][i % 3], 11, 0.035);
    }
    [D4, A3, F4, E4, D4, G4, A3, F4, A4, D4, E4, A3, D5, A4, F4, G4, D4, A3, E4, D4, F4, A3].forEach((t, i) =>
      s.ton(i * 4.1 + (i % 3) * 0.6, t, 4.5, 0.17),
    );
    for (const t of [18, 47, 76]) s.ton(t, A5, 7, 0.04, 'glas');
    s.hall(0.7, 4);
  },
  'musik-spannung': (s, n) => {
    const lage = [
      [D3, F3, A3],
      [51, F3, 58],
      [D3, F3, 56],
      [49, E4 - 12, A3],
      [D3, G4 - 12, 58],
      [D3, F3, A3],
    ];
    for (let i = 0; i < n / 15; i++) for (const t of lage[i % 6]) s.liege(i * 15, t, 19, 0.06, 0.55);
    for (let i = 0; i < n / (S * 3); i++) s.ton(i * S * 3, D2 + 12, 2.6, 0.13);
    for (let i = 0; i < 16; i++) s.ton(i * 5.6 + (i % 3), [A4, F4, 70, D5][i % 4], 0.5, 0.06);
    s.hall(0.6, 3.2);
  },
  'musik-gefahr': (s, n) => {
    for (let i = 0; i < n / (S / 2); i++) {
      const g = [0, 0, -2, 1][Math.floor(i / 16) % 4];
      s.ton(i * (S / 2), (i % 4 === 3 ? A3 - 12 : D2) + g, 0.5, 0.2);
      if (i % 2) s.ton(i * (S / 2), [D4, F4, A3, E4][i % 4 === 1 ? Math.floor(i / 4) % 4 : 0] + g, 0.7, 0.075);
      if (i % 4 === 0) s.stoss(i * (S / 2), 52, 0.3);
    }
    for (let i = 0; i < n / 7.5; i++) s.liege(i * 7.5, [A3, 58, F4, E4][i % 4], 8.5, 0.045, 0.6);
    s.hall(0.4, 2);
  },
  'musik-hafen': (s, n) => {
    const m = [Fis5 - 12, A4, D5, A4, G4, Fis5 - 12, E4, D4];
    for (let r = 0; r < 4; r++) m.forEach((t, i) => s.ton(r * 15 + i * S * 2, t, 3.2, 0.15));
    for (let i = 0; i < n / 7.5; i++)
      for (const t of [
        [D3, 54, A3],
        [55, 59, D4],
        [52, G4 - 12, 59],
        [A3 - 12, 52, 61],
      ][i % 4])
        s.liege(i * 7.5, t, 9.5, 0.045);
    for (let i = 0; i < 9; i++) s.ton(4 + i * 6.7, [A5, Fis5, 86][i % 3], 1.6, 0.035, 'uhr');
    s.hall(0.5, 2.6);
  },
  'musik-titel': (s) => {
    for (let r = 0; r < 4; r++) {
      MOTIV.forEach((t, i) => s.ton(r * 15 + 1 + i * S * 1.5, t + 12, 3, 0.12, 'uhr'));
      s.ton(r * 15, D3, 9, 0.12, 'schale');
      s.liege(r * 15, D3, 18, 0.05);
      s.liege(r * 15 + 5, A3, 14, 0.04);
    }
    s.hall(0.8, 4.5);
  },
  'musik-notaufstieg': (s) => {
    for (let t = 0; t < 19; t += t < 7 ? S : t < 14 ? S / 2 : S / 4) s.ton(t, D4, 0.6, 0.1 + t * 0.007);
    for (let t = 0; t < 19; t += S) s.stoss(t, 50, 0.2 + t * 0.008);
    [D3, A3, F4, 70].forEach((t, i) =>
      s.misch(
        i * 5,
        19.5 - i * 5,
        (q, u) => Math.sin(TAU * H(t) * q + Math.sin(q * 5) * 0.2) * (0.03 + u * 0.1) * Math.min(1, (1 - u) * 14),
      ),
    );
    s.hall(0.45, 2);
  },
  'musik-finale': (s, n) => {
    for (let r = 0; r < 6; r++)
      MOTIV.forEach((t, i) => {
        s.liege(r * 15 + i * 3, t, 4.6, 0.12, 0.6);
        s.liege(r * 15 + i * 3, t - 12, 4.6, 0.1, 0.5);
      });
    for (let i = 0; i < n / (S / 4); i++) s.ton(i * (S / 4), [D4, F4, A4, D5, A4, F4, E5, F5][i % 8], 0.6, 0.035);
    for (let i = 0; i < n / (S * 2); i++) s.stoss(i * S * 2, 46, 0.3, 0.6);
    s.hall(0.6, 4);
  },
  'musik-schluss': (s) => {
    [D4, 66, A4, G4, E4, D4, A4, D5, Fis5, A4, G4, E4].forEach((t, i) => s.ton(i * 2.7, t, 4.6, 0.2 - i * 0.006));
    for (let i = 0; i < 4; i++) for (const t of [D3, 54, A3]) s.liege(9 + i * 6, t, 9, 0.04);
    [D5, Fis5, A5, 79, E5, D5].forEach((t, i) => s.ton(33 + i * 0.9, t, 2.5, 0.07, 'uhr'));
    s.ton(39.5, D4, 5.4, 0.2);
    s.hall(0.6, 3);
  },
  'umgebung-tiefe': (s, n) => {
    s.rausch(0, n, 25, 90, 0.35, (_u, t) => 0.7 + 0.3 * Math.sin((t / 10) * TAU));
    for (let i = 0; i < 9; i++) s.gleit(i * 6.4 + 2, 420, 640, 0.09, 0.02);
  },
  'umgebung-bauch': (s, n) => {
    for (let i = 0; i < n / 6; i++) {
      s.rausch(i * 6, 3, 60, 260, 0.2);
      s.rausch(i * 6 + 3, 3, 40, 170, 0.2);
      if (i % 3 === 1) s.gleit(i * 6 + 2, 90, 74, 0.7, 0.05, undefined, 0.8);
    }
  },
  'umgebung-kelp': (s, n) => {
    for (let i = 0; i < n / 4; i++) s.rausch(i * 4, 5, 300, 1500, 0.1);
    for (let i = 0; i < 60; i++) s.ton(s.z() * n, 88 + s.z() * 12, 0.03, 0.03);
    s.liege(0, A4, n, 0.004);
    s.hall(0.4);
  },
  'umgebung-wrack': (s, n) => {
    s.rausch(0, n, 25, 80, 0.2, immer);
    for (let i = 0; i < 6; i++) s.gleit(i * 10 + 1, 150 - i * 7, 95, 4, 0.05, undefined, 0.8);
    for (let i = 0; i < 24; i++) s.ton(i * 2.5 + s.z(), 84 + s.z() * 5, 0.12, 0.018, 'uhr');
    s.hall(0.7, 4);
  },
  'umgebung-graben': (s, n) => {
    s.misch(0, n, (t) => (Math.sin(TAU * 41 * t) + Math.sin(TAU * 41.2 * t)) * 0.12);
    for (let i = 0; i < 4; i++) s.ton(i * 15 + 5, D3, 10, 0.07, 'schale');
    s.hall(0.6, 5);
  },
  'umgebung-hafen': (s, n) => {
    for (let i = 0; i < n / 3; i++) s.rausch(i * 3, 2.2, 200, 700, 0.09, (u) => Math.sin(Math.PI * u) ** 3);
    for (let i = 0; i < 10; i++) s.ton(i * 6 + s.z() * 2, [98, 93, 90][i % 3], 1.5, 0.02, 'glas');
    s.hall(0.4);
  },
  'krake-herz': (s) => {
    s.stoss(0.02, 48, 0.8, 0.3);
    s.stoss(0.32, 42, 0.5, 0.35);
  },
  'krake-schwimmen': (s) => [0, 4].forEach((t) => s.rausch(t, 3.8, 90, (u) => 180 + 400 * Math.sin(Math.PI * u), 0.3)),
  'krake-treffer': (s) => {
    s.stoss(0, 55, 0.9, 0.7);
    s.rausch(0, 0.5, 50, 500, 0.5, ab(8));
    s.gleit(0.4, 105, 70, 1.4, 0.2, undefined, 0.6);
    s.hall(0.4);
  },
  'krake-ruf': (s) => {
    s.gleit(0, 147, 220, 2.2, 0.4, undefined, 0.5);
    s.hall(0.6, 3);
  },
  'laterne-schwenk': (s) => {
    s.rausch(0, 4, 120, 420, 0.25, (_u, t) => 0.8 + 0.2 * Math.sin(t * TAU));
    for (let i = 0; i < 8; i++) s.ton(i * 0.5, 80, 0.05, 0.07);
  },
  ping: (s) => {
    s.ton(0, A5, 3, 0.6, 'glas');
    s.hall(0.6, 3);
  },
  'ping-echo': (s) => {
    s.ton(0.1, D5, 1, 0.3, 'glas');
    s.ton(0.5, 79, 1.3, 0.3, 'glas');
    s.hall(0.8, 2);
  },
  'schallstoss-laden': (s) => {
    s.rausch(0, 2, 200, (u) => 300 + 2600 * u, 0.4, an(1.6));
    s.gleit(0, 90, 240, 2, 0.25, an(1.4));
  },
  schallstoss: (s) => {
    s.gleit(0, 190, 42, 1.8, 0.8, (u) => Math.min(1, u * 14) * (1 - u) ** 1.5, 0.4);
    s.rausch(0, 1.5, 60, (u) => 1500 * (1 - u) + 100, 0.4, ab(4));
    s.hall(0.4);
  },
  'arm-strecken': (s) => {
    s.gleit(0, 110, 190, 1.4, 0.15, undefined, 0.8);
    s.rausch(0, 1.4, 200, 1200, 0.2);
  },
  'arm-greifen': (s) => {
    [0, 0.09, 0.17].forEach((t, i) => s.gleit(t, 260 + i * 60, 620, 0.06, 0.4));
    s.ton(0.3, 55, 0.3, 0.6);
  },
  'arm-daneben': (s) => {
    s.gleit(0, 380, 150, 0.45, 0.3);
    [0.55, 0.7].forEach((t) => s.gleit(t, 420, 700, 0.07, 0.15));
  },
  'strom-stecken': (s) => {
    s.ton(0, 62, 0.08, 0.5);
    [A5, 86].forEach((t, i) => s.ton(0.05 + i * 0.05, t, 0.6, 0.16, 'glas'));
  },
  leck: (s) => {
    s.rausch(0, 6, 700, 3200, 0.14, (_u, t) => 0.85 + 0.15 * Math.sin((t * TAU) / 2));
    for (let i = 0; i < 9; i++) s.gleit(i * 0.66 + s.z() * 0.2, 700, 1100, 0.05, 0.12);
  },
  'leck-dicht': (s) => {
    s.rausch(
      0,
      0.5,
      300,
      (u) => 3000 - 2500 * u,
      0.3,
      (u) => 1 - u,
    );
    s.gleit(0.85, 700, 1100, 0.06, 0.2);
  },
  schritte: (s) => {
    for (let i = 0; i < 8; i++) s.stoss(i * 0.25, i % 2 ? 150 : 170, 0.4, 0.07);
  },
  gaehnen: (s) => {
    s.rausch(0, 0.7, 300, (u) => 700 + 900 * u, 0.25);
    s.rausch(0.65, 0.8, 200, (u) => 1500 - 1000 * u, 0.3);
    s.gleit(0.65, 330, 190, 0.8, 0.07);
  },
  schnarchen: (s) => {
    s.rausch(0, 1.7, 90, 420, 0.3, (u, t) => Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(t * TAU * 24)));
    s.rausch(2, 1.7, 150, 800, 0.15);
  },
  'wesen-schlaf': (s) => {
    s.rausch(0, 3, 40, 240, 0.4);
    s.rausch(3, 2.9, 40, 180, 0.4, (u, t) => Math.sin(Math.PI * u) * (0.7 + 0.3 * Math.sin(t * TAU * 11)));
    s.gleit(3, 62, 50, 2.9, 0.12);
  },
  'wesen-erwacht': (s) => {
    s.rausch(0.45, 0.8, 150, (u) => 300 + 2200 * u, 0.6, an(1));
    s.gleit(0.45, 290, 560, 1.4, 0.13, undefined, 0.8);
    s.hall(0.5);
  },
  'wesen-angriff': (s) => {
    s.gleit(0, 62, 95, 1.5, 0.4, an(1.2), 0.9);
    s.rausch(0, 1.5, 80, (u) => 200 + 1500 * u * u, 0.5, an(1.8));
  },
  'wesen-flucht': (s) => {
    s.gleit(0, 330, 130, 0.8, 0.35, undefined, 0.5);
    s.rausch(
      0.6,
      1.4,
      100,
      (u) => 1300 * (1 - u) + 150,
      0.4,
      (u) => Math.min(1, u * 8) * (1 - u),
    );
    s.hall(0.4);
  },
  'wesen-gross': (s) => {
    s.gleit(0, 165, 130, 2.6, 0.4, undefined, 0.4);
    s.gleit(3, 147, 124, 1.5, 0.2, undefined, 0.4);
    s.hall(0.8, 4);
  },
  'wesen-gross-frei': (s) => {
    s.gleit(0, 130, 220, 1.8, 0.4, undefined, 0.4);
    s.gleit(1.8, 220, 220, 0.9, 0.3, undefined, 0.4);
    s.gleit(2.7, 294, 294, 1.3, 0.3, undefined, 0.4);
    s.rausch(3.6, 1.3, 60, 500, 0.4);
    s.hall(0.7, 3);
  },
  warnung: (s) => {
    s.ton(0, D3, 0.7, 0.6);
    s.ton(0.3, 51, 0.7, 0.7);
    s.liege(0, D2, 1, 0.2, 0.7);
  },
  leuchtfeuer: (s) => {
    s.rausch(0, 0.6, 300, 1500, 0.1);
    [D4, A4].forEach((t, i) => s.ton(0.05 + i * 0.12, t, 2.8, 0.4, 'schale'));
    s.hall(0.6, 3);
  },
  fund: (s) => {
    [D5, F5, A5].forEach((t, i) => s.ton(i * 0.09, t, 0.75, 0.35, 'glas'));
    s.hall(0.4, 1.5);
  },
  'auftrag-geschafft': (s) => {
    for (const t of [D3, F3, A3]) s.ton(0, t, 1.8, 0.2);
    for (const t of [D3, 54, A3, D4]) {
      s.ton(1.2, t, 3.6, 0.2);
      s.liege(1, t, 3.8, 0.06);
    }
    [D5, Fis5, A5].forEach((t, i) => s.ton(1.5 + i * 0.35, t, 2.2, 0.13, 'uhr'));
    s.hall(0.5);
  },
  gescheitert: (s) => {
    [A5, F5, E5, D5].forEach((t, i) => s.ton([0, 0.5, 1.15, 2][i], t, 1.8, 0.25, 'uhr'));
    for (const t of [D3, A3]) s.liege(1.4, t, 2.6, 0.08);
    s.hall(0.5);
  },
  'ausbau-waechst': (s) => {
    s.gleit(0, 90, 170, 2, 0.2, undefined, 1);
    [D4, A4, D5, F5].forEach((t, i) => s.liege(i * 0.4, t, 2, 0.05));
    s.ton(2, A5, 1, 0.4, 'glas');
    s.hall(0.4);
  },
  'figur-kommt': (s) => {
    s.rausch(0, 0.12, 800, 4000, 0.4, ab(5));
    s.ton(0.12, A4, 0.65, 0.5);
  },
  kulisse: (s) => {
    s.rausch(0, 1.7, 500, 2800, 0.25);
    s.ton(1.7, 48, 0.25, 0.5);
  },
  'handy-tipp': (s) => s.stoss(0, 420, 0.8, 0.07),
  'handy-gut': (s) => s.ton(0, A5, 0.4, 0.7, 'glas'),
  'handy-schlecht': (s) => s.stoss(0, 130, 0.9, 0.25),
  'handy-kurbel': (s) => s.stoss(0, 900, 0.5, 0.03),
  'handy-dran': (s) => {
    s.ton(0, A4, 0.3, 0.6);
    s.ton(0.17, D5, 0.33, 0.7);
  },
  // Je Station ein eigener Ruf: gleiche Lautheit, andere Bewegung
  'handy-dran-steuer': (s) => {
    s.ton(0, D5, 0.3, 0.6);
    s.ton(0.16, A4, 0.3, 0.6);
    s.ton(0.32, D5, 0.36, 0.7);
  },
  'handy-dran-licht': (s) => {
    s.ton(0, A5, 0.4, 0.6, 'glas');
    s.ton(0.22, A5 * 1.5, 0.55, 0.6, 'glas');
  },
  'handy-dran-maschine': (s) => {
    s.stoss(0, 300, 0.8, 0.1);
    s.stoss(0.14, 300, 0.8, 0.1);
    s.ton(0.28, A4, 0.4, 0.7);
  },
  'handy-dran-arm': (s) => {
    s.ton(0, A4, 0.2, 0.7);
    s.ton(0.12, A4, 0.2, 0.7);
    s.ton(0.3, A5, 0.38, 0.7);
  },
  'handy-tausch': (s) => {
    s.stoss(0, 300, 0.7, 0.08);
    s.stoss(0.14, 300, 0.7, 0.08);
    s.ton(0.27, A5, 0.33, 0.5, 'glas');
  },
};
/** @returns {Float32Array[]} ein oder zwei Kanäle */
export function platzhalter(name, sekunden, schleife, stereo) {
  return Array.from({ length: stereo ? 2 : 1 }, (_, k) => {
    const s = new Spur(sekunden, schleife, 77 + k * 1301);
    BAU[name](s, sekunden);
    return s.b;
  });
}
