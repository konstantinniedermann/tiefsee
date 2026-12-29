// Crew: schmal, langer Mantel, kleiner Kopf, am Hut erkennbar. Ursprung zwischen den Füssen.
import { an, F, fuell, kreis, strich } from './stift.js';

const K = F.schwarz;
const HUETE = [
  'M-13 -92Q-17 -116 0 -117Q17 -116 14 -92L22 -78Q8 -84 6 -100H-6Q-8 -84 -20 -78Z',
  'M-14 -98L-19 -122 -9 -110 0 -128 9 -110 19 -122 14 -98Z',
  'M-25 -97Q-10 -103 -6 -122L12 -140Q8 -112 25 -97Z',
  'M-13 -98L-11 -130H11L13 -98H25V-93H-25V-98Z',
  'M-26 -94Q-22 -112 0 -114Q22 -112 26 -94Q0 -100 -26 -94Z',
  'M-12 -98Q-30 -108 -26 -128Q-18 -114 -6 -106H6Q18 -114 26 -128Q30 -108 12 -98Z',
  'M-13 -96Q-14 -108 -4 -108L-6 -134Q8 -128 6 -108Q14 -108 13 -96Z',
  'M-30 -114L-15 -96H15L30 -114L10 -108L0 -134L-10 -108Z',
  'M-13 -98Q-12 -112 0 -113Q12 -112 13 -98H30V-93H-13Z',
  'M-15 -96L0 -136L15 -96Z',
];
const LEDER = '#c9793a';
/** Persönliche Stücke am Kleid. Türkis bleibt für Greifbares. */
const AM_KLEID = {
  stiefel(g) {
    fuell(g, 'M-24 2V-13H-6V2ZM6 2V-13H24V2Z', K);
    fuell(g, 'M-22 0V-11H-8V0ZM8 0V-11H22V0Z', LEDER);
    strich(g, 'M-22 -8H-8M8 -8H22', 2.4, F.creme);
  },
  guertel(g) {
    strich(g, 'M-14 -43Q0 -39 14 -43', 9, K);
    strich(g, 'M-13 -43Q0 -39 13 -43', 5, F.creme);
    strich(g, 'M-11 -40V-27', 3.4, LEDER);
    fuell(g, 'M-16 -28H-6L-4 -17H-18Z', F.gold);
  },
  naehzeug(g) {
    fuell(g, 'M3 -38H17V-20H3Z', K);
    fuell(g, 'M5 -34H15V-24H5Z', F.leben);
    strich(g, 'M4 -36H16M4 -22H16', 3, F.creme);
    strich(g, 'M20 -40L10 -14', 2.2, F.creme);
  },
  uhr(g) {
    strich(g, 'M-6 -62Q-10 -50 -2 -52', 2.4, F.gold);
    kreis(g, -1, -50, 7.5, K);
    kreis(g, -1, -50, 5.8, F.gold);
    kreis(g, -1, -50, 3.8, F.creme);
    strich(g, 'M-1 -53V-50H1', 1.4, K);
  },
  schal(g) {
    strich(g, 'M-9 -79Q0 -73 9 -79M6 -76Q14 -64 10 -51', 11, K);
    strich(g, 'M-9 -79Q0 -73 9 -79M6 -76Q14 -64 10 -51', 7, '#e8447a');
    strich(g, 'M8 -58H15', 2.4, F.creme);
  },
};
/**
 * arm: Winkel des Arms, blick: -1 links oder 1 rechts
 */
export function figur(
  g,
  hut,
  {
    x = 0,
    y = 0,
    s = 1,
    blick = 1,
    muede = 0,
    schlaf = false,
    geht = 0,
    arm = 0.12,
    rand = /** @type {string|null} */ (null),
    stuecke = /** @type {string[]} */ ([]),
  } = {},
) {
  const neig = schlaf ? 0.2 * blick : muede >= 2 ? 0.09 * blick : geht ? Math.sin(geht * 14) * 0.07 : 0;
  const sink = schlaf ? 9 : muede >= 2 ? 4 : geht ? Math.abs(Math.sin(geht * 14)) * -4 : 0;
  an(g, x, y, s, 0, () => {
    if (rand) {
      g.lineJoin = 'round';
      strich(g, 'M-9 -84Q-15 -40 -27 0H27Q15 -40 9 -84Z', 5, rand);
      strich(g, HUETE[hut], 5, rand);
    }
    g.save();
    g.rotate(neig);
    g.translate(0, sink);
    g.strokeStyle = K;
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    const a = schlaf ? 1.4 : arm;
    g.moveTo(blick * 6, -72);
    g.lineTo(blick * (6 + Math.cos(a) * 31), -72 + Math.sin(a) * 31);
    g.stroke();
    if (stuecke.includes('handschuhe')) {
      const [hx, hy] = [blick * (6 + Math.cos(a) * 31), -72 + Math.sin(a) * 31];
      kreis(g, hx, hy, 8.5, K);
      kreis(g, hx, hy, 6, LEDER);
    }
    fuell(g, 'M-9 -84Q-15 -40 -27 0H27Q15 -40 9 -84Z', K);
    fuell(g, 'M-4 -72Q-9 -36 -16 -7H16Q9 -36 4 -72Z', F.mantel[hut]);
    strich(g, 'M0 -74V-7', 3, K);
    for (const k of stuecke) AM_KLEID[k]?.(g);
    g.save();
    if (schlaf || muede >= 2) {
      g.translate(blick * 3, 3);
      g.rotate(blick * (schlaf ? 0.3 : 0.12));
      g.translate(0, schlaf ? 4 : 0);
    }
    kreis(g, 0, -93, 12.5, K);
    fuell(g, HUETE[hut], K);
    if (stuecke.includes('kapitaen')) {
      strich(g, 'M-15 -98Q0 -102 15 -98', 5, F.gold);
      strich(g, 'M0 -114V-104M-5 -109Q0 -101 5 -109', 2.4, F.creme);
      kreis(g, 0, -116, 2.4, F.creme);
    }
    if (stuecke.includes('brille')) {
      for (const q of [-5.5, 5.5]) {
        kreis(g, q, -90, 6.5, '#8a4a26');
        kreis(g, q, -90, 4.6, schlaf ? LEDER : '#ffe9a8');
      }
    } else if (!schlaf) strich(g, 'M-6 -91h4M3 -91h4', muede >= 2 ? 1.3 : 2.6, F.creme);
    else strich(g, 'M-7 -89q2.500 2 5 0M2 -89q2.500 2 5 0', 1.4, F.creme);
    g.restore();
    g.restore();
  });
}
/** Rundes Bildnis für Handy und Listen */
export function bildnis(g, hut, x, y, r, stuecke = []) {
  kreis(g, x, y, r * 1.2, F.schwarz);
  kreis(g, x, y, r, F.gold);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.clip();
  figur(g, hut, { x, y: y + r * 2.45, s: r / 34, arm: 1.5, stuecke });
  g.restore();
}
/** Nur der Hut, Krempe auf dem Nullpunkt */
export const hut = (g, nr, x, y, s = 1, w = 0, farbe = K) =>
  an(g, x, y, s, w, () => an(g, 0, 96, 1, 0, () => fuell(g, HUETE[nr], farbe)));
