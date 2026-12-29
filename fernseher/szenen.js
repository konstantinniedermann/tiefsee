// Warteraum mit Einführung, Hafen und Schlussbild.

import { AUSBAUTEN } from '../spiel/ausbau.js';
import { BAU, bauStand, JE } from '../spiel/bauen.js';
import { STATIONEN } from '../spiel/crew.js';
import { klemme } from '../spiel/hilfen.js';
import { LEVELS } from '../spiel/levels/alle.js';
import { STUECKE } from '../spiel/stuecke.js';
import { figur } from '../zeichnen/figur.js';
import { krake } from '../zeichnen/krake.js';
import { an, eck, F, fuell, kegel, kreis, leinwand, schild, strich, text, viel } from '../zeichnen/stift.js';
import { AUSBAUBILD, symbol } from '../zeichnen/symbole.js';
import { haus } from '../zeichnen/welt.js';
import { augen, ding, wesen } from '../zeichnen/wesen.js';
import { crewBild } from './bild.js';

const K = F.schwarz;
let grund = null;
function hafenGrund() {
  if (grund) return grund;
  const { c, g } = leinwand(1920, 1080);
  g.fillStyle = '#e0703a';
  g.fillRect(0, 0, 1920, 1080);
  for (const [a, b, f] of [
    [1240, 900, '#f08a42'],
    [930, 680, '#ffa94e'],
    [640, 480, '#ffc970'],
    [380, 290, '#ffe3a0'],
  ]) {
    g.fillStyle = String(f);
    g.beginPath();
    g.ellipse(640, 500, Number(a), Number(b), 0, 0, 7);
    g.fill();
  }
  for (const [x, w, h] of [
    [60, 90, 200],
    [190, 80, 300],
    [1010, 84, 250],
    [1130, 100, 360],
    [1260, 76, 220],
  ])
    haus(g, x, 1000, w, h, 3, '#b8502f', '#ffd98a');
  strich(g, 'M480 60Q900 300 1420 90', 5, K);
  [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.94].forEach((u, i) => {
    const v = 1 - u;
    const x = v * v * 480 + 2 * u * v * 900 + u * u * 1420;
    const y = v * v * 60 + 2 * u * v * 300 + u * u * 90 + 30;
    strich(g, `M${x} ${y - 30}v18`, 4, K);
    fuell(g, viel(eck(x, y + 8, 22, 6)), K);
    fuell(g, viel(eck(x, y + 8, 14, 6)), i % 3 ? F.creme : F.gold);
  });
  return (grund = c);
}
function vordergrund(g) {
  fuell(g, 'M0 940Q300 890 640 950T1330 930T1920 960V1080H0Z', K);
  haus(g, 110, 980, 130, 330, 3, K);
  haus(g, 1190, 980, 120, 270, 2, K);
  haus(g, 1310, 990, 96, 180, 1, K);
}
const tafel = (g) => fuell(g, 'M1420 60Q1640 30 1868 60Q1886 540 1868 1020Q1640 1050 1420 1020Q1402 540 1420 60Z', K);

export function qrBild(info) {
  const n = info.qr.length;
  const { c, g } = leinwand((n + 4) * 8, (n + 4) * 8);
  g.fillStyle = '#fff6dc';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = K;
  info.qr.forEach((z, y) => [...z].forEach((p, x) => p === '1' && g.fillRect((x + 2) * 8, (y + 2) * 8, 8, 8)));
  return c;
}

