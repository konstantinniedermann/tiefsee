// Folgeketten: Ein Grossereignis hinterlässt etwas. Kümmert sich niemand, wird es in zwei Stufen schlimmer. Jede Stufe lässt sich stoppen.
import { melde } from './hilfen.js';
import { leckAuf } from './jobs.js';
import { viecherAuf } from './pflege.js';
import { W } from './werte.js';
import { entzuendet } from './wohl.js';

/** bild: Zeichen der drei Stufen. los: was sofort geschieht. vorbei: ist sie gestoppt? weiter: was die nächste Stufe bringt. */
export const KETTEN = {
  kelp: {
    bild: ['algen', 'steuer', 'fenster'],
    los: (G) => {
      G.jobs.algen ??= { t: G.zeit };
      G.pflege.gut.algen = 0;
      return 'Kelp hängt an den Armen!';
    },
    vorbei: (G) => !G.jobs.algen,
    weiter: ['Der Kelp bremst euch', 'Die Algen wuchern überall'],
  },
  infekt: {
    bild: ['leck', 'naht', 'viecher'],
    los: (G) => {
      if (!leckAuf(G, true)) for (const l of G.lecks) if (l) l.tief = true;
      return 'Seine Schere hat euch verletzt!';
    },
    vorbei: (G) => !G.lecks.some(Boolean) && !G.wunden.some(Boolean) && (G.kette.stufe < 2 || !G.pflege.viecher),
    weiter: ['Die Wunde ist entzündet', 'Ungeziefer breitet sich aus'],
    // Die erste Stufe endet mit der Entzündung, nicht nach der Uhr
    reif: (G) => (G.kette.stufe === 0 ? entzuendet(G) : G.zeit - G.kette.seit > W.kette.stufe),
  },
  trueb: {
    bild: ['fenster', 'licht', 'wach'],
    los: (G) => {
      G.algen = Math.max(G.algen, 0.75);
      return 'Der Schwarm hat die Linse verklebt!';
    },
    vorbei: (G) => G.algen < 0.1,
    weiter: ['Ihr seht kaum noch etwas', 'Der Schwarm kommt zurück!'],
  },
};
export function starteKette(G, art) {
  G.kette = { art, stufe: 0, seit: G.zeit, ende: 0 };
  G.kettenText = KETTEN[art].los(G);
  melde(G, 'kette', { art, stufe: 0 });
}
export function schrittKette(G, dt) {
  const q = G.kette;
  if (!q) return;
  if (q.ende) {
    if (G.zeit > q.ende) G.kette = null;
    return;
  }
  const K = KETTEN[q.art];
  // Was die erste Stufe bedeutet, steht da, sobald das Ereignis vorbei ist
  if (G.kettenText && !G.gefahr && !G.auftrag && !G.meldung) {
    G.meldung = { text: G.kettenText, bis: G.zeit + 3.5, art: 'gefahr' };
    G.kettenText = null;
    q.seit = G.zeit;
  }
  if (K.vorbei(G)) {
    q.ende = G.zeit + 4;
    G.kettenText = null;
    melde(G, 'ketteaus', { art: q.art });
    if (!G.gefahr) G.meldung = { text: 'Schlimmeres verhindert!', bis: G.zeit + 3, art: 'gut' };
    return;
  }
  if (G.gefahr || G.auftrag) q.seit += dt;
  if (q.stufe < 2 && (K.reif ? K.reif(G) : G.zeit - q.seit > W.kette.stufe)) {
    q.stufe++;
    q.seit = G.zeit;
    G.meldung = { text: K.weiter[q.stufe - 1], bis: G.zeit + 3.5, art: 'gefahr' };
    melde(G, 'kette', { art: q.art, stufe: q.stufe });
    if (q.art === 'infekt' && q.stufe === 2) viecherAuf(G, 3);
  }
  // Der Schwarm kommt wieder, bis die Linse sauber ist: Er frisst Kraft, tut aber nicht weh
  if (q.art === 'trueb' && q.stufe === 2) {
    q.schwarm = (q.schwarm ?? 0) - dt;
    if (q.schwarm <= 0 && !G.gefahr) {
      q.schwarm = W.kette.schwarm;
      G.strom.druck = Math.max(W.strom.grund, G.strom.druck - 0.3);
      melde(G, 'schwarm');
    }
  }
}
