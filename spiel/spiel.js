// Spielstand, fester Schritt und alle Handlungen. Kennt weder Bild noch Netz noch Uhr.

import { schrittAnstoss } from './anstoss.js';
import { AUSBAU_IDS, AUSBAUTEN, crewCode } from './ausbau.js';
import { baue, neuerBau, schrittBau } from './bauen.js';
import { druecke, greife, hat, ping, schrittArme, schrittBoot, stecke, stelle } from './boot.js';
import {
  anwesend,
  besetzt,
  darf,
  figuren,
  geh,
  inhaber,
  JOBS,
  neueFigur,
  schrittCrew,
  sitzt,
  stationVon,
  tauscheJa,
  verteile,
  wechsle,
  wecke,
  ziehZurueck,
} from './crew.js';
import { neueSzene, schrittBegegnung, schrittSzene } from './geschichte.js';
import { klang, klemme, melde, zufall, zwischen } from './hilfen.js';
import { jobGriff, schrittJobs } from './jobs.js';
import { baueKarte } from './karte.js';
import { schrittKette } from './kette.js';
import { schrittLagen, sperre } from './lagen.js';
import { LEVELS } from './levels/alle.js';
import { neuePflege, schrittPflege } from './pflege.js';
import { neueRegie, schrittRegie } from './regie.js';
import { fehlt, nimmStueck, schrittStuecke } from './stuecke.js';
import { SCHRITT, W } from './werte.js';
import { neuesWesen, schrittWesen } from './wesen.js';

const karten = new Map();
export function karteVon(nr) {
  if (!karten.has(nr)) karten.set(nr, baueKarte(LEVELS[nr - 1]));
  return karten.get(nr);
}
/** Erhöhen, sobald alte Speicherstände nicht mehr passen, etwa nach neuen Lagen in einem Level */
export const STANDVERSION = 8;
const leereStatistik = () => ({
  schaden: 0,
  funde: 0,
  vertrieben: 0,
  stoesse: 0,
  geweckt: 0,
  wechsel: 0,
  jobs: 0,
  extras: 0,
  logbuch: 0,
  aufstiege: 0,
  zeit: 0,
  meter: 0,
});

/** Neues Spiel im Warteraum. reise: Stand aus einem Crew-Code. */
export function neuesSpiel({ saat = 1, reise = null, geschichte = false } = {}) {
  const G = {
    v: STANDVERSION,
    saat: saat | 0,
    zeit: 0,
    phase: 'warten',
    pausiert: false,
    // Pause von Hand, mit der Leertaste am Fernseher
    angehalten: false,
    figuren: {},
    stufe: 1,
    gross: false,
    level: reise?.level ?? 1,
    ausbau: reise?.ausbau ?? [],
    material: reise?.material ?? 0,
    zweiter: reise?.zweiter ?? false,
    ereignisse: [],
    ereignisNr: 0,
    laufNr: 0,
    verlassen: {},
    platzwechsel: 0,
    blasen: {},
    ruf: null,
    meldung: null,
    hafen: null,
    reiseStatistik: leereStatistik(),
    sicherung: null,
    einfuehrung: !reise,
    geschichte,
    szene: null,
    gesehen: {},
    begegnung: null,
    begegnungBis: -99,
  };
  setzeLevel(G, G.level);
  return G;
}

