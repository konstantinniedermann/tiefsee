// Kleine Rechenhilfen und Zufall mit Startwert. Der Zustand des Zufalls liegt im Spielstand.
export const klemme = (v, a, b) => (v < a ? a : v > b ? b : v);
export const misch = (a, b, t) => a + (b - a) * t;
export const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const winkelDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const rund = (v, n = 0) => Math.round(v * 10 ** n) / 10 ** n;

/** Zufallszahl von 0 bis 1 */
export function zufall(G) {
  G.saat = (G.saat + 0x6d2b79f5) | 0;
  let t = Math.imul(G.saat ^ (G.saat >>> 15), 1 | G.saat);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const zwischen = (G, a, b) => a + (b - a) * zufall(G);
export const waehle = (G, liste) => liste[Math.floor(zufall(G) * liste.length)];

/** Ereignis für Fernseher und Ton. Behält nur die letzten 40. */
export function melde(G, typ, mehr = {}) {
  G.ereignisse.push({ n: ++G.ereignisNr, zeit: G.zeit, typ, ...mehr });
  if (G.ereignisse.length > 40) G.ereignisse.shift();
}
/** Klang auf dem Handy einer Person */
export function klang(f, typ) {
  if (f) f.klang = { n: (f.klang?.n ?? 0) + 1, typ };
}
const RICHTUNG = ['Rechts', 'Rechts unten', 'Unten', 'Links unten', 'Links', 'Links oben', 'Oben', 'Rechts oben'];
export const richtungswort = (w) => RICHTUNG[((Math.round(w / (Math.PI / 4)) % 8) + 8) % 8];