/** Bilder der Einführung, je rund acht Sekunden */
const BILDER = [
  { text: 'Holt die letzte Glut nach Hause', zeichne: bildGlut },
  { text: 'Wir leben im Bauch der Krake', zeichne: bildCrew },
  { text: 'Dein Handy ist deine Station', zeichne: bildHandy },
  { text: 'Redet! Jede Person weiss etwas anderes', zeichne: bildReden },
];
function bildGlut(g, t, u) {
  [70, 190, 560, 640].forEach((x, i) =>
    haus(g, x, 600, 84, 130 + ((i * 67) % 110), 2, K, u > 0.55 ? F.creme : '#262350', u > 0.55 ? F.gold : '#262350'),
  );
  const x = 640 - Math.min(1, u * 1.5) * 260;
  an(g, x, 250, 0.3, 0, () => krake(g, { t, zug: [-0.7, 0.1], blick: [-1, 0.2], lampe: [-420, -100], crew: [] }));
  ding(g, { art: 'boje' }, x + 20, 430, t, true);
}
function bildCrew(g, t, u) {
  const vx = Math.sin(t * 0.8);
  an(g, 330, 330, 0.62, 0, () =>
    krake(g, {
      t,
      zug: [vx * 0.7, Math.cos(t * 0.8) * 0.3],
      blick: [vx, 0],
      lampe: [Math.cos(t * 0.5) * 480, Math.sin(t * 0.5) * 420],
      crew: [0, 1, 2, 3]
        .map((i) => ({
          hut: i,
          x: [-105, 105, -92, 82][i],
          y: i < 2 ? -21 : 127,
          blick: i % 2 ? 1 : -1,
          arm: 0.1 + Math.sin(t * 5 + i) * 0.2,
        }))
        .slice(0, 1 + Math.floor(u * 6)),
    }),
  );
}
function handyRahmen(g, x, y, s, st, t) {
  an(g, x, y, s, 0, () => {
    fuell(g, 'M-70 -130Q-70 -146 -54 -146H54Q70 -146 70 -130V130Q70 146 54 146H-54Q-70 146 -70 130Z', K);
    fuell(g, 'M-60 -128H60V128H-60Z', F.tiefe[1]);
    kreis(g, 0, -28, 48, K);
    kreis(g, 0, -28, 40, F.tiefe[2]);
    symbol(g, st, 0, -28, 1.6, F.gold, st === 'steuer' ? Math.sin(t * 2) : 0);
    fuell(g, schild(-44, 50, 88, 40, 3), F.gold);
    symbol(g, { steuer: 'frei', licht: 'ping', maschine: 'herz', arm: 'greif' }[st], 0, 70, 0.9, K);
  });
}
function bildHandy(g, t) {
  STATIONEN.forEach((st, i) => {
    const an1 = Math.floor(t * 0.5) % 4 === i;
    handyRahmen(g, 105 + i * 152, 300 + (an1 ? -14 : 0), an1 ? 1.06 : 0.92, st, t);
    figur(g, i, { x: 105 + i * 152, y: 590, s: 0.95, arm: an1 ? -1.1 : 0.12 });
  });
}
function bildReden(g, t, u) {
  an(g, 190, 380, 0.36, 0, () =>
    krake(g, {
      t,
      zug: [0.4, 0],
      blick: [1, 0],
      lampe: [500, -40],
      crew: [0, 1, 2, 3].map((i) => ({ hut: i, x: [-105, 105, -92, 82][i], y: i < 2 ? -21 : 127, blick: 1 })),
    }),
  );
  if (u > 0.35) {
    kegel(g, 370, 366, -0.05, 0.3, 300);
    g.fillStyle = F.licht[1];
    g.fill();
  }
  an(g, 560, 360, 0.42, 0, () => {
    const w = { typ: 'rammer', blick: -1, zust: 'wach', saat: 1, t };
    wesen(g, w, 0, 0, u > 0.35, '#1a1845', t);
    augen(g, w, 0, 0, t);
  });
  const b = [
    [0, 'licht', 60, 120, 0.05],
    [2, 'maschine', 250, 60, 0.3],
    [3, 'stoss', 430, 130, 0.55],
  ];
  for (const [hut, s, x, y, ab] of b)
    if (u > Number(ab)) {
      fuell(g, schild(Number(x), Number(y), 160, 76), F.creme);
      an(g, Number(x) + 40, Number(y) + 112, 1, 0, () => {
        g.save();
        g.beginPath();
        g.rect(-34, -150, 68, 92);
        g.clip();
        figur(g, Number(hut), { y: -20, s: 0.8, arm: 1.5 });
        g.restore();
      });
      symbol(g, String(s), Number(x) + 108, Number(y) + 38, 1.7, K);
    }
}

