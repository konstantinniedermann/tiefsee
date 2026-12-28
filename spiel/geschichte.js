// Der rote Faden: Alles Licht im Meer kommt von einem uralten Wesen. Es schläft, das Meer wird dunkel, die Crew weckt es.
import { entfernung } from './boot.js';
import { anwesend } from './crew.js';

export const KAPITEL = [
  {
    titel: 'Der Ruf',
    karten: [
      { bild: 'licht', text: ['Alles Licht im Meer', 'kommt von einem uralten Wesen'] },
      { bild: 'dunkel', text: ['Es ist eingeschlafen.', 'Seither wird das Meer dunkel'] },
      { bild: 'boje', text: ['Diese Boje hat seinen Ruf gehört.', 'Sie ging verloren. Holt sie!'] },
    ],
  },
  {
    titel: 'Der Wegweiser',
    karten: [
      { bild: 'boje', text: ['Die Boje hat den Ruf bewahrt.', 'Er kommt aus grosser Tiefe'] },
      { bild: 'gross', text: ['Dieses Wesen kennt den Weg hinab.', 'Es hängt im Kelp fest. Befreit es!'] },
    ],
  },
  {
    titel: 'Das Horn',
    karten: [
      { bild: 'gross', text: ['Das befreite Wesen', 'zeigt euch den Weg nach unten'] },
      { bild: 'horn', text: ['Wer schläft, muss euch hören.', 'Im Wrack liegt ein altes Horn. Bergt es!'] },
    ],
  },
  {
    titel: 'Der Schlafende',
    karten: [
      { bild: 'horn', text: ['Das Horn ist an Bord,', 'der Ruf ist jetzt ganz nah'] },
      { bild: 'dunkel', text: ['Unten im Graben schläft es.', 'Weckt es, alle zusammen!'] },
    ],
  },
];
/** So tief schläft das Wesen, in Metern */
export const GANZ_UNTEN = 1550;
const LESEZEIT = 7.5;

export const neueSzene = () => ({ karte: 0, t: 0 });
/** Kapitel vor dem Level. Das Spiel wartet, bis alle Menschen weiter wollen oder die Lesezeit um ist. */
export function schrittSzene(G, dt) {
  const s = G.szene;
  s.t += dt;
  const menschen = anwesend(G).filter((f) => !f.bot);
  const alle = menschen.length > 0 && menschen.every((f) => f.gelesen === s.karte);
  if (!alle && s.t < LESEZEIT) return;
  for (const f of anwesend(G)) f.gelesen = null;
  s.karte++;
  s.t = 0;
  if (s.karte >= KAPITEL[G.level - 1].karten.length) G.szene = null;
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
