// Das Buch der Neige: Der Vorspann der Reise. Die Schrift gehört einer fremden Kultur, lesbar sind nur Namen. Die Bilder leben.
import { ortVon, stationVon } from '../spiel/crew.js';
import { KAPITEL, szenenteil } from '../spiel/geschichte.js';
import { klemme } from '../spiel/hilfen.js';
import { bildnis, figur } from '../zeichnen/figur.js';
import { BLICK, krake, langerArm } from '../zeichnen/krake.js';
import { an, eck, F, fuell, kegel, kreis, leinwand, rnd, schild, strich, text, viel } from '../zeichnen/stift.js';
import { NAMEN, symbol } from '../zeichnen/symbole.js';
import { haus } from '../zeichnen/welt.js';
import { augen, ding, wesen } from '../zeichnen/wesen.js';

const K = F.schwarz;
const PAPIER = '#f1d9a4';
const TINTE = '#6a4630';
const BLASS = '#b98f5e';
const zw = (a, b, u) => a + (b - a) * u;
const sanft = (u) => {
  const v = klemme(u, 0, 1);
  return v * v * (3 - 2 * v);
};
/** Zeitfenster: 0 bis a, 1 ab b */
const fenster = (u, a, b) => sanft((u - a) / (b - a));

/* ---------- Papier und fremde Schrift ---------- */
const ZEICHEN = [
  'M0 -10V10M-7 -4Q0 -12 7 -4',
  'M-7 8Q-8 -10 0 -10T7 8M-4 0H4',
  'M-7 -8L7 8M0 0L7 -9',
  'M-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M0 -11V-7',
  'M-8 -6Q-2 -12 1 -4T8 -2M-8 6Q-2 0 1 8T8 8',
  'M-6 -10V10M-6 0Q6 -6 6 10',
  'M-7 9L0 -10L7 9M0 -2V9',
  'M-8 0H8M-4 -8V8M4 -8V8',
  'M6 -9Q-9 -8 -5 1T6 9',
  'M-7 -9Q0 4 7 -9M0 -2V10',
];
/** Zeilen: mal Wellen, mal Zeichen. s: Startwert, damit jede Seite anders aussieht */
function zeilen(g, x, y, b, n, s, abstand = 34) {
  const z = rnd(s);
  for (let i = 0; i < n; i++) {
    const yy = y + i * abstand;
    const ende = x + b * (i === n - 1 ? 0.35 + z() * 0.3 : 0.93 + z() * 0.07);
    let xx = x;
    while (xx < ende - 20) {
      if (z() < 0.62) {
        const l = Math.min(ende - xx, 40 + z() * 110);
        let d = `M${xx} ${yy}`;
        for (let q = xx; q < xx + l - 12; q += 12) d += `q3 ${-5 - z() * 6} 6 0t6 0`;
        strich(g, new Path2D(d), 3, z() < 0.8 ? TINTE : BLASS);
        xx += l + 18;
      } else
        for (let k = 1 + Math.floor(z() * 4); k > 0 && xx < ende - 16; k--) {
          an(g, xx + 9, yy - 2, 0.95, 0, () => strich(g, ZEICHEN[Math.floor(z() * ZEICHEN.length)], 3, TINTE));
          xx += 24;
        }
      xx += 6;
    }
  }
}
function initiale(g, x, y, s) {
  fuell(g, schild(x, y, 84, 84, 4), '#a83a2c');
  an(g, x + 42, y + 42, 2.7, 0, () => strich(g, ZEICHEN[s % ZEICHEN.length], 3.4, PAPIER));
}
/** Eine Seite mit abgegriffenem Rand. Links und rechts sind spiegelgleich, darum passt ein Blatt nach dem Wenden genau. */
const SEITE = [0, 1].map((q) => {
  const z = rnd(63);
  const P = [];
  const x = (d) => (q ? 960 + d : 960 - d);
  const bogen = (u, a, b, c) => (1 - u) ** 2 * a + 2 * u * (1 - u) * b + u * u * c;
  for (let i = 0; i <= 30; i++) P.push([x((i / 30) * 846), bogen(i / 30, 62, 22, 60) + z() * 4]);
  for (let i = 1; i < 30; i++) P.push([x(846 - z() * (z() < 0.12 ? 17 : 6)), 60 + (i / 30) * 902]);
  for (let i = 30; i >= 0; i--) P.push([x((i / 30) * 846), bogen(i / 30, 978, 936, 962) - z() * 4]);
  return viel(P);
});
const seite = (q) => SEITE[q ? 1 : 0];
/** Gerissener Rand eines Bildes */
const raender = new Map();
function rand(b, h, s) {
  const k = `${b}|${h}|${s}`;
  if (!raender.has(k)) {
    const z = rnd(s * 97 + 5);
    const P = [];
    const reihe = (x0, y0, x1, y1) => {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 46);
      for (let i = 0; i < n; i++) P.push([zw(x0, x1, i / n) + (z() - 0.5) * 9, zw(y0, y1, i / n) + (z() - 0.5) * 9]);
    };
    reihe(0, 0, b, 0);
    reihe(b, 0, b, h);
    reihe(b, h, 0, h);
    reihe(0, h, 0, 0);
    raender.set(k, new Path2D(viel(P)));
  }
  return raender.get(k);
}
/** Ein Bild auf der Seite. tu zeichnet in Bildkoordinaten ab links oben. */
function bild(g, x, y, b, h, s, tu) {
  an(g, x, y, 1, 0, () => {
    const p = rand(b, h, s);
    strich(g, p, 9, BLASS);
    g.save();
    g.clip(p);
    tu();
    g.restore();
    strich(g, p, 4, K);
  });
}
/** Schichten aus Papier, hell um einen Ort */
function schichten(g, b, h, farben, x, y, r) {
  g.fillStyle = farben[0];
  g.fillRect(0, 0, b, h);
  farben.slice(1).forEach((f, i) => kreis(g, x, y, r * (1 - i / farben.length), f));
}
const NACHT = ['#14123a', '#201f52', '#292a70', '#38388a'];
const TIEF = ['#0d0b28', '#14123a', '#1b1a4a', '#242461'];
const ABEND = ['#292a70', '#4a4aa0', '#8a5a86', '#d98a56'];

