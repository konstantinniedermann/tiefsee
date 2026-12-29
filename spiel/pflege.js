// Kleine Aufgaben, mit denen es der Krake besser geht. Jede hat einen Handgriff, einen Nutzen und meist einen Nachteil, wenn sie liegt.
import { erlaubt, inhaber } from './crew.js';
import { klang, melde, waehle } from './hilfen.js';
import { traegt } from './stuecke.js';
import { W } from './werte.js';
import { entzuendet, gepflegt, kettenstufe } from './wohl.js';

/** tat: so viele Handgriffe. gut: so lange wirkt es, in Sekunden. dank: was der Fernseher danach sagt. */
export const PFLEGE = {
  oel: { tat: 3, gut: 75, dank: 'Geölt! Sie wendet flinker' },
  deck: { tat: 5, gut: 90, dank: 'Blitzblank! Ihr lauft doppelt so schnell' },
  algen: { tat: 4, gut: 75, dank: 'Algen weg! Sie schwimmt schneller' },
  adern: { tat: 3, gut: 75, dank: 'Entwirrt! Das Herz bleibt kühl' },
  naepfe: { tat: 3, gut: 90, dank: 'Saugnäpfe sauber! Das Tentakel reicht weiter' },
  tinte: { tat: 2, gut: 0, dank: 'Tinte bereit! Sie verjagt den nächsten Angreifer' },
  viecher: { tat: 0, gut: 0, dank: 'Alle weg! Die Kraft bleibt im Herz' },
  naht: { tat: 4, gut: 0, dank: 'Genäht! Diese Wunde heilt' },
};
/** Was der Reihe nach von selbst anfällt */
const REIHUM = ['oel', 'deck', 'algen', 'adern', 'naepfe', 'tinte', 'viecher'];
const LEICHT = ['deck', 'algen', 'viecher', 'oel'];
export const neuePflege = () => ({ in: W.pflege.erste, gut: {}, zuletzt: null, viecher: 0, mehr: 0 });
/** So viele Pflegeaufgaben liegen höchstens zugleich an */
export const grenze = (G) => (G.level === 1 ? 1 : G.stufe <= 2 ? 1 : G.stufe <= 4 ? 2 : G.stufe <= 7 ? 3 : 4);
export const istPflege = (typ) => Object.hasOwn(PFLEGE, typ);

export function viecherAuf(G, n) {
  if (!G.jobs.viecher) G.jobs.viecher = { t: G.zeit };
  G.pflege.viecher = Math.min(W.pflege.viecher, G.pflege.viecher + n);
  melde(G, 'viecher');
}
/** Geschlossene Wunden wollen genäht werden, sonst entzünden sie sich und locken Ungeziefer an */
export function verletzt(G, i, tief = false) {
  if (G.level > 1) G.wunden[i] = { seit: G.zeit, entzuendet: false, tief };
}
function schrittWunden(G, dt) {
  G.wunden.forEach((w, i) => {
    if (!w || G.lecks[i]) return;
    if (!w.entzuendet && G.zeit - w.seit > (w.tief ? W.pflege.tief : W.pflege.infekt)) {
      w.entzuendet = true;
      w.brut = 0;
      melde(G, 'infekt', { i });
    }
    if (!w.entzuendet) return;
    w.brut -= dt;
    if (w.brut <= 0) {
      w.brut = W.pflege.brut;
      viecherAuf(G, 2);
    }
  });
}
export function schrittPflege(G, dt) {
  const P = G.pflege;
  schrittWunden(G, dt);
  if (P.viecher > 0) {
    P.mehr += dt;
    if (P.mehr > (kettenstufe(G, 'infekt') >= 2 ? 5 : entzuendet(G) ? 7 : 13)) {
      P.mehr = 0;
      P.viecher = Math.min(W.pflege.viecher, P.viecher + 1);
    }
  } else if (G.jobs.viecher && !inhaber(G, 'viecher')) delete G.jobs.viecher;
  if (!erlaubt(G, 'pflege') || G.lehre) return;
  P.in -= dt;
  // In Gefahr haben kleine Crews genug zu tun
  if (P.in > 0 || (G.gefahr && G.stufe <= 5)) return;
  const offen = REIHUM.filter((k) => G.jobs[k]);
  if (offen.length >= grenze(G)) return;
  const frei = (G.level === 1 ? LEICHT : REIHUM).filter(
    (k) => !G.jobs[k] && k !== P.zuletzt && !gepflegt(G, k) && !(k === 'tinte' && G.tinte),
  );
  if (!frei.length) return;
  const k = waehle(G, frei);
  P.zuletzt = k;
  P.in = Math.max(W.pflege.kuerzest, (W.pflege.takt * 2) / Math.max(2, G.stufe));
  if (k === 'viecher') viecherAuf(G, 3);
  else G.jobs[k] = { t: G.zeit };
}
/** Nähzeug und Putzgürtel sparen Handgriffe */
const taten = (f) => Math.round(PFLEGE[f.job.typ].tat * (traegt(f, f.job.typ === 'naht' ? 'naehzeug' : 'guertel') ? 0.6 : 1));
/** Ein Handgriff. i: der wievielte, damit kein doppelt gesendeter zählt */
export function pflegeGriff(G, f, m) {
  const j = f.job;
  if (m.s !== 'tat' || m.i !== j.n) return;
  j.n++;
  if (j.typ === 'viecher') G.pflege.viecher = Math.max(0, G.pflege.viecher - (traegt(f, 'guertel') ? 2 : 1));
  if (j.typ === 'viecher' ? G.pflege.viecher > 0 : j.n < taten(f)) return klang(f, 'tipp');
  j.fertig = true;
  G.statistik.jobs++;
  klang(f, 'gut');
  if (j.typ === 'naht') G.wunden[f.platz.at(-1)] = null;
  else {
    delete G.jobs[j.typ];
    if (PFLEGE[j.typ].gut) G.pflege.gut[j.typ] = G.zeit + PFLEGE[j.typ].gut;
    if (j.typ === 'tinte') G.tinte = true;
  }
  melde(G, 'gepflegt', { typ: j.typ });
  G.meldung ??= { text: PFLEGE[j.typ].dank, bis: G.zeit + 3.5, art: 'gut' };
}
export const pflegeAnsicht = (G, f) => ({
  n: f.job.n,
  tat: f.job.typ === 'viecher' ? f.job.n + G.pflege.viecher : taten(f),
  ...(f.job.typ === 'naht' ? { schlimm: !!G.wunden[f.platz.at(-1)]?.entzuendet } : {}),
});
/** Die Tintenwolke schüttelt den nächsten gewöhnlichen Angreifer ab */
export function tinteLos(G, w) {
  if (!G.tinte) return false;
  G.tinte = false;
  melde(G, 'tintenwolke', { x: w.x, y: w.y });
  return true;
}
