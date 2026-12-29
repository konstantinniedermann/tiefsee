// Dezente Vibration: Welcher Anlass welche Personen spüren sollen. Das Muster kennt nur das Handy.
import { stationVon } from './crew.js';

/** Ereignis → Art des Bebens. nur: Stationen, die es angeht, sonst alle. */
const ANLASS = {
  treffer: (e) => (e.grund === 'wand' ? null : { art: 'stoss' }),
  griff: () => ({ art: 'stoss' }),
  leck: () => ({ art: 'wunde' }),
  angriff: () => ({ art: 'wunde', nur: ['arm', 'licht'] }),
  aufstieg: () => ({ art: 'not' }),
};
/** Danach ist ein Anlass vorbei: Wer die Station wechselt, spürt nichts Altes */
const FRISCH = 2;
/** Letztes Beben für diese Person. Die Nummer wechselt mit jedem neuen Anlass. */
export function beben(G, f) {
  const st = stationVon(f.platz);
  for (const e of G.ereignisse.toReversed()) {
    if (G.zeit - e.zeit > FRISCH) break;
    const b = Object.hasOwn(ANLASS, e.typ) ? ANLASS[e.typ](e) : null;
    if (b && (!b.nur || b.nur.includes(st))) return { n: e.n, art: b.art };
  }
  return null;
}
