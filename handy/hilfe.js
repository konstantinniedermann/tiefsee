// Rückmeldung am Element: wackeln, vormachen, leichter werden, spüren. Zählt Fehlversuche je Handgriff.
const zahl = new Map();
const wann = new Map();
const leichte = new Set();
let not = null;
let melde = (_k) => {};
export const beiLeichter = (tu) => (melde = tu);

export const wackle = (k) => wann.set(k, performance.now());
/** Seitlicher Ausschlag, solange das Element wackelt */
export function ausschlag(k) {
  const s = (performance.now() - (wann.get(k) ?? -9e9)) / 1000;
  return s < 0.45 ? Math.sin(s * 42) * 9 * (1 - s / 0.45) : 0;
}
/** Hat nicht geklappt. zeig: welchen Handgriff die Hand vormacht. Ab dem zweiten Mal macht die Hand es vor, ab dem vierten wird es leichter. */
export function fehl(k, wort, zeig = k) {
  const n = (zahl.get(k) ?? 0) + 1;
  zahl.set(k, n);
  wackle(k);
  spuere(40);
  if (n >= 2) not = { k, wort, zeig };
  if (n >= 4 && !leichte.has(k)) {
    leichte.add(k);
    melde(k);
  }
}
export function gelungen(k) {
  zahl.delete(k);
  if (not?.k === k) not = null;
}
export const notfall = () => not;
/** In kleinen Aufgaben zeigt sich die Hand erst, wenn so lange niemand etwas getan hat */
const ZOEGERN = 3000;
let ruhe = 0;
export const eingabe = (jetzt = performance.now()) => (ruhe = jetzt);
/** Auch dieselbe Aufgabe beginnt neu, wenn sie schon einmal fertig war */
export const beginntNeu = (alt, neu) => alt?.typ !== neu?.typ || (!!alt?.fertig && !neu?.fertig);
export const zoegert = (jetzt = performance.now()) => jetzt - ruhe >= ZOEGERN;
export const leichter = (k) => leichte.has(k);
/** Neuer Platz, neues Glück */
export function vergissFehler() {
  zahl.clear();
  leichte.clear();
  not = null;
}

/* Android vibriert. Das iPhone gibt nur beim Umlegen eines Schalters einen Tick, und nur während einer Berührung. */
let schalter = null;
export function spuere(ms = 30) {
  // Kürzere Impulse bringen schwache Motoren nicht in Gang
  if (navigator.vibrate) return void navigator.vibrate(Math.max(20, ms));
  if (!schalter) {
    schalter = document.createElement('label');
    schalter.className = 'spuer';
    schalter.setAttribute('aria-hidden', 'true');
    const s = document.createElement('input');
    s.type = 'checkbox';
    s.tabIndex = -1;
    s.setAttribute('switch', '');
    schalter.append(s);
    document.body.append(schalter);
  }
  schalter.click();
}

/* ---------- Alarm: dezent, nie öfter als alle fünf Sekunden ---------- */
export const MUSTER = {
  dran: [90],
  stoss: [220],
  wunde: [90, 90, 90],
  not: [180, 110, 180, 110, 180],
  test: [250, 120, 250],
};
export const PAUSE = 5000;
export const kannBeben = () => typeof navigator.vibrate === 'function';
let zuletzt = -PAUSE;
/** Gibt zurück, ob es bebte. Notaufstieg und Test gehen immer durch. */
export function bebe(art, jetzt = performance.now()) {
  if (!kannBeben() || (jetzt - zuletzt < PAUSE && art !== 'not' && art !== 'test')) return false;
  zuletzt = jetzt;
  return navigator.vibrate(MUSTER[art]);
}