/** Bereitet ein Level vor, ohne es zu starten */
export function setzeLevel(G, nr) {
  const karte = karteVon(nr);
  const D = karte.D;
  const [x, y] = karte.knoten[D.weg[0]];
  Object.assign(G, {
    level: nr,
    huelle: 1,
    wasser: 0,
    algen: 0,
    laerm: 0,
    laermStoss: 0,
    s: 0,
    gefahr: false,
    gefahrBis: -99,
    gefahrZeit: 0,
    levelZeit: 0,
    schutz: 0,
    boot: { x, y, vx: 0, vy: 0, kurs: 0, fahrt: 0, vmax: 0, sx: 0, sy: 0, stossZeit: -99 },
    strom: { druck: 0.7, hitze: 0, heissBis: 0, pumpt: 0, kabel: { antrieb: 2, licht: 1, arm: 1 } },
    licht: { ziel: 0, w: 0, v: 0, breite: W.licht.start },
    ping: null,
    zielen: { w: 0.4, d: 480, pause: 0 },
    arme: [
      { phase: 'ruhe', t: 0, id: null, x: 0, y: 0 },
      { phase: 'ruhe', t: 0, id: null, x: 0, y: 0 },
    ],
    stoss: { munition: 3, nach: 0, laden: 0, ladend: false, los: false, wer: null, zuletzt: -99 },
    lecks: [null, null, null],
    jobs: {},
    pause: { kueche: 0, funk: G.zeit + 40 },
    extra: {},
    extraIn: { steuer: 12, licht: 7, arm: 10 },
    pflege: neuePflege(),
    wunden: [null, null, null],
    tinte: false,
    kette: null,
    kettenText: null,
    regie: neueRegie(),
    boe: null,
    sog: null,
    strudel: null,
    funde: [],
    wesen: [],
    genommen: [],
    lagen: D.lagen.map((_, i) => ({ i, z: 'wartet', t: 0 })),
    feuer: [],
    lehre: false,
    auftrag: null,
    auftragLaeuft: false,
    schub: 1,
    halt: false,
    liegt: false,
    flucht: null,
    fracht: null,
    gold: 0,
    aufstieg: null,
    notWeg: false,
    panzerWeg: false,
    scheitern: 0,
    hilfe: false,
    statistik: leereStatistik(),
    stau: { s: 0, t: 0, bis: 0 },
    szene: null,
    begegnung: null,
    anstoss: null,
    anstossBis: -99,
    brach: {},
  });
  for (const [art, k, dx, dy] of D.funde ?? [])
    G.funde.push({ id: `f${++G.laufNr}`, art, x: karte.knoten[k][0] + dx, y: karte.knoten[k][1] + dy });
  for (const [typ, k, dx, dy, abStufe] of D.wesen ?? [])
    neuesWesen(G, typ, karte.knoten[k][0] + dx, karte.knoten[k][1] + dy, {
      zust: typ === 'qualle' ? 'ruhig' : 'schlaf',
      abStufe: abStufe ?? 0,
    });
  if (nr === 1 && !G.einfuehrung)
    for (const L of G.lagen)
      if (D.lagen[L.i].typ === 'einstieg' || (D.lagen[L.i].typ === 'lehre' && D.lagen[L.i].was !== 'tausch')) L.z = 'fertig';
}

export function starte(G, nr = G.level) {
  if (nr !== G.level || G.phase !== 'warten') setzeLevel(G, nr);
  G.phase = 'level';
  G.stufe = Math.max(1, anwesend(G).length);
  G.gross = G.stufe >= W.crew.wegGross * 4;
  G.wesen = G.wesen.filter((w) => !w.abStufe || w.abStufe <= G.stufe);
  for (const f of figuren(G)) {
    f.muede = { maschine: 0, steuer: 0, licht: 0, arm: 0 };
    f.schlaf = false;
    f.bereit = false;
    f.stimme = null;
    f.probiert = null;
    // Im Film würde eine offene Tauschanfrage das «Weiter» verdecken
    f.anfrage = null;
  }
  verteile(G);
  sichere(G);
  if (G.geschichte) {
    G.szene = neueSzene(G);
    for (const f of figuren(G)) f.gelesen = false;
  }
  melde(G, 'levelstart', { nr });
}

