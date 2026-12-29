// Regie: Ist es länger ruhig, geschieht etwas Kleines, das zum Level passt. Geht es der Krake schlecht, wartet sie.
import { entfernung } from './boot.js';
import { freierPunkt } from './einstieg.js';
import { melde, waehle, zwischen } from './hilfen.js';
import { leckAuf } from './jobs.js';
import { viecherAuf } from './pflege.js';
import { W } from './werte.js';
import { rufeRammer } from './wesen.js';
import { entzuendet } from './wohl.js';

const sage = (G, text, art = 'ruhig') => (G.meldung = { text, bis: G.zeit + 3.5, art });
const KLEIN = {
  neugier: {
    geht: (G) => !G.jobs.laden || G.stoss.munition > 0,
    tu(G, karte) {
      rufeRammer(G, karte, 1, true, true);
      sage(G, 'Etwas Neugieriges kommt!');
    },
  },
  perlen: {
    geht: () => true,
    tu(G, karte) {
      for (let i = 0; i < (G.stufe >= 4 ? 4 : 3); i++) {
        const p = freierPunkt(G, karte, 430 + i * 90);
        G.funde.push({ id: `r${++G.laufNr}`, art: 'perle', x: Math.round(p.x), y: Math.round(p.y) });
      }
      sage(G, 'Perlen! Greift zu', 'gut');
    },
  },
  boe: {
    geht: () => true,
    tu(G) {
      const a = zwischen(G, 0, Math.PI * 2);
      G.boe = { x: Math.cos(a) * 62, y: Math.sin(a) * 44, bis: G.zeit + 7 };
      melde(G, 'warnung', { art: 'boe' });
      sage(G, 'Eine Strömung! Haltet dagegen', 'gefahr');
    },
  },
  riss: {
    geht: (G) => !G.lecks.some(Boolean),
    tu(G) {
      melde(G, 'warnung', { art: 'leck' });
      if (leckAuf(G)) sage(G, 'Etwas hat euch geritzt!', 'gefahr');
    },
  },
  viecher: {
    geht: (G) => !G.pflege.viecher,
    tu(G) {
      viecherAuf(G, 4);
      sage(G, 'Ungeziefer an Bord!', 'gefahr');
    },
  },
  krampf: {
    geht: (G) => G.strom.druck > 0.55,
    tu(G) {
      G.strom.druck -= 0.32;
      melde(G, 'krampf');
      sage(G, 'Das Herz stolpert! Pumpt', 'gefahr');
    },
  },
  kelp: {
    geht: (G) => !G.jobs.algen,
    tu(G) {
      G.jobs.algen = { t: G.zeit };
      sage(G, 'Kelp hat sich verfangen!', 'gefahr');
    },
  },
};
/** Was in welchem Level geschehen kann */
const PASST = {
  2: ['neugier', 'perlen', 'kelp', 'viecher', 'boe'],
  3: ['boe', 'riss', 'perlen', 'viecher', 'neugier'],
  4: ['boe', 'krampf', 'neugier', 'riss', 'perlen'],
};
export const neueRegie = () => ({ ruhig: 0, zuletzt: [] });
export const probleme = (G) =>
  G.lecks.filter(Boolean).length + (entzuendet(G) ? 1 : 0) + (G.pflege.viecher >= 5 ? 1 : 0) + (G.strom.druck < 0.4 ? 1 : 0);
const wartezeit = (G) => (G.stufe <= 2 ? W.regie.ruhe : G.stufe === 3 ? W.regie.ruhe * 0.8 : W.regie.ruhe * 0.65);

export function schrittRegie(G, karte, dt) {
  const R = G.regie;
  if (G.boe) {
    if (G.zeit > G.boe.bis || G.auftrag) G.boe = null;
    else if (!G.sog) G.sog = G.boe;
  }
  if (G.level === 1) return;
  const schleicht = G.wesen.some((w) => w.zust === 'schlaf' && w.typ !== 'riese' && entfernung(G, w.x, w.y) < 950);
  if (G.gefahr || G.auftrag || G.lehre || G.flucht) {
    R.ruhig = 0;
    return;
  }
  R.ruhig += dt;
  if (schleicht || G.boe || R.ruhig < wartezeit(G) || G.zeit - G.gefahrBis < W.regie.danach) return;
  if (G.huelle < 0.35 || probleme(G) >= 2) return;
  // Wer sich verschwommen hat, braucht zuerst den Weg zurück
  if (G.stau.t > 12 && G.stau.bis <= G.s) return;
  // Kommt gleich etwas Grösseres oder der Hafen, braucht es nichts Kleines
  const bald = [
    karte.laenge,
    ...G.lagen.filter((L) => L.z === 'wartet').map((L) => karte.stelle(karte.D.lagen[L.i].bei) - (karte.D.lagen[L.i].vor ?? 0)),
  ].some((s) => s > G.s && s - G.s < 700);
  if (bald) return;
  R.ruhig = 0;
  for (let i = 0; i < (G.stufe >= 4 ? 2 : 1); i++) {
    const frei = PASST[G.level].filter((k) => !R.zuletzt.includes(k) && KLEIN[k].geht(G));
    if (!frei.length) return;
    const k = waehle(G, frei);
    R.zuletzt = [k, ...R.zuletzt].slice(0, 3);
    KLEIN[k].tu(G, karte);
    melde(G, 'regie', { was: k });
  }
}
