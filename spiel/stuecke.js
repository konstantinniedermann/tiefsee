// Persönliche Stücke: In jedem Hafen wählt jede Person eines von dreien. Sie wirken nur bei der Person, die sie trägt.
import { anwesend, arbeitende } from './crew.js';
import { klang, melde, waehle } from './hilfen.js';

export const STUECKE = {
  kapitaen: { name: 'Kapitänshut', text: 'Am Steuer wendet die Krake schneller' },
  brille: { name: 'Laternenbrille', text: 'Am Licht reicht der Kegel weiter' },
  handschuhe: { name: 'Lederhandschuhe', text: 'Am Tentakel triffst du leichter' },
  uhr: { name: 'Taschenuhr', text: 'Am Herz triffst du den Takt leichter' },
  stiefel: { name: 'Stiefel', text: 'Du läufst doppelt so schnell' },
  naehzeug: { name: 'Nähzeug', text: 'Wunden schliesst du schneller' },
  schal: { name: 'Schal', text: 'Du wirst nur halb so schnell müde' },
  guertel: { name: 'Putzgürtel', text: 'Kleine Aufgaben gehen schneller' },
};
/** Danach entscheidet das Los */
export const WAHLZEIT = 20;
export const traegt = (f, k) => !!f?.stuecke.includes(k);
/** Trägt jemand, der gerade an der Station arbeitet, dieses Stück? */
export const amWerk = (G, st, k) => arbeitende(G, st).some((f) => traegt(f, k));

/** So viele Stücke gehören zu dieser Stelle der Reise. Wer später kommt, holt sie nach. */
const soll = (G) =>
  G.phase === 'schluss'
    ? 0
    : Math.min(3, G.level - (G.phase === 'hafen' && ['stueck', 'bereit'].includes(G.hafen.zustand) ? 0 : 1));
export const fehlt = (G, f) => f.stuecke.length < soll(G);

function dreiStuecke(G, f) {
  const offen = Object.keys(STUECKE).filter((k) => !traegt(f, k));
  const wahl = [];
  while (wahl.length < 3) wahl.push(...offen.splice(offen.indexOf(waehle(G, offen)), 1));
  return wahl;
}
export function nimmStueck(G, f, k) {
  if (!f.stueckwahl?.wahl.includes(k)) return;
  f.stuecke.push(k);
  f.stueckwahl = null;
  klang(f, 'gut');
  melde(G, 'stueck', { hut: f.hut, k });
}
/** Mitten in Gefahr wählt niemand */
export const wahlRuht = (G) => !!(G.gefahr || G.aufstieg);
export function schrittStuecke(G, dt) {
  for (const f of anwesend(G)) {
    if (!fehlt(G, f)) f.stueckwahl = null;
    else if (!f.stueckwahl) f.stueckwahl = { wahl: dreiStuecke(G, f), t: 0 };
    else if (G.phase !== 'warten' && !wahlRuht(G)) {
      f.stueckwahl.t += dt;
      if (f.stueckwahl.t > WAHLZEIT) nimmStueck(G, f, waehle(G, f.stueckwahl.wahl));
    }
  }
}