/* ---------- Sichern und Zurücksetzen am Leuchtfeuer ---------- */
const GESICHERT = [
  'boot',
  'strom',
  'licht',
  's',
  'funde',
  'wesen',
  'genommen',
  'lagen',
  'feuer',
  'fracht',
  'algen',
  'laufNr',
  'huelle',
];
export function sichere(G) {
  const k = {};
  for (const n of GESICHERT) k[n] = structuredClone(G[n]);
  // Was eine laufende Lage hingelegt hat, legt sie nach dem Zurücksetzen neu hin
  const eigen = new Set();
  k.lagen.forEach((L) => {
    if (L.z !== 'laeuft') return;
    for (const id of [L.id, L.wesen, ...(L.kisten ?? []), ...(L.ranken ?? [])]) eigen.add(id);
    L.z = 'wartet';
  });
  k.funde = k.funde.filter((f) => !eigen.has(f.id));
  k.wesen = k.wesen.filter((w) => !eigen.has(w.id) && (w.zust === 'schlaf' || w.typ === 'qualle'));
  k.boot.vx = k.boot.vy = 0;
  G.sicherung = k;
  G.scheitern = 0;
  G.hilfe = false;
  G.notWeg = false;
  G.panzerWeg = false;
  melde(G, 'gesichert');
}
/** Stellt den Stand vom letzten Leuchtfeuer her, nach dem Scheitern und wenn der Fernseher neu geladen hat */
export function zumFeuer(G) {
  const k = structuredClone(G.sicherung);
  // Material bleibt: schon Gefundenes liegt nicht nochmals da
  k.funde = k.funde.filter((f) => !(['material', 'perle'].includes(f.art) && G.genommen.includes(f.id)));
  Object.assign(G, k, {
    wasser: 0,
    lecks: [null, null, null],
    wunden: [null, null, null],
    pflege: neuePflege(),
    kette: null,
    kettenText: null,
    regie: neueRegie(),
    boe: null,
    sog: null,
    strudel: null,
    stau: { s: k.s, t: 0, bis: 0 },
    anstoss: null,
    brach: {},
    jobs: {},
    extra: {},
    ping: null,
    auftrag: null,
    flucht: null,
    gefahr: false,
    gefahrBis: G.zeit,
    auftragLaeuft: false,
    halt: false,
    aufstieg: null,
    notWeg: false,
    panzerWeg: false,
    schutz: G.zeit + 5,
    arme: G.arme.map((a) => ({ ...a, phase: 'ruhe', id: null })),
    stoss: { ...G.stoss, munition: 3, laden: 0, ladend: false },
  });
  for (const f of figuren(G)) if (f.platz && JOBS.includes(f.platz)) geh(G, f, null);
}
function zurueck(G) {
  zumFeuer(G);
  G.huelle = Math.max(0.7, G.huelle);
  G.scheitern++;
  G.hilfe = G.scheitern >= 2;
  G.meldung = { text: 'Zurück zum Leuchtfeuer', bis: G.zeit + 4, art: 'ruhig' };
  melde(G, 'gescheitert');
}
function flicke(G) {
  const ueber = Math.floor(G.zweiter ? G.material : G.material - W.material.zweiter);
  const noetig = Math.ceil((1 - G.huelle) / W.material.flicken);
  const n = klemme(ueber, 0, noetig);
  if (n > 0) {
    G.material = Math.round((G.material - n) * 100) / 100;
    G.huelle = Math.min(1, G.huelle + n * W.material.flicken);
  }
}

/* ---------- Schritt ---------- */
export function schritt(G, dt = SCHRITT) {
  const da = anwesend(G);
  const menschen = figuren(G).filter((f) => !f.bot);
  G.pausiert =
    (!!G.angehalten && G.phase !== 'warten') || (menschen.length > 0 && !menschen.some((f) => f.da) && G.phase !== 'warten');
  if (G.pausiert) return;
  G.zeit += dt;
  if (!G.gefahr || G.phase !== 'level') G.stufe = Math.max(1, da.length);
  for (const id in G.blasen) if (G.blasen[id].bis < G.zeit) delete G.blasen[id];
  if (G.meldung && G.meldung.bis < G.zeit) G.meldung = null;
  if (G.phase === 'level' && G.szene) return schrittSzene(G, dt);
  schrittStuecke(G, dt);
  schrittCrew(G, dt);
  if (G.phase === 'level') schrittLevel(G, dt);
  else if (G.phase === 'hafen') schrittHafen(G, dt);
}

