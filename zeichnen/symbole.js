// Symbole für Stationen, Aufgaben, Ausbauten. Alle um den Nullpunkt, etwa 30 hoch.
import { an, eck, F, fuell, kreis, strich, viel } from './stift.js';

export const HERZ = 'M-8 -30C-46 -44 -62 -6 -42 26C-28 50 -4 60 14 64C38 44 48 14 40 -10C34 -30 12 -40 -8 -30Z';
export const NAMEN = { steuer: 'Steuer', licht: 'Licht und Sonar', maschine: 'Herz', arm: 'Greifarm' };
const K = F.schwarz;
const S = {
  maschine: (g, f) => an(g, 0, -2, 0.27, 0, () => fuell(g, HERZ, f)),
  arm: (g, f) => strich(g, 'M-12 12L0 1M0 1Q-3 -14 12 -13M0 1Q14 5 14 -7', 5, f),
  licht: (g, f) => fuell(g, 'M-14 -5H-4L13 -14V14L-4 5H-14Z', f),
  steuer: (g, f) => {
    g.beginPath();
    g.arc(0, 0, 9, 0, 7);
    g.strokeStyle = f;
    g.lineWidth = 4.5;
    g.stroke();
    strich(g, 'M0 -15V15M-15 0H15M-10.500 -10.500L10.500 10.500M-10.500 10.500L10.500 -10.500', 3.2, f);
  },
  leck: (g, f) => fuell(g, 'M0 -16Q12 0 12 6A12 11 0 0 1 -12 6Q-12 0 0 -16Z', f),
  laden: (g, f) => {
    fuell(g, 'M-7 14V-4Q-7 -14 0 -17Q7 -14 7 -4V14Z', f);
    strich(g, 'M-12 14H12', 4, f);
  },
  kueche: (g, f) => {
    fuell(g, 'M-14 -2H14Q13 14 0 14Q-13 14 -14 -2Z', f);
    strich(g, 'M-5 -8q-4 -4 0 -8M5 -8q-4 -4 0 -8', 3, f);
  },
  fenster: (g, f) => {
    strich(g, 'M-15 0Q0 -17 15 0Q0 17 -15 0Z', 3.6, f);
    kreis(g, 0, 0, 5, f);
  },
  oel: (g, f) => fuell(g, 'M0 -17Q12 -2 12 5A12 12 0 0 1 -12 5Q-12 -2 0 -17ZM-7 5Q-6 12 1 12Q-3 9 -3 3Z', f),
  deck: (g, f) => {
    fuell(g, 'M-15 -8H15V3H-15Z', f);
    strich(g, 'M-11 5V13M-4 5V13M4 5V13M11 5V13', 3.6, f);
  },
  algen: (g, f) => strich(g, 'M-9 15Q-16 2 -9 -5T-9 -16M1 15Q-6 2 2 -4T1 -16M11 15Q4 4 11 -4T11 -14', 4, f),
  adern: (g, f) => strich(g, 'M-16 6C-4 6 8 -14 0 -14S-4 14 4 14S4 -6 16 -6', 4.4, f),
  naepfe: (g, f) => {
    g.beginPath();
    g.arc(0, 0, 12, 0, 7);
    g.strokeStyle = f;
    g.lineWidth = 5;
    g.stroke();
    kreis(g, 0, 0, 4.5, f);
  },
  tinte: (g, f) => {
    kreis(g, -6, 3, 9, f);
    kreis(g, 6, 4, 8, f);
    kreis(g, 1, -6, 9, f);
    strich(g, 'M12 -8L16 -12M-12 -9L-16 -12', 4, f);
  },
  viecher: (g, f) => {
    fuell(g, 'M-13 0Q-8 -10 3 -9Q14 -5 14 0Q14 5 3 9Q-8 10 -13 0Z', f);
    strich(g, 'M-6 0L-9 -15M1 0L0 -16M7 0L10 -14M-6 0L-9 15M1 0L0 16M7 0L10 14', 3, f);
  },
  naht: (g, f) => strich(g, 'M-15 0H15M-10 -8L-6 8M-2 -8L2 8M6 -8L10 8', 3.6, f),
  funk: (g, f) => strich(g, 'M0 14V0M0 0Q-14 -3 -14 -16Q0 -14 0 0Q0 -14 14 -16Q14 -3 0 0', 3.6, f),
  ping: (g, f) => {
    kreis(g, -9, 0, 5, f);
    strich(g, 'M0 -9A13 13 0 0 1 0 9M7 -15A21 21 0 0 1 7 15', 4, f);
  },
  stoss: (g, f) => strich(g, 'M-12 -6A8 8 0 0 1 -12 6M-5 -11A15 15 0 0 1 -5 11M3 -16A22 22 0 0 1 3 16', 4, f),
  greif: (g, f) => S.arm(g, f),
  fund: (g, f) => fuell(g, 'M0 -14L12 0L0 14L-12 0Z', f),
  wach: (g, f) => fuell(g, viel(eck(0, 0, 15, 9, 0, 0.6)), f),
  schlaf: (g, f) => strich(g, 'M-9 -2q9 9 18 0', 4.5, f),
  muede: (g, f) => strich(g, 'M-10 -10H0L-10 2H0M4 2H12L4 12H12', 3.6, f),
  frei: (g, f) => fuell(g, 'M-14 -5H2V-13L16 0L2 13V5H-14Z', f),
  tausch: (g, f) => strich(g, 'M-12 -5H10L4 -11M12 6H-10L-4 12', 4, f),
  herz: (g, f) => an(g, 0, -2, 0.27, 0, () => fuell(g, HERZ, f)),
  gut: (g, f) => strich(g, 'M-11 1L-3 9L12 -9', 5.5, f),
};
/** @param {CanvasRenderingContext2D} g @param {string} name */
export function symbol(g, name, x, y, s = 1, f = K, w = 0) {
  const z = S[name];
  if (z) an(g, x, y, s, w, () => z(g, f));
}
/** Name der Sprechblase → Symbol */
export const BLASENBILD = {
  frei: 'frei',
  dahin: 'frei',
  ziel: 'frei',
  strom: 'maschine',
  stromarm: 'maschine',
  stromlicht: 'licht',
  wach: 'wach',
  schlaf: 'schlaf',
  fund: 'fund',
  leck: 'leck',
  muede: 'muede',
  stoss: 'stoss',
  danke: 'gut',
  laden: 'laden',
  kueche: 'kueche',
};

