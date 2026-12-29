// Figuren, Plätze, Wechsel, Tausch und Müdigkeit.
import { klang, klemme, melde } from './hilfen.js';
import { AUFTEILUNG, W } from './werte.js';
import { laufzeit } from './wohl.js';

export const STATIONEN = ['maschine', 'steuer', 'licht', 'arm']; // Reihenfolge, in der Doppelplätze öffnen
export const WUNDEN = ['naht0', 'naht1', 'naht2'];
const PFLEGEPLAETZE = ['viecher', 'oel', 'deck', 'algen', 'adern', 'naepfe', 'tinte'];
export const JOBS = ['leck0', 'leck1', 'leck2', ...WUNDEN, 'laden', 'kueche', 'fenster', 'funk', ...PFLEGEPLAETZE];
/** Welche Handgriffe Platz 1 und Platz 2 behalten, wenn beide besetzt sind */
export const GRIFFE = {
  maschine: [['herz'], ['kabel']],
  steuer: [['kurs'], ['fahrt']],
  licht: [['kegel'], ['ping']],
  arm: [['ziel'], ['greif']],
};
const ORTE = {
  licht1: [-105, -21],
  steuer1: [105, -21],
  maschine1: [-92, 127],
  arm1: [82, 127],
  licht2: [-262, -21],
  steuer2: [266, -21],
  maschine2: [-238, 127],
  arm2: [238, 127],
  laden: [18, 127],
  leck0: [-262, 127],
  leck1: [264, 127],
  leck2: [-18, 127],
  naht0: [-262, 127],
  naht1: [264, 127],
  naht2: [-18, 127],
  viecher: [-60, 127],
  oel: [150, -21],
  deck: [-30, -21],
  algen: [50, 127],
  adern: [-130, 127],
  naepfe: [120, 127],
  tinte: [30, -21],
};
const OBEN = { kueche: [-60, -169], funk: [96, -169], fenster: [186, -169] };
const HAENGT = { kueche: [-48, -21], funk: [48, -21], fenster: [0, -60] };

export const ortVon = (G, platz, i = 0) => ORTE[platz] ?? (G.gross ? OBEN : HAENGT)[platz] ?? [-40 + (i % 5) * 20, 127];
export const stationVon = (platz) => platz?.match(/^(steuer|licht|maschine|arm)[12]$/)?.[1] ?? null;
/** Wer neu ist, bekommt Neues einzeln: Müdigkeit und Pflege ab dem ersten Leuchtfeuer, übrige Nebenaufgaben ab dem zweiten */
export const erlaubt = (G, was) => G.level !== 1 || !G.einfuehrung || G.feuer.length >= (was === 'jobs' ? 2 : 1);
export const figuren = (G) => Object.values(G.figuren);
export const anwesend = (G) => figuren(G).filter((f) => f.da);
export const inhaber = (G, platz) => figuren(G).find((f) => f.platz === platz);
export const sitzt = (f) => f && f.da && !f.lauf && f.platz;
export const aufteilung = (n) => AUFTEILUNG[Math.min(n, 10)] ?? [0, 0];

export function doppelOffen(G, st) {
  return STATIONEN.indexOf(st) < aufteilung(G.stufe)[0] || !!inhaber(G, `${st}2`);
}
/** Alle Personen, die an der Station wirklich arbeiten */
export function arbeitende(G, st) {
  return [1, 2].map((i) => inhaber(G, st + i)).filter((f) => sitzt(f) && !f.schlaf);
}
export const besetzt = (G, st) => arbeitende(G, st).length > 0;

