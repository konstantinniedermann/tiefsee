// Die Krake: Körper und Bauch werden einmal gebacken, Arme, Herz, Crew, Pupillen und Laterne laufend gezeichnet.
import { figur } from './figur.js';
import { an, eck, F, fuell, kreis, leinwand, pfad, strich } from './stift.js';
import { HERZ, laterne, symbol } from './symbole.js';

const K = F.schwarz;
const A = F.gold;
export const FORM = {
  gross: {
    mantel:
      'M0 -470Q-70 -372 -196 -314Q-352 -236 -366 -70Q-370 20 -318 84Q-300 130 -330 176Q-300 236 -200 246Q0 268 200 246Q300 236 330 176Q300 130 318 84Q370 20 366 -70Q352 -236 196 -314Q70 -372 0 -470Z',
    raum: 'M0 -418Q-44 -352 -132 -318Q-262 -270 -308 -120Q-336 -10 -290 80Q-262 130 -210 150H210Q262 130 290 80Q336 -10 308 -120Q262 -270 132 -318Q44 -352 0 -418Z',
    sicheln: [
      [84, -374, 38, 28],
      [176, -318, 40, 30],
      [262, -244, 46, 34],
      [326, -150, 68, 32],
      [348, -50, 88, 28],
    ],
    zellen: [
      [92, -352],
      [176, -306],
      [262, -236],
      [322, -150],
      [342, -62],
      [336, 22],
    ],
    baender: [
      [-100, 310, 260],
      [-105, 250, 205],
      [-110, 175, 140],
      [-115, 95, 72],
    ],
  },
  klein: {
    mantel:
      'M0 -400Q-60 -318 -190 -262Q-352 -196 -366 -50Q-370 26 -318 84Q-300 130 -330 176Q-300 236 -200 246Q0 268 200 246Q300 236 330 176Q300 130 318 84Q370 26 366 -50Q352 -196 190 -262Q60 -318 0 -400Z',
    raum: 'M0 -300Q-44 -244 -140 -218Q-276 -178 -306 -60Q-326 20 -290 80Q-262 130 -210 150H210Q262 130 290 80Q326 20 306 -60Q276 -178 140 -218Q44 -244 0 -300Z',
    sicheln: [
      [78, -312, 38, 26],
      [176, -262, 40, 28],
      [266, -192, 46, 34],
      [326, -108, 64, 32],
      [348, -26, 88, 28],
    ],
    zellen: [
      [84, -302],
      [176, -256],
      [262, -186],
      [322, -108],
      [342, -36],
      [336, 34],
    ],
    baender: [
      [-60, 310, 240],
      [-70, 250, 185],
      [-80, 175, 126],
      [-90, 95, 66],
    ],
  },
};
const sichel = (g, x, y, w, l, f) =>
  an(g, x, y, 1, (w * Math.PI) / 180, () => fuell(g, `M${-l} 0Q0 ${-l * 0.42} ${l} 0Q0 ${-l * 0.16} ${-l} 0Z`, f));