/* ---------- Bausteine der Bilder ---------- */
/** Ein Funke aus der Tiefe */
function funke(g, x, y, r, a = 1) {
  g.globalAlpha = a * 0.28;
  kreis(g, x, y, r * 3.4, F.gold);
  g.globalAlpha = a;
  fuell(g, new Path2D(viel(eck(x, y, r * 1.5, 4))), F.licht[0]);
  g.globalAlpha = 1;
}
/** Aufsteigende Funken in einem Feld. dicht: Anteil, der noch kommt */
function funken(g, t, b, h, n, dicht = 1, oben = 0) {
  for (let i = 0; i < n; i++) {
    if ((i * 0.618) % 1 > dicht) continue;
    const v = (t * (0.05 + (i % 4) * 0.012) + i * 0.377) % 1;
    const x = ((i * 211) % b) + Math.sin(t * 0.8 + i) * 16;
    funke(g, x, h - v * (h - oben), 4 + (i % 3) * 1.6, Math.min(1, v * 6, (1 - v) * 5));
  }
}
/** Boje mit Glut im Bauch. voll: 0 leer bis 1, takt: eigener Beginn des Schaukelns. Treibt sie, muss er fest sein, sonst zappelt sie. */
function boje(g, x, y, s, voll, t, neig = 0, takt = x) {
  an(g, x, y + Math.sin(t * 1.3 + takt) * 5, s, Math.sin(t + takt) * 0.1 + neig, () => {
    if (voll > 0.02) {
      g.globalAlpha = voll * 0.3;
      kreis(g, 0, 14, 92, F.gold);
      g.globalAlpha = 1;
    }
    strich(g, 'M0 44Q-24 90 8 130T0 190', 6, K);
    fuell(g, 'M-34 46L-20 -20H20L34 46Q0 62 -34 46Z', K);
    fuell(g, 'M-24 38L-15 -11H15L24 38Q0 48 -24 38Z', '#3a2b45');
    if (voll > 0.02) {
      g.save();
      g.beginPath();
      g.rect(-30, 44 - 58 * voll, 60, 62);
      g.clip();
      fuell(g, 'M-24 38L-15 -11H15L24 38Q0 48 -24 38Z', F.licht[1]);
      g.restore();
    }
    strich(g, 'M0 -20V-46', 7, K);
    kreis(g, 0, -52, 9, K);
  });
}
/** Zwielicht: spitze Häuser, in der Mitte der Turm mit der grossen Lampe. licht: 0 bis 1, an: wie viele Fenster leuchten */
const DAECHER = [
  [-330, 62, 120, 1],
  [-262, 70, 190, 2],
  [-186, 60, 150, 1],
  [-112, 74, 240, 2],
  [104, 78, 210, 2],
  [182, 62, 160, 1],
  [252, 72, 230, 2],
  [330, 58, 130, 1],
];
function stadt(g, x, y, s, t, licht, offen = 1) {
  an(g, x, y, s, 0, () => {
    const [lx, ly] = [0, -428];
    for (const [r, a] of [
      [330, 0.1],
      [220, 0.14],
      [120, 0.24],
    ]) {
      g.globalAlpha = a * licht;
      kreis(g, lx, ly, r * (0.96 + Math.sin(t * 2.2) * 0.03), F.gold);
    }
    g.globalAlpha = 1;
    DAECHER.forEach(([q, w, h, f], i) => {
      // Zuerst wird es am Rand dunkel
      const hell = offen > Math.abs(q) / 360 && licht > (Math.abs(q) / 360) * 0.7;
      haus(g, q, 0, w, h, f, K, hell ? F.creme : '#262350', hell ? F.bauch[2] : '#201d45');
      if (i % 3 === 1) strich(g, `M${q + 14} ${-h - 40}V${-h - 78}`, 7, K);
    });
    fuell(g, 'M-34 0L-24 -380H24L34 0Z', K);
    fuell(g, 'M-44 -380H44L34 -396H-34Z', K);
    const p = 0.35 + licht * 0.65;
    kreis(g, lx, ly, 34, K);
    if (licht > 0.03) kreis(g, lx, ly, 26 * p, F.licht[3]);
    if (licht > 0.03) kreis(g, lx, ly, 17 * p, F.licht[0]);
    strich(g, 'M-34 -396V-456M34 -396V-456', 6, K);
    fuell(g, 'M-50 -452Q-14 -470 0 -522Q14 -470 50 -452Z', K);
  });
}
/** Ein Schemen, der verblasst. da: 1 fest bis 0 fort, der Hut bleibt */
function schemen(g, nr, x, y, s, da, o = {}) {
  if (da > 0.01) {
    g.globalAlpha = da;
    figur(g, nr, { x, y: y - (1 - da) * 10 * s, s, ...o });
    g.globalAlpha = 1;
  }
}
const ambra = (g, G, x, y, s, t, o = {}) =>
  an(g, x, y, s, 0, () =>
    krake(g, {
      t,
      gross: G.gross,
      ausbau: G.ausbau,
      zug: [0.15, 0.1 + Math.sin(t) * 0.1],
      blick: [0, 0],
      lampe: [400, -260],
      ...o,
    }),
  );

/** Korallen am Riff. farbig: 1 bunt, 0 ausgebleicht */
function korallen(g, t, orte, farbig) {
  orte.forEach(([x, y, s], i) =>
    an(g, x, y, s, Math.sin(t * 0.7 + i) * 0.03, () => {
      const form =
        i % 2 ? 'M0 10V-52M0 -20Q-30 -28 -30 -62M0 -30Q28 -36 30 -74' : 'M-8 10Q-14 -40 -44 -58M0 10V-84M8 10Q14 -34 46 -46';
      strich(g, form, 15, '#a9a6bd');
      g.globalAlpha = farbig;
      strich(g, form, 15, ['#d9583f', '#e08a3c', '#a8487a'][i % 3]);
      g.globalAlpha = 1;
    }),
  );
}
function leuchtfisch(g, x, y, s, t) {
  an(g, x, y, s, Math.sin(t * 2) * 0.06, () => {
    g.globalAlpha = 0.22;
    kreis(g, 0, 0, 34, F.gold);
    g.globalAlpha = 1;
    const f = Math.sin(t * 9) * 5;
    fuell(g, `M26 0Q6 -17 -14 -3L-32 ${-13 + f}L-27 0L-32 ${13 + f}L-14 3Q6 17 26 0Z`, K);
    strich(g, 'M14 0Q2 -6 -10 0', 5, F.licht[1]);
  });
}
/**
 * Die Neige: Funken steigen aus der Tiefe, am Riff warten die Bojen, oben sammelt die Laterne das Licht. Zwei Seiten Text, ein Bild.
 * Der Hang fällt immer weiter, sein Ende kommt nie ins Bild.
 */
function hang(g, _G, t, u, k) {
  bild(g, 170, 116, 1580, 650, 1, () => {
    const zwei = k === 'funken';
    const ab = zwei ? 0 : fenster(u, 0.2, 0.56);
    const auf = zwei ? 1 : fenster(u, 0.6, 0.86);
    const riff = zwei ? fenster(u, 0.02, 0.22) : 0;
    const turm = zwei ? fenster(u, 0.5, 0.78) : 0;
    const fahrt = (a, b, c, d, e) => zw(zw(zw(zw(a, b, ab), c, auf), d, riff), e, turm);
    const s = fahrt(0.66, 0.95, 1.2, 0.88, 1.12);
    const x = fahrt(1180, 2000, 640, 1010, 620);
    const y = fahrt(560, 1480, 300, 330, 250);
    g.fillStyle = '#4a4aa0';
    g.fillRect(0, 0, 1580, 650);
    an(g, 790 - x * s, 325 - y * s, s, 0, () => {
      ['#4a4aa0', '#3d3d92', '#30307c', '#252566', '#1a194c', '#15133f', '#110f36'].forEach((f, i) => {
        g.fillStyle = f;
        g.fillRect(-600, i ? 60 + i * 210 : -900, 4800, 3400);
      });
      funken(g, t, 3000, 2300, 90, 1, 300);
      fuell(
        g,
        'M-600 424Q200 416 860 440Q1000 470 1060 640Q1130 800 1330 830Q1500 860 1560 1060Q1620 1250 1860 1290Q2060 1330 2120 1580Q2180 1830 2440 1880Q2700 1930 2760 2260Q2840 2700 3300 2900V5200H-600Z',
        K,
      );
      for (const [a, b, h] of [
        [1180, 818, 90],
        [1430, 850, 120],
        [1700, 1262, 110],
        [1980, 1326, 140],
        [2330, 1870, 130],
      ])
        strich(g, new Path2D(`M${a} ${b + 20}q${Math.sin(t + a) * 14} ${-h * 0.6} ${Math.sin(t * 0.8 + a) * 22} ${-h}`), 13, K);
      // Weiter unten am Hang wohnt noch jemand
      for (const [a, b] of [
        [1440, 838],
        [1475, 842],
        [1930, 1296],
        [2300, 1850],
      ]) {
        g.globalAlpha = 0.5 + Math.sin(t * 1.7 + a) * 0.2;
        kreis(g, a, b, 5, F.gold);
        g.globalAlpha = 1;
      }
      const voll = zwei ? 0.2 + fenster(u, 0.05, 0.32) * 0.8 : 0.2;
      const heim = zwei ? fenster(u, 0.33, 0.68) : 0;
      const orte = [
        [1140, 330],
        [1350, 420],
        [1560, 350],
      ];
      // Die Funken ziehen in die Bojen
      if (zwei)
        for (let i = 0; i < 24; i++) {
          const v = (t * 0.11 + i * 0.377) % 1;
          const [a, b] = orte[i % 3];
          funke(
            g,
            zw(a + ((i * 97) % 340) - 170, a, sanft(v * 1.2)),
            zw(940, b + 20, v),
            6 + (i % 3) * 2,
            Math.min(1, v * 5, (1 - v) * 8),
          );
        }
      orte.forEach(([a, b], i) => boje(g, a, b, 1.05, i === 0 ? voll * (1 - heim) : voll, t));
      // Die Glut der ersten kommt in die Laterne
      if (heim > 0 && heim < 1)
        for (let i = 0; i < 9; i++) {
          const v = klemme(heim * 1.7 - i * 0.085, 0, 1);
          if (v > 0 && v < 1) funke(g, zw(orte[0][0], 520, v), zw(orte[0][1], 116, v) - Math.sin(v * Math.PI) * 120, 9);
        }
      stadt(g, 520, 434, 0.72, t, 0.45 + auf * 0.15 + fenster(heim, 0.5, 1) * 0.55, 0.15 + auf * 0.95);
    });
    g.globalAlpha = zwei ? 0 : Math.min(fenster(u, 0.24, 0.31), 1 - fenster(u, 0.56, 0.62));
    text(g, 'Die Neige', 420, 150, 118, { rand: 20 });
    g.globalAlpha = zwei ? 1 - fenster(u, 0.02, 0.1) : fenster(u, 0.88, 0.95);
    text(g, 'Zwielicht', 1130, 190, 124, { rand: 20, farbe: F.gold });
    g.globalAlpha = 1;
  });
}

