// Wesen: im Dunkeln nur Silhouette und Augen, im Licht farbige Schuppen. Ursprung in der Mitte, Blick nach links.
import { GROSSAUGEN, GROSSTIERE, grosstier } from './gross.js';
import { an, eck, F, fuell, kreis, kurve, leinwand, spirale, strich, text, viel } from './stift.js';

const K = F.schwarz;
const BUNT = ['#ff5d4d', '#ff8a3c', '#ffd05a', '#e8447a'];
const KUEHL = ['#58d6c0', '#7fd0ff', '#b48cff', '#ffd05a'];
const schuppe = (x, y, s = 1) =>
  `M${x - 11 * s} ${y - 9 * s}Q${x} ${y - 15 * s} ${x + 11 * s} ${y - 9 * s}Q${x + 9 * s} ${y + 9 * s} ${x} ${y + 14 * s}Q${x - 9 * s} ${y + 9 * s} ${x - 11 * s} ${y - 9 * s}Z`;

/** Schlitzauge, offen von 0 bis 1 */
export function auge(g, x, y, r, offen = 1, dx = -0.2, dy = 0) {
  kreis(g, x, y, r * 1.3, K);
  g.save();
  g.beginPath();
  g.ellipse(x, y, r, Math.max(0.5, r * offen), 0, 0, Math.PI * 2);
  g.clip();
  kreis(g, x, y, r, '#fff6d0');
  kreis(g, x + dx * r * 0.3, y + dy * r * 0.3, r * 0.74, '#ffb13d');
  an(g, x + dx * r * 0.6, y + dy * r * 0.5, r / 34, 0, () => fuell(g, 'M0 -26Q12 0 0 26Q-12 0 0 -26Z', K));
  g.restore();
}
const zAuge = (g, x, y, s) => strich(g, `M${x - 20 * s} ${y}q${20 * s} ${18 * s} ${40 * s} 0`, 7 * s, F.schlaf);

