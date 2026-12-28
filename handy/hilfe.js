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
  spuere(25);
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
export const leichter = (k) => leichte.has(k);
/** Neuer Platz, neues Glück */
export function vergissFehler() {
  zahl.clear();
  leichte.clear();
  not = null;
}

/* Android vibriert. Das iPhone gibt nur beim Umlegen eines Schalters einen Tick, und nur während einer Berührung. */
let schalter = null;
export function spuere(ms = 12) {
  if (navigator.vibrate) return void navigator.vibrate(ms);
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