export function warteraum(g, G, t, info, qr, gemerkt) {
  g.drawImage(hafenGrund(), 0, 0);
  const n = Object.keys(G.figuren).length;
  an(g, 330, 600, 0.72, 0, () =>
    krake(g, {
      t,
      gross: n >= 8,
      ausbau: G.ausbau,
      zug: [Math.sin(t * 0.5) * 0.3, 0.2],
      blick: [0.6, -0.2],
      lampe: [-330, -330],
      crew: crewBild(G, t),
      puls: 1 + Math.max(0, Math.sin(t * 5)) * 0.06,
    }),
  );
  vordergrund(g);
  text(g, 'Tiefsee', 60, 118, 118, { rand: 20, mitte: 'left' });
  text(g, G.level > 1 ? `Als Nächstes: ${LEVELS[G.level - 1].name}` : 'Eine Reise für 2 bis 10', 66, 188, 52, {
    rand: 13,
    mitte: 'left',
  });
  // Einführung
  const i = Math.floor(t / 8.4) % BILDER.length;
  const u = (t % 8.4) / 8.4;
  g.save();
  fuell(g, schild(690, 210, 680, 660, 14), F.tiefe[2]);
  strich(g, schild(690, 210, 680, 660, 14), 14, K);
  g.clip(new Path2D(schild(690, 210, 680, 660, 14)));
  g.fillStyle = F.tiefe[1];
  g.beginPath();
  g.ellipse(1030, 180, 420, 380, 0, 0, 7);
  g.fill();
  // Papierlagen schieben sich ins Bild wie Kulissen
  const schub = u < 0.08 ? (1 - u / 0.08) ** 2 * 720 : 0;
  g.translate(690 + schub, 210);
  BILDER[i].zeichne(g, t, u);
  g.restore();
  fuell(g, schild(690, 800, 680, 90), K);
  text(g, BILDER[i].text, 1030, 862, 48, { breit: 640 });
  BILDER.forEach((_, k) => kreis(g, 1000 + k * 30, 240, 7, k === i ? F.gold : K));
  // Beitritt
  tafel(g);
  text(g, 'Mach mit!', 1644, 140, 72, { farbe: F.gold });
  if (qr) {
    g.imageSmoothingEnabled = false;
    g.drawImage(qr, 1464, 172, 360, 360);
    g.imageSmoothingEnabled = true;
  }
  text(g, 'Mit dem Handy scannen', 1644, 590, 48, { breit: 400 });
  if (info) {
    text(g, info.url, 1644, 652, 48, { breit: 410, farbe: F.gold });
    text(g, `Raum ${info.code}`, 1644, 716, 56);
  }
  const crew = Object.values(G.figuren);
  crew.forEach((f, k) => {
    const x = 1484 + (k % 5) * 80;
    const y = 850 + Math.floor(k / 5) * 128;
    figur(g, f.hut, { stuecke: f.stuecke, x, y, s: 0.72, rand: F.creme, arm: f.bot ? 0.1 : -0.9 + Math.sin(t * 5 + k) * 0.3 });
  });
  if (!crew.length) text(g, gemerkt ? 'Eure Reise wartet' : 'Wer kommt mit?', 1644, 850, 52);
}

const WERTE = [
  ['meter', 'Meter getaucht'],
  ['vertrieben', 'Wesen vertrieben'],
  ['funde', 'Dinge gefunden'],
  ['wechsel', 'Mal getauscht'],
  ['logbuch', 'Quallen im Logbuch'],
  ['jobs', 'Mal ausgeholfen'],
];
function leistungen(g, stat, x, y, farbe = F.creme) {
  WERTE.filter(([k]) => stat[k] > 0)
    .slice(0, 4)
    .forEach(([k, name], i) => {
      text(g, String(Math.round(stat[k])), x + 120, y + i * 62, 56, { mitte: 'right', farbe: F.gold, rand: 13 });
      text(g, name, x + 142, y + i * 62, 48, { mitte: 'left', farbe, rand: 13 });
    });
}