/* ---------- Die Doppelseiten. u: 0 bis 1 innerhalb der Seite ---------- */
const BLATT = {
  ort: {
    papier(g) {
      zeilen(g, 180, 822, 700, 3, 11);
      zeilen(g, 1040, 822, 700, 3, 12);
    },
    bild: hang,
  },
  volk: {
    papier(g) {
      initiale(g, 176, 740, 3);
      zeilen(g, 284, 764, 600, 2, 21);
      zeilen(g, 180, 850, 710, 3, 22);
      zeilen(g, 1040, 140, 690, 4, 23);
      text(g, 'Die Schemen', 536, 172, 92, { farbe: '#8c3526' });
    },
    bild(g, _G, t, u) {
      bild(g, 170, 210, 730, 490, 2, () => {
        schichten(g, 730, 490, ABEND, 365, 210, 520);
        for (const [x, w, h] of [
          [40, 120, 300],
          [190, 96, 210],
          [560, 110, 240],
          [700, 130, 340],
        ])
          haus(g, x, 440, w, h, 3, '#2a2358');
        strich(g, 'M-20 60Q360 170 760 40', 4, K);
        [120, 260, 400, 540, 660].forEach((x, i) => {
          const y = 60 + Math.sin((x / 730) * Math.PI) * 62;
          strich(g, `M${x} ${y - 8}v20`, 4, K);
          kreis(g, x, y + 24, 30, 'rgba(255,196,92,.25)');
          fuell(g, viel(eck(x, y + 24, 15, 6)), i % 2 ? F.gold : F.creme);
        });
        fuell(g, 'M0 432Q360 414 730 436V490H0Z', K);
        for (let i = 0; i < 6; i++) {
          const dir = i % 2 ? -1 : 1;
          const x = ((((i * 190 + dir * t * (26 + i * 4)) % 900) + 900) % 900) - 85;
          figur(g, (i * 3 + 1) % 10, {
            x,
            y: 446 + (i % 3) * 12,
            s: 1.25 + (i % 3) * 0.18,
            blick: dir,
            geht: t * 0.55 + i,
            rand: '#6a5a9a',
          });
        }
      });
      bild(g, 1020, 270, 730, 640, 3, () => {
        // Ein Funke zündet die Laterne an, und mit dem Licht werden die Schatten fest
        const an1 = fenster(u, 0.5, 0.68);
        const flug = fenster(u, 0.34, 0.52);
        schichten(g, 730, 640, TIEF, 365, 300, 460);
        for (const [r, a] of [
          [330, 0.16],
          [230, 0.2],
          [140, 0.3],
        ]) {
          g.globalAlpha = a * an1 * (0.95 + Math.sin(t * 3) * 0.05);
          kreis(g, 300, 250, r * (0.6 + an1 * 0.4), F.gold);
        }
        g.globalAlpha = 1;
        fuell(g, 'M0 556Q360 540 730 560V640H0Z', K);
        strich(g, 'M230 560V170Q230 130 300 130V196', 12, K);
        fuell(g, viel(eck(300, 246, 58, 6)), K);
        fuell(g, viel(eck(300, 246, 42, 6)), an1 > 0.05 ? F.licht[3] : '#2a2550');
        if (an1 > 0.05) kreis(g, 300, 246, 27 * an1, F.licht[0]);
        const da = 0.3 + an1 * 0.7;
        schemen(g, 5, 120, 556, 1.9, da, { blick: 1, rand: '#7a6aa8' });
        schemen(g, 8, 650, 560, 1.7, da, { blick: -1, rand: '#7a6aa8' });
        schemen(g, 3, 480, 556, 2.8, 0.55 + an1 * 0.45, { blick: -1, arm: zw(-0.2, -0.9, flug), rand: '#7a6aa8' });
        if (flug < 1) funke(g, zw(396, 300, flug), zw(400, 246, flug) - Math.sin(flug * Math.PI) * 50, 9);
      });
    },
  },
  ambra: {
    papier(g) {
      zeilen(g, 180, 850, 690, 3, 41);
      zeilen(g, 1040, 850, 700, 3, 42);
    },
    bild(g, G, t, u) {
      bild(g, 170, 116, 1580, 690, 6, () => {
        // Zusammen: Die Schemen geben Takt und Licht, Ambra schwimmt und greift
        const hin = fenster(u, 0.64, 0.8);
        const innen = fenster(u, 0.46, 0.58);
        const strahl = fenster(u, 0.58, 0.64);
        const griff = Math.min(fenster(u, 0.76, 0.82), 1 - fenster(u, 0.85, 0.95));
        const fest = u > 0.82;
        const x = zw(420, 640, hin);
        const y = 312 + Math.sin(t * 0.9) * 7;
        const s = 0.76;
        schichten(g, 1580, 690, TIEF, x, y, 900);
        funken(g, t, 1580, 690, 16, 0.8);
        for (const [r, a] of [
          [470, 0.12],
          [360, 0.16],
          [250, 0.2],
        ]) {
          g.globalAlpha = a;
          kreis(g, x, y, r + Math.sin(t * 2) * 6, F.bauch[2]);
        }
        g.globalAlpha = 1;
        const lampe = [430, -110];
        const [lx, ly] = [x + lampe[0] * s, y + lampe[1] * s];
        for (const [r, f] of [
          [620, F.licht[3]],
          [430, F.licht[2]],
          [230, F.licht[0]],
        ]) {
          g.globalAlpha = 0.6 * strahl;
          kegel(g, lx, ly, 0.1, 0.27, Number(r));
          g.fillStyle = String(f);
          g.fill();
        }
        g.globalAlpha = 1;
        fuell(g, 'M0 650Q260 610 520 640T1000 650Q1130 640 1200 570Q1290 500 1420 520L1580 490V690H0Z', K);
        korallen(g, t, [[1240, 545, 1.1], [1370, 520, 0.8], [1510, 505, 1.2], [90, 645, 1]], 1); // biome-ignore format: Orte
        boje(g, 1440, 250, 1.15, 1, t);
        const start = [1180, 330];
        const bord = [x + 70, y + 130];
        const zu = fest ? 1 - griff : 0;
        const wo = [zw(start[0], bord[0], zu), zw(start[1], bord[1], zu)];
        if (u < 0.95) boje(g, wo[0], wo[1], 1.15 - zu * 0.5, 1, t, 0, 1);
        if (griff > 0.03) langerArm(g, x + 44, y + 150, start[0] - 16, start[1] + 10, Math.max(0.12, griff), fest ? 1 : 0);
        const takt = (t * 1.1) % 1;
        const schlag = Math.max(0, Math.sin(takt * Math.PI * 4)) * (takt < 0.5 ? 1 : 0);
        const crew = [0, 1, 2].map((i) => ({
          hut: i,
          x: zw([-20, 40, 100][i], [-92, 105, -105][i], innen),
          y: i === 0 ? 127 : -21,
          s: 1,
          blick: i === 1 ? 1 : -1,
          geht: innen > 0 && innen < 1 ? t : 0,
          arm: i === 0 ? 0.1 + schlag * 0.7 : i === 1 ? 0.1 + Math.sin(t * 5) * 0.3 * strahl : 0.12,
        }));
        ambra(g, G, x, y, s, t, {
          gross: false,
          zug: [0.15 + Math.sin(hin * Math.PI) * 0.8, 0.1],
          blick: [0.7, 0],
          crew: innen > 0.02 ? crew : [],
          puls: 1 + schlag * 0.16,
          lampe,
          armFrei: griff > 0.03 ? [false, true] : [true, true],
        });
        // Vier warten draussen und steigen ein
        [120, 200, 820, 910].forEach((a, i) => {
          const v = fenster(u, 0.4 + i * 0.02, 0.5 + i * 0.02);
          if (v < 1)
            figur(g, i < 3 ? i : 6, {
              x: zw(a, x, v),
              y: zw(640, y + 96, v) - Math.sin(v * Math.PI) * 40,
              s: zw(1.4, 0.7, v),
              blick: i < 2 ? 1 : -1,
              arm: v > 0 ? -0.9 : 0.12,
              rand: '#7a6aa8',
            });
        });
        g.globalAlpha = Math.min(fenster(u, 0.22, 0.27), 1 - fenster(u, 0.54, 0.6));
        text(g, 'Ambra', 1130, 170, 140, { rand: 20, farbe: F.gold });
        g.globalAlpha = 1;
      });
    },
  },
  schwund: {
    papier(g) {
      zeilen(g, 180, 790, 700, 4, 51);
      zeilen(g, 1040, 140, 690, 3, 52);
      zeilen(g, 1040, 880, 690, 2, 53);
    },
    bild(g, _G, t, u) {
      bild(g, 170, 116, 730, 610, 7, () => {
        g.fillStyle = TIEF[2];
        g.fillRect(0, 0, 730, 610);
        ['#14123a', '#0d0b28', '#08071c'].forEach((f, i) => {
          g.fillStyle = f;
          g.fillRect(0, 210 + i * 130, 730, 460);
        });
        funken(g, t, 730, 640, 26, 1 - fenster(u, 0.08, 0.4) * 0.9, 200);
        // Eine leere Boje neben schwach gefüllten
        [110, 290, 470, 640].forEach((x, i) =>
          boje(g, x, 150 + (i % 2) * 40, 1.1, 1 - fenster(u, 0.18, 0.34 + i * 0.03) * [0.55, 1, 0.7, 1][i], t),
        );
        // Den Leuchtfischen fehlen die Funken, sie ziehen weg
        const weg = fenster(u, 0.34, 0.6);
        for (let i = 0; i < 9; i++) {
          const x = 180 + (i % 5) * 76 + Math.sin(t * 0.7 + i) * 12 + weg * weg * 760;
          leuchtfisch(g, x, 330 + ((i * 47) % 130) + Math.sin(t * 1.6 + i) * 7, 0.9 + (i % 3) * 0.18, t + i);
        }
        fuell(g, 'M0 560Q180 520 380 548T730 530V610H0Z', K);
        korallen(g, t, [[90, 552, 1.2], [220, 540, 0.9], [350, 550, 1.3], [500, 548, 1], [640, 538, 1.25]], 1 - fenster(u, 0.46, 0.68)); // biome-ignore format: Orte
      });
      bild(g, 1020, 250, 730, 580, 8, () => {
        const aus = fenster(u, 0.5, 0.95) * 0.5;
        schichten(g, 730, 580, NACHT, 365, 160, 560);
        stadt(g, 365, 470, 0.8, t, 1 - aus, 1.1 - aus * 0.6);
        fuell(g, 'M0 466Q360 452 730 466V580H0Z', K);
        // Man schaut hinauf und macht sich Gedanken
        [
          [90, 9],
          [196, 4],
          [540, 7],
          [648, 2],
        ].forEach(([x, nr], i) =>
          figur(g, nr, {
            x: x + (1 - fenster(u, 0.68, 0.84)) * (i < 2 ? -260 : 260),
            y: 556,
            s: 1.55,
            blick: i < 2 ? 1 : -1,
            geht: u > 0.68 && u < 0.84 ? t : 0,
            arm: i === 1 ? -0.7 : 0.12,
            rand: '#8a7ac0',
          }),
        );
      });
    },
  },
  boje: {
    papier(g) {
      zeilen(g, 180, 850, 690, 3, 61);
      zeilen(g, 1040, 850, 700, 2, 62);
    },
    bild(g, _G, t, u) {
      bild(g, 170, 116, 1580, 690, 9, () => {
        // Die Kamera zieht von den leeren Bojen am Riff hinaus zu der einen, die weit draussen treibt
        const weg = fenster(u, 0.2, 0.52);
        const kx = weg * 1500;
        schichten(g, 1580, 690, TIEF, zw(330, 900, weg), 330, 820);
        for (let i = 0; i < 8; i++) {
          const y = 110 + i * 58;
          const x = ((t * 22 + i * 431 - kx * 0.5) % 2100 + 2100) % 2100 - 300; // biome-ignore format: Umlauf
          strich(g, new Path2D(`M${x} ${y}q70 ${-14 - Math.sin(t * 0.5 + i) * 6} 140 0t140 0`), 5, 'rgba(160,166,240,.2)');
        }
        g.save();
        g.translate(-kx, 0);
        stadt(g, 230, 640, 0.66, t, 0.5, 0.6);
        fuell(
          g,
          'M-40 636Q300 620 560 636Q900 640 1120 600Q1240 570 1300 610L1390 470L1470 540L1560 360L1660 520L1740 470L1850 640Q2200 610 2500 650T3200 640V700H-40Z',
          K,
        );
        korallen(g, t, [[640, 640, 0.9], [830, 640, 1.1], [1010, 625, 0.9]], 0.15); // biome-ignore format: Orte
        [660, 860, 1060].forEach((x, i) => boje(g, x, 250 + (i % 2) * 60, 1.15, 0, t));
        // Die ferne Boje wiegt sich ruhig in der Strömung
        boje(g, 2330 + Math.sin(t * 0.22) * 46 + u * 40, 290 + Math.sin(t * 0.31) * 16, 1.4, 1, t * 0.6, 0.08, 0);
        g.restore();
      });
    },
  },
  crew: {
    papier(g) {
      zeilen(g, 180, 140, 330, 5, 71);
      zeilen(g, 1420, 140, 320, 4, 72);
    },
    bild: crewSeite,
  },
};
/** Alle Seiten rund um die Crew teilen sich ein Blatt */
const BLATT_VON = { funken: 'ort', herz: 'crew', steuer: 'crew', licht: 'crew', arm: 'crew', schall: 'crew' };
const blattVon = (k) => BLATT_VON[k] ?? k;

