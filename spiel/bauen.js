// Ausbau einbauen: Nach der Abstimmung legen im Hafen alle Hand an. Zwei Schritte, jeder mit eigenem Handgriff.
import { anwesend } from './crew.js';
import { klemme, melde } from './hilfen.js';

/** So viele Handgriffe trägt jede Person zu einem Schritt bei */
export const JE = { ziehen: 2, drehen: 4, halten: 2, takt: 5, wischen: 5, tippen: 5 };
/** Danach dürfen Fertige für die anderen weitermachen, und irgendwann geht es von selbst weiter */
const HELFEN = 14;
const SPAETESTENS = 50;
export const BAU = {
  licht: [
    { art: 'wischen', text: 'Poliert die grosse Linse' },
    { art: 'drehen', text: 'Schraubt sie fest' },
  ],
  arm: [
    { art: 'halten', text: 'Haltet den Arm, bis er anwächst' },
    { art: 'takt', text: 'Pumpt im Takt Blut hinein' },
  ],
  still: [
    { art: 'ziehen', text: 'Setzt den Flaum an die Arme' },
    { art: 'wischen', text: 'Streicht ihn glatt' },
  ],
  panzer: [
    { art: 'ziehen', text: 'Legt die Schuppen an' },
    { art: 'tippen', text: 'Klopft sie fest' },
  ],
  batterie: [
    { art: 'ziehen', text: 'Setzt die Leuchtzellen ein' },
    { art: 'halten', text: 'Wärmt sie, bis sie glühen' },
  ],
  matten: [
    { art: 'ziehen', text: 'Hängt die Matten in die Ringe' },
    { art: 'drehen', text: 'Zurrt die Seile fest' },
  ],
};
export const neuerBau = () => ({ nr: 0, t: 0, teil: {} });
const schrittVon = (h) => BAU[h.sieger][h.bau.nr];
const noetig = (G, h) => Math.max(1, anwesend(G).length) * JE[schrittVon(h).art];
export const bauStand = (G, h) => klemme(Object.values(h.bau.teil).reduce((a, n) => a + n, 0) / noetig(G, h), 0, 1);

/** Wahr, wenn beide Schritte getan sind */
export function schrittBau(G, h, dt) {
  h.bau.t += dt;
  if (bauStand(G, h) < 1 && h.bau.t < SPAETESTENS) return false;
  melde(G, 'gebaut');
  if (h.bau.nr + 1 >= BAU[h.sieger].length) return true;
  h.bau = { ...neuerBau(), nr: h.bau.nr + 1 };
  return false;
}
/** n: so viele Handgriffe hat diese Person in diesem Schritt insgesamt getan */
export function baue(G, f, m) {
  const h = G.hafen;
  if (h?.zustand !== 'bauen' || m.nr !== h.bau.nr || !Number.isInteger(m.n)) return;
  const je = JE[schrittVon(h).art];
  const alt = h.bau.teil[f.id] ?? 0;
  const neu = klemme(m.n, alt, h.bau.t > HELFEN ? Math.max(alt, noetig(G, h)) : Math.max(alt, je));
  if (neu === alt) return;
  h.bau.teil[f.id] = neu;
  melde(G, 'bau');
}
export function bauAnsicht(G, f) {
  const h = G.hafen;
  const s = schrittVon(h);
  return {
    ausbau: h.sieger,
    nr: h.bau.nr,
    art: s.art,
    text: s.text,
    je: JE[s.art],
    mein: h.bau.teil[f.id] ?? 0,
    alle: Math.round(bauStand(G, h) * 100) / 100,
    helfen: h.bau.t > HELFEN,
  };
}
