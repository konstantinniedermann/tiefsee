// Jäger, Riesenkrebs, Schwarm und Strudel. Im Dunkeln Silhouette, im Licht farbige Schuppen. Ursprung in der Mitte, Blick nach links.
import { an, F, fuell, kreis, kurve, rnd, spirale, strich, viel } from './stift.js';

const K = F.schwarz;
const GLUT = ['#ff8a3c', '#ffd05a', '#e8447a'];

/** Der Jäger: lang und schlank wie ein Hecht, mit Stacheln und weitem Kiefer. maul: 0 zu, 1 offen */
function jaeger(g, hell, dunkel, t, maul) {
  const c = hell ? K : dunkel;
  const N = 22;
  const mitte = (u) => Math.sin(t * 3.2 - u * 5) * (6 + u * 46);
  const dick = (u) => 92 * Math.sin(Math.PI * Math.min(1, 0.2 + u * 0.86)) ** 0.8 * (1 - u * 0.45) + 9;
  const oben = [];
  const unten = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = -250 + u * 690;
    oben.push([x, mitte(u) - dick(u)]);
    unten.unshift([x, mitte(u) + dick(u) * 0.86]);
  }
  // Rückenstacheln, die nach hinten liegen
  for (let i = 4; i < 19; i++) {
    const [x, y] = oben[i];
    const h = 74 * Math.sin(((i - 3) / 16) * Math.PI) + 16;
    fuell(
      g,
      new Path2D(`M${x - 13} ${y + 14}Q${x + 8} ${y - h * 0.7} ${x + 40} ${y - h}Q${x + 22} ${y - h * 0.3} ${x + 21} ${y + 14}Z`),
      c,
    );
  }
  // Schwanz als zwei Sicheln
  const [ex, ey] = [440, mitte(1)];
  const s = Math.sin(t * 3.2 - 5.6) * 24;
  fuell(
    g,
    new Path2D(
      `M${ex - 40} ${ey - 12}Q${ex + 60} ${ey - 30 + s} ${ex + 132} ${ey - 134 + s}Q${ex + 118} ${ey - 30 + s} ${ex + 62} ${ey + s}Q${ex + 118} ${ey + 34 + s} ${ex + 118} ${ey + 118 + s}Q${ex + 50} ${ey + 26 + s} ${ex - 40} ${ey + 12}Z`,
    ),
    c,
  );
  fuell(g, new Path2D(kurve([...oben, ...unten])), c);
  // Brustflosse
  an(g, -40, 58 + mitte(0.3), 1, 0.35 + Math.sin(t * 2.2) * 0.2, () =>
    fuell(g, 'M-26 -8Q30 40 116 74Q60 86 10 62Q-30 40 -26 -8Z', c),
  );
  // Kiefer: Oberkiefer fest, Unterkiefer klappt auf
  fuell(g, 'M-206 -72Q-330 -60 -424 -6Q-330 8 -200 18Z', c);
  an(g, -206, 20, 1, -0.12 - maul * 0.42, () => {
    fuell(g, 'M10 -20Q-120 -14 -206 10Q-110 52 14 52Z', c);
    const z = Array.from({ length: 6 }, (_, i) => `M${-186 + i * 30} ${4 - i * 3}l9 -34 13 30z`).join('');
    fuell(g, z, hell ? F.creme : '#6a67b5');
  });
  const z = Array.from({ length: 7 }, (_, i) => `M${-396 + i * 29} ${-2 + i * 2}l12 36 13 -33z`).join('');
  fuell(g, z, hell ? F.creme : '#6a67b5');
  if (!hell) return;
  for (let i = 3; i < 20; i++) {
    const u = i / N;
    const [x, y] = [-250 + u * 690, mitte(u)];
    const d = dick(u);
    for (let q = -1; q <= 1; q++) {
      if (d < 40 && q) continue;
      const yy = y + q * d * 0.5 + (i % 2 ? 7 : -7);
      const r = Math.min(15, d * 0.24);
      fuell(
        g,
        new Path2D(`M${x - r} ${yy}Q${x} ${yy - r * 1.3} ${x + r} ${yy}Q${x} ${yy + r * 1.3} ${x - r} ${yy}Z`),
        GLUT[(i + q + 3) % 3],
      );
    }
  }
}
const PANZER = kurve([
  [-300, 20],
  [-286, -56],
  [-200, -122],
  [-70, -146],
  [70, -146],
  [200, -122],
  [286, -56],
  [300, 20],
  [210, 84],
  [70, 112],
  [-70, 112],
  [-210, 84],
]);
/** Der Riesenkrebs von vorn: gewölbter Panzer, Beine, gestielte Augen. Die Scheren kommen getrennt, sie liegen vor der Krake. */
function krebs(g, hell, dunkel, t) {
  const c = hell ? K : dunkel;
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const w = Math.sin(t * 2.4 + i * 1.3 + s) * 12;
      const [x, y] = [s * (214 + i * 10), 30 + i * 16];
      const d = `M${x} ${y}Q${s * (360 + i * 26)} ${-46 + i * 46 + w} ${s * (452 + i * 6)} ${74 + i * 44 + w}L${s * (500 - i * 26)} ${200 + i * 22}`;
      strich(g, new Path2D(d), 34 - i * 3, c);
      if (hell) strich(g, new Path2D(d), 7, GLUT[i % 3]);
    }
  for (const s of [-1, 1]) strich(g, `M${s * 70} -130Q${s * 78} -190 ${s * 96} -214`, 20, c);
  // Zacken am Panzerrand
  for (const s of [-1, 1])
    for (const [x, y, w] of [
      [286, -52, 0.9],
      [226, -110, 0.45],
      [146, -136, 0.2],
    ])
      an(g, s * x, y, [s, 1], w, () => fuell(g, 'M-24 14L4 -46L26 16Z', c));
  fuell(g, PANZER, c);
  if (!hell) {
    strich(g, 'M-236 -34Q0 -124 236 -34M-200 10Q0 -70 200 10M-90 86q18 -22 36 0t36 0t36 0t36 0t36 0', 8, '#7a3f78');
    return;
  }
  strich(g, 'M-236 -34Q0 -124 236 -34', 10, GLUT[0]);
  for (let r = 0; r < 3; r++)
    for (let q = -4 + r; q <= 4 - r; q++)
      fuell(
        g,
        `M${q * 46 - 16} ${-34 + r * 40}Q${q * 46} ${-60 + r * 40} ${q * 46 + 16} ${-34 + r * 40}Q${q * 46} ${-12 + r * 40} ${q * 46 - 16} ${-34 + r * 40}Z`,
        GLUT[(r + q + 9) % 3],
      );
  strich(g, 'M-90 86q18 -22 36 0t36 0t36 0t36 0t36 0', 8, F.creme);
}
/** Scheren von beiden Seiten. zu: 1 hält fest, 0 offen. Zeichnet um den Mittelpunkt der Krake. */
export function scheren(g, x, y, bx, by, zu, t) {
  for (const s of [-1, 1]) {
    const fern = (1 - zu) * 130;
    const [hx, hy] = [bx + s * (268 + fern), by - 20 - fern * 0.3 + Math.sin(t * 5 + s) * 4 * zu];
    const [ax, ay] = [x + s * 236, y - 10];
    const arm = new Path2D(
      `M${ax} ${ay}Q${Math.round(bx + s * (430 + fern))} ${Math.round(ay - 40)} ${Math.round(hx + s * 74)} ${Math.round(hy + 58)}`,
    );
    strich(g, arm, 52, F.kante);
    strich(g, arm, 46, K);
    strich(g, arm, 8, GLUT[0]);
    an(g, hx, hy, [s, 1], 0, () => {
      const auf = (1 - zu) * 0.5 + 0.1;
      an(g, 70, 30, 1, auf, () => {
        strich(g, 'M20 20Q34 -96 -62 -138Q-34 -66 -66 -22Q-40 34 20 20Z', 6, F.kante);
        fuell(g, 'M20 20Q34 -96 -62 -138Q-34 -66 -66 -22Q-40 34 20 20Z', K);
        strich(g, 'M2 -10Q6 -70 -34 -104', 9, GLUT[1]);
      });
      an(g, 70, 40, 1, -auf, () => {
        strich(g, 'M24 -20Q10 66 -84 62Q-46 34 -62 -2Q-20 -36 24 -20Z', 6, F.kante);
        fuell(g, 'M24 -20Q10 66 -84 62Q-46 34 -62 -2Q-20 -36 24 -20Z', K);
        strich(g, 'M0 4Q-10 36 -44 44', 9, GLUT[1]);
      });
      kreis(g, 78, 38, 25, K);
      kreis(g, 78, 38, 11, GLUT[0]);
    });
  }
}
const FISCH = [
  [-24, 0],
  [-8, -11],
  [12, -7],
  [22, -1],
  [36, -12],
  [32, 0],
  [36, 12],
  [22, 1],
  [12, 7],
  [-8, 11],
];
const zug = rnd(11);
const SCHAR = Array.from({ length: 74 }, () => ({
  a: zug() * 6.3,
  r: 0.25 + zug() * 0.85,
  v: 0.7 + zug() * 0.7,
  h: zug(),
  s: 0.7 + zug() * 0.7,
}));
/** Schwarm aus vielen kleinen Fischen, der sich dreht. weit: wie zerstreut er ist */
function schwarm(g, hell, dunkel, t, weit) {
  const gruppen = ['', '', ''];
  SCHAR.forEach((f, i) => {
    const a = f.a + t * f.v;
    const r = 215 * f.r * (1 + weit * 2.4);
    const x = Math.cos(a) * r * 1.25;
    const y = Math.sin(a) * r * 0.62 + (f.h - 0.5) * 80;
    const s = f.s * (Math.sin(a) > 0 ? 1 : -1);
    const neig = Math.cos(a) * 0.35;
    gruppen[i % 3] += viel(FISCH.map(([p, q]) => [x + (p - q * neig) * s, y + (q + p * neig * Math.sign(s)) * Math.abs(s)]));
  });
  const farben = hell ? ['#d8fff6', '#8fe9ff', F.creme] : [dunkel, K, dunkel];
  gruppen.forEach((d, i) => {
    if (hell) strich(g, new Path2D(d), 6, K);
    fuell(g, new Path2D(d), farben[i]);
  });
}
/** Sog im Wasser: Spiralarme, die sich nach innen drehen. n: wie stark er zieht */
export function strudel(g, x, y, n, t) {
  an(g, x, y, [1, 0.62], 0, () => {
    kreis(g, 0, 0, 360, 'rgba(11,9,32,.28)');
    kreis(g, 0, 0, 210, 'rgba(11,9,32,.4)');
    an(g, 0, 0, 1, -t * (1.1 + n), () => {
      for (let i = 0; i < 5; i++)
        an(g, 0, 0, 1, (i * Math.PI * 2) / 5, () => {
          g.globalAlpha = 0.75;
          strich(g, spirale(0, 0, 470, 1, 0, 0.85), 15 + n * 6, i % 2 ? '#5b5bb0' : F.schlaf);
          g.globalAlpha = 1;
        });
    });
    kreis(g, 0, 0, 58, K);
  });
}
export const GROSSTIERE = ['jaeger', 'krebs', 'schwarm'];
export function grosstier(g, w, x, y, hell, dunkel, t) {
  const flieht = w.zust === 'flucht';
  const wild = w.zust === 'anzeige';
  an(g, x + (wild ? Math.sin(t * 60) * 4 : 0), y, [w.blick > 0 && w.typ === 'jaeger' ? -1 : 1, 1], 0, () => {
    // Im Dunkeln steht es schwarz vor einem schwachen Saum, sonst sähe man die Gefahr nicht
    const male = (c) => {
      if (w.typ === 'jaeger') jaeger(g, hell, c, flieht ? t * 2 : t, wild ? 1 : 0.35 + Math.sin(t * 1.3) * 0.2);
      else krebs(g, hell, c, t);
    };
    if (w.typ !== 'schwarm') {
      if (!hell)
        for (const [dx, dy] of [
          [-5, -4],
          [5, -4],
          [0, 5],
        ])
          an(g, dx, dy, 1, 0, () => male(dunkel));
      male(hell || w.typ === 'jaeger' ? K : '#241445');
    } else schwarm(g, hell, dunkel, wild ? t * 1.6 : t, flieht ? 1 : w.lichtscheu ? 0.35 : 0);
  });
}
/** Wo die Augen sitzen, im Bild nach links */
export const GROSSAUGEN = {
  jaeger: [[-214, -34, 27]],
  krebs: [
    [-98, -222, 25],
    [98, -222, 25],
  ],
  schwarm: [],
};