export function hafen(g, G, t) {
  const h = G.hafen;
  g.drawImage(hafenGrund(), 0, 0);
  const waechst = h.zustand === 'waechst' ? klemme(h.t / 1.6, 0, 1) : 1;
  an(g, 720, 580, 0.74 * (h.zustand === 'waechst' ? 1 + Math.sin(waechst * Math.PI) * 0.06 : 1), 0, () => {
    krake(g, {
      t,
      gross: G.gross,
      ausbau: G.ausbau,
      zug: [0.2 + Math.sin(t * 0.6) * 0.15, 0.3],
      blick: [0, -0.35],
      lampe: [430, -330],
      crew: crewBild(G, t),
      puls: 1 + Math.max(0, Math.sin(t * 4)) * 0.06,
    });
    if (h.zustand === 'waechst' && h.t < 1.8)
      for (let i = 0; i < 12; i++)
        kreis(g, Math.cos(i * 0.52) * (300 + h.t * 220), Math.sin(i * 0.52) * (280 + h.t * 200), 14 * (1 - h.t / 1.8), F.creme);
  });
  vordergrund(g);
  text(g, 'Im Hafen', 60, 118, 100, { rand: 18, mitte: 'left' });
  leistungen(g, G.statistik, 20, 210);
  // Erst nach der Wahl, sonst fehlt der neue Ausbau im Code
  if (h.zustand === 'bereit') {
    fuell(g, schild(40, 965, 560, 88), F.tiefe[2]);
    text(g, 'Crew-Code', 70, 1026, 48, { mitte: 'left', farbe: F.gold });
    text(g, h.code, 570, 1030, 66, { mitte: 'right' });
  }
  tafel(g);
  text(
    g,
    h.zustand === 'bereit'
      ? 'Weiter?'
      : h.zustand === 'stueck'
        ? 'Und für dich?'
        : h.zustand === 'bauen'
          ? 'Baut es ein!'
          : h.zustand === 'waechst'
            ? 'Eingebaut!'
            : h.runde === 2
              ? 'Und noch etwas!'
              : 'Was baut ihr ein?',
    1644,
    140,
    66,
    {
      farbe: F.gold,
      breit: 410,
    },
  );
  const p = Object.values(G.figuren).filter((f) => f.da);
  if (h.zustand === 'bereit') {
    const L = LEVELS[G.level];
    text(g, 'Nächster Ort', 1644, 260, 48);
    text(g, L.name, 1644, 340, 78, { breit: 410 });
    text(g, L.auftrag, 1644, 420, 48, { breit: 410, farbe: F.gold });
    AUSBAUBILD[h.sieger] && an(g, 1644, 560, 1.7, 0, () => AUSBAUBILD[h.sieger](g));
    text(g, AUSBAUTEN[h.sieger].name, 1644, 700, 50, { breit: 410 });
    p.forEach((f, i) =>
      figur(g, f.hut, {
        stuecke: f.stuecke,
        x: 1484 + (i % 5) * 80,
        y: 850 + Math.floor(i / 5) * 130,
        s: 0.72,
        rand: f.bereit ? F.greif : F.creme,
        arm: f.bereit ? -1 : 0.1,
      }),
    );
    return;
  }
  if (h.zustand === 'bauen') return einbau(g, G, h, p, t);
  if (h.zustand === 'stueck') return stuecke(g, G, p, t);
  h.wahl.forEach((a, i) => {
    const y = 190 + i * 272;
    const los =
      h.zustand === 'los' && (h.los ? h.los[Math.floor(Math.min(h.t, 2.4) * 7) % h.los.length] === a && h.t < 2.4 : false);
    const sieg = (h.zustand === 'los' && h.t >= 2.4 && h.sieger === a) || (h.zustand === 'waechst' && h.sieger === a);
    const d = `M1452 ${y}Q1644 ${y - 14} 1836 ${y}V${y + 236}Q1644 ${y + 250} 1452 ${y + 236}Z`;
    fuell(g, d, los || sieg ? '#8a4a26' : '#2a2a62');
    if (los || sieg) strich(g, d, 8, F.gold);
    an(g, 1538, y + 86, 1.1, 0, () => AUSBAUBILD[a](g));
    text(g, AUSBAUTEN[a].name, 1644, y + 214, 48, { breit: 370 });
    p.filter((f) => f.stimme === a).forEach((f, k) =>
      figur(g, f.hut, {
        stuecke: f.stuecke,
        x: 1632 + (k % 5) * 44,
        y: y + 88 + Math.floor(k / 5) * 74,
        s: 0.55,
        rand: F.creme,
        arm: 1.5,
      }),
    );
  });
  if (h.zustand === 'los' && h.los && h.t < 2.4) text(g, 'Das Los entscheidet', 640, 1040, 60, { rand: 14 });
}

