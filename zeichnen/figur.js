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
    fuell(g, 'M-9 -84Q-15 -40 -27 0H27Q15 -40 9 -84Z', K);
    fuell(g, 'M-4 -72Q-9 -36 -16 -7H16Q9 -36 4 -72Z', F.mantel[hut]);
    strich(g, 'M0 -74V-7', 3, K);
    g.save();
    if (schlaf || muede >= 2) {
      g.translate(blick * 3, 3);
      g.rotate(blick * (schlaf ? 0.3 : 0.12));
      g.translate(0, schlaf ? 4 : 0);
    }
    kreis(g, 0, -93, 12.5, K);
    fuell(g, HUETE[hut], K);
    if (!schlaf) strich(g, 'M-6 -91h4M3 -91h4', muede >= 2 ? 1.3 : 2.6, F.creme);
    else strich(g, 'M-7 -89q2.500 2 5 0M2 -89q2.500 2 5 0', 1.4, F.creme);
    g.restore();
    g.restore();
  });
}
/** Rundes Bildnis für Handy und Listen */
export function bildnis(g, hut, x, y, r) {
  kreis(g, x, y, r * 1.2, F.schwarz);
  kreis(g, x, y, r, F.gold);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.clip();
  figur(g, hut, { x, y: y + r * 2.45, s: r / 34, arm: 1.5 });
  g.restore();
}