function schrittLevel(G, dt) {
  const karte = karteVon(G.level);
  G.levelZeit += dt;
  if (G.aufstieg) return schrittAufstieg(G, dt);
  schrittLagen(G, karte, dt);
  schrittRegie(G, karte, dt);
  schrittBoot(G, karte, dt);
  schrittArme(G, dt);
  schrittWesen(G, karte, dt);
  schrittJobs(G, karte, dt);
  schrittPflege(G, dt);
  schrittKette(G, dt);
  schrittBegegnung(G);
  schrittAnstoss(G, dt);
  const b = G.boot;
  G.statistik.meter += (Math.hypot(b.vx, b.vy) * dt) / 20;
  const st = karte.wegStelle(b.x, b.y, G.s, Math.min(G.s + 2500, sperre(G, karte)));
  if (st.d < 760 && st.s > G.s) G.s = st.s;
  hilfeAmWeg(G, dt);
  for (const k of karte.D.feuer) {
    if (G.feuer.includes(k) || G.gefahr || G.auftrag || G.s < karte.stelle(k) - 450) continue;
    G.feuer.push(k);
    G.huelle = Math.min(1, G.huelle + W.feuer.heilen);
    flicke(G);
    if (G.stufe >= 8) G.gross = true;
    sichere(G);
    melde(G, 'leuchtfeuer', { k });
    G.meldung = { text: 'Leuchtfeuer! Gesichert', bis: G.zeit + 3, art: 'gut' };
  }
  if (G.huelle <= 0 && !G.aufstieg) {
    if (G.notWeg) return zurueck(G);
    G.notWeg = true;
    G.statistik.aufstiege++;
    G.aufstieg = { t: W.aufstieg.dauer, zuege: 0, noetig: Math.max(1, da(G)) * W.aufstieg.zuegeJePerson };
    Object.assign(G.stoss, { ladend: false, los: false, laden: 0 });
    melde(G, 'aufstieg');
  }
  if (!G.lagen.some((L) => L.z !== 'fertig') && G.s > karte.laenge - 260) ankommen(G);
}
const da = (G) => anwesend(G).length;

function schrittAufstieg(G, dt) {
  const a = G.aufstieg;
  a.t -= dt;
  // Fällt jemand aus, müssen die anderen nicht für zwei pumpen
  a.noetig = Math.min(a.noetig, Math.max(1, da(G)) * W.aufstieg.zuegeJePerson);
  G.boot.vx *= 0.95;
  G.boot.vy *= 0.95;
  if (a.zuege >= a.noetig) {
    G.aufstieg = null;
    G.huelle = W.aufstieg.huelle;
    G.wasser = 0;
    G.lecks = [null, null, null];
    G.schutz = G.zeit + 6;
    for (const w of G.wesen)
      if (['wach', 'anzeige', 'vorstoss', 'zurueck'].includes(w.zust))
        Object.assign(w, { zust: 'flucht', t: 0, fluchtW: Math.atan2(w.y - G.boot.y, w.x - G.boot.x) });
    G.meldung = { text: 'Geschafft! Weiter gehts', bis: G.zeit + 3, art: 'gut' };
    melde(G, 'geschafft');
  } else if (a.t <= 0) zurueck(G);
}

/** Kommt das Boot lange nicht weiter, zeigt der Pfeil am Steuer eine Weile genau den Weg */
function hilfeAmWeg(G, dt) {
  const h = G.stau;
  if (G.s > h.s + 150 || G.gefahr || G.auftragLaeuft || G.lehre) {
    h.s = Math.max(h.s, G.s);
    h.t = 0;
  } else h.t += dt;
  if (h.t > 24) h.bis = G.s + 1400;
}
export function kurs(G, karte, ziel) {
  if (G.stau.bis > G.s && !G.auftrag?.x) {
    const p = karte.wegPunkt(Math.min(karte.laenge, G.s + 520));
    return Math.atan2(p.y - G.boot.y, p.x - G.boot.x);
  }
  return Math.atan2(ziel.y - G.boot.y, ziel.x - G.boot.x);
}