/** Weg im Bauch: unten zur Leiter in der Mitte, hinauf, hinaus zum Platz */
function wegIm(x0, x, y, u) {
  return strecke(
    y < 60
      ? [
          [x0, 127],
          [0, 127],
          [0, y],
          [x, y],
        ]
      : [
          [x0, 127],
          [x, y],
        ],
    u,
  );
}
/** Punkt auf einem Linienzug, u: 0 bis 1 */
function strecke(punkte, u) {
  const l = punkte.slice(1).map((p, i) => Math.hypot(p[0] - punkte[i][0], p[1] - punkte[i][1]));
  let rest = klemme(u, 0, 1) * l.reduce((a, b) => a + b, 0);
  for (let i = 0; i < l.length; i++) {
    if (rest <= l[i] || i === l.length - 1) {
      const v = l[i] ? Math.min(1, rest / l[i]) : 1;
      return [zw(punkte[i][0], punkte[i + 1][0], v), zw(punkte[i][1], punkte[i + 1][1], v)];
    }
    rest -= l[i];
  }
  return punkte.at(-1);
}
/** Der Muskel spannt sich vor dem Stoss */
const ladung = (u, ab) => (u > ab - 0.14 && u < ab ? (u - ab + 0.14) / 0.14 : 0);
/** Die Mutigen steigen ein, dann zeigt jeder Platz, was man dort tut */
function crewSeite(g, G, t, u, k) {
  const wer = G.szene.wer.map((id) => G.figuren[id]).filter(Boolean);
  const n = wer.length;
  const st = KAPITEL[0].teile.find((q) => q.k === k)?.st ?? null;
  const ein = k === 'crew' ? u : 1;
  // Mit drei Decks ist die Krake höher
  const [mx, my, s] = G.gross ? [790, 368, 0.72] : [790, 372, 0.76];
  const takt = (t * 1.1) % 1;
  const schlag = Math.max(0, Math.sin(takt * Math.PI * 4)) * (takt < 0.5 ? 1 : 0);
  bild(g, 170, 116, 1580, 700, 10, () => {
    schichten(g, 1580, 700, NACHT, mx, my, 900);
    const an1 = Math.min(1, u * 6, (1 - u) * 8);
    const kurs = u * Math.PI * 2 - Math.PI / 2;
    const zug = k === 'steuer' ? [Math.cos(kurs) * an1, Math.sin(kurs) * an1] : [0.15, 0.1];
    const x = mx + (k === 'steuer' ? zug[0] * 60 : 0);
    const y = my + (k === 'steuer' ? zug[1] * 34 : 0) + Math.sin(t * 0.9) * 6;
    const lw = k === 'licht' ? -0.15 + Math.sin(klemme(u / 0.36, 0, 1) * Math.PI * 2) * 0.6 : -0.5;
    const lampe = [Math.cos(lw) * 470, Math.sin(lw) * 420];
    if (k === 'licht') {
      const [a, b] = [x + lampe[0] * s, y + lampe[1] * s];
      for (const [r, f] of [
        [640, F.licht[3]],
        [450, F.licht[2]],
        [240, F.licht[0]],
      ]) {
        g.globalAlpha = 0.6 * an1;
        kegel(g, a, b, lw, 0.3, Number(r));
        g.fillStyle = String(f);
        g.fill();
      }
      g.globalAlpha = 1;
      // Der Ruf läuft hinaus und zeigt, wo Fels ist
      if (u > 0.36)
        for (let i = 0; i < 3; i++) {
          const v = klemme((u - 0.36) * 2.4 - i * 0.16, 0, 1);
          if (!v || v >= 1) continue;
          g.globalAlpha = 1 - v;
          g.beginPath();
          g.arc(x, y, 120 + v * 760, 0, 7);
          g.strokeStyle = '#8fe9ff';
          g.lineWidth = 9;
          g.stroke();
        }
      g.globalAlpha = fenster(u, 0.5, 0.62);
      strich(g, 'M20 560Q120 470 90 330T180 90M1560 600Q1450 520 1490 390T1420 170', 8, '#8fe9ff');
      // Im Echo steht für einen Augenblick da, wer im Dunkeln lauert
      for (const [a, b, q] of [
        [230, 300, 1],
        [1360, 470, -1],
      ])
        an(g, a, b, [q * 1.5, 1.5], 0, () => {
          // Räuber mit offenem Maul und Angel
          strich(g, 'M66 -16Q40 -58 -14 -34L-26 -58L-40 -24L-84 -46Q-66 -8 -88 26L-42 10Q-8 52 58 32L22 6Z', 5, '#8fe9ff');
          strich(g, 'M58 -13l-5 13l-9 -9l-5 13M52 28l-3 -13l-10 7l-3 -12M30 -48Q52 -92 88 -62', 4, '#8fe9ff');
          kreis(g, 90, -56, 6, '#8fe9ff');
          kreis(g, 26, -28, 5, '#8fe9ff');
        });
      g.globalAlpha = 1;
    }
    fuell(g, 'M0 668Q300 640 620 670T1200 664T1580 650V700H0Z', K);
    const drin = [];
    const schwebt = [];
    wer.forEach((f, i) => {
      const unten = (i - (n - 1) / 2) * Math.min(46, 300 / n);
      const v = sanft((ein - 0.16 - (i / Math.max(4, n)) * 0.3) / 0.22);
      if (v < 1) return schwebt.push([f, i, v, unten]);
      const [a, b] = f.platz ? ortVon(G, f.platz) : [unten, 127];
      const w = klemme((ein - 0.4 - (i / Math.max(4, n)) * 0.3) / 0.28, 0, 1);
      const p = wegIm(unten, a, b, w);
      const geht = w > 0 && w < 1;
      const dran = st && stationVon(f.platz) === st;
      drin.push({
        hut: f.hut,
        stuecke: f.stuecke,
        x: p[0],
        y: p[1],
        s: 1,
        blick: geht ? Math.sign(a - p[0]) || 1 : (BLICK[f.platz] ?? 1),
        geht: geht ? t : 0,
        arm: dran ? (st === 'maschine' ? 0.1 + schlag * 0.7 : 0.1 + Math.sin(t * 5) * 0.3) : 0.12,
        rand: dran ? F.creme : null,
      });
    });
    if (k === 'arm') {
      // Erst wandert das Kreuz, dann folgt das Tentakel
      const kreuz = fenster(u, 0.1, 0.36);
      const v = Math.min(fenster(u, 0.4, 0.54), 1 - fenster(u, 0.7, 0.88));
      const [zx, zy] = [1330, 520];
      const fest = u > 0.54;
      const hier = fest ? [zw(x + 60, zx, v), zw(y + 150, zy, v)] : [zx, zy];
      if (u < 0.88) ding(g, { art: 'material' }, hier[0], hier[1], t, true);
      if (v > 0.03) langerArm(g, x + 44, y + 150, zx, zy, Math.max(0.12, v), fest ? 1 : 0);
      if (!fest)
        an(g, zw(1060, zx, kreuz), zw(250, zy, kreuz) - Math.sin(kreuz * Math.PI) * 60, 1.5, 0, () => {
          g.beginPath();
          g.arc(0, 0, 26, 0, 7);
          g.strokeStyle = F.greif;
          g.lineWidth = 6;
          g.stroke();
          strich(g, 'M-40 0H-16M16 0H40M0 -40V-16M0 16V40', 6, F.greif);
        });
    }
    if (k === 'schall') {
      // Zuerst flieht ein Angreifer vor dem Stoss, dann bricht ein Fels
      const flieht = klemme((u - 0.59) / 0.14, 0, 1);
      if (flieht < 1) {
        const w = { typ: 'rammer', zust: flieht ? 'flucht' : 'wach', t: flieht, blick: flieht ? 1 : -1, saat: 1 };
        const wx = zw(1760, 1290, fenster(u, 0.1, 0.42)) + flieht * flieht * 700;
        an(g, wx, 330, 0.72, 0, () => {
          wesen(g, w, 0, 0, false, false, t);
          augen(g, w, 0, 0, t);
        });
      }
      const heil = 1 - klemme((u - 0.88) / 0.07, 0, 1);
      const fx = zw(1900, 1340, fenster(u, 0.68, 0.8));
      if (u > 0.68 && heil > 0)
        an(g, fx, 370, 0.95, 0, () => ding(g, { art: 'brocken', heil, gesehen: true, noch: 0 }, 0, 0, t, false));
      for (let i = 0; heil < 1 && i < 9; i++) {
        const q = 1 - heil + klemme((u - 0.95) / 0.05, 0, 1);
        const w = i * 0.7;
        fuell(
          g,
          viel(eck(1340 + Math.cos(w) * q * 230, 370 + Math.sin(w) * q * 170 + q * q * 90, 34 - q * 9 + (i % 3) * 8, 5, w + q)),
          K,
        );
      }
    }
    ambra(g, G, x, y, s, t, {
      zug,
      blick: k === 'steuer' ? zug : k === 'licht' ? [Math.cos(lw), Math.sin(lw)] : [0.2, 0.1],
      lampe,
      crew: drin,
      puls: 1 + schlag * (k === 'herz' ? 0.26 : 0.1),
      markiert: st ? [st] : [],
      armFrei: k === 'arm' && u > 0.4 && u < 0.88 ? [false, true] : [true, true],
      laden: k === 'schall' ? Math.max(ladung(u, 0.57), ladung(u, 0.86)) : 0,
    });
    if (k === 'schall')
      for (const ab of [0.57, 0.86])
        for (let i = 0; i < 4; i++) {
          const v = klemme((u - ab) * 9 - i * 0.14, 0, 1);
          if (!v || v >= 1) continue;
          g.globalAlpha = 1 - v;
          g.beginPath();
          g.arc(x, y, 300 + v * 620, -0.5, 0.5);
          g.strokeStyle = F.creme;
          g.lineWidth = 16;
          g.stroke();
          g.globalAlpha = 1;
        }
    // Am Herzen: Kraft fliesst zu Armen, Licht und Tentakel
    if (k === 'herz' && u > 0.45)
      for (let i = 0; i < 12; i++) {
        const [zx, zy] = [
          [x - 330, y + 360],
          [x + lampe[0] * s, y + lampe[1] * s],
          [x + 190, y + 330],
        ][i % 3];
        const v = (t * 0.55 + i / 12) % 1;
        funke(g, zw(x - 139, zx, v), zw(y + 62, zy, v), 7, Math.min(1, v * 5, (1 - v) * 5) * an1);
      }
    for (const [f, i, v, unten] of schwebt) {
      const x0 = mx + (i - (n - 1) / 2) * Math.min(190, 1400 / n);
      figur(g, f.hut, {
        x: zw(x0, x + unten * s, v),
        y: zw(664, y + 127 * s, v) - Math.sin(v * Math.PI) * 40,
        s: zw(1.35, s, v),
        blick: i < n / 2 ? 1 : -1,
        arm: v > 0 ? -0.9 : 0.12,
        rand: '#7a6aa8',
        stuecke: f.stuecke,
      });
    }
  });
  // Unten stehen die Namen: zuerst alle, dann wer an diesem Platz arbeitet
  const dort = st ? wer.filter((f) => stationVon(f.platz) === st) : wer;
  const da = Math.min(1, u * 7);
  g.globalAlpha = da;
  if (st) {
    symbol(g, st, 290, 888, 2.5, '#8c3526');
    text(g, NAMEN[st], 372, 912, 84, { farbe: '#8c3526', mitte: 'left', breit: 520 });
    dort.forEach((f, i) => {
      const x = 1060 + i * 360;
      bildnis(g, f.hut, x, 888, 44, f.stuecke);
      text(g, f.name, x + 66, 908, 58, { farbe: K, mitte: 'left', breit: 230 });
    });
    if (!dort.length) zeilen(g, 1040, 880, 600, 2, 77);
  } else {
    // Beidseits des Falzes gleich viele
    const halb = Math.ceil(n / 2);
    dort.forEach((f, i) => {
      const links = i < halb;
      const m = links ? halb : n - halb;
      const b = 740 / m;
      const x = (links ? 180 : 1020) + b * ((links ? i : i - halb) + 0.5);
      bildnis(g, f.hut, x, 868, 34, f.stuecke);
      text(g, f.name, x, 946, 44, { farbe: K, breit: b - 16 });
    });
  }
  g.globalAlpha = 1;
}

