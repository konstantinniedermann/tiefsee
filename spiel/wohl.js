// Wie es der Krake geht: Was gepflegt ist, wirkt eine Weile, was liegen bleibt, bremst immer mehr. Nur Abfragen, damit alle sie nutzen können.
import { klemme } from './hilfen.js';

/** Nach so vielen Sekunden bremst Liegengebliebenes voll */
const VOLL = 40;
export const gepflegt = (G, k) => (G.pflege.gut[k] ?? -1) > G.zeit;
export const brache = (G, k) => (G.jobs[k] ? klemme((G.zeit - G.jobs[k].t) / VOLL, 0, 1) : 0);
/** Faktor aus Pflege und Brache: gut, solange es wirkt, schlecht, wenn es liegt */
const faktor = (G, k, gut, schlecht) => (gepflegt(G, k) ? gut : 1 + (schlecht - 1) * brache(G, k));

export const wendigkeit = (G) => faktor(G, 'oel', 0.6, 1.7);
export const tempo = (G) => faktor(G, 'algen', 1.12, 0.8);
export const laufzeit = (G) => faktor(G, 'deck', 0.5, 1.5);
export const erhitzung = (G) => faktor(G, 'adern', 0.5, 1.7);
export const stille = (G) => (gepflegt(G, 'adern') ? 0.6 : 1);
export const griffweite = (G) => (gepflegt(G, 'naepfe') ? 1.2 : 1);
/** Kraft, die das Ungeziefer je Sekunde saugt */
export const gesaugt = (G) => G.pflege.viecher * 0.0028;
export const entzuendet = (G) => G.wunden.some((w) => w?.entzuendet);
