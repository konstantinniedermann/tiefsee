// Filme vor Level 2 bis 4 aus bewegtem Papier: vom Hafen hinab zum nächsten Ziel. Den Vorspann erzählt das Buch (buch.js).
import { ortVon } from '../spiel/crew.js';
import { GANZ_UNTEN, KAPITEL, szenenteil } from '../spiel/geschichte.js';
import { klemme } from '../spiel/hilfen.js';
import { LEVELS } from '../spiel/levels/alle.js';
import { BLICK, krake } from '../zeichnen/krake.js';
import { an, eck, F, fuell, kreis, schild, strich, text, viel } from '../zeichnen/stift.js';
import { auge, augen, ding, riese, wesen } from '../zeichnen/wesen.js';
import { crewBild } from './bild.js';

const K = F.schwarz;
const weich = (u) => 1 - (1 - klemme(u, 0, 1)) ** 3;

const sanft = (u) => {
  const v = klemme(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const zwischen = (a, b, u) => a + (b - a) * u;
const teile = (f) => [1, 3, 5].map((i) => Number.parseInt(f.slice(i, i + 2), 16));
const misch = (a, b, u) => {
  const q = teile(b);
  return `rgb(${teile(a)
    .map((v, i) => Math.round(zwischen(v, q[i], u)))
    .join(',')})`;
};
/** Papierschichten, die von einem Farbklang in den nächsten übergehen */
function grund(g, von, nach = von, u = 0, x = 960) {
  const f = von.map((q, i) => misch(q, nach[i], u));
  g.fillStyle = f[0];
  g.fillRect(0, 0, 1920, 1080);
  f.slice(1).forEach((q, i) => {
    g.fillStyle = q;
    g.beginPath();
    g.ellipse(x, 460, 1100 - i * 290, 740 - i * 190, 0, 0, 7);
    g.fill();
  });
}
const NACHT = ['#0f0d2c', '#17153e', '#201f52', '#292a70'];
const TAG = ['#292a70', '#38388a', '#4a4aa0', '#6a6ac0'];
const KELP = ['#1d1b4d', '#2b2a6c', '#3b3b8a', '#5050a4'];
const WRACK = ['#19374a', '#234c60', '#306678', '#40808f'];
const DUNKEL = '#07061a';
const boden = (g, y = 0) => an(g, 0, y, 1, 0, () => fuell(g, 'M0 900Q240 800 460 880T960 850T1420 890T1920 830V1100H0Z', DUNKEL));
/** Schwebende Teilchen: zeigen, wohin sich die Kamera bewegt */
function staub(g, t, weg, n = 40) {
  for (let i = 0; i < n; i++) {
    const tief = 0.4 + (i % 5) * 0.2;
    const x = (i * 397 + t * 9 * tief) % 1920;
    const y = (((i * 223 - weg * tief - t * 6) % 1080) + 1080) % 1080;
    kreis(g, x, y, 1.5 + tief * 1.6, 'rgba(190,196,255,.4)');
  }
}
function ringe(g, x, y, t, { weit = 760, ab = 0, n = 5, tempo = 0.22, farbe = F.gold } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (t * tempo + i / n) % 1;
    g.globalAlpha = (1 - u) * 0.85;
    g.beginPath();
    g.arc(x, y, ab + u * weit, 0, 7);
    g.strokeStyle = farbe;
    g.lineWidth = 10;
    g.stroke();
  }
  g.globalAlpha = 1;
}
const grosseKrake = (g, G, x, y, s, t, o = {}) =>
  an(g, x, y, s, 0, () =>
    krake(g, {
      t,
      gross: G.gross,
      ausbau: G.ausbau,
      zug: [0.4, 0.2],
      blick: [0.5, 0.6],
      lampe: [360, 260],
      // Alle an ihrem Platz: Im Film läuft niemand
      crew: crewBild(G, t).map((f, i) => {
        const p = Object.values(G.figuren)[i].platz;
        const [x, y] = p ? ortVon(G, p) : [f.x, f.y];
        return { ...f, x, y, geht: 0, blick: BLICK[p] ?? 1 };
      }),
      puls: 1 + Math.max(0, Math.sin(t * 5)) * 0.06,
      ...o,
    }),
  );
/* ---------- Filme im Hafen: oben, was erreicht ist, dann hinab zum nächsten Ziel ---------- */
const FARBEN = [null, [TAG, KELP], [KELP, WRACK], [WRACK, NACHT]];
function horn(g, x, y, s, t) {
  an(g, x, y, s, -0.18 + Math.sin(t * 0.8) * 0.04, () => {
    fuell(g, 'M-190 -22Q-40 -10 60 -52Q130 -84 176 -130Q210 0 176 130Q130 84 60 44Q-40 14 -190 12Z', K);
    fuell(g, 'M-170 -12Q-30 0 66 -34Q120 -56 158 -96Q178 0 158 96Q120 56 66 28Q-30 6 -170 4Z', F.greif);
    for (const q of [-120, -60, 0]) strich(g, `M${q} -16V14`, 8, K);
    g.fillStyle = '#17423c';
    g.beginPath();
    g.ellipse(168, 0, 20, 104, 0, 0, 7);
    g.fill();
  });
}
function wal(g, x, y, s, blick, frei, t) {
  an(g, x, y, s, 0, () => {
    const w = { typ: 'gross', blick, zust: frei ? 'frei' : 'fest', saat: 2, t };
    wesen(g, w, 0, 0, true, K, t);
    augen(g, w, 0, 0, t);
  });
}
/** Oben: das Erreichte. Die Krake bringt es mit. */
const OBEN = {
  2(g, G, t, u, x, y) {
    ringe(g, x + 330, y + 250, t, { weit: 520, ab: 60, tempo: 0.3 });
    an(g, x + 330, y + 250, 1.3, Math.sin(t * 0.9) * 0.1, () => ding(g, { art: 'boje' }, 0, 0, t, true));
  },
  3(g, G, t, u, x, y) {
    wal(g, zwischen(1750, 960, sanft(u * 1.4)), y + 150 + Math.sin(t * 0.8) * 20, 0.8, -1, true, t);
  },
  4(g, G, t, u, x, y) {
    ringe(g, x + 480, y + 190, t, { weit: 620, ab: 40, tempo: 0.3, farbe: F.greif });
    horn(g, x + 400, y + 200, 1, t);
  },
};
/** Unten: das nächste Ziel */
const UNTEN = {
  2(g, _G, t) {
    boden(g);
    const zerrt = Math.sin(t * 2.2) * Math.max(0, Math.sin(t * 0.7)) * 16;
    wal(g, 880 + zerrt, 500, 1.05, -1, false, t);
    for (let i = 0; i < 6; i++) {
      const x = 560 + i * 130;
      const d = `M${x} 1000Q${x + 90} 700 ${Math.round(x - 30 + Math.sin(t + i) * 8 + zerrt)} 480T${x + 40} 120`;
      strich(g, new Path2D(d), 24, DUNKEL);
    }
  },
  3(g, _G, t) {
    fuell(g, 'M200 900L410 520L500 560L550 330L620 590L980 640L1310 560L1390 900Z', '#0b2230');
    strich(g, 'M550 560V130M550 210L770 370M550 210L380 390', 18, '#0b2230');
    boden(g);
    const p = 0.5 + Math.sin(t * 2) * 0.2;
    kreis(g, 960, 600, 230, `rgba(88,214,192,${(p * 0.22).toFixed(3)})`);
    kreis(g, 960, 600, 150, `rgba(88,214,192,${(p * 0.3).toFixed(3)})`);
    horn(g, 960, 600 + Math.sin(t) * 6, 0.95, t);
  },
  4(g, _G, t) {
    an(g, 760, 480, 0.74, 0, () => riese(g, 0, 0, 0, t, DUNKEL, 0));
    boden(g, 60);
  },
};
function hinab(g, G, t) {
  const q = szenenteil(G);
  const nr = G.level;
  const u = q.k === 'oben' ? klemme(G.szene.t / q.d, 0, 1) : 1;
  const v = q.k === 'unten' ? G.szene.t - q.von : 0;
  const p = sanft(v / 3);
  const [von, nach] = FARBEN[nr - 1];
  grund(g, von, nach, p, 720);
  staub(g, t, p * 1900);
  if (p > 0) an(g, 0, (1 - p) * 1150, 1, 0, () => UNTEN[nr](g, G, t));
  const x = zwischen(zwischen(-260, 500, sanft(u * 2.2)), 270, p);
  const y = zwischen(400, 330, p) + Math.sin(t * 0.9) * 12;
  if (p < 1) an(g, 0, -p * 1150, 1, 0, () => OBEN[nr](g, G, t, u, x, y));
  grosseKrake(g, G, x, y, zwischen(0.66, 0.36, p), t, { zug: [u < 0.5 ? 0.9 : 0.3, p > 0 && p < 1 ? -0.8 : 0.2] });
  leiter(g, nr, t, zwischen(LEVELS[nr - 2].tiefe, LEVELS[nr - 1].tiefe, p));
}

const HOCH = [150, 900];
/** Leiter in die Tiefe: die vier Orte und ganz unten der Schlafende. m: wo die Krake gerade ist */
function leiter(g, nr, t, m) {
  const x = 1590;
  fuell(g, 'M1420 60Q1640 30 1868 60Q1886 540 1868 1020Q1640 1050 1420 1020Q1402 540 1420 60Z', K);
  const ort = (q) => HOCH[0] + Math.sqrt(q / GANZ_UNTEN) * (HOCH[1] - HOCH[0]);
  text(g, 'Der Weg hinab', 1644, 116, 50, { farbe: F.gold, breit: 400 });
  strich(g, `M${x - 90} ${HOCH[0]}V${HOCH[1]}`, 8, F.tiefe[1]);
  LEVELS.forEach((L, i) => {
    const y = ort(L.tiefe) + (i === 0 ? 24 : 0);
    const hier = L.nr === nr;
    kreis(g, x - 90, y, 13, L.nr < nr ? F.greif : F.tiefe[0]);
    text(g, L.name, x - 48, y + 16, hier ? 54 : 48, {
      mitte: 'left',
      farbe: hier ? F.gold : L.nr < nr ? '#a5f0e2' : F.creme,
      breit: 290,
    });
  });
  const y = ort(m) + (m <= LEVELS[0].tiefe ? 24 : 0);
  kreis(g, x - 90, y, 30 + Math.sin(t * 4) * 4, 'rgba(255,196,92,.35)');
  kreis(g, x - 90, y, 20, F.gold);
  strich(g, `M${x - 126} ${HOCH[1]}q36 32 72 0`, 10, F.schlaf);
  text(g, 'Der Schlafende', x - 34, HOCH[1] + 6, 48, { mitte: 'left', farbe: F.schlaf, breit: 280 });
  text(g, `${GANZ_UNTEN} m`, x - 34, HOCH[1] + 62, 48, { mitte: 'left', farbe: F.schlaf });
}

export function kapitel(g, G, t) {
  const q = szenenteil(G);
  hinab(g, G, t);
  const mitte = 715;
  text(g, `Kapitel ${G.level}: ${KAPITEL[G.level - 1].titel}`, 60, 110, 76, {
    rand: 16,
    mitte: 'left',
    farbe: F.gold,
    breit: 1280,
  });
  const da = G.szene.t - q.von;
  const auf = Math.min(weich((da - 0.5) * 2), weich((q.d - da) * 4));
  an(g, 0, (1 - auf) * 260, 1, 0, () => {
    fuell(g, schild(mitte - 655, 846, 1310, 190), K);
    q.text.forEach((z, i) => text(g, z, mitte, 926 + i * 76, 62, { breit: 1230, farbe: i ? F.gold : F.creme }));
  });
}
/** Schmale Leiter im Level: wie tief die Krake ist, unten das geschlossene Auge */
export function tiefenleiste(g, m, t, wach) {
  const [a, b] = [270, 800];
  const x = 1872;
  strich(g, `M${x} ${a}V${b}`, 14, K);
  strich(g, `M${x} ${a}V${b}`, 5, F.tiefe[0]);
  const y = a + klemme(m / GANZ_UNTEN, 0, 1) * (b - a);
  fuell(g, viel(eck(x, y, 24, 4)), K);
  fuell(g, viel(eck(x, y, 15, 4)), F.gold);
  kreis(g, x, b + 34, 32, K);
  if (wach) auge(g, x, b + 34, 20, 0.8);
  else strich(g, `M${x - 17} ${b + 30 + Math.sin(t) * 1.5}q17 16 34 0`, 6, F.schlaf);
}