/** Bild eines Ausbaus, etwa 120 breit */
export const AUSBAUBILD = {
  licht: (g) => {
    fuell(g, 'M-24 0L58 -48V48Z', F.gold);
    laterne(g, -26, 0, 0.56);
  },
  arm: (g) => {
    strich(g, 'M-46 -34Q-34 22 26 14', 17, K);
    strich(g, 'M-36 -20L-28 -24M-27 -4L-19 -9M-13 7L-8 0M4 12V4', 4, F.greif);
    fuell(g, 'M14 6Q30 -20 62 -14Q44 -8 38 4Q46 18 62 26Q34 36 14 20Z', K);
    strich(g, 'M26 0Q36 -10 48 -10M28 18Q38 24 48 22', 3.5, F.greif);
  },
  still: (g) => {
    strich(g, 'M-50 26Q-10 34 20 -4Q34 -24 54 -20', 17, K);
    strich(g, 'M-44 12q-2 -14 8 -18M-24 12q-4 -14 6 -20M-6 4q-6 -12 2 -20M8 -10q-8 -8 -2 -18M22 -26q-6 -6 0 -14', 4, '#8f87e0');
  },
  panzer: (g) => {
    for (let r = 0; r < 2; r++)
      for (let i = -1; i < 2 - r; i++)
        an(g, i * 34 + r * 17, r * -28 + 14, 1, 0, () => {
          fuell(g, 'M-17 -20Q-17 8 0 20Q17 8 17 -20Z', '#5b5f9c');
          strich(g, 'M-17 -20Q-17 8 0 20Q17 8 17 -20Z', 5, K);
        });
  },
  batterie: (g) => {
    [-42, -14, 14, 42].forEach((x, i) => {
      kreis(g, x, 0, 13, K);
      kreis(g, x, 0, 9.5, i < 3 ? '#7ff0dc' : '#1f4a5e');
      if (i < 3) kreis(g, x, 0, 4, '#fff');
    });
  },
  matten: (g) => {
    strich(g, 'M-58 -44L-40 -8L-26 -48M58 -44L40 -8L26 -48', 4, F.creme);
    fuell(g, 'M-42 -8H42Q30 28 0 28Q-30 28 -42 -8Z', F.greif);
    kreis(g, -24, -18, 9, F.creme);
    strich(g, 'M-10 -13H32', 9, F.creme);
  },
};
const ACHT = (r) => viel(eck(0, 0, r, 8, Math.PI / 8));
const [L1, L2, L3] = [ACHT(50), ACHT(38), ACHT(23)];
const KREUZ =
  viel([eck(0, 0, 38, 4, Math.PI / 4)[0], eck(0, 0, 38, 4, Math.PI / 4)[2]], false) +
  viel([eck(0, 0, 38, 4, Math.PI / 4)[1], eck(0, 0, 38, 4, Math.PI / 4)[3]], false);
export function laterne(g, x, y, s = 1, hell = 1) {
  an(g, x, y, s, 0, () => {
    fuell(g, L1, K);
    fuell(g, L2, hell > 0.3 ? F.gold : '#a8743a');
    fuell(g, L3, hell > 0.3 ? '#fff8d8' : '#d9a552');
    strich(g, KREUZ, 3.5, K);
  });
}
