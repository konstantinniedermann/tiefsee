// Kapitel vor jedem Level: Papierbilder, dazu rechts die Leiter in die Tiefe bis zum schlafenden Wesen.
import { GANZ_UNTEN, KAPITEL } from '../spiel/geschichte.js';
import { klemme } from '../spiel/hilfen.js';
import { LEVELS } from '../spiel/levels/alle.js';
import { krake } from '../zeichnen/krake.js';
import { an, eck, F, fuell, kreis, schild, strich, text, viel } from '../zeichnen/stift.js';
import { auge, augen, ding, qualle, riese, wesen } from '../zeichnen/wesen.js';
import { crewBild } from './bild.js';

const K = F.schwarz;
const weich = (u) => 1 - (1 - klemme(u, 0, 1)) ** 3;

function grund(g, farben) {
  g.fillStyle = farben[0];
  g.fillRect(0, 0, 1920, 1080);
  farben.slice(1).forEach((f, i) => {
    g.fillStyle = f;
    g.beginPath();
    g.ellipse(800, 460, 1000 - i * 270, 720 - i * 190, 0, 0, 7);
    g.fill();
  });
}
const NACHT = ['#0f0d2c', '#17153e', '#201f52', '#292a70'];
const TAG = ['#292a70', '#38388a', '#4a4aa0', '#6a6ac0'];
function boden(g) {
  fuell(g, 'M0 900Q240 800 460 880T960 850T1420 890T1920 830V1080H0Z', '#07061a');
}
const kleineKrake = (g, G, x, y, s, t) =>
  an(g, x, y, s, 0, () =>
    krake(g, {
      t,
      gross: G.gross,
      ausbau: G.ausbau,
      zug: [0.4, 0.2],
      blick: [0.5, 0.6],
      lampe: [360, 260],
      crew: crewBild(G, t),
      puls: 1 + Math.max(0, Math.sin(t * 5)) * 0.06,
    }),
  );

const BILDER = {
  /** Früher: das Wesen wach, golden, alles leuchtet */
  licht(g, _G, t) {
    grund(g, ['#c65f32', '#e8842c', '#ffa94e', '#ffd277']);
    for (let i = 0; i < 9; i++) {
      const w = i * 0.7 + t * 0.05;
      fuell(
        g,
        viel([
          [800, 480],
          [800 + Math.cos(w) * 1500, 480 + Math.sin(w) * 1500],
          [800 + Math.cos(w + 0.2) * 1500, 480 + Math.sin(w + 0.2) * 1500],
        ]),
        'rgba(255,240,196,.22)',
      );
    }
    an(g, 760, 500, 0.72, 0, () => riese(g, 0, 0, 1, t, K, 1));
    [
      [180, 250, 0.9],
      [330, 620, 0.7],
      [1330, 220, 0.8],
      [140, 480, 0.5],
    ].forEach(([x, y, s], i) => qualle(g, x, y + Math.sin(t + i) * 14, s, t, i));
  },
  /** Jetzt: Es schläft, ringsum erlischt das Licht */
  dunkel(g, G, t, u) {
    grund(g, NACHT);
    an(g, 760, 500, 0.72, 0, () => riese(g, 0, 0, 0, t, '#07061a', 0));
    [
      [180, 250, 0.9],
      [330, 640, 0.7],
      [1330, 220, 0.8],
    ].forEach(([x, y, s], i) => {
      g.globalAlpha = G.level === 1 ? klemme(1.6 - u * 2 - i * 0.25, 0.12, 1) : 0.5;
      qualle(g, x, y, s, t, i);
      g.globalAlpha = 1;
    });
    if (G.level === 4) kleineKrake(g, G, 260 + u * 60, 300, 0.34, t);
  },
  /** Die Boje und der Ruf, der sie erreicht */
  boje(g, _G, t) {
    grund(g, TAG);
    boden(g);
    for (let i = 0; i < 5; i++) {
      const r = ((t * 0.22 + i / 5) % 1) * 760;
      g.globalAlpha = 1 - r / 760;
      g.beginPath();
      g.arc(760, 1050, 160 + r, Math.PI * 1.1, Math.PI * 1.9);
      g.strokeStyle = F.gold;
      g.lineWidth = 12;
      g.stroke();
    }
    g.globalAlpha = 1;
    an(g, 760, 420, 2.7, Math.sin(t * 0.9) * 0.06, () => ding(g, { art: 'boje' }, 0, 0, t, true));
  },
  gross(g, G, t) {
    grund(g, ['#173c52', '#1f4f66', '#2b6a80', '#3a8496']);
    boden(g);
    const frei = G.level > 2;
    an(g, 760, 470, 1.15, 0, () => {
      const w = { typ: 'gross', blick: frei ? 1 : -1, zust: frei ? 'frei' : 'fest', saat: 2, t };
      wesen(g, w, 0, 0, true, K, t);
      augen(g, w, 0, 0, t);
    });
    if (!frei)
      for (let i = 0; i < 6; i++) {
        const x = 420 + i * 140;
        strich(g, `M${x} 1000Q${x + 90} 700 ${x - 30 + Math.sin(t + i) * 8} 480T${x + 40} 120`, 24, '#07061a');
      }
    else kleineKrake(g, G, 250, 300, 0.34, t);
  },
  horn(g, G, t) {
    grund(g, ['#19374a', '#234c60', '#306678', '#40808f']);
    if (G.level === 3) {
      fuell(g, 'M120 900L330 520L420 560L470 380L540 590L900 640L1290 560L1380 900Z', '#0b2230');
      strich(g, 'M470 560V160M470 230L690 380M470 230L300 400', 18, '#0b2230');
    }
    boden(g);
    an(g, 760, 500 + Math.sin(t) * 10, 1.9, -0.18 + Math.sin(t * 0.8) * 0.04, () => {
      fuell(g, 'M-190 -22Q-40 -10 60 -52Q130 -84 176 -130Q210 0 176 130Q130 84 60 44Q-40 14 -190 12Z', K);
      fuell(g, 'M-170 -12Q-30 0 66 -34Q120 -56 158 -96Q178 0 158 96Q120 56 66 28Q-30 6 -170 4Z', F.greif);
      for (const x of [-120, -60, 0]) strich(g, `M${x} -16V14`, 8, K);
      g.fillStyle = '#17423c';
      g.beginPath();
      g.ellipse(168, 0, 20, 104, 0, 0, 7);
      g.fill();
    });
  },
};