/** Darf die Figur diesen Handgriff tun? Allein darf sie alles, zu zweit nur ihren Teil. */
export function darf(G, f, griff) {
  const st = stationVon(f.platz);
  if (!st || !sitzt(f) || f.schlaf) return false;
  const i = Number(f.platz.at(-1)) - 1;
  if (!GRIFFE[st].some((g) => g.includes(griff))) return false;
  const anderer = st + (2 - i);
  const p = inhaber(G, anderer);
  const geteilt = (sitzt(p) && !p.schlaf) || (!p && G.zeit - (G.verlassen[anderer] ?? -99) < W.crew.zusammenNach && G.stufe >= 5);
  return !geteilt || GRIFFE[st][i].includes(griff);
}
/** Wirkung einer Station: sinkt mit Müdigkeit auf 60 Prozent */
export function wirkung(G, st) {
  const a = arbeitende(G, st);
  if (!a.length) return 1;
  const m = Math.max(...a.map((f) => f.muede[st]));
  return 1 - (1 - W.muede.tiefste) * klemme((m - W.muede.ab) / (W.muede.schlaf - W.muede.ab), 0, 1);
}
export const muedeStufe = (f, st = stationVon(f.platz)) =>
  f.schlaf ? 3 : st && f.muede[st] > W.muede.ab ? 2 : st && f.muede[st] > W.muede.ab / 2 ? 1 : 0;

export function neueFigur(G, id, name, hut, bot) {
  const huete = figuren(G).map((f) => f.hut);
  if (!Number.isInteger(hut) || hut < 0 || hut > 9 || huete.includes(hut))
    hut = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((h) => !huete.includes(h)) ?? 0;
  const [x, y] = ortVon(G, null, huete.length);
  G.figuren[id] = {
    id,
    name,
    hut,
    bot: !!bot,
    da: true,
    wegSeit: 0,
    platz: null,
    letzter: null,
    x,
    y,
    lauf: null,
    muede: { maschine: 0, steuer: 0, licht: 0, arm: 0 },
    schlaf: false,
    weckTipps: 0,
    anfrage: null,
    job: null,
    klang: null,
    gelernt: {},
    leicht: {},
    stimme: null,
    bereit: false,
    stuecke: [],
    stueckwahl: null,
    zuege: 0,
  };
  melde(G, 'figur', { hut });
  return G.figuren[id];
}

/** Ist der Platz im Moment überhaupt vorhanden? */
export function platzOffen(G, p) {
  if (p.startsWith('leck')) return !!G.lecks[p.at(-1)];
  if (WUNDEN.includes(p)) return !!G.wunden[p.at(-1)] && !G.lecks[p.at(-1)];
  if (JOBS.includes(p)) return !!G.jobs[p];
  const st = stationVon(p);
  return STATIONEN.includes(st) && (p.endsWith('1') || doppelOffen(G, st));
}

export function geh(G, f, platz) {
  if (f.platz && f.platz !== platz) {
    G.verlassen[f.platz] = G.zeit;
    f.letzter = f.platz;
  }
  if (stationVon(platz)) G.platzwechsel++;
  f.schlaf = false;
  f.weckTipps = 0;
  f.leicht = {};
  f.anfrage = null;
  ziehZurueck(G, f);
  f.platz = platz;
  f.job = platz && JOBS.includes(platz) ? { typ: platz.replace(/\d$/, ''), n: 0 } : null;
  const [zx, zy] = ortVon(G, platz, f.hut);
  const punkte =
    f.y === zy
      ? [
          [f.x, f.y],
          [zx, zy],
        ]
      : [
          [f.x, f.y],
          [0, f.y],
          [0, zy],
          [zx, zy],
        ];
  const laengen = [0];
  for (let i = 1; i < punkte.length; i++)
    laengen.push(laengen[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1]));
  const dauer = Math.max(
    0.2,
    (G.stufe <= 3 ? W.crew.wegKlein : W.crew.wegGross) *
      laufzeit(G) *
      (f.stuecke.includes('stiefel') ? 0.5 : 1) *
      Math.min(1, laengen.at(-1) / 330),
  );
  f.lauf = { punkte, laengen, t: 0, dauer };
}