function organe(g, gross) {
  const magen = (x, y, s) =>
    an(g, x, y, s, 0, () => {
      fuell(g, 'M-54 38C-82 -6 -50 -44 -14 -34C2 -30 10 -46 6 -70L24 -140H38L24 -64C34 -20 14 40 -54 38Z', K);
      fuell(g, 'M-44 26C-52 8 -36 -2 -14 4C0 8 8 0 12 -8C10 16 -10 30 -44 26Z', F.greif);
    });
  const funk = (x, y, s) =>
    an(g, x, y, s, 0, () => strich(g, 'M0 26V0M0 0Q-30 -10 -30 -44Q0 -40 0 0Q0 -40 30 -44Q30 -10 0 0', 6, K));
  if (gross) {
    magen(-140, -196, 0.8);
    funk(172, -196, 1);
  } else {
    magen(-58, -196, 0.5);
    strich(g, 'M66 -260Q70 -232 66 -206', 4, K);
    funk(66, -206, 0.62);
  }
  // Auge
  an(g, -184, -12, 0.92, 0, () => {
    strich(g, 'M0 -48V-6M0 -100V-150', 6, K);
    fuell(g, 'M-38 -76Q0 -118 38 -76Q0 -36 -38 -76Z', K);
    fuell(g, 'M-28 -76Q0 -104 28 -76Q0 -48 -28 -76Z', F.creme);
    kreis(g, 2, -76, 12, F.greif);
    strich(g, 'M2 -87V-65', 5, K);
  });
  // Nerven
  an(g, 186, -78, 0.9, 0, () => {
    for (const [x, y] of eck(0, 0, 40, 9)) {
      strich(g, `M0 0L${x} ${y}`, 4.5, K);
      kreis(g, x, y, 4.5, K);
    }
    kreis(g, 0, 0, 14, K);
    kreis(g, 0, 0, 7, F.greif);
    strich(g, 'M0 14V62', 7, K);
  });
  // Muskel
  an(g, 160, 127, 0.8, 0, () => {
    fuell(g, 'M-46 0C-58 -46 -42 -84 -14 -96C22 -86 52 -52 44 0Z', K);
    [0, 1, 2, 3].forEach((i) => strich(g, `M${-32 + i * 19} -10Q${-40 + i * 20} -46 ${-18 + i * 8} -78`, 4.5, F.rot));
  });
}
/** Körper samt leerem Bauch. Ursprung in der Mitte der Krake. */
export function koerper(g, gross, ausbau = []) {
  const f = FORM[gross ? 'gross' : 'klein'];
  fuell(g, f.mantel, K);
  if (ausbau.includes('panzer')) {
    g.save();
    g.clip(pfad(f.mantel));
    for (let r = 0; r < 14; r++)
      for (let i = 0; i < 12; i++) {
        const x = -400 + i * 80 + (r % 2) * 40;
        const y = -452 + r * 54;
        fuell(g, `M${x - 41} ${y}Q${x - 40} ${y + 60} ${x} ${y + 82}Q${x + 40} ${y + 60} ${x + 41} ${y}Z`, '#3c3f6e');
        strich(g, `M${x - 41} ${y}Q${x - 40} ${y + 60} ${x} ${y + 82}Q${x + 40} ${y + 60} ${x + 41} ${y}Z`, 8, K);
        strich(g, `M${x - 24} ${y + 40}Q${x - 16} ${y + 56} ${x} ${y + 64}`, 4, '#8d93c8');
      }
    fuell(g, 'M-400 150H400V300H-400Z', K);
    g.restore();
  }
  strich(g, f.mantel, 2.5, F.kante);
  fuell(g, f.raum, F.bauch[4]);
  g.save();
  g.clip(pfad(f.raum));
  f.baender.forEach(([y, rx, ry], i) => {
    g.fillStyle = F.bauch[3 - i];
    g.beginPath();
    g.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = K;
  g.fillRect(-400, -21, 800, 12);
  if (gross) g.fillRect(-400, -169, 800, 12);
  g.fillRect(-400, 127, 800, 80);
  strich(g, gross ? 'M0 -225V130' : 'M0 -90V130', 5, K);
  for (let y = gross ? -216 : -84; y < 126; y += 22) strich(g, `M-24 ${y}Q0 ${y + 12} 24 ${y}`, 5, K);
  if (ausbau.includes('matten')) {
    const y = gross ? 6 : -78;
    an(g, gross ? 0 : -8, gross ? -232 : y - 26, 0.9, 0, () => {
      strich(g, 'M-107 -66L-69 -4L-49 -72M107 -66L69 -4L47 -82', 4, K);
      fuell(g, 'M-69 -6L69 -6Q53 32 0 34Q-53 32 -69 -6Z', '#1f8f86');
      strich(g, 'M-69 -6L69 -6Q53 32 0 34Q-53 32 -69 -6Z', 4, K);
    });
  }
  organe(g, gross);
  g.restore();
  strich(g, f.raum, 6, K);
  for (const q of [1, -1]) for (const [x, y, w, l] of f.sicheln) sichel(g, q * x, y, q * w, l, A);
  if (ausbau.includes('batterie')) for (const q of [1, -1]) for (const [x, y] of f.zellen) kreis(g, q * x, y, 21, K);
}

const gebacken = new Map();
function bild(gross, ausbau, mass) {
  const k = `${gross}|${[...ausbau].sort()}|${mass}`;
  let b = gebacken.get(k);
  if (!b) {
    if (gebacken.size > 6) gebacken.clear();
    b = leinwand(760 * mass, 760 * mass);
    b.g.scale(mass, mass);
    b.g.translate(380, 480);
    koerper(b.g, gross, ausbau);
    gebacken.set(k, b);
  }
  return b.c;
}

/** Ein Arm: Kette aus Gliedern, die sich gegen die Fahrt biegt */
function arm(g, x, y, f, m, len, dick, zange, t, i, flaum) {
  const [fx, fy] = f;
  const [mx, my] = m;
  const bx = -mx;
  const by = -my + 0.1;
  const dx = fx + bx * 0.55;
  const dy = fy + by * 0.55;
  const l = Math.hypot(dx, dy) || 1;
  const c = (dx * by - dy * bx) / l;
  const s = Math.tanh(2.5 * c + (fx >= 0 ? -0.8 : 0.8) * (1 - Math.min(1, Math.hypot(mx, my))));
  let a = Math.atan2(dy, dx) + Math.sin(t * 2 + i * 1.3) * 0.09;
  const k0 = s * 1.5 + Math.sin(t * 2 + i) * 0.35;
  const k1 = s * 30;
  const n = zange ? 26 : 32;
  const N = 32;
  const P = [];
  for (let j = 0; j <= n; j++) {
    const u = j / N;
    P.push([x, y, (dick * (1 - u) ** 0.85) / 2 + 2.2, a]);
    a += (k0 * (1 - u) + k1 * u ** 4) / N;
    x += (Math.cos(a) * len) / N;
    y += (Math.sin(a) * len) / N;
  }
  g.beginPath();
  P.forEach(([px, py, h, w]) => g.lineTo(px + Math.sin(w) * h, py - Math.cos(w) * h));
  for (let j = P.length - 1; j >= 0; j--) g.lineTo(P[j][0] - Math.sin(P[j][3]) * P[j][2], P[j][1] + Math.cos(P[j][3]) * P[j][2]);
  g.closePath();
  g.fillStyle = K;
  g.fill();
  g.strokeStyle = F.kante;
  g.lineWidth = 2.5;
  g.stroke();
  napf(g, P, zange ? F.greif : A, 5, zange ? 26 : 27);
  if (flaum) {
    g.beginPath();
    for (let j = 5; j < 25; j += 2) {
      const [px, py, h, w] = P[j];
      const nx = Math.sin(w);
      const ny = -Math.cos(w);
      const r = h + 15;
      g.moveTo(px + nx * h * 0.9, py + ny * h * 0.9);
      g.quadraticCurveTo(px + nx * r, py + ny * r, px + nx * r + Math.cos(w) * 15, py + ny * r + Math.sin(w) * 15);
    }
    g.strokeStyle = '#6f67bd';
    g.lineWidth = 4;
    g.stroke();
  }
  if (zange) greifer(g, P.at(-1)[0], P.at(-1)[1], P.at(-1)[3], 1);
}
function napf(g, P, farbe, von, bis) {
  g.strokeStyle = farbe;
  g.lineCap = 'round';
  for (const [a, b, w] of [
    [von, 14, 5],
    [14, bis, 3.4],
  ]) {
    g.beginPath();
    for (let j = a; j < Math.min(b, P.length); j += 1.5) {
      const p = P[Math.floor(j)];
      const q = P[Math.min(P.length - 1, Math.floor(j) + 1)];
      const m = j % 1;
      const [px, py, h, w2] = [p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m, p[2], p[3]];
      g.moveTo(px - Math.sin(w2) * h * 0.1, py + Math.cos(w2) * h * 0.1);
      g.lineTo(px - Math.sin(w2) * h * 0.7, py + Math.cos(w2) * h * 0.7);
    }
    g.lineWidth = w;
    g.stroke();
  }
}
export function greifer(g, x, y, w, s = 1, zu = 0) {
  an(g, x, y, [s, s * (1 - zu * 0.35)], w, () => {
    fuell(g, 'M-14 -10Q10 -44 58 -26Q34 -20 24 -2Q34 20 58 26Q10 44 -14 10Z', K);
    strich(g, 'M-14 -10Q10 -44 58 -26Q34 -20 24 -2Q34 20 58 26Q10 44 -14 10Z', 3, F.kante);
    strich(g, 'M2 -18Q18 -30 38 -26M2 18Q18 30 38 26', 4, F.greif);
  });
}
/** Gestrecktes Tentakel von der Krake zum Ziel */
export function langerArm(g, x0, y0, x1, y1, u, zu) {
  const mx = (x0 + x1) / 2 + (y1 - y0) * 0.18;
  const my = (y0 + y1) / 2 - (x1 - x0) * 0.18 + 40;
  const P = [];
  for (let j = 0; j <= 26; j++) {
    const t = (j / 26) * u;
    const q = 1 - t;
    const w = Math.atan2(q * (my - y0) + t * (y1 - my), q * (mx - x0) + t * (x1 - mx));
    P.push([q * q * x0 + 2 * q * t * mx + t * t * x1, q * q * y0 + 2 * q * t * my + t * t * y1, 36 * (1 - (j / 26) * 0.72), w]);
  }
  g.beginPath();
  P.forEach(([px, py, h, w]) => g.lineTo(px + Math.sin(w) * h, py - Math.cos(w) * h));
  for (let j = P.length - 1; j >= 0; j--) g.lineTo(P[j][0] - Math.sin(P[j][3]) * P[j][2], P[j][1] + Math.cos(P[j][3]) * P[j][2]);
  g.closePath();
  g.fillStyle = K;
  g.fill();
  g.strokeStyle = F.kante;
  g.lineWidth = 2.5;
  g.stroke();
  napf(g, P, F.greif, 3, 26);
  const e = P.at(-1);
  greifer(g, e[0], e[1], e[3], 1.1, zu);
}
const ARME = [
  [-250, 150, -1.6, 470],
  [250, 150, 1.6, 470],
  [-214, 190, -0.85, 540],
  [214, 190, 0.85, 540],
  [-140, 206, -0.4, 480],
  [140, 206, 0.4, 480],
  [-50, 210, -0.12, 540],
];

export const BLICK = {
  licht1: -1,
  licht2: 1,
  steuer1: 1,
  steuer2: -1,
  maschine1: -1,
  maschine2: 1,
  arm1: 1,
  arm2: -1,
  laden: 1,
  naht0: -1,
  naht1: 1,
  naht2: -1,
  algen: 1,
  naepfe: 1,
  oel: 1,
  adern: -1,
  leck0: -1,
  leck1: 1,
  leck2: -1,
  kueche: -1,
  funk: 1,
  fenster: 1,
};
const RISSE = [
  'M-352 -60l34 22l-10 24l30 16',
  'M300 -170l-26 26l14 18l-30 24',
  'M338 40l-40 -6l-8 24l-26 2',
  'M-280 -190l30 20l-4 26l24 10',
  'M-316 120l36 -8l10 -22',
];

/**
 * Zeichnet die ganze Krake um den Nullpunkt.
 * @param {CanvasRenderingContext2D} g
 * @param {{t: number, gross?: boolean, ausbau?: string[], zug?: number[], blick?: number[], lampe?: number[], hell?: number, puls?: number, crew?: any[], wasser?: number, lecks?: any[], huelle?: number, armFrei?: boolean[], markiert?: string[], druck?: number, mass?: number, laden?: number, fracht?: string|null, wunden?: any[], viecher?: number, flecken?: number, bewuchs?: number, offen?: [string, number, number][]}} o
 */
export function krake(g, o) {
  const { t, gross = false, ausbau = [], zug = [0, 0], blick = [0, 0], lampe = [430, -330], crew = [], mass = 1 } = o;
  const flaum = ausbau.includes('still');
  // Stiel der Laterne
  const [lx, ly] = lampe;
  const l = Math.hypot(lx, ly) || 1;
  const n = lx >= -20 ? 1 : -1;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(lx * 0.72 + (ly / l) * 90 * n, ly * 0.72 - (lx / l) * 90 * n, lx, ly);
  g.strokeStyle = K;
  g.lineWidth = 13;
  g.lineCap = 'round';
  g.stroke();
  ARME.forEach(([x, y, f, len], i) => arm(g, x, y, [f, 1], zug, len, 76, false, t, i, flaum));
  if (o.bewuchs) bewuchs(g, o.bewuchs, t);
  if (o.armFrei?.[0] !== false) arm(g, 60, 210, [0.5, 1], zug, 560, 80, true, t, 8, flaum);
  if (ausbau.includes('arm') && o.armFrei?.[1] !== false) arm(g, -90, 200, [-0.25, 1], zug, 590, 80, true, t, 3, flaum);
  g.drawImage(bild(gross, ausbau, mass), -380, -480, 760, 760);
  // Herz
  an(g, -166, 74, 0.8 * (o.puls ?? 1), 0, () => {
    strich(g, 'M-8 -30Q-16 -62 -44 -66M6 -32Q8 -60 -4 -80M22 -28Q34 -52 66 -40', 12, K);
    fuell(g, HERZ, K);
    an(g, 0, 4, 0.8, 0, () => {
      fuell(g, HERZ, (o.druck ?? 1) > 0.45 ? F.rot : '#8f2f35');
      strich(g, 'M-20 -22Q0 6 -6 40M-8 4Q12 8 24 -8', 4, K);
    });
  });
  for (const st of o.markiert ?? []) {
    const [mx, my] = { licht: [-184, -82], steuer: [186, -78], maschine: [-166, 80], arm: [160, 90] }[st];
    g.beginPath();
    g.arc(mx, my, 56 + Math.sin(t * 5) * 5, 0, Math.PI * 2);
    g.strokeStyle = F.creme;
    g.lineWidth = 6;
    g.stroke();
  }
  pflegebild(g, o, t);
  for (const f of crew) figur(g, f.hut, f);
  if (o.wasser > 0.01) {
    g.save();
    g.clip(pfad(FORM[gross ? 'gross' : 'klein'].raum));
    const y = 127 - o.wasser * 130;
    g.beginPath();
    g.moveTo(-340, 140);
    for (let x = -340; x <= 340; x += 34) g.lineTo(x, y + Math.sin(x * 0.03 + t * 3) * 4);
    g.lineTo(340, 140);
    g.closePath();
    g.fillStyle = 'rgba(74,120,190,.62)';
    g.fill();
    g.restore();
  }
  (o.lecks ?? []).forEach((q, i) => {
    if (!q || q.dicht >= 1) return;
    const [x, y, r] = [
      [-296, 40, 1],
      [298, 40, -1],
      [-18, 100, 1],
    ][i];
    g.beginPath();
    for (let k = 0; k < 3; k++) {
      g.moveTo(x, y);
      g.quadraticCurveTo(x + r * (34 + k * 14), y - 16 + k * 10, x + r * (52 + k * 12), 122);
    }
    g.strokeStyle = '#a9dcff';
    g.lineWidth = 5 + Math.sin(t * 20 + i) * 1.5;
    g.stroke();
  });
  // Schaden: Risse, durch die Licht fällt
  const risse = Math.round((1 - (o.huelle ?? 1)) * 5);
  for (let i = 0; i < risse; i++) {
    strich(g, RISSE[i], 7, F.bauch[2]);
    strich(g, RISSE[i], 3, F.bauch[0]);
  }
  if (ausbau.includes('batterie')) {
    const voll = Math.round((o.druck ?? 1) * 6);
    for (const q of [1, -1])
      FORM[gross ? 'gross' : 'klein'].zellen.forEach(([x, y], i) => {
        kreis(g, q * x, y, 16, i < voll ? '#7ff0dc' : '#1f4a5e');
        if (i < voll) kreis(g, q * x, y, 7, '#fff');
      });
  }
  // Augen: Pupillen blicken voraus
  for (const q of [1, -1])
    an(g, q * 254, 196, 1, (q * -14 * Math.PI) / 180, () => {
      fuell(g, 'M-46 0Q0 -34 46 0Q0 23 -46 0Z', A);
      an(g, blick[0] * 14, blick[1] * 5.5 - 2.8, 1, (q * 14 * Math.PI) / 180, () =>
        fuell(g, 'M0 -11Q6.500 0 0 11Q-6.500 0 0 -11Z', K),
      );
    });
  if (o.laden > 0) {
    // Schallstoss lädt: Muskel glüht auf
    g.beginPath();
    g.arc(160, 84, 70, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * o.laden);
    g.strokeStyle = F.gold;
    g.lineWidth = 9;
    g.stroke();
  }
  laterne(g, lx, ly, ausbau.includes('licht') ? 1.6 : 1, o.hell ?? 1);
}
/** Algen, die an den Armansätzen wuchern. n: 0 bis 1 */
function bewuchs(g, n, t) {
  [-236, -176, -112, 120, 184, 244].forEach((x, i) => {
    const l = 46 + n * 70 + (i % 3) * 12;
    for (const q of [-1, 0, 1]) {
      const s = Math.sin(t * 1.6 + i + q) * 10;
      const d = new Path2D(`M${x + q * 9} ${226 - Math.abs(x) * 0.08}q${q * 14 + s} ${l * 0.5} ${q * 10 - s} ${l}`);
      strich(g, d, 13, K);
      strich(g, d, 7, q ? '#5f8a3a' : '#7aa348');
    }
  });
}
/** Was im Bauch Pflege braucht: Flecken, Ungeziefer, offene Nähte, dazu ein Zeichen, wo eine Aufgabe wartet */
function pflegebild(g, o, t) {
  if (o.flecken)
    for (const [x, b] of [
      [-120, 34],
      [-40, 22],
      [70, 40],
      [120, 18],
    ]) {
      g.globalAlpha = 0.5 + o.flecken * 0.5;
      fuell(g, `M${x} -14Q${x + b / 2} -27 ${x + b} -14Z`, '#3c4a2c');
      g.globalAlpha = 1;
    }
  (o.wunden ?? []).forEach((w, i) => {
    if (!w) return;
    const [x, y] = [
      [-292, 40],
      [294, 40],
      [-18, 104],
    ][i];
    const glut = w.entzuendet ? 0.6 + Math.sin(t * 5) * 0.4 : 0;
    if (glut) {
      g.globalAlpha = glut * 0.5;
      kreis(g, x, y, 40, '#b9d04a');
      g.globalAlpha = 1;
    }
    const quer = i === 2;
    an(g, x, y, 1, quer ? 0 : Math.PI / 2, () => {
      strich(g, 'M-26 0H26', 11, K);
      strich(g, 'M-24 0H24', 5, w.entzuendet ? '#d6e85a' : F.gefahr);
    });
  });
  for (let k = 0; k < (o.viecher ?? 0); k++) {
    const a = t * (0.5 + (k % 4) * 0.12) + k * 2.1;
    const x = Math.sin(a) * 215;
    const y = k % 2 ? 121 : -27;
    an(g, x, y, [Math.cos(a) > 0 ? 1.5 : -1.5, 1.5], 0, () => {
      const s = Math.sin(t * 18 + k) * 3;
      strich(g, `M-7 -3L${Math.round(-11 + s)} 5M0 -3V5M7 -3L${Math.round(11 - s)} 5M13 -6L20 -13`, 2.6, K);
      fuell(g, 'M-15 -2Q-12 -14 3 -13Q15 -10 17 -3Q8 2 -15 -2Z', K);
      strich(g, 'M-6 -11Q-3 -6 -4 -3M3 -11Q6 -7 5 -3', 2.6, F.gefahr);
    });
  }
  for (const [name, x, y] of o.offen ?? []) {
    const h = y - 74 + Math.sin(t * 3 + x) * 3;
    kreis(g, x, h, 21, K);
    kreis(g, x, h, 17, F.gold);
    symbol(g, name, x, h, 0.68, K);
  }
}

export { symbol };