/* ---------- Der Einband und das Blättern ---------- */
const LEDER = ['#1d1520', '#38262b', '#4a322f', '#60433a'];
const MESSING = ['#6e4c2a', '#b08444', '#d8b06a'];
/** Abgegriffene Kante: kleine Kerben entlang eines Rechtecks */
function altesBrett(x0, y0, x1, y1, saat, tief) {
  const z = rnd(saat);
  const P = [];
  const reihe = (a, b, c, d) => {
    const n = Math.round(Math.hypot(c - a, d - b) / 30);
    for (let i = 0; i < n; i++) {
      const kerbe = z() < 0.12 ? tief * 2.2 : z() * tief;
      const [nx, ny] = [Math.sign(b - d), Math.sign(c - a)];
      P.push([zw(a, c, i / n) + nx * kerbe, zw(b, d, i / n) + ny * kerbe]);
    }
  };
  reihe(x0, y0, x1, y0);
  reihe(x1, y0, x1, y1);
  reihe(x1, y1, x0, y1);
  reihe(x0, y1, x0, y0);
  return new Path2D(viel(P));
}
/** Leder: fleckig, rissig, von Salz und Händen gezeichnet */
function leder(g, x0, y0, x1, y1, saat) {
  const form = altesBrett(x0, y0, x1, y1, saat, 7);
  fuell(g, form, LEDER[1]);
  g.save();
  g.clip(form);
  const z = rnd(saat + 9);
  const [b, h] = [x1 - x0, y1 - y0];
  for (let i = 0; i < 46; i++) {
    g.globalAlpha = 0.1 + z() * 0.14;
    const [a, c, r] = [x0 + z() * b, y0 + z() * h, 24 + z() * 110];
    fuell(
      g,
      viel(
        Array.from({ length: 9 }, (_, q) => [
          a + Math.cos(q * 0.7) * r * (0.6 + z() * 0.5),
          c + Math.sin(q * 0.7) * r * (0.5 + z() * 0.4),
        ]),
      ),
      LEDER[i % 3 ? 0 : 3],
    );
  }
  for (let i = 0; i < 70; i++) {
    g.globalAlpha = 0.25 + z() * 0.3;
    let [a, c] = [x0 + z() * b, y0 + z() * h];
    let d = `M${a} ${c}`;
    for (let q = 0; q < 4; q++) d += `L${(a += (z() - 0.5) * 46)} ${(c += (z() - 0.3) * 30)}`;
    strich(g, d, 1.5 + z() * 2, z() < 0.6 ? LEDER[0] : LEDER[3]);
  }
  g.globalAlpha = 0.5;
  strich(g, form, 26, LEDER[0]);
  g.globalAlpha = 0.7;
  strich(g, form, 7, LEDER[3]);
  g.restore();
}
/** Beschlag an der Ecke, geformt wie eine Muschel. dx, dy: wohin er zeigt */
function beschlag(g, x, y, dx, dy, s = 1) {
  an(g, x, y, [dx * s, dy * s], 0, () => {
    fuell(g, 'M-12 -12H150Q146 30 108 44Q106 84 72 78Q82 112 44 110Q30 148 -12 150Z', K);
    fuell(g, 'M-4 -4H138Q132 24 98 34Q98 72 62 66Q72 100 36 98Q24 132 -4 138Z', MESSING[0]);
    for (const w of [0.16, 0.48, 0.79, 1.1, 1.41])
      strich(g, `M8 8L${8 + Math.cos(w) * 96} ${8 + Math.sin(w) * 96}`, 7, MESSING[1]);
    kreis(g, 16, 16, 13, K);
    kreis(g, 16, 16, 9, MESSING[2]);
  });
}
/** Seepocken: Das Buch lag lange unter Wasser */
function seepocken(g, x, y, n, saat) {
  const z = rnd(saat);
  for (let i = 0; i < n; i++) {
    const [a, b, r] = [x + (z() - 0.5) * 120, y + (z() - 0.5) * 90, 9 + z() * 15];
    fuell(g, viel(eck(a, b, r + 4, 7, z() * 3)), K);
    fuell(g, viel(eck(a, b, r, 7, z() * 3)), '#8d8078');
    kreis(g, a, b, r * 0.45, '#2a2026');
  }
}
/** Ein Fangarm als Prägung: läuft spitz zu und rollt sich ein */
function fangarm(g, x, y, w, l, roll, b, saug) {
  const P = [];
  let [a, c, q] = [x, y, w];
  for (let j = 0; j <= 30; j++) {
    const v = j / 30;
    P.push([a, c, b * (1 - v * 0.86), q]);
    q += roll * v ** 2.2;
    a += (Math.cos(q) * l) / 30;
    c += (Math.sin(q) * l) / 30;
  }
  const seiteVon = (m, mehr) => P.map(([i, k, h, r]) => [i - Math.sin(r) * (h + mehr) * m, k + Math.cos(r) * (h + mehr) * m]);
  const form = (mehr) => viel([...seiteVon(1, mehr), ...seiteVon(-1, mehr).reverse()]);
  fuell(g, form(7), LEDER[0]);
  fuell(g, form(0), MESSING[1]);
  if (saug)
    for (let j = 2; j < 27; j += 2) {
      const [i, k, h, r] = P[j];
      const m = Math.sign(roll);
      kreis(g, i - Math.sin(r) * h * 0.4 * m, k + Math.cos(r) * h * 0.4 * m, h * 0.36, MESSING[0]);
    }
}
/** Der Einband: Leder mit Bünden am Rücken, Beschlägen und einer Krake aus Messing. Ihr Auge öffnet sich. */
function einband(g, t, T) {
  if (!vorrat.has('titel')) {
    const { c, g: h } = leinwand(1920, 1080);
    // Vergilbte Seiten schauen heraus
    fuell(h, altesBrett(970, 62, 1846, 1006, 5, 4), '#8a6238');
    for (let i = 0; i < 5; i++) strich(h, `M980 ${982 + i * 5}H1840M${1824 + i * 5} 70V1000`, 1.5, i % 2 ? '#c9a468' : '#5d4026');
    leder(h, 960, 40, 1826, 980, 21);
    // Rücken mit Bünden
    h.globalAlpha = 0.55;
    h.fillStyle = LEDER[0];
    h.fillRect(1040, 46, 9, 928);
    h.globalAlpha = 1;
    for (const y of [150, 330, 640, 830]) {
      fuell(h, schild(958, y, 84, 34, 4), LEDER[0]);
      fuell(h, schild(960, y + 4, 78, 20, 4), LEDER[3]);
      strich(h, `M966 ${y + 9}H1030`, 3, MESSING[1]);
    }
    // Prägung, an vielen Stellen abgerieben
    h.save();
    h.setLineDash([190, 14, 70, 26, 240, 9]);
    strich(h, 'M1090 92H1782V930H1090Z', 7, MESSING[0]);
    strich(h, 'M1108 110H1764V912H1108Z', 3, MESSING[1]);
    h.restore();
    beschlag(h, 1822, 44, -1, 1);
    beschlag(h, 1822, 976, -1, -1);
    beschlag(h, 1062, 44, 1, 1, 0.8);
    beschlag(h, 1062, 976, 1, -1, 0.8);
    text(h, 'Die Neige', 1436, 268, 136, { farbe: MESSING[2], breit: 560, rand: 16, randfarbe: LEDER[0] });
    for (let i = 0; i < 12; i++)
      if (i !== 4)
        an(h, 1260 + i * 33, 868, 1.2, 0, () => strich(h, ZEICHEN[(i * 7) % 10], 3, i % 5 === 2 ? MESSING[0] : MESSING[1]));
    seepocken(h, 1716, 858, 9, 4);
    seepocken(h, 1150, 190, 5, 8);
    seepocken(h, 1010, 930, 6, 12);
    vorrat.set('titel', c);
  }
  g.drawImage(vorrat.get('titel'), 0, 0);
  const [mx, my] = [1436, 560];
  for (let i = 0; i < 8; i++) {
    const w = (i / 8) * Math.PI * 2 + 0.39;
    fangarm(
      g,
      mx + Math.cos(w) * 66,
      my + Math.sin(w) * 66,
      w + 0.35,
      i % 2 ? 300 : 235,
      -(0.42 + Math.sin(t * 0.8 + i) * 0.025),
      26,
      true,
    );
  }
  kreis(g, mx, my, 108, LEDER[0]);
  kreis(g, mx, my, 100, MESSING[1]);
  kreis(g, mx, my, 82, LEDER[0]);
  const offen = 0.06 + fenster(T, 1, 1.9) * 0.94;
  g.globalAlpha = offen * 0.25;
  kreis(g, mx, my, 160, F.gold);
  g.globalAlpha = 1;
  fuell(g, `M${mx - 70} ${my}Q${mx} ${my - 76 * offen} ${mx + 70} ${my}Q${mx} ${my + 76 * offen} ${mx - 70} ${my}Z`, F.licht[2]);
  if (offen > 0.3)
    fuell(g, `M${mx} ${my - 34 * offen}Q${mx + 15} ${my} ${mx} ${my + 34 * offen}Q${mx - 15} ${my} ${mx} ${my - 34 * offen}Z`, K);
  // Tang hängt noch am Leder
  for (const [x, l, dunkel] of [
    [1130, 210, 0],
    [1160, 130, 1],
    [1700, 170, 0],
  ]) {
    const f = dunkel ? K : '#1d2a2c';
    const a = Math.sin(t * 0.8 + x) * 12;
    strich(g, new Path2D(`M${x} 34q${a} ${l * 0.35} ${-a * 0.4} ${l * 0.6}t${a} ${l * 0.4}`), 13, f);
    for (let i = 1; i < 4; i++) kreis(g, x + a * 0.4 + (i % 2 ? 12 : -12), 34 + (l * i) / 4, 9, f);
  }
}
/** Papier und Schrift einer Doppelseite stehen still, darum werden sie einmal vorbereitet */
const vorrat = new Map();
function papier(k) {
  if (!vorrat.has(k)) {
    const { c, g } = leinwand(1920, 1080);
    for (const q of [0, 1]) {
      an(g, q ? 10 : -10, 10, 1, 0, () => fuell(g, seite(q), '#8a6238'));
      an(g, q ? 5 : -5, 5, 1, 0, () => fuell(g, seite(q), '#d8b87c'));
      fuell(g, seite(q), PAPIER);
      g.save();
      g.clip(new Path2D(seite(q)));
      const s = g.createLinearGradient(960, 0, q ? 1140 : 780, 0);
      s.addColorStop(0, 'rgba(90,50,30,.5)');
      s.addColorStop(0.3, 'rgba(90,50,30,.16)');
      s.addColorStop(1, 'rgba(90,50,30,0)');
      g.fillStyle = s;
      g.fillRect(0, 0, 1920, 1080);
      // Stockflecken und Wasserränder
      const z = rnd(k.length * 31 + q * 7 + k.charCodeAt(0));
      for (let i = 0; i < 16; i++) {
        const [x, y, r] = [(q ? 960 : 114) + z() * 846, i % 3 ? 60 + z() * 920 : z() < 0.5 ? 70 : 960, 12 + z() * 70];
        const fleck = viel(
          Array.from({ length: 11 }, (_, n) => [
            x + Math.cos(n * 0.571) * r * (0.6 + z() * 0.7),
            y + Math.sin(n * 0.571) * r * (0.5 + z() * 0.6),
          ]),
        );
        g.globalAlpha = 0.06 + z() * 0.07;
        fuell(g, fleck, '#8a5a30');
      }
      g.globalAlpha = 0.22;
      strich(g, new Path2D(seite(q)), 34, '#8a5a30');
      g.globalAlpha = 1;
      g.restore();
    }
    BLATT[k]?.papier(g);
    vorrat.set(k, c);
  }
  return vorrat.get(k);
}
/** Der aufgeklappte Einband unter den Seiten. Er bleibt liegen, wenn ein Blatt umgeht. */
function decke() {
  if (!vorrat.has('decke')) {
    const { c, g } = leinwand(1920, 1080);
    leder(g, 78, 34, 1842, 1012, 33);
    for (const [x, y, a, b] of [
      [82, 38, 1, 1],
      [1838, 38, -1, 1],
      [82, 1008, 1, -1],
      [1838, 1008, -1, -1],
    ])
      beschlag(g, x, y, a, b, 0.9);
    vorrat.set('decke', c);
  }
  return vorrat.get('decke');
}
/** Nach dem Vorspann gehört der Speicher wieder dem Spiel */
export const buchZu = () => vorrat.clear();