/* ---------- Hafen ---------- */
function ankommen(G) {
  G.statistik.zeit = G.levelZeit;
  for (const k in G.statistik) G.reiseStatistik[k] += G.statistik[k];
  melde(G, 'ankunft', { nr: G.level });
  if (G.level >= LEVELS.length) {
    G.phase = 'schluss';
    return;
  }
  oeffneHafen(G);
}
export function oeffneHafen(G) {
  G.phase = 'hafen';
  G.gross = da(G) >= 8;
  G.gefahr = false;
  G.auftrag = null;
  G.meldung = null;
  for (const f of figuren(G)) {
    f.stimme = null;
    f.bereit = false;
    if (f.schlaf) wecke(G, f);
  }
  G.hafen = { zustand: 'wahl', t: 0, wahl: dreiAusbauten(G), los: null, runde: 1, code: null };
  G.hafen.code = codeVon(G);
}
const codeVon = (G) => crewCode({ level: Math.min(4, G.level + 1), ausbau: G.ausbau, material: G.material, zweiter: G.zweiter });
function dreiAusbauten(G) {
  const offen = AUSBAU_IDS.filter((a) => !hat(G, a));
  for (let i = offen.length - 1; i > 0; i--) {
    const j = Math.floor(zufall(G) * (i + 1));
    [offen[i], offen[j]] = [offen[j], offen[i]];
  }
  return offen.slice(0, 3);
}
function schrittHafen(G, dt) {
  const h = G.hafen;
  h.t += dt;
  const p = anwesend(G);
  const menschen = p.filter((f) => !f.bot);
  if (h.zustand === 'wahl') {
    const alle = p.length && p.every((f) => f.stimme);
    if ((alle && h.t > 4) || h.t > 45) {
      const n = h.wahl.map((a) => p.filter((f) => f.stimme === a).length);
      const max = Math.max(...n);
      const vorne = h.wahl.filter((_, i) => n[i] === max);
      h.sieger = vorne[Math.floor(zufall(G) * vorne.length)];
      h.los = vorne.length > 1 ? vorne : null;
      h.zustand = 'los';
      h.t = h.los ? 0 : 2.4;
    }
  } else if (h.zustand === 'los' && h.t > 3.2) {
    h.zustand = 'bauen';
    h.bau = neuerBau();
  } else if (h.zustand === 'bauen' && schrittBau(G, h, dt)) {
    G.ausbau.push(h.sieger);
    melde(G, 'ausbau', { a: h.sieger });
    h.zustand = 'waechst';
    h.t = 0;
  } else if (h.zustand === 'waechst' && h.t > 4) {
    if (h.runde === 1 && !G.zweiter && G.material >= W.material.zweiter) {
      G.zweiter = true;
      G.material = Math.round((G.material - W.material.zweiter) * 100) / 100;
      Object.assign(h, { runde: 2, wahl: dreiAusbauten(G), zustand: 'wahl', t: 0, los: null, sieger: null });
      for (const f of p) f.stimme = null;
    } else {
      h.zustand = 'stueck';
      h.t = 0;
    }
    h.code = codeVon(G);
  } else if (h.zustand === 'stueck') {
    // Haben alle ihr Stück, bleibt es noch kurz zu sehen
    if (p.some((f) => fehlt(G, f))) h.t = 0;
    else if (h.t > 2.5) Object.assign(h, { zustand: 'bereit', t: 0 });
  } else if (h.zustand === 'bereit') {
    if ((menschen.length ? menschen.every((f) => f.bereit) : h.t > 3) || h.t > 60) {
      const n = G.level + 1;
      G.hafen = null;
      starte(G, n);
    }
  }
}

/* ---------- Handlungen der Handys ---------- */
const zahl = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? klemme(v, a, b) : null);
const RUFE = {
  frei: 'ist frei',
  dahin: 'Dorthin!',
  ziel: 'Dort müssen wir hin',
  strom: 'Mehr Kraft!',
  stromarm: 'Kraft fürs Tentakel!',
  stromlicht: 'Mehr Licht!',
  wach: 'Es ist wach!',
  schlaf: 'Leise, es schläft!',
  fund: 'Da liegt etwas!',
  leck: 'Ich halte die Wunde zu!',
  muede: 'Wer löst mich ab?',
  stoss: 'Schallstoss!',
  danke: 'Mach ich!',
  laden: 'Ich lade nach!',
  kueche: 'Suppe kommt!',
};