/** Wunsch nach einem Platz: hingehen, ablösen oder um Tausch bitten. Gibt zurück, ob etwas geschah. */
export function wechsle(G, f, platz) {
  if (typeof platz !== 'string' || !platzOffen(G, platz) || f.platz === platz) return false;
  const wer = inhaber(G, platz);
  if (!wer) {
    geh(G, f, platz);
    return true;
  }
  if ((wer.bot && !f.bot) || wer.schlaf || !wer.da) {
    geh(G, wer, null);
    geh(G, f, platz);
    if (wer.bot) wer.gestoert = G.zeit;
    return true;
  }
  // Eine Anfrage zur Zeit: weder zwei an dieselbe Person noch zwei von derselben
  if (wer.anfrage && wer.anfrage.von !== f.id) return false;
  ziehZurueck(G, f);
  wer.anfrage = { von: f.id, hut: f.hut, name: f.name, bis: G.zeit + 12 };
  klang(wer, 'tausch');
  return true;
}
/** Wen hat diese Person um Tausch gebeten? */
export const gebeten = (G, f) => figuren(G).find((q) => q.anfrage?.von === f.id);
export function ziehZurueck(G, f) {
  const wer = gebeten(G, f);
  if (wer) wer.anfrage = null;
  return !!wer;
}
export function tauscheJa(G, f, ja) {
  const a = f.anfrage && G.figuren[f.anfrage.von];
  f.anfrage = null;
  if (!a?.da || !ja) return;
  const meiner = f.platz;
  const seiner = a.platz;
  geh(G, a, meiner);
  geh(G, f, seiner);
  G.statistik.wechsel++;
}

/** Jede Person ohne Platz bekommt einen freien */
export function verteile(G) {
  for (const f of anwesend(G)) {
    if (f.platz) continue;
    const frei = ['steuer1', 'licht1', 'maschine1', 'arm1', 'maschine2', 'steuer2', 'licht2', 'arm2', ...JOBS].find(
      (p) => platzOffen(G, p) && !inhaber(G, p),
    );
    if (frei) geh(G, f, frei);
  }
}

export function schrittCrew(G, dt) {
  const n = G.stufe;
  const matten = G.ausbau.includes('matten');
  for (const f of figuren(G)) {
    if (f.lauf) {
      const l = f.lauf;
      l.t += dt;
      const weg = l.laengen.at(-1) * Math.min(1, l.t / l.dauer);
      let i = 1;
      while (i < l.laengen.length - 1 && l.laengen[i] < weg) i++;
      const t = klemme((weg - l.laengen[i - 1]) / (l.laengen[i] - l.laengen[i - 1] || 1), 0, 1);
      f.x = l.punkte[i - 1][0] + (l.punkte[i][0] - l.punkte[i - 1][0]) * t;
      f.y = l.punkte[i - 1][1] + (l.punkte[i][1] - l.punkte[i - 1][1]) * t;
      if (l.t >= l.dauer) f.lauf = null;
    }
    if (f.anfrage && f.anfrage.bis < G.zeit) f.anfrage = null;
    if (!f.da) {
      f.wegSeit += dt;
      if (f.wegSeit > W.crew.freiNach && f.platz) geh(G, f, null);
    }
    const st = stationVon(f.platz);
    for (const s of STATIONEN) {
      if (s === st && !f.lauf && f.da) {
        if (G.gefahr || G.aufstieg || G.phase !== 'level' || !erlaubt(G, 'muede')) continue;
        const vorher = f.muede[s];
        f.muede[s] += dt * (n <= 3 ? W.muede.klein : 1) * (matten ? W.muede.matten : 1) * (f.stuecke.includes('schal') ? 0.5 : 1);
        if (f.muede[s] >= W.muede.schlaf && !f.schlaf) {
          f.schlaf = true;
          f.weckTipps = 0;
          melde(G, 'schlaeft', { hut: f.hut });
        } else if (Math.floor(f.muede[s] / 30) > Math.floor(vorher / 30) && f.muede[s] > W.muede.ab)
          melde(G, 'gaehnen', { hut: f.hut });
      } else
        f.muede[s] = Math.max(
          0,
          f.muede[s] - dt * W.muede.erholung * (matten ? W.muede.mattenErholung : 1) * (n <= 3 ? W.muede.klein : 1),
        );
    }
  }
}
export function wecke(G, f) {
  const st = stationVon(f.platz);
  f.schlaf = false;
  f.weckTipps = 0;
  if (st) f.muede[st] = Math.min(f.muede[st], W.muede.nachWecken);
  melde(G, 'wach', { hut: f.hut });
}
