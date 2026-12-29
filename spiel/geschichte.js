// Der rote Faden: Alles Licht im Meer kommt von einem uralten Wesen. Es schläft, das Meer wird dunkel, die Crew weckt es.
import { entfernung } from './boot.js';
import { anwesend } from './crew.js';
import { klemme, melde } from './hilfen.js';

/**
 * Vor jedem Level läuft ein kurzer Film. d: Sekunden je Abschnitt, ruf: hier ruft es aus der Tiefe.
 * Der erste ist der Vorspann der Reise und stellt die Crew vor.
 */
export const KAPITEL = [
  {
    titel: 'Der Ruf',
    teile: [
      { k: 'licht', d: 9, text: ['Alles Licht im Meer', 'kommt von einem uralten Wesen'] },
      { k: 'schlaf', d: 9.5, text: ['Nun ist es eingeschlafen.', 'Seither wird das Meer dunkel'] },
      { k: 'krake', d: 10, text: ['Nur die Krake leuchtet noch.', 'Sie nimmt euch in ihren Bauch'] },
      { k: 'crew', d: 0 },
      { k: 'ruf', d: 11.5, ruf: true, text: ['Aus der Tiefe kommt ein Ruf.', 'Eine Boje hat ihn gehört. Holt sie!'] },
    ],
  },
  {
    titel: 'Der Wegweiser',
    teile: [
      { k: 'oben', d: 8.5, ruf: true, text: ['Ihr habt die Boje geborgen!', 'Sie hat den Ruf bewahrt'] },
      { k: 'unten', d: 11, text: ['Dieses Wesen kennt den Weg hinab.', 'Es hängt im Kelp fest. Befreit es!'] },
    ],
  },
  {
    titel: 'Das Horn',
    teile: [
      { k: 'oben', d: 8.5, text: ['Ihr habt es befreit!', 'Es zeigt euch den Weg nach unten'] },
      { k: 'unten', d: 11, text: ['Wer schläft, muss euch hören.', 'Im Wrack liegt ein altes Horn. Bergt es!'] },
    ],
  },
  {
    titel: 'Der Schlafende',
    teile: [
      { k: 'oben', d: 8.5, ruf: true, text: ['Das Horn ist an Bord!', 'Sein Klang reicht bis zum Grund'] },
      { k: 'unten', d: 11, text: ['Unten im Graben schläft es.', 'Weckt es, alle zusammen!'] },
    ],
  },
];
/** Was jemand an seiner Station für die Krake tut */
export const ROLLE = {
  steuer: 'lenkt die Krake',
  licht: 'führt ihr Licht',
  maschine: 'lässt ihr Herz schlagen',
  arm: 'führt ihren Greifarm',
};
/** So tief schläft das Wesen, in Metern */
export const GANZ_UNTEN = 1550;

/** t: Sekunden seit Beginn, wer: Reihenfolge, in der die Crew vorgestellt wird, Menschen zuerst */
export const neueSzene = (G) => ({
  t: 0,
  wer: anwesend(G)
    .toSorted((a, b) => Number(a.bot) - Number(b.bot))
    .map((f) => f.id),
});
/** Der laufende Abschnitt: von wann er zählt, wie lange er dauert, und die Dauer des ganzen Films */
export function szenenteil(G) {
  const s = G.szene;
  let ganz = 0;
  let jetzt = null;
  for (const q of KAPITEL[G.level - 1].teile) {
    const d = q.k === 'crew' ? klemme(s.wer.length * 1.9, 5.5, 14) : q.d;
    if (s.t >= ganz) jetzt = { ...q, d, von: ganz };
    ganz += d;
  }
  return { ...jetzt, ganz };
}
/** Das Level wartet, bis der Film um ist oder alle Menschen ihn überspringen wollen */
export function schrittSzene(G, dt) {
  const vorher = G.szene.t ? szenenteil(G).k : null;
  G.szene.t += dt;
  const q = szenenteil(G);
  if (q.k !== vorher && q.ruf) melde(G, 'grossruf');
  const menschen = anwesend(G).filter((f) => !f.bot);
  const alle = menschen.length > 0 && menschen.every((f) => f.gelesen);
  if (!alle && G.szene.t < q.ganz) return;
  for (const f of anwesend(G)) f.gelesen = false;
  G.szene = null;
}

/** Was man zum ersten Mal trifft, erklärt der Fernseher einmal pro Reise, in einem ruhigen Moment */
const BEGEGNUNGEN = {
  tiefe: {
    sym: 'frei',
    text: 'Rechts seht ihr, wie tief ihr seid',
    wozu: 'Ganz unten schläft das Wesen, das ihr sucht',
    wann: (G) => G.feuer.length > 0,
  },
  qualle: {
    sym: 'licht',
    text: 'Quallen tragen sein letztes Licht',
    wozu: 'Sie sind harmlos',
    wann: (G) => G.wesen.some((w) => w.typ === 'qualle' && entfernung(G, w.x, w.y) < 620),
  },
  schlaf: {
    sym: 'schlaf',
    text: 'Hier schläft jemand',
    wozu: 'Viel Licht und Lärm wecken ihn. Dann greift er aus Angst an',
    wann: (G) => G.wesen.some((w) => w.zust === 'schlaf' && w.typ !== 'riese' && entfernung(G, w.x, w.y) < 800),
  },
  stroemung: {
    sym: 'frei',
    text: 'Die Strömung ist sein Atem',
    wozu: 'Sie schiebt euch weg. Das Steuer hält dagegen',
    wann: (G) => Math.hypot(G.boot.sx, G.boot.sy) > 12,
  },
};
const DAUER = 7;
const PAUSE = 15;
/** Wer kürzer zu sehen war, kommt später nochmals */
const GELESEN = 4.5;
export function schrittBegegnung(G) {
  const b = G.begegnung;
  if (b && (G.zeit > b.bis || G.gefahr || G.auftrag)) {
    if (G.zeit - b.von < GELESEN) G.gesehen[b.k] = false;
    G.begegnung = null;
    G.begegnungBis = G.zeit;
  }
  if (G.begegnung || G.gefahr || G.auftrag || G.meldung || G.lehre || G.zeit - (G.begegnungBis ?? -99) < PAUSE) return;
  for (const [k, { sym, text, wozu, wann }] of Object.entries(BEGEGNUNGEN)) {
    if (G.gesehen[k] || !wann(G)) continue;
    G.gesehen[k] = true;
    G.begegnung = { k, sym, text, wozu, von: G.zeit, bis: G.zeit + DAUER };
    return;
  }
}