function rammer(g, hell, dunkel) {
  const c = hell ? K : dunkel;
  fuell(
    g,
    kurve([
      [-240, 10],
      [-200, -92],
      [-110, -150],
      [30, -142],
      [140, -86],
      [226, -34],
      [330, -96],
      [380, -40],
      [330, 24],
      [220, 34],
      [130, 92],
      [0, 132],
      [-120, 132],
      [-206, 92],
    ]),
    c,
  );
  strich(g, spirale(352, -74, 74, 1, 1.2, 1.5), 24, c);
  strich(g, spirale(300, 64, 56, -1, -1.6, 1.4), 18, c);
  for (const [x, y, r] of [
    [-70, -146, 60],
    [16, -146, 70],
    [104, -108, 58],
    [176, -66, 42],
  ]) {
    strich(g, `M${x} ${y + 16}Q${x - 10} ${y - r} ${x + r * 0.7} ${y - r}`, 17, c);
    strich(g, spirale(x + r * 0.55, y - r * 0.72, r * 0.34, 1, -1.2, 1.3), 10, c);
  }
  fuell(
    g,
    kurve([
      [-10, 60],
      [60, 90],
      [120, 176],
      [60, 168],
      [30, 196],
      [0, 152],
      [-34, 160],
    ]),
    c,
  );
  strich(g, 'M-200 -60Q-300 -70 -304 -150', 11, c);
  strich(g, spirale(-290, -164, 20, 1, 0), 8, c);
  fuell(g, 'M-150 -128L-160 -206 -120 -168 -96 -222 -70 -168 -28 -204 -34 -128Z', c);
  if (!hell) return;
  for (let r = 0; r < 7; r++)
    for (let q = 0; q < 10; q++) {
      const x = -56 + q * 34 + (r % 2) * 17;
      const y = -98 + r * 31;
      const lim = 1 - ((x - 20) / 240) ** 2;
      if (Math.abs(y) > 118 * lim - 14 || (x < -44 && y < 24)) continue;
      fuell(g, schuppe(x, y), BUNT[(r + q) % 4]);
    }
  fuell(
    g,
    kurve([
      [8, 82],
      [54, 104],
      [88, 150],
      [48, 148],
      [26, 166],
    ]),
    F.greif,
  );
  for (const [x, y] of [
    [-128, -146],
    [-96, -172],
    [-50, -152],
  ])
    kreis(g, x, y, 7, '#ffd05a');
  fuell(g, 'M-226 70Q-150 44 -62 92Q-150 78 -226 70Z', '#ffe9b0');
  fuell(g, [0, 1, 2, 3].map((i) => `M${-206 + i * 34} ${64 + i * 2}l10 30 14 -28z`).join(''), K);
}
// Schläfer am Grund: gewölbter Rücken, Hörner als Spiralen, breite Flossen
const RUECKEN = kurve([
  [-250, 110],
  [-228, 10],
  [-150, -84],
  [-20, -122],
  [110, -96],
  [204, -20],
  [246, 110],
  [120, 132],
  [-120, 132],
]);
function schlaefer(g, hell, dunkel) {
  const c = hell ? K : dunkel;
  fuell(
    g,
    kurve([
      [190, 60],
      [290, 10],
      [372, 34],
      [330, 74],
      [356, 122],
      [250, 118],
    ]),
    c,
  );
  fuell(
    g,
    kurve([
      [-60, 90],
      [-120, 176],
      [-190, 190],
      [-160, 150],
      [-214, 136],
      [-170, 80],
    ]),
    c,
  );
  fuell(g, RUECKEN, c);
  for (const [x, y, r, d] of [
    [-150, -84, 44, -1],
    [-60, -116, 58, -1],
    [40, -114, 52, 1],
    [124, -82, 40, 1],
  ]) {
    strich(g, `M${x} ${y + 14}Q${x + d * 4} ${y - r * 0.8} ${x + d * r * 0.6} ${y - r}`, 14, c);
    strich(g, spirale(x + d * r * 0.62, y - r * 0.68, r * 0.36, d, -1.4, 1.3), 9, c);
  }
  if (!hell) return;
  for (let r = 0; r < 5; r++)
    for (let q = 0; q < 11; q++) {
      const x = -130 + q * 32 + (r % 2) * 16;
      const y = -74 + r * 33;
      if (((x + 5) / 212) ** 2 + ((y - 90) / 190) ** 2 > 0.92 || (x < -20 && y > -20)) continue;
      fuell(g, schuppe(x, y, 0.95), KUEHL[(r * 2 + q) % 4]);
    }
  fuell(
    g,
    kurve([
      [214, 62],
      [286, 32],
      [336, 44],
      [300, 74],
      [312, 104],
      [244, 100],
    ]),
    '#b48cff',
  );
}
// Das grosse Wesen: langer Leib, Schwanz, Bartfäden. Sanft, nicht niedlich.
function gross(g, hell, dunkel) {
  const c = hell ? K : dunkel;
  fuell(
    g,
    kurve([
      [-420, 30],
      [-392, -84],
      [-290, -170],
      [-120, -206],
      [90, -180],
      [270, -110],
      [420, -40],
      [540, -84],
      [640, -190],
      [700, -170],
      [662, -60],
      [700, 50],
      [640, 70],
      [540, 14],
      [420, 40],
      [240, 110],
      [20, 160],
      [-200, 164],
      [-360, 120],
    ]),
    c,
  );
  fuell(
    g,
    kurve([
      [-150, 110],
      [-90, 210],
      [-10, 320],
      [-60, 318],
      [-150, 280],
      [-230, 190],
      [-240, 130],
    ]),
    c,
  );
  fuell(
    g,
    kurve([
      [60, -170],
      [120, -262],
      [220, -300],
      [196, -240],
      [250, -210],
      [190, -130],
    ]),
    c,
  );
  for (const [x, y, d] of [
    [-400, 70, 1],
    [-372, 104, 1],
    [-330, 130, -1],
  ]) {
    strich(g, `M${x} ${y}Q${x - 60} ${y + 90} ${x - 20} ${y + 150}`, 12, c);
    strich(g, spirale(x - 20 + d * 14, y + 150, 18, d, Math.PI * (d > 0 ? 1 : 0)), 8, c);
  }
  if (!hell) return;
  for (let r = 0; r < 8; r++)
    for (let q = 0; q < 17; q++) {
      const x = -190 + q * 38 + (r % 2) * 19;
      const y = -140 + r * 36;
      const oben = -184 + Math.max(0, x - 40) * 0.4;
      const unten = 128 - Math.max(0, x - 40) * 0.24;
      if (y < oben + 26 || y > unten - 20 || x > 430) continue;
      fuell(g, schuppe(x, y, 1.1), KUEHL[(r + q * 2) % 4]);
    }
  fuell(
    g,
    kurve([
      [-140, 140],
      [-90, 220],
      [-40, 288],
      [-130, 256],
      [-196, 186],
    ]),
    '#7fd0ff',
  );
  fuell(
    g,
    kurve([
      [560, -84],
      [636, -164],
      [672, -148],
      [640, -60],
      [668, 34],
      [634, 44],
      [560, 2],
    ]),
    '#b48cff',
  );
  strich(g, 'M-404 64Q-330 96 -262 66', 7, F.creme);
}
const ART = { rammer, schlaefer, gross };
const MASSE = { rammer: [-330, -270, 780, 500], schlaefer: [-300, -210, 700, 430], gross: [-470, -330, 1210, 700] };
const bilder = new Map();
function bild(typ, hell, dunkel) {
  const k = `${typ}|${hell}|${dunkel}`;
  let b = bilder.get(k);
  if (!b) {
    if (bilder.size > 16) bilder.clear();
    const [x, y, w, h] = MASSE[typ];
    b = leinwand(w, h);
    b.g.translate(-x, -y);
    ART[typ](b.g, hell, dunkel);
    bilder.set(k, b);
  }
  return b.c;
}
/** Körper eines Wesens. blick 1: schaut nach rechts */
export function wesen(g, w, x, y, hell, dunkel, t) {
  if (GROSSTIERE.includes(w.typ)) return grosstier(g, w, x, y, hell, dunkel, t);
  if (!ART[w.typ]) return;
  const [bx, by, bw, bh] = MASSE[w.typ];
  const rollt = w.zust === 'flucht' ? Math.min(1, w.t * 1.2) : 0;
  const zittert = w.zust === 'anzeige' ? Math.sin(t * 70) * 5 : 0;
  const atem = w.zust === 'schlaf' ? 1 + Math.sin(t * 1.1 + w.saat) * 0.018 : 1;
  an(
    g,
    x + zittert,
    y,
    [w.blick > 0 ? -1 : 1, atem],
    w.zust === 'schlaf' ? 0 : Math.sin(t * 1.6 + w.saat) * 0.05 + rollt * 0.5,
    () => g.drawImage(bild(w.typ, hell, dunkel), bx, by, bw, bh),
  );
}
/** Augen leuchten auch im Dunkeln */
export function augen(g, w, x, y, t) {
  const s = w.blick > 0 ? -1 : 1;
  for (const [ax, ay, r] of GROSSAUGEN[w.typ] ?? [])
    auge(
      g,
      x + ax * (w.typ === 'jaeger' ? s : 1),
      y + ay,
      r,
      w.geblendet ? 0.12 : w.zust === 'anzeige' ? 0.5 : 0.85,
      -s,
      w.typ === 'krebs' ? -1 : 0,
    );
  if (w.typ === 'rammer') auge(g, x - 118 * s, y - 38, 32, w.zust === 'anzeige' ? 0.55 : 1, -s);
  else if (w.typ === 'schlaefer') {
    if (w.zust === 'schlaf') {
      zAuge(g, x - 150 * s, y + 8, 1);
      zAuge(g, x - 84 * s, y + 4, 1);
      const u = (t * 0.4 + w.saat) % 1;
      g.globalAlpha = 1 - u;
      text(g, 'z', x - 60 + u * 20, y - 130 - u * 50, 40 + u * 24, { farbe: F.schlaf });
      g.globalAlpha = 1;
      if (w.wecken > 0.3) {
        // Unruhig: die Lider heben sich
        const o = (w.wecken - 0.3) * 0.7;
        auge(g, x - 150 * s, y + 4, 20, o, -s);
        auge(g, x - 84 * s, y, 20, o, -s);
      }
    } else {
      auge(g, x - 150 * s, y + 2, 25, w.zust === 'anzeige' ? 0.5 : 0.9, -s);
      auge(g, x - 80 * s, y - 2, 25, w.zust === 'anzeige' ? 0.5 : 0.9, -s);
    }
  } else if (w.typ === 'gross') {
    if (w.zust === 'frei') auge(g, x - 318 * s, y - 34, 30, 0.8, -s);
    else auge(g, x - 318 * s, y - 34, 30, 0.35 + Math.max(0, Math.sin(t * 0.8)) * 0.15, -s, 0.5);
  }
}
/** Der Riese im Graben: ein Gesicht so gross wie das Bild. wach von 0 bis 1 */
export function riese(g, x, y, wach, t, dunkel, gold) {
  const c = gold > 0.2 ? K : dunkel;
  const atem = Math.sin(t * 0.7) * 8;
  an(g, x, y + atem, 1, 0, () => {
    fuell(
      g,
      kurve([
        [-260, -40],
        [-210, -300],
        [-30, -470],
        [300, -520],
        [700, -470],
        [760, 420],
        [300, 470],
        [-20, 400],
        [-200, 230],
      ]),
      c,
    );
    for (const [a, b, r, d] of [
      [-150, -360, 120, -1],
      [40, -480, 160, -1],
      [260, -520, 140, 1],
    ]) {
      strich(g, `M${a} ${b + 40}Q${a + d * 20} ${b - r} ${a + d * r * 0.8} ${b - r}`, 34, c);
      strich(g, spirale(a + d * r * 0.72, b - r * 0.64, r * 0.4, d, -1.4, 1.4), 20, c);
    }
    for (let i = 0; i < 5; i++)
      strich(g, `M${-170 + i * 40} ${240 + i * 24}Q${-260 + i * 26} ${340 + i * 30} ${-200 + i * 50} ${460 + i * 16}`, 15, c);
    if (wach > 0.02 || gold) {
      const s = Math.min(1, wach * 1.6);
      g.globalAlpha = s;
      for (let r = 0; r < 9; r++)
        for (let q = 0; q < 9; q++) {
          const px = 60 + q * 66 + (r % 2) * 33;
          const py = -330 + r * 72;
          if (Math.abs(py) > 380 - Math.abs(px - 330) * 0.4 || q + r > 6 + wach * 14) continue;
          fuell(
            g,
            schuppe(px, py, 2.1),
            gold > 0.3 ? ['#ffe9a8', '#ffc45c', '#ff9d3f', '#ffd277'][(r + q) % 4] : KUEHL[(r + q) % 4],
          );
        }
      g.globalAlpha = 1;
    }
    strich(g, 'M-214 150Q-60 210 110 130', 13, wach > 0.5 ? F.creme : '#34337a');
    if (wach < 0.04) strich(g, 'M-218 -56q68 58 136 0', 13, F.schlaf);
    else auge(g, -150, -60, 74, 0.18 + wach * 0.8, -0.4, 0.2);
  });
}
/** Qualle: harmlos, leuchtet hellblau */
export function qualle(g, x, y, s, t, saat) {
  const p = 1 + Math.sin(t * 1.8 + saat) * 0.06;
  an(g, x, y, s, 0, () => {
    kreis(g, 0, 0, 96, 'rgba(127,224,255,.11)');
    kreis(g, 0, 0, 70, 'rgba(127,224,255,.14)');
    an(g, 0, 0, [p, 2 - p], 0, () => {
      fuell(g, 'M-54 20Q-52 -56 0 -58Q52 -56 54 20Q40 6 27 20Q13 6 0 20Q-13 6 -27 20Q-40 6 -54 20Z', K);
      fuell(g, 'M-32 0Q-28 -36 -6 -40Q-14 -20 -14 0ZM32 0Q28 -36 6 -40Q14 -20 14 0Z', '#8fe9ff');
    });
    g.beginPath();
    for (const q of [-34, -12, 12, 34]) {
      const w = Math.sin(t * 1.4 + q + saat) * 9;
      g.moveTo(q, 24);
      g.quadraticCurveTo(q - 12 + w, 56, q + 4 + w, 84);
      g.quadraticCurveTo(q + 16 + w, 92, q + 12 + w, 76);
    }
    g.strokeStyle = K;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.stroke();
  });
}
/** Dinge zum Greifen. Türkis heisst immer: das kann man greifen. */
export function ding(g, f, x, y, t, hell) {
  const w = Math.sin(t * 1.3 + x * 0.01) * 6;
  if (f.art === 'material' || f.art === 'perle') {
    const r = f.art === 'perle' ? 19 : 32;
    fuell(g, viel(eck(x, y + w, r * 1.45, 4)), K);
    fuell(g, viel(eck(x, y + w, r * 0.95, 4)), F.greif);
    if (f.art === 'material')
      fuell(
        g,
        viel([
          [x, y + w - r * 0.95],
          [x + r * 0.95, y + w],
          [x, y + w],
        ]),
        '#a5f0e2',
      );
  } else if (f.art === 'boje') {
    an(g, x, y + w, 1.25, Math.sin(t) * 0.12, () => {
      strich(g, 'M0 44Q-24 90 8 130T0 190', 6, K);
      fuell(g, 'M-34 46L-20 -20H20L34 46Q0 62 -34 46Z', K);
      fuell(g, 'M-26 40L-15 -13H15L26 40Q0 52 -26 40Z', F.greif);
      // Innen glüht, was die Schemen in Zwielicht brauchen
      fuell(g, 'M-17 34L-10 -5H10L17 34Q0 42 -17 34Z', F.gold);
      strich(g, 'M0 -20V-52', 7, K);
      kreis(g, 0, -62, 15, K);
      kreis(g, 0, -62, 9, Math.sin(t * 3) > 0 ? '#a5f0e2' : F.greif);
    });
  } else if (f.art === 'fracht') {
    an(g, x, y - (f.zug ?? 0) * 26 + (f.zug ? Math.sin(t * 24) * 2 : 0), 1.2, 0, () => {
      fuell(g, 'M-50 40V-34L0 -46L50 -34V40Z', K);
      strich(g, 'M-38 28V-24L0 -33L38 -24V28ZM-38 28L38 -24M-38 -24L38 28', 6, F.greif);
    });
  } else if (f.art === 'laterne') {
    an(g, x, y + w, 1.15, Math.sin(t * 1.4 + x) * 0.14, () => {
      strich(g, 'M0 -34q0 -22 16 -24', 7, K);
      fuell(g, viel(eck(0, 0, 40, 6)), K);
      fuell(g, viel(eck(0, 0, 28, 6)), F.greif);
      fuell(g, viel(eck(0, 0, 15, 6)), '#a5f0e2');
    });
  } else if (f.art === 'beere') {
    strich(g, `M${x} ${y + w}Q${x + 26} ${y + 80} ${x - 10} ${y + 190}`, 8, hell ? K : '#17153f');
    for (const [a, b, r] of [
      [-16, -8, 21],
      [17, -6, 19],
      [0, 18, 20],
    ]) {
      kreis(g, x + a, y + w + b, r + 6, K);
      kreis(g, x + a, y + w + b, r, F.greif);
      kreis(g, x + a - 5, y + w + b - 6, 5, '#a5f0e2');
    }
  } else if (f.art === 'stein') {
    an(g, x, y + w, 1, 0, () => {
      fuell(g, 'M0 -58L30 -20L22 42L-22 42L-30 -20Z', K);
      fuell(g, 'M0 -40L18 -14L12 30L-12 30L-18 -14Z', F.greif);
      strich(g, 'M-38 -34q-12 34 0 66M38 -34q12 34 0 66', 6, `rgba(88,214,192,${0.4 + Math.sin(t * 4) * 0.35})`);
    });
  } else if (f.art === 'brocken') {
    // Ein Hindernis muss man auch im Dunkeln sehen: schwarz mit heller Kante
    const c = K;
    const splitter = 1 - f.heil;
    an(g, x, y, 1, 0, () => {
      for (const rand of [true, false])
        for (const [a, b, r, d] of [
          [0, 0, 150, 0.2],
          [-40, -170, 120, 1],
          [30, 180, 130, 2],
          [90, -60, 90, 0.6],
          [-90, 90, 90, 1.4],
        ]) {
          const p = viel(eck(a + a * splitter * 0.4, b + b * splitter * 0.3, r, 7, d, 0.86));
          if (rand) strich(g, p, 12, hell ? K : F.tiefe[0]);
          else fuell(g, p, c);
        }
      if (hell || f.gesehen) {
        g.globalAlpha = hell ? 1 : 0.55;
        strich(g, 'M-60 -190L-10 -110L-50 -40L20 30L-20 110L40 190', 10 + splitter * 16, F.greif);
        if (splitter > 0.3) strich(g, 'M-10 -110L70 -80M20 30L-90 70', 9 + splitter * 10, F.greif);
        // So viele Schallstösse braucht es noch
        for (let i = 0; i < (f.noch ?? 0); i++) {
          const px = (i - (f.noch - 1) / 2) * 62;
          kreis(g, px, -330, 27, K);
          strich(g, `M${px - 9} -340A12 12 0 0 1 ${px - 9} -320M${px} -346A20 20 0 0 1 ${px} -314`, 6, F.gold);
        }
        g.globalAlpha = 1;
      }
    });
  } else if (f.art === 'ranke') {
    const c = hell && f.richtig ? F.greif : hell ? K : '#17153f';
    const zug = (f.zug ?? 0) * 34;
    strich(g, `M${x + 120} ${y + 40}Q${x + 30} ${y - 60} ${x - zug} ${y}Q${x - 60} ${y + 70} ${x - 30} ${y + 190}`, 24, K);
    strich(
      g,
      `M${x + 120} ${y + 40}Q${x + 30} ${y - 60} ${x - zug} ${y}Q${x - 60} ${y + 70} ${x - 30} ${y + 190}`,
      f.richtig && hell ? 13 : 17,
      c,
    );
    strich(g, spirale(x - 34, y - 34, 26, 1, 1), 9, c);
  }
  if (f.zug > 0) {
    g.beginPath();
    g.arc(x, y, 74, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f.zug);
    g.strokeStyle = F.greif;
    g.lineWidth = 9;
    g.stroke();
  }
}