const HOCH = [150, 900];
/** Leiter in die Tiefe: die vier Orte und ganz unten der Schlafende */
export function leiter(g, nr, t, x = 1590) {
  fuell(g, 'M1420 60Q1640 30 1868 60Q1886 540 1868 1020Q1640 1050 1420 1020Q1402 540 1420 60Z', K);
  const ort = (m) => HOCH[0] + Math.sqrt(m / GANZ_UNTEN) * (HOCH[1] - HOCH[0]);
  text(g, 'Der Weg hinab', 1644, 116, 50, { farbe: F.gold, breit: 400 });
  strich(g, `M${x - 90} ${HOCH[0]}V${HOCH[1]}`, 8, F.tiefe[1]);
  LEVELS.forEach((L, i) => {
    const y = ort(L.tiefe) + (i === 0 ? 24 : 0);
    const hier = L.nr === nr;
    if (hier) kreis(g, x - 90, y, 30 + Math.sin(t * 4) * 4, 'rgba(255,196,92,.35)');
    kreis(g, x - 90, y, hier ? 20 : 13, L.nr < nr ? F.greif : hier ? F.gold : F.tiefe[0]);
    text(g, L.name, x - 48, y + 16, hier ? 54 : 48, {
      mitte: 'left',
      farbe: hier ? F.gold : L.nr < nr ? '#a5f0e2' : F.creme,
      breit: 290,
    });
  });
  strich(g, `M${x - 126} ${HOCH[1]}q36 32 72 0`, 10, F.schlaf);
  text(g, 'Der Schlafende', x - 34, HOCH[1] + 6, 48, { mitte: 'left', farbe: F.schlaf, breit: 280 });
  text(g, `${GANZ_UNTEN} m`, x - 34, HOCH[1] + 62, 48, { mitte: 'left', farbe: F.schlaf });
}

export function kapitel(g, G, t) {
  const K0 = KAPITEL[G.level - 1];
  const s = G.szene;
  const k = K0.karten[s.karte];
  const u = klemme(s.t / 7, 0, 1);
  BILDER[k.bild](g, G, t, u);
  leiter(g, G.level, t);
  text(g, `Kapitel ${G.level}: ${K0.titel}`, 60, 110, 76, { rand: 16, mitte: 'left', farbe: F.gold, breit: 1280 });
  const auf = weich(s.t * 2.2);
  an(g, 0, (1 - auf) * 260, 1, 0, () => {
    fuell(g, schild(60, 846, 1310, 190), K);
    k.text.forEach((z, i) => text(g, z, 715, 926 + i * 76, 62, { breit: 1230, farbe: i ? F.gold : F.creme }));
  });
  K0.karten.forEach((_, i) => kreis(g, 715 + (i - (K0.karten.length - 1) / 2) * 34, 820, 8, i === s.karte ? F.gold : F.tiefe[0]));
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