const RAHMEN = [300, 140, 1320, 742.5];
function doppelseite(g, G, t, k, u, spiel) {
  if (k === 'titel') return einband(g, t, G.szene.t);
  const b = blattVon(k);
  g.drawImage(papier(b), 0, 0);
  if (b === 'aufbruch') bild(g, ...RAHMEN, 12, () => an(g, 0, 0, RAHMEN[2] / 1920, 0, () => spiel(g)));
  else BLATT[b].bild(g, G, t, u, k);
}
/** Zwischenbild, bleibt für das nächste Blatt stehen */
function flaeche(name) {
  if (!vorrat.has(name)) vorrat.set(name, leinwand(1920, 1080));
  const f = vorrat.get(name);
  f.g.clearRect(0, 0, 1920, 1080);
  return f;
}
const BLATTBREIT = 900;
const STREIFEN = 45;
/**
 * Form des Blattes von der Seite gesehen: Punkte [x, Höhe, Winkel] vom Falz bis zum Rand.
 * Beim Anheben eilt der Rand voraus, beim Fallen bremst ihn die Luft. Ein Deckel bleibt steif.
 */
function blattform(p, steif) {
  const P = [[0, 0, 0]];
  const l = BLATTBREIT / STREIFEN;
  const hebt = Math.sin(p * Math.PI);
  for (let i = 0; i < STREIFEN; i++) {
    const v = (i + 0.5) / STREIFEN;
    const biegt = steif ? 0 : hebt * (Math.cos(p * Math.PI) * 1.7 * (v - 0.25) + Math.sin(v * 8 - p * 11) * 0.09);
    const w = klemme(p * Math.PI + biegt, 0, Math.PI);
    const [x, h] = P[i];
    P.push([x + Math.cos(w) * l, h + Math.sin(w) * l, w]);
  }
  return P;
}
/** Ein Blatt geht um. vorn: was darauf stand, hinten: was auf der Rückseite kommt, beides als Doppelseite */
function wende(g, p, vorn, hinten, steif) {
  const l = BLATTBREIT / STREIFEN;
  const form = blattform(p, steif);
  // Die untere Ecke fasst man an, sie geht voraus
  const vor = steif ? 0 : Math.sin(p * Math.PI) * 0.035;
  const oben = blattform(klemme(p - vor, 0, 1), steif);
  const unten = blattform(klemme(p + vor, 0, 1), steif);
  const nah = (h) => 1 + h / 4600;
  const ort = (P, i) => P[i][0] * nah(P[i][1]);
  // Schatten auf den Seiten darunter
  const rand = 960 + ort(form, STREIFEN);
  const hoch = form[STREIFEN][1];
  const weit = 60 + hoch * 0.35;
  for (const q of steif ? [1] : [0, 1]) {
    g.save();
    g.clip(new Path2D(seite(q)));
    const s = g.createLinearGradient(rand - weit, 0, rand + weit, 0);
    const a = 0.42 * Math.sin(p * Math.PI) ** 0.5;
    s.addColorStop(0, 'rgba(40,18,24,0)');
    s.addColorStop(0.5, `rgba(40,18,24,${a.toFixed(3)})`);
    s.addColorStop(1, 'rgba(40,18,24,0)');
    g.fillStyle = s;
    g.fillRect(rand - weit, 0, weit * 2, 1080);
    g.restore();
  }
  // Beide Seiten des Blattes, mit Licht und Schatten entlang der Wölbung
  const seiten = [1, 0].map((q) => {
    const f = flaeche(q ? 'blatt-vorn' : 'blatt-hinten');
    f.g.save();
    if (!steif) f.g.clip(new Path2D(seite(q)));
    f.g.beginPath();
    f.g.rect(q ? 960 : 0, 0, 960, 1080);
    f.g.clip();
    f.g.drawImage(q ? vorn : hinten, 0, 0);
    f.g.globalCompositeOperation = 'source-atop';
    const s = f.g.createLinearGradient(960, 0, q ? 960 + BLATTBREIT : 960 - BLATTBREIT, 0);
    for (let i = 1; i <= STREIFEN; i += 2) {
      const w = form[i][2];
      const falte = steif ? 0 : Math.sin(i * 2.3) * Math.sin(i * 0.9) * 0.05;
      const dunkel = Math.sin(w) * (q ? 0.42 : 0.3) + falte * Math.sin(p * Math.PI);
      s.addColorStop(
        i / STREIFEN,
        dunkel >= 0 ? `rgba(48,22,26,${dunkel.toFixed(3)})` : `rgba(255,240,205,${(-dunkel).toFixed(3)})`,
      );
    }
    f.g.fillStyle = s;
    f.g.fillRect(0, 0, 1920, 1080);
    f.g.restore();
    return f.c;
  });
  for (let i = 0; i < STREIFEN; i++) {
    const [x0, x1] = [ort(form, i), ort(form, i + 1)];
    if (Math.abs(x1 - x0) < 0.05) continue;
    const k = nah((form[i][1] + form[i + 1][1]) / 2);
    const schief = (ort(unten, i) - ort(oben, i)) / 1080;
    const von = i * l;
    // Jeder Streifen reicht unter den nächsten, sonst blitzt es dazwischen durch
    const mehr = l + Math.min(40, (5 * l) / Math.abs(x1 - x0));
    g.save();
    g.translate(960, 520);
    if (x1 > x0) {
      g.transform((x1 - x0) / l, 0, schief, k, x0, 0);
      g.drawImage(seiten[0], 960 + von, 0, mehr, 1080, 0, -520, mehr, 1080);
    } else {
      g.transform((x0 - x1) / l, 0, schief, k, x1, 0);
      g.drawImage(seiten[1], 960 - von - mehr, 0, mehr, 1080, l - mehr, -520, mehr, 1080);
    }
    g.restore();
  }
}
const BLAETTERN = 2;
/** @param {(g: CanvasRenderingContext2D) => void} spiel zeichnet das Level, mit dem das Buch endet */
export function buch(g, G, t, spiel) {
  const q = szenenteil(G);
  const teile = KAPITEL[0].teile;
  const i = teile.findIndex((p) => p.k === q.k);
  const da = G.szene.t - q.von;
  const u = klemme(da / q.d, 0, 1);
  // Zum Schluss fährt die Kamera in das letzte Bild, bis der Buchrand verschwindet und das Spiel dasteht
  const nah = q.k === 'aufbruch' ? sanft((u - 0.3) / 0.52) : 0;
  if (nah >= 1) return spiel(g);
  g.fillStyle = '#120d26';
  g.fillRect(0, 0, 1920, 1080);
  kreis(g, 960, 540, 980, '#1c1433');
  kreis(g, 960, 540, 720, '#2a1b3d');
  const voll = 1920 / RAHMEN[2];
  // Gleichmässig wirkt eine Fahrt nur, wenn der Massstab im Verhältnis wächst
  const s = voll ** nah;
  const f = nah ? (s - 1) / (voll - 1) : 0;
  g.save();
  g.translate(-RAHMEN[0] * voll * f, -RAHMEN[1] * voll * f);
  g.scale(s, s);
  // Das geschlossene Buch liegt in der Mitte und rückt beim Öffnen nach rechts
  const zu = q.k === 'titel' ? 1 : i === 1 ? 1 - sanft(da / BLAETTERN) : 0;
  g.translate(-434 * zu, 0);
  const vor = teile[i - 1]?.k;
  const p = vor && blattVon(vor) !== blattVon(q.k) ? klemme(da / BLAETTERN, 0, 1) : 1;
  if (p >= 1) {
    if (q.k !== 'titel') g.drawImage(decke(), 0, 0);
    doppelseite(g, G, t, q.k, u, spiel);
  } else {
    // Beim Aufschlagen kommt die linke Hälfte des Einbands erst mit dem Deckel herum
    const auf = vor === 'titel';
    const neu = flaeche('neu');
    if (auf) neu.g.drawImage(decke(), 0, 0);
    doppelseite(neu.g, G, t, q.k, u, spiel);
    // Die alte Seite steht still, einmal zeichnen genügt
    if (vorrat.get('alt-seite') !== vor) {
      doppelseite(flaeche('alt').g, G, t, vor, 1, spiel);
      vorrat.set('alt-seite', vor);
    }
    const alt = vorrat.get('alt').c;
    if (!auf) {
      g.drawImage(decke(), 0, 0);
      g.drawImage(alt, 0, 0, 960, 1080, 0, 0, 960, 1080);
    }
    g.drawImage(neu.c, 960, 0, 960, 1080, 960, 0, 960, 1080);
    wende(g, sanft(p), alt, neu.c, auf);
  }
  g.restore();
  if (G.szene.t < 0.8) {
    g.fillStyle = `rgba(18,13,38,${(1 - G.szene.t / 0.8).toFixed(3)})`;
    g.fillRect(0, 0, 1920, 1080);
  }
}

/** Untertitel: je ein Satz, verteilt nach seiner Länge */
export function untertitel(g, G) {
  const q = szenenteil(G);
  if (!q.text) return;
  const saetze = q.text.match(/[^.]+\./g).map((s) => s.trim());
  const u = klemme((G.szene.t - q.von) / (q.d - 1.2), 0, 0.9999) * saetze.reduce((a, s) => a + s.length, 0);
  let n = 0;
  const s = saetze.find((z) => (n += z.length) > u) ?? saetze.at(-1);
  // Lange Sätze brechen in der Mitte um
  let z = [s];
  if (s.length > 62) {
    const m = [...s.matchAll(/ /g)]
      .map((x) => x.index)
      .sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0];
    z = [s.slice(0, m), s.slice(m + 1)];
  }
  const y = 1062 - z.length * 58;
  fuell(g, schild(200, y - 8, 1520, z.length * 58 + 14, 5), 'rgba(11,9,32,.88)');
  z.forEach((x, i) => text(g, x, 960, y + 42 + i * 56, 48, { breit: 1460 }));
}