export function beitreten(G, id, { name = '', hut = -1, bot = false } = {}) {
  let f = G.figuren[id];
  if (f) {
    if (!f.da) {
      f.da = true;
      f.wegSeit = 0;
      if (!f.platz && f.letzter && !inhaber(G, f.letzter)) geh(G, f, f.letzter);
    }
    return f;
  }
  const alle = figuren(G);
  if (alle.length >= W.crew.max) {
    const raus = (!bot && alle.find((q) => q.bot)) || alle.filter((q) => !q.da).sort((a, b) => b.wegSeit - a.wegSeit)[0];
    if (!raus) return null;
    delete G.figuren[raus.id];
  }
  const sauber = [
    ...String(name)
      .replace(/[\p{C}<>]/gu, '')
      .trim(),
  ]
    .slice(0, W.crew.name)
    .join('');
  f = neueFigur(G, id, sauber || 'Crew', hut, bot);
  if (G.phase === 'level') verteile(G);
  return f;
}
export function gehen(G, id) {
  const f = G.figuren[id];
  if (!f) return;
  f.da = false;
  f.wegSeit = 0;
  if (f.job) f.job.drueckt = false;
  if (f.platz?.startsWith('arm')) G.stoss.ladend = false;
}
export function entferne(G, id) {
  const f = G.figuren[id];
  if (f?.platz) G.verlassen[f.platz] = G.zeit;
  delete G.figuren[id];
  delete G.blasen[id];
}

/** Prüft jede Handlung auf Gültigkeit und führt sie aus */
export function handle(G, id, m) {
  const f = G.figuren[id];
  if (!f?.da || !m || typeof m !== 'object') return;
  if (m.a === 'los' && G.phase === 'warten') {
    // Wartet eine gesicherte Reise, geht «Los!» dort weiter, statt sie zu überschreiben
    if (G.gemerkt) G.weiter = true;
    else starte(G);
    return;
  }
  if (G.phase === 'level' && G.szene && m.a !== 'gelernt') {
    if (m.a === 'weiter') f.gelesen = true;
    return;
  }
  if (m.a === 'stueck') return nimmStueck(G, f, m.k);
  if (m.a === 'platz') return void wechsle(G, f, m.p);
  if (m.a === 'tausch') return tauscheJa(G, f, m.ja === true);
  if (m.a === 'zurueck') return void ziehZurueck(G, f);
  if (m.a === 'gelernt' && typeof m.k === 'string' && m.k.length < 12) {
    f.gelernt[m.k] = true;
    return;
  }
  if (G.phase === 'hafen') {
    if (m.a === 'bau') baue(G, f, m);
    if (m.a === 'stimme' && G.hafen.zustand === 'wahl' && G.hafen.wahl.includes(m.k)) f.stimme = m.k;
    if (m.a === 'bereit') f.bereit = true;
    return;
  }
  if (G.phase !== 'level' || G.pausiert) return;
  if (G.aufstieg) {
    if (m.a === 'pumpen') {
      G.aufstieg.zuege += zahl(m.n, 0, 2) ?? 0;
      f.zuege++;
    }
    return;
  }
  if (m.a === 'wecken') {
    const w = typeof m.id === 'string' && Object.hasOwn(G.figuren, m.id) ? G.figuren[m.id] : f;
    if (!w.schlaf) return;
    if (w !== f || ++w.weckTipps >= 5) wecke(G, w);
    return;
  }
  if (m.a === 'sag' && Object.hasOwn(RUFE, m.s)) {
    const w = zahl(m.w, -10, 10);
    G.blasen[id] = { s: m.s, w, text: RUFE[m.s], bis: G.zeit + 3 };
    if (w !== null && (m.s === 'frei' || m.s === 'dahin' || m.s === 'fund')) G.ruf = { typ: m.s, w, t: G.zeit, von: id };
    return;
  }
  // Das Handy hat mehrere Fehlversuche gezählt
  if (m.a === 'leicht') {
    if (['stoss', 'greif', 'leck'].includes(m.k)) f.leicht = { ...f.leicht, [m.k]: true };
    return;
  }
  if (m.a === 'job') return jobGriff(G, karteVon(G.level), f, m);
  if (!sitzt(f) || f.schlaf) return;
  f.probiert ??= G.auftrag?.was === 'probieren' ? G.zeit : null;
  switch (m.a) {
    case 'kurs':
      if (darf(G, f, 'kurs')) G.boot.kurs = zahl(m.w, -10, 10) ?? G.boot.kurs;
      break;
    case 'fahrt':
      if (darf(G, f, 'fahrt')) G.boot.fahrt = zahl(m.v, 0, 1) ?? G.boot.fahrt;
      break;
    case 'licht':
      if (darf(G, f, 'kegel')) G.licht.ziel = zahl(m.w, -10, 10) ?? G.licht.ziel;
      break;
    case 'breite':
      if (darf(G, f, 'kegel')) G.licht.breite = zahl(m.v, 0, 1) ?? G.licht.breite;
      break;
    case 'ping':
      if (darf(G, f, 'ping')) klang(f, ping(G, karteVon(G.level)) ? 'gut' : 'schlecht');
      break;
    case 'herz':
      if (darf(G, f, 'herz') && !druecke(G, m.gut === true)) klang(f, 'schlecht');
      break;
    case 'kabel':
      if (darf(G, f, 'kabel') && typeof m.z === 'string')
        klang(f, (m.n === undefined ? stecke(G, m.z) : stelle(G, m.z, m.n)) ? 'gut' : 'schlecht');
      break;
    case 'ziel':
      if (darf(G, f, 'ziel')) {
        G.zielen.w = zahl(m.w, -10, 10) ?? G.zielen.w;
        G.zielen.d = zahl(m.d, 150, 1000) ?? G.zielen.d;
      }
      break;
    case 'greif':
      if (darf(G, f, 'greif')) klang(f, greife(G, f) ? 'tipp' : 'schlecht');
      break;
    case 'stoss':
      if (!darf(G, f, 'greif')) break;
      if (m.an !== true && G.stoss.ladend && G.stoss.wer === f.id && m.ab !== true) G.stoss.los = true;
      G.stoss.ladend = m.an === true && G.stoss.munition > 0;
      G.stoss.wer = f.id;
      break;
  }
}