/** Jede Person wählt ihr Stück am Handy. Wer gewählt hat, zeigt sich damit. */
function stuecke(g, G, p, t) {
  text(g, 'Wählt am Handy', 1644, 214, 52, { breit: 410 });
  text(g, 'ein eigenes Stück', 1644, 272, 52, { breit: 410 });
  const viele = p.length > 4;
  const [spalten, s] = viele ? [2, 0.9] : [1, 1.25];
  const hoch = viele ? 144 : 176;
  p.forEach((f, i) => {
    const x = (viele ? 1492 : 1500) + (i % spalten) * 190;
    const y = 300 + (Math.floor(i / spalten) + 1) * hoch;
    const da = !f.stueckwahl;
    const neu = da ? f.stuecke.at(-1) : null;
    figur(g, f.hut, {
      x,
      y,
      s,
      stuecke: f.stuecke,
      rand: da ? F.gold : F.creme,
      arm: da ? -0.9 + Math.sin(t * 5 + i) * 0.2 : 0.12,
    });
    if (viele) return neu ? undefined : text(g, '…', x + 80, y - 40, 60, { farbe: F.gold });
    text(g, f.name, x + 60, y - 78, 50, { mitte: 'left', breit: 290 });
    text(g, neu ? STUECKE[neu].name : 'wählt …', x + 60, y - 22, 48, { mitte: 'left', breit: 290, farbe: F.gold });
  });
}
/** Alle bauen: Das Teil füllt sich von unten, wer fertig ist, jubelt */
function einbau(g, G, h, p, t) {
  const s = BAU[h.sieger][h.bau.nr];
  const n = bauStand(G, h);
  const ganz = (h.bau.nr + n) / BAU[h.sieger].length;
  text(g, AUSBAUTEN[h.sieger].name, 1644, 226, 60, { breit: 410 });
  text(g, AUSBAUTEN[h.sieger].text, 1644, 286, 48, { breit: 410, farbe: F.gold });
  fuell(g, schild(1450, 330, 388, 330, 10), '#2a2a62');
  g.globalAlpha = 0.25;
  an(g, 1644, 495, 2.7, 0, () => AUSBAUBILD[h.sieger](g));
  g.globalAlpha = 1;
  g.save();
  g.beginPath();
  g.rect(1450, 650 - 310 * ganz, 388, 400 * ganz);
  g.clip();
  an(g, 1644, 495, 2.7, 0, () => AUSBAUBILD[h.sieger](g));
  g.restore();
  fuell(g, schild(1450, 686, 388, 40, 4), F.tiefe[2]);
  if (n > 0.02) fuell(g, schild(1458, 694, 372 * n, 24, 2), F.greif);
  p.forEach((f, i) => {
    const fertig = (h.bau.teil[f.id] ?? 0) >= JE[s.art];
    figur(g, f.hut, {
      stuecke: f.stuecke,
      x: 1484 + (i % 5) * 80,
      y: 860 + Math.floor(i / 5) * 130,
      s: 0.72,
      rand: fertig ? F.greif : F.creme,
      arm: fertig ? -1 : 0.1 + Math.sin(t * 7 + i) * 0.4,
    });
  });
  fuell(g, schild(140, 940, 1160, 110), K);
  text(g, s.text, 720, 1018, 66, { breit: 1100, farbe: F.gold });
}

export function schluss(g, G, t) {
  g.fillStyle = '#e0703a';
  g.fillRect(0, 0, 1920, 1080);
  for (const [r, f] of [
    [1300, '#f08a42'],
    [980, '#ffa94e'],
    [680, '#ffc970'],
    [420, '#ffe3a0'],
  ])
    kreis(g, 720, 520, Number(r) + Math.sin(t) * 8, String(f));
  for (let i = 0; i < 14; i++) {
    kegel(g, 720, 520, (i / 14) * Math.PI * 2 + t * 0.04, 0.07, 1500);
    g.fillStyle = 'rgba(255,240,196,.2)';
    g.fill();
  }
  an(g, 250, 760, 0.62, 0, () => {
    const w = { typ: 'gross', blick: 1, zust: 'frei', saat: 2, t };
    wesen(g, w, 0, 0, true, K, t);
    augen(g, w, 0, 0, t);
  });
  an(g, 760, 520, 0.8, 0, () =>
    krake(g, {
      t,
      gross: G.gross,
      ausbau: G.ausbau,
      zug: [Math.sin(t * 0.5) * 0.4, -0.3],
      blick: [Math.sin(t * 0.5), -0.5],
      lampe: [400, -360],
      crew: crewBild(G, t),
      fracht: null,
    }),
  );
  fuell(g, 'M0 1000Q400 950 900 1010T1920 990V1080H0Z', K);
  text(g, 'Das Meer leuchtet wieder!', 60, 120, 104, { rand: 18, mitte: 'left' });
  tafel(g);
  text(g, 'Eure Reise', 1644, 140, 66, { farbe: F.gold });
  WERTE.filter(([k]) => G.reiseStatistik[k] > 0).forEach(([k, name], i) => {
    text(g, String(Math.round(G.reiseStatistik[k])), 1644, 226 + i * 104, 64, { farbe: F.gold });
    text(g, name, 1644, 268 + i * 104, 40, { breit: 400 });
  });
  Object.values(G.figuren).forEach((f, i) =>
    figur(g, f.hut, {
      stuecke: f.stuecke,
      x: 1484 + (i % 5) * 80,
      y: 920 + Math.floor(i / 5) * 86,
      s: 0.6,
      rand: F.creme,
      arm: -1 + Math.sin(t * 6 + i) * 0.3,
    }),
  );
}
