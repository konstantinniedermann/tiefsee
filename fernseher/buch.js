// Das Buch der Neige: Der Vorspann der Reise. Die Schrift gehört einer fremden Kultur, lesbar sind nur Namen. Die Bilder leben.
import { ortVon, stationVon } from '../spiel/crew.js';
import { KAPITEL, szenenteil } from '../spiel/geschichte.js';
import { klemme } from '../spiel/hilfen.js';
import { bildnis, figur, hut } from '../zeichnen/figur.js';
import { BLICK, krake, langerArm } from '../zeichnen/krake.js';
import { an, eck, F, fuell, kegel, kreis, leinwand, rnd, schild, strich, text, viel } from '../zeichnen/stift.js';
import { NAMEN, symbol } from '../zeichnen/symbole.js';
import { haus } from '../zeichnen/welt.js';
import { ding } from '../zeichnen/wesen.js';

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
const seite = (q) => (q ? 'M960 62Q1380 22 1806 60V962Q1380 936 960 978Z' : 'M960 62Q540 22 114 60V962Q540 936 960 978Z');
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
/** Boje mit Glut im Bauch. voll: 0 leer bis 1 */
function boje(g, x, y, s, voll, t, neig = 0) {
  an(g, x, y + Math.sin(t * 1.3 + x) * 5, s, Math.sin(t + x) * 0.1 + neig, () => {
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

/* ---------- Die Doppelseiten. u: 0 bis 1 innerhalb der Seite ---------- */
const BLATT = {
  ort: {
    papier(g) {
      zeilen(g, 180, 822, 700, 3, 11);
      zeilen(g, 1040, 822, 700, 3, 12);
    },
    bild(g, G, t, u) {
      bild(g, 170, 116, 1580, 650, 1, () => {
        // Die Kamera zeigt den Hang, sinkt ins Dunkel und steigt zur Stadt am oberen Rand
        const ab = fenster(u, 0.22, 0.6);
        const auf = fenster(u, 0.66, 0.92);
        const s = zw(zw(0.66, 0.95, ab), 1.2, auf);
        const x = zw(zw(1180, 1900, ab), 640, auf);
        const y = zw(zw(560, 1230, ab), 300, auf);
        g.fillStyle = '#4a4aa0';
        g.fillRect(0, 0, 1580, 650);
        an(g, 790 - x * s, 325 - y * s, s, 0, () => {
          ['#4a4aa0', '#3d3d92', '#30307c', '#252566', '#1a194c', '#100e33', '#08071c'].forEach((f, i) => {
            g.fillStyle = f;
            g.fillRect(-600, i ? 60 + i * 210 : -900, 4200, 2400);
          });
          funken(g, t, 2400, 1700, 26, 1, 300);
          fuell(
            g,
            'M-600 420Q200 400 860 440Q1000 470 1060 640Q1130 800 1330 830Q1500 860 1560 1060Q1620 1250 1860 1290Q2060 1330 2140 1560Q2200 1800 2600 1900L2600 2600H-600Z',
            K,
          );
          for (const [a, b, h] of [
            [1180, 818, 90],
            [1430, 850, 120],
            [1700, 1262, 110],
            [1980, 1326, 140],
          ])
            strich(
              g,
              new Path2D(`M${a} ${b + 20}q${Math.sin(t + a) * 14} ${-h * 0.6} ${Math.sin(t * 0.8 + a) * 22} ${-h}`),
              13,
              K,
            );
          // Weiter unten am Hang wohnt noch jemand
          for (const [a, b] of [
            [1440, 838],
            [1475, 842],
            [1930, 1296],
            [2170, 1620],
          ]) {
            g.globalAlpha = 0.5 + Math.sin(t * 1.7 + a) * 0.2;
            kreis(g, a, b, 5, F.gold);
            g.globalAlpha = 1;
          }
          stadt(g, 520, 424, 0.72, t, 0.4 + auf * 0.6, 0.15 + auf * 0.95);
        });
        g.globalAlpha = Math.min(fenster(u, 0.36, 0.44), 1 - fenster(u, 0.62, 0.68));
        text(g, 'Die Neige', 420, 150, 118, { rand: 20 });
        g.globalAlpha = fenster(u, 0.88, 0.95);
        text(g, 'Zwielicht', 1130, 190, 124, { rand: 20, farbe: F.gold });
        g.globalAlpha = 1;
      });
    },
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
        // «Wo es ausgeht …»: Die Laterne stirbt, der Schemen wird blass, der Hut fällt
        const aus = fenster(u, 0.62, 0.86);
        const fort = fenster(u, 0.68, 0.92);
        const fall = klemme((u - 0.88) / 0.05, 0, 1) ** 2;
        schichten(g, 730, 640, TIEF, 365, 300, 460);
        for (const [r, a] of [
          [330, 0.16],
          [230, 0.2],
          [140, 0.3],
        ]) {
          g.globalAlpha = a * (1 - aus) * (0.94 + Math.sin(t * 9) * 0.05 * (1 + aus * 4));
          kreis(g, 230, 250, r, F.gold);
        }
        g.globalAlpha = 1;
        fuell(g, 'M0 556Q360 540 730 560V640H0Z', K);
        strich(g, 'M160 560V170Q160 130 230 130V196', 12, K);
        fuell(g, viel(eck(230, 246, 58, 6)), K);
        fuell(g, viel(eck(230, 246, 42, 6)), aus > 0.95 ? '#2a2550' : F.licht[3]);
        if (aus < 0.97) kreis(g, 230, 246, 27 * (1 - aus * 0.8), F.licht[0]);
        const s = 3;
        schemen(g, 3, 480, 556, s, 1 - fort, { blick: -1, arm: 0.2, rand: '#7a6aa8' });
        // Rauch, wo eben noch jemand stand
        for (let i = 0; i < 7; i++) {
          const v = (t * 0.16 + i / 7) % 1;
          g.globalAlpha = fort * (1 - v) * 0.3 * (1 - fall * 0.7);
          kreis(g, 480 + Math.sin(i * 2 + t) * 34, 520 - v * 300, 14 + v * 30, '#8a86c8');
        }
        g.globalAlpha = 1;
        const y = zw(556 - 96 * s, 548, fall);
        for (const [q, f] of [
          [1.05, '#a79ad8'],
          [1, K],
        ])
          hut(g, 3, 480, y, s * Number(q), fall * 0.1, String(f));
      });
    },
  },
  funken: {
    papier(g) {
      zeilen(g, 180, 140, 700, 3, 31);
      initiale(g, 1036, 742, 6);
      zeilen(g, 1144, 766, 590, 2, 32);
      zeilen(g, 1040, 852, 690, 3, 33);
    },
    bild(g, G, t, u) {
      bild(g, 170, 260, 730, 650, 4, () => {
        g.fillStyle = TIEF[3];
        g.fillRect(0, 0, 730, 650);
        ['#1b1a4a', '#14123a', '#0d0b28'].forEach((f, i) => {
          g.fillStyle = f;
          g.fillRect(0, 230 + i * 140, 730, 460);
        });
        const voll = 0.15 + fenster(u, 0.32, 0.72) * 0.85;
        // Funken steigen auf und ziehen in die Bojen
        const orte = [130, 370, 600];
        for (let i = 0; i < 27; i++) {
          const v = (t * 0.075 + i * 0.377) % 1;
          const zu = sanft((v - 0.45) * 2);
          const x = zw(((i * 131) % 700) + Math.sin(t + i) * 14, orte[i % 3], zu);
          funke(g, x, zw(680, 210, v), 5 + (i % 3) * 1.8, Math.min(1, v * 6, (1 - v) * 8));
        }
        orte.forEach((x, i) => boje(g, x, 150 + (i % 2) * 36, 1.25, voll, t));
        fuell(g, 'M0 0H730V24Q560 60 400 36T0 50Z', K);
      });
      bild(g, 1020, 116, 730, 560, 5, () => {
        const da = fenster(u, 0.55, 0.88);
        const heim = fenster(u, 0.86, 0.97);
        schichten(g, 730, 560, NACHT, 500, 130, 520);
        fuell(g, 'M250 520Q500 470 730 480V560H250Z', K);
        stadt(g, 520, 494, 0.76, t, 0.45 + heim * 0.55, 1);
        const x = zw(-160, 180, da);
        ambra(g, G, x, 330, 0.24, t, { zug: [0.9 * (1 - da) + 0.1, 0.1], blick: [0.8, -0.3] });
        // Die Glut fliegt hinauf in die Lampe
        const b = [x + 96, 400];
        boje(g, b[0], b[1], 0.62, 1 - heim, t);
        if (heim > 0 && heim < 1)
          for (let i = 0; i < 5; i++) {
            const v = klemme(heim * 1.4 - i * 0.09, 0, 1);
            funke(g, zw(b[0], 520, v), zw(b[1], 170, v) - Math.sin(v * Math.PI) * 70, 6, v < 1 ? 1 : 0);
          }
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
        // «vergass zu schlagen»: Das Herz stockt, das Licht wird schwach. Dann gibt jemand den Takt.
        const stockt = Math.min(fenster(u, 0.62, 0.72), 1 - fenster(u, 0.79, 0.87));
        const hell = 1 - stockt * 0.85;
        const innen = fenster(u, 0.14, 0.34);
        schichten(g, 1580, 690, TIEF, 790, 330, 900);
        funken(g, t, 1580, 690, 16, 0.8);
        for (const [r, a] of [
          [470, 0.12],
          [360, 0.16],
          [250, 0.2],
        ]) {
          g.globalAlpha = a * hell;
          kreis(g, 790, 330, r + Math.sin(t * 2) * 6, F.bauch[2]);
        }
        g.globalAlpha = 1;
        fuell(g, 'M0 640Q260 590 520 640T1080 640T1580 610V690H0Z', K);
        // Draussen, wo kein Licht hinfällt, wären sie nur Rauch
        [150, 290, 1300, 1440].forEach((x, i) =>
          schemen(g, 5 + i, x, 640, 1.5, 0.16 + Math.sin(t * 1.4 + i) * 0.08, { blick: i < 2 ? 1 : -1 }),
        );
        const takt = (t * 1.1) % 1;
        const schlag = Math.max(0, Math.sin(takt * Math.PI * 4)) * (takt < 0.5 ? 1 : 0);
        const crew = [0, 1, 2].map((i) => ({
          hut: i,
          x: zw([-20, 40, 100][i], [-92, 105, -105][i], innen),
          y: i === 0 ? 127 : -21,
          s: 1,
          blick: i === 1 ? 1 : -1,
          geht: innen > 0 && innen < 1 ? t : 0,
          arm: i === 0 && stockt < 0.6 ? 0.1 + schlag * 0.7 : 0.12,
        }));
        ambra(g, G, 790, 318, 0.86, t, {
          gross: false,
          crew: innen > 0.02 ? crew : [],
          puls: 1 + schlag * 0.16 * (1 - stockt),
          druck: hell > 0.5 ? 1 : 0.2,
          lampe: [430, -210],
          hell: hell > 0.4 ? 1 : 0,
        });
        if (stockt > 0.02) {
          g.fillStyle = `rgba(11,9,32,${(stockt * 0.62).toFixed(3)})`;
          g.fillRect(0, 0, 1580, 690);
        }
        g.globalAlpha = Math.min(fenster(u, 0.12, 0.2), 1 - fenster(u, 0.56, 0.62));
        text(g, 'Ambra', 250, 150, 130, { rand: 20, farbe: F.gold });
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
        funken(g, t, 730, 640, 26, 1 - fenster(u, 0.1, 0.6) * 0.93, 200);
        [110, 290, 470, 640].forEach((x, i) =>
          boje(g, x, 150 + (i % 2) * 40, 1.1, 1 - fenster(u, 0.28 + i * 0.07, 0.42 + i * 0.07), t),
        );
      });
      bild(g, 1020, 250, 730, 580, 8, () => {
        const aus = fenster(u, 0.52, 0.86);
        schichten(g, 730, 580, NACHT, 365, 160, 560);
        fuell(g, 'M0 450Q360 420 730 450V580H0Z', '#17153e');
        stadt(g, 365, 456, 0.88, t, 1 - aus * 0.8, 1.1 - aus * 0.75);
        fuell(g, 'M0 500Q360 470 730 502V580H0Z', K);
        [
          [80, 9],
          [205, 3],
          [560, 8],
          [665, 2],
        ].forEach(([x, nr], i) => {
          const v = fenster(u, 0.72 + i * 0.05, 0.8 + i * 0.05);
          if (!v) return;
          hut(g, nr, x, zw(410, 540, v * v), 2, (i % 2 ? 0.16 : -0.12) * v, '#a79ad8');
        });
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
        const weg = sanft(u * 1.05);
        schichten(g, 1580, 690, TIEF, zw(700, 1330, weg), 330, 760);
        for (let i = 0; i < 9; i++) {
          const y = 120 + i * 52;
          const x = ((t * 130 + i * 311) % 2000) - 300;
          strich(g, new Path2D(`M${x} ${y}q70 -22 140 0t140 0`), 5, 'rgba(160,166,240,.35)');
        }
        stadt(g, 210, 640, 0.62, t, 0.22 + Math.sin(t * 5) * 0.05, 0.4);
        fuell(g, 'M0 636Q300 610 520 640L590 520L650 560L720 380L800 520L860 480L940 650Q1240 620 1580 660V690H0Z', K);
        const x = zw(560, 1340, weg);
        boje(g, x, 290 - Math.sin(weg * Math.PI) * 120 + weg * 60, 1.5 - weg * 0.35, 1, t, 0.25 * (1 - weg));
        const dunkel = fenster(u, 0.7, 0.98) * 0.55;
        g.fillStyle = `rgba(11,9,32,${dunkel.toFixed(3)})`;
        g.fillRect(0, 0, 470, 690);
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
const BLATT_VON = { herz: 'crew', steuer: 'crew', licht: 'crew', arm: 'crew', wechsel: 'crew' };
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
    const lw = k === 'licht' ? -0.15 + Math.sin(klemme(u / 0.45, 0, 1) * Math.PI * 2) * 0.6 : -0.5;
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
      if (u > 0.5)
        for (let i = 0; i < 3; i++) {
          const v = klemme((u - 0.5) * 2.6 - i * 0.16, 0, 1);
          if (!v || v >= 1) continue;
          g.globalAlpha = 1 - v;
          g.beginPath();
          g.arc(x, y, 120 + v * 760, 0, 7);
          g.strokeStyle = '#8fe9ff';
          g.lineWidth = 9;
          g.stroke();
        }
      g.globalAlpha = fenster(u, 0.66, 0.8);
      strich(g, 'M20 560Q120 470 90 330T180 90M1560 600Q1450 520 1490 390T1420 170', 8, '#8fe9ff');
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
      let p = wegIm(unten, a, b, w);
      let geht = w > 0 && w < 1;
      let ziel = a;
      // Die ersten zwei tauschen über die Leiter
      const mit = i < 2 && k === 'wechsel' ? wer[1 - i] : null;
      if (mit?.platz && f.platz) {
        const v = klemme((u - 0.14) / 0.34, 0, 1);
        const [c, d] = ortVon(G, mit.platz);
        p = strecke([[a, b], ...(b === d ? [] : [[0, b], [0, d]]), [c, d]], v); // biome-ignore format: ein Weg je Zeile
        geht = v > 0 && v < 1;
        ziel = c;
      }
      const dran = st && stationVon(f.platz) === st;
      drin.push({
        hut: f.hut,
        stuecke: f.stuecke,
        x: p[0],
        y: p[1],
        s: 1,
        blick: geht ? Math.sign(ziel - p[0]) || 1 : (BLICK[f.platz] ?? 1),
        geht: geht ? t : 0,
        muede: k === 'wechsel' && i < 2 && u < 0.14 ? 2 : 0,
        arm: dran ? (st === 'maschine' ? 0.1 + schlag * 0.7 : 0.1 + Math.sin(t * 5) * 0.3) : 0.12,
        rand: dran ? F.creme : null,
      });
    });
    if (k === 'arm') {
      const v = Math.min(fenster(u, 0.08, 0.26), 1 - fenster(u, 0.42, 0.56));
      const [zx, zy] = [1330, 520];
      const hier = u < 0.26 ? [zx, zy] : [zw(x + 60, zx, v), zw(y + 150, zy, v)];
      if (u < 0.56) ding(g, { art: 'material' }, hier[0], hier[1], t, true);
      if (v > 0.03) an(g, 0, 0, 1, 0, () => langerArm(g, x + 44, y + 150, zx, zy, Math.max(0.12, v), u > 0.26 ? 1 : 0));
    }
    ambra(g, G, x, y, s, t, {
      zug,
      blick: k === 'steuer' ? zug : k === 'licht' ? [Math.cos(lw), Math.sin(lw)] : [0.2, 0.1],
      lampe,
      crew: drin,
      puls: 1 + schlag * (k === 'herz' ? 0.26 : 0.1),
      markiert: st ? [st] : [],
      armFrei: k === 'arm' && u < 0.56 ? [false, true] : [true, true],
      laden: k === 'arm' && u > 0.6 && u < 0.78 ? (u - 0.6) / 0.18 : 0,
    });
    if (k === 'arm' && u > 0.78)
      for (let i = 0; i < 4; i++) {
        const v = klemme((u - 0.78) * 6 - i * 0.14, 0, 1);
        if (!v || v >= 1) continue;
        g.globalAlpha = 1 - v;
        g.beginPath();
        g.arc(x, y, 300 + v * 620, -0.5, 0.5);
        g.strokeStyle = F.creme;
        g.lineWidth = 16;
        g.stroke();
        g.globalAlpha = 1;
      }
    // Am Herzen: Kraft fliesst zu Armen, Licht und Greifarm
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
function einband(g, t) {
  fuell(g, 'M954 40Q1400 14 1836 44V984Q1400 960 954 1000Z', '#1c1238');
  fuell(g, 'M962 50Q1400 26 1824 54V974Q1400 950 962 990Z', '#4a1f3a');
  strich(g, 'M1010 104Q1400 82 1778 106V924Q1400 902 1010 936Z', 6, F.gold);
  strich(g, 'M1030 126Q1400 104 1758 128V902Q1400 880 1030 914Z', 2.5, F.gold);
  an(g, 1394, 560, 0.62, 0, () => {
    kreis(g, 0, 0, 250, '#2a1434');
    for (let i = 0; i < 8; i++) {
      const w = (i / 8) * Math.PI * 2 + 0.39;
      const d = new Path2D();
      d.moveTo(Math.cos(w) * 70, Math.sin(w) * 70);
      const b = Math.sin(t * 0.9 + i) * 0.12;
      d.bezierCurveTo(
        Math.cos(w) * 190,
        Math.sin(w) * 190,
        Math.cos(w + 0.5 + b) * 230,
        Math.sin(w + 0.5 + b) * 230,
        Math.cos(w + 0.9 + b) * 165,
        Math.sin(w + 0.9 + b) * 165,
      );
      strich(g, d, 22, F.gold);
    }
    kreis(g, 0, 0, 92, F.gold);
    fuell(g, 'M-62 0Q0 -58 62 0Q0 58 -62 0Z', '#2a1434');
    fuell(g, 'M0 -34Q15 0 0 34Q-15 0 0 -34Z', F.gold);
  });
  text(g, 'Die Neige', 1394, 270, 130, { farbe: F.gold, breit: 640 });
  g.save();
  g.translate(1190, 836);
  for (let i = 0; i < 12; i++) an(g, i * 37, 0, 1.3, 0, () => strich(g, ZEICHEN[(i * 7) % 10], 3, F.gold));
  g.restore();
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
      g.restore();
    }
    BLATT[k]?.papier(g);
    vorrat.set(k, c);
  }
  return vorrat.get(k);
}
/** Nach dem Vorspann gehört der Speicher wieder dem Spiel */
export const buchZu = () => vorrat.clear();

const RAHMEN = [300, 140, 1320, 742.5];
function doppelseite(g, G, t, k, u, spiel) {
  if (k === 'titel') return einband(g, t);
  const b = blattVon(k);
  g.drawImage(papier(b), 0, 0);
  if (b === 'aufbruch') bild(g, ...RAHMEN, 12, () => an(g, 0, 0, RAHMEN[2] / 1920, 0, () => spiel(g)));
  else BLATT[b].bild(g, G, t, u, k);
}
const halb = (g, rechts, tu) => {
  g.save();
  g.beginPath();
  g.rect(rechts ? 960 : 0, 0, 960, 1080);
  g.clip();
  tu();
  g.restore();
};
const BLAETTERN = 1.3;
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
  const neu = () => doppelseite(g, G, t, q.k, u, spiel);
  if (p >= 1) neu();
  else {
    const alt = () => doppelseite(g, G, t, vor, 1, spiel);
    const w = sanft(p) * Math.PI;
    if (vor !== 'titel') halb(g, false, alt);
    halb(g, true, neu);
    g.save();
    g.translate(960, 0);
    g.scale(Math.max(0.002, Math.abs(Math.cos(w))), 1);
    // Das Blatt hebt sich zur Mitte hin leicht an
    g.transform(1, -Math.sin(w) * 0.07 * (w < Math.PI / 2 ? 1 : -1), 0, 1, 0, 0);
    g.translate(-960, 0);
    const rechts = w < Math.PI / 2;
    halb(g, rechts, () => {
      if (rechts) alt();
      else neu();
      fuell(g, seite(rechts ? 1 : 0), `rgba(40,18,24,${(Math.sin(w) * 0.42).toFixed(3)})`);
    });
    g.restore();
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