/** Computer-Mitspieler zuschalten oder wegnehmen */
const BOTNAMEN = ['Jo', 'Sam', 'Kim', 'Noa', 'Lou', 'Ray', 'Eli', 'Toni', 'Uli', 'Mika'];
export function setzeBots(G, n) {
  const bots = figuren(G).filter((f) => f.bot);
  const platz = W.crew.max - figuren(G).filter((f) => !f.bot).length;
  n = klemme(n, 0, Math.min(9, platz));
  for (const f of bots.slice(n)) entferne(G, f.id);
  for (let i = bots.length; i < n; i++) {
    const nr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => !G.figuren[`b${k}`]);
    const name = BOTNAMEN.find((q) => !figuren(G).some((f) => f.name === q));
    beitreten(G, `b${nr}`, { name, bot: true });
  }
}
export { AUSBAUTEN, anwesend, besetzt, figuren, zwischen };

/** Neue Reise mit derselben Crew */
export function neueRunde(alt, { saat, reise = null }) {
  const G = neuesSpiel({ saat, reise, geschichte: alt.geschichte });
  for (const f of figuren(alt))
    G.figuren[f.id] = {
      ...f,
      platz: null,
      lauf: null,
      job: null,
      anfrage: null,
      letzter: null,
      stimme: null,
      bereit: false,
      // Der Crew-Code kennt sie nicht. Wer schon welche trägt, behält, was zur Stelle der Reise passt
      stuecke: f.stuecke.slice(0, G.level - 1),
      stueckwahl: null,
      schlaf: false,
      muede: { maschine: 0, steuer: 0, licht: 0, arm: 0 },
    };
  return G;
}
