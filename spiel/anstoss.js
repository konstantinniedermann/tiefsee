// Hilfen, wenn etwas Wesentliches liegen bleibt: ein Satz mit Grund, am Fernseher und bei der Person, die es am ehesten tun kann.
import { anwesend, inhaber, sitzt, stationVon } from './crew.js';
import { W } from './werte.js';

/** Reihenfolge ist Rangfolge. platz: wohin jemand gehen muss. */
const ANLAESSE = {
  wunde: {
    st: 'leck',
    text: 'Eine Wunde ist offen',
    wozu: 'Wasser macht die Krake schwer. Haltet sie zu',
    du: 'Halt die Wunde zu! Tippe sie unten an',
    platz: (G) => `leck${G.lecks.findIndex((l, i) => l && !inhaber(G, `leck${i}`))}`,
    wann: (G) => G.lecks.some((l, i) => l && !inhaber(G, `leck${i}`)),
  },
  infekt: {
    st: 'naht',
    text: 'Eine Wunde ist entzündet',
    wozu: 'Sie lockt Ungeziefer an. Näht sie zu',
    du: 'Näh die entzündete Wunde zu',
    platz: (G) => `naht${G.wunden.findIndex((w, i) => w?.entzuendet && !inhaber(G, `naht${i}`))}`,
    wann: (G) => G.wunden.some((w, i) => w?.entzuendet && !G.lecks[i] && !inhaber(G, `naht${i}`)),
  },
  viecher: {
    st: 'viecher',
    text: 'Ungeziefer saugt euch die Kraft weg',
    wozu: 'Tippt es an, dann verschwindet es',
    du: 'Vertreib das Ungeziefer',
    platz: () => 'viecher',
    wann: (G) => G.pflege.viecher >= 5 && !inhaber(G, 'viecher'),
  },
  kraft: {
    st: 'maschine',
    text: 'Die Kraft geht aus',
    wozu: 'Ohne Kraft kein Licht und kein Tempo. Pumpt das Herz',
    du: 'Pump das Herz! Die Kraft geht aus',
    platz: () => 'maschine1',
    wann: (G) => G.strom.druck < 0.4 && !(G.strom.pumpt > 0),
  },
  ruf: {
    st: 'ping',
    text: 'Ihr fahrt blind',
    wozu: 'Ruft ins Dunkel: Das Echo zeigt, wo frei ist',
    du: 'Tippe Ruf und sag, wo frei ist',
    platz: () => 'licht1',
    wann: (G) => G.stau.t > 8 && (!G.ping || G.zeit - G.ping.t > W.ping.sicht),
  },
  auge: {
    st: 'fenster',
    text: 'Die Linse ist trüb',
    wozu: 'Darum reicht das Licht nicht weit. Putzt sie',
    du: 'Putz die Linse, dann reicht das Licht',
    platz: () => 'fenster',
    wann: (G) => G.algen > 0.6 && !!G.jobs.fenster && !inhaber(G, 'fenster'),
  },
  munition: {
    st: 'laden',
    text: 'Kein Schallstoss mehr übrig',
    wozu: 'Ohne ihn wehrt ihr euch nicht. Ladet nach',
    du: 'Lade nach, sonst fehlt der Schallstoss',
    platz: () => 'laden',
    wann: (G) => G.stoss.munition === 0 && !!G.jobs.laden && !inhaber(G, 'laden'),
  },
};

/** Wer kann es am ehesten? Wer schon dort sitzt, sonst ein Mensch, der gerade keine Aufgabe hat. */
function wer(G, platz) {
  const st = stationVon(platz);
  const da = st && anwesend(G).find((f) => stationVon(f.platz) === st && sitzt(f) && !f.schlaf);
  if (da) return da;
  const wach = anwesend(G).filter((f) => !f.schlaf && !f.lauf);
  return (
    wach
      .filter((f) => !f.job || f.job.fertig)
      .sort((a, b) => Number(a.bot) - Number(b.bot) || Number(a.platz === 'arm1') - Number(b.platz === 'arm1'))[0] ?? null
  );
}
export function schrittAnstoss(G, dt) {
  const a = G.anstoss;
  const ruhig = !G.gefahr && !G.lehre && !G.auftrag;
  if (a && (G.zeit > a.bis || !ANLAESSE[a.k].wann(G) || !ruhig)) {
    G.anstoss = null;
    G.anstossBis = G.zeit;
  }
  let dran = null;
  for (const [k, q] of Object.entries(ANLAESSE)) {
    G.brach[k] = q.wann(G) ? (G.brach[k] ?? 0) + dt : 0;
    if (!dran && G.brach[k] > W.anstoss.nach) dran = k;
  }
  if (!dran || G.anstoss || !ruhig || G.meldung || G.begegnung || G.zeit - (G.anstossBis ?? -99) < W.anstoss.pause) return;
  const q = ANLAESSE[dran];
  const platz = q.platz(G);
  G.anstoss = {
    k: dran,
    st: q.st,
    text: q.text,
    wozu: q.wozu,
    du: q.du,
    platz,
    wer: wer(G, platz)?.id ?? null,
    bis: G.zeit + W.anstoss.dauer,
  };
}
