// Was ein Handy wissen darf. Je Station genau eine Funktion, damit sich prüfen lässt, dass kein Handy zu viel erfährt.

import { AUSBAUTEN } from './ausbau.js';
import { bauAnsicht } from './bauen.js';
import { beben } from './beben.js';
import { armweite, entfernung, erkennbar, freierArm, halbwinkel, hat, leistung, reichweite } from './boot.js';
import {
  anwesend,
  aufteilung,
  darf,
  doppelOffen,
  gebeten,
  inhaber,
  JOBS,
  muedeStufe,
  platzOffen,
  STATIONEN,
  sitzt,
  stationVon,
} from './crew.js';
import { STATIONSNAME } from './einstieg.js';
import { szenenteil } from './geschichte.js';
import { rund } from './hilfen.js';
import { ziel } from './lagen.js';
import { istPflege, pflegeAnsicht } from './pflege.js';
import { karteVon, kurs } from './spiel.js';
import { STUECKE, WAHLZEIT, wahlRuht } from './stuecke.js';
import { W } from './werte.js';
import { feindlich } from './wesen.js';

/** Kürzel für den Plan: der Anfangsbuchstabe, bei gleichem Anfang die ersten zwei */
function kurz(G, f) {
  const anfang = (q) => [...q.name][0]?.toUpperCase();
  const gleich = Object.values(G.figuren).some((q) => q !== f && anfang(q) === anfang(f));
  return (anfang(f) ?? '') + (gleich ? ([...f.name][1] ?? '').toLowerCase() : '');
}
const wer = (G, f) =>
  f ? { id: f.id, hut: f.hut, kurz: kurz(G, f), schlaf: f.schlaf, bot: f.bot, weg: !f.da, stuecke: f.stuecke } : null;

/** Bootsplan: wer wo ist. Sieht ohnehin jede Person am Fernseher. */
function plan(G) {
  const stationen = {};
  for (const st of STATIONEN)
    stationen[st] = {
      p: (doppelOffen(G, st) ? [1, 2] : [1]).map((i) => wer(G, inhaber(G, st + i))),
      dran: G.auftrag?.st === st || !!G.auftrag?.offen?.[st],
    };
  const jobs = {};
  for (const j of JOBS) if (platzOffen(G, j)) jobs[j] = wer(G, inhaber(G, j));
  return { stationen, jobs };
}

const STATION = {
  steuer(G, f) {
    const karte = karteVon(G.level);
    const b = G.boot;
    const z = ziel(G, karte);
    const e = G.extra.steuer;
    return {
      kurs: rund(b.kurs, 2),
      fahrt: rund(b.fahrt, 2),
      darfKurs: darf(G, f, 'kurs'),
      darfFahrt: darf(G, f, 'fahrt'),
      v: [Math.round(b.vx / 6), Math.round(b.vy / 6)],
      tempo: rund(b.vmax / 250, 1),
      meter: meter(G),
      strom: [Math.round(b.sx / 8), Math.round(b.sy / 8)],
      ziel: rund(kurs(G, karte, z), 1),
      art: z.art,
      fern: Math.round(entfernung(G, z.x, z.y) / 100),
      extra: e ? { typ: e.typ, w: rund(e.w, 1), n: rund(e.n, 1) } : null,
      still: hat(G, 'still'),
    };
  },
  licht(G, f) {
    const e = G.extra.licht;
    const w = e && G.wesen.find((q) => q.id === e.id);
    const p = G.ping;
    const frisch = p && G.zeit - p.t < W.ping.sicht;
    return {
      w: rund(G.licht.w, 2),
      ziel: rund(G.licht.ziel, 2),
      halb: rund(halbwinkel(G), 2),
      breite: rund(G.licht.breite, 2),
      weit: Math.round(reichweite(G) / 40) * 40,
      kraft: rund(leistung(G, 'licht'), 1),
      trueb: rund(G.algen, 1),
      darfKegel: darf(G, f, 'kegel'),
      darfPing: darf(G, f, 'ping'),
      bereit: !p || G.zeit - p.t >= W.ping.pause,
      ping: frisch ? { n: p.n, x: p.x, y: p.y, strahlen: p.strahlen, punkte: p.punkte } : null,
      alter: frisch ? Math.floor(G.zeit - p.t) : 0,
      ort: [Math.round(G.boot.x / 4) * 4, Math.round(G.boot.y / 4) * 4],
      extra:
        e && w
          ? {
              typ: e.typ,
              w: rund(Math.atan2(w.y - G.boot.y, w.x - G.boot.x), 1),
              d: Math.round(entfernung(G, w.x, w.y) / 50) * 50,
              n: rund(e.n, 1),
            }
          : null,
    };
  },
  maschine(G, f) {
    const s = G.strom;
    return {
      druck: rund(s.druck, 2),
      hitze: rund(s.hitze, 1),
      heiss: s.heissBis > G.zeit,
      laerm: rund(G.laerm, 1),
      kabel: { ...s.kabel },
      darfHerz: darf(G, f, 'herz'),
      darfKabel: darf(G, f, 'kabel'),
      batterie: hat(G, 'batterie'),
    };
  },
  arm(G, f) {
    const b = G.boot;
    const rel = (o, mehr) => ({ id: o.id, x: Math.round((o.x - b.x) / 4) * 4, y: Math.round((o.y - b.y) / 4) * 4, ...mehr });
    const dinge = [
      ...G.funde
        .filter((o) => entfernung(G, o.x, o.y) < 1100 && erkennbar(G, o))
        .map((o) => rel(o, { art: o.art, zug: rund(o.zug ?? 0, 1), richtig: !!o.richtig, ...(o.noch ? { noch: o.noch } : {}) })),
      ...G.wesen
        .filter(
          (o) =>
            ['wach', 'anzeige', 'vorstoss', 'zurueck', 'schlaf'].includes(o.zust) &&
            o.typ !== 'riese' &&
            entfernung(G, o.x, o.y) < 1250 &&
            erkennbar(G, o),
        )
        .map((o) =>
          rel(o, { art: o.zust === 'schlaf' ? 'schlaf' : 'wach', bald: o.zust === 'anzeige' || o.zust === 'vorstoss' }),
        ),
    ];
    const q = G.stoss;
    return {
      w: rund(G.zielen.w, 2),
      d: Math.round(G.zielen.d),
      dinge,
      munition: q.munition,
      laden: rund(q.laden, 1),
      kraft: rund(leistung(G, 'arm'), 1),
      frei: !!freierArm(G),
      haelt: G.arme.filter((a) => a.phase === 'halten').length,
      arm: G.arme[0].phase,
      darfZiel: darf(G, f, 'ziel'),
      darfGreif: darf(G, f, 'greif'),
      daneben: f.daneben ?? 0,
      weite: Math.round(armweite(G)),
      extra: G.extra.arm ? { typ: 'perle' } : null,
    };
  },
};
const JOB = {
  leck: (G, f) => ({ dicht: rund(G.lecks[f.platz.at(-1)]?.dicht ?? 1, 1) }),
  laden: (G) => ({ munition: G.stoss.munition }),
  kueche: (_G, f) => ({ rezept: f.job.rezept ?? [], n: f.job.n }),
  fenster: (_G, f) => ({ rest: rund(f.job.rest ?? 1, 2) }),
  funk: (_G, f) => ({ ziel: f.job.ziel ?? [], n: f.job.n }),
};
export const meter = (G) => Math.max(0, Math.round((karteVon(G.level).D.tiefe + G.boot.y / 12) / 5) * 5);

const WEG_HINWEIS = {
  steuer: 'Frag, wo frei ist!',
  licht: 'Ruf! Sag, wo frei ist',
  maschine: 'Pump das Herz im Takt',
  arm: 'Greif alles Türkise',
};
/** Je Station der Satz für den ersten und, bei geteiltem Platz, für den zweiten Handgriff */
const PROBIER = {
  steuer: ['kurs', 'Dreh das Rad', 'Zieh den Hebel: Tempo'],
  licht: ['ping', 'Tippe Ruf: Echo zeigt Wände', 'Zieh das Licht herum'],
  maschine: ['herz', 'Drück das Herz im Takt', 'Tippe, wer Kraft bekommt'],
  arm: ['ziel', 'Zieh das Kreuz aufs Ziel', 'Tippe Greif: Das Tentakel holt'],
};
const DU = {
  strom: 'Du bist dran: Im Takt drücken!',
  ping: 'Du bist dran: Tippe Ruf!',
  steuer: 'Dreh den Griff auf den Pfeil!',
  greifen: 'Du bist dran: Greif Türkises!',
};
const ohneBots = (G) => !Object.values(G.figuren).some((f) => f.bot && f.da);
const offenesLeck = (G) => G.lecks.some((l, i) => l && G.zeit - l.seit > 5 && !inhaber(G, `leck${i}`));

/** Wird genau diese Person gerade gebraucht? Der Schlüssel wechselt mit dem Anlass, dann ruft das Handy. */
/** An geteilten Plätzen braucht es im Einstieg beide Hälften */
const istDran = (G, f, a) =>
  a.wer === f.id || (!!a.wer && ['steuer', 'greifen'].includes(a.was) && !!sitzt(f) && stationVon(f.platz) === a.st);
function gerufen(G, f) {
  if (G.phase !== 'level' || G.pausiert || G.szene) return null;
  if (G.aufstieg) return 'aufstieg';
  if (f.schlaf) return 'schlaf';
  if (f.lauf) return null;
  const st = stationVon(f.platz);
  const a = G.auftrag;
  if (a?.schritt) {
    if (a.was === 'probieren') return st && !f.probiert ? a.was : null;
    if (a.frei && ohneBots(G)) return `geh-${a.st}`;
    return istDran(G, f, a) ? a.was : null;
  }
  if (a?.wer) return a.wer === f.id ? a.was : null;
  if (G.flucht) return st === 'steuer' || st === 'maschine' ? 'flucht' : null;
  if (G.wesen.some(feindlich) && (st === 'arm' || st === 'licht')) return 'wach';
  if (a?.was === 'stille') return st ? 'stille' : null;
  if (a?.offen) return a.offen[st] ? `gross-${a.offen[st].k}` : null;
  if (a && a.st === st) return a.was;
  if (G.anstoss?.wer === f.id) return `anstoss-${G.anstoss.k}`;
  if (offenesLeck(G) && !f.job && ohneBots(G)) return 'leck';
  return null;
}

/** Hinweis während des Einstiegs: Wer nicht dran ist, schaut zu */
function schrittHinweis(G, f, st) {
  const a = G.auftrag;
  if (a.was === 'probieren' && st)
    return f.probiert
      ? { text: 'Gut! Gleich geht es los', art: 'gut' }
      : { text: PROBIER[st][darf(G, f, PROBIER[st][0]) ? 1 : 2], art: 'dran' };
  if (a.frei && ohneBots(G)) return { text: `Geh ${STATIONSNAME[a.st]}!`, art: 'dran' };
  if (istDran(G, f, a)) {
    if (a.was === 'greifen' && !darf(G, f, 'greif')) return { text: 'Zieh das Kreuz aufs Türkise!', art: 'dran' };
    if (a.was === 'steuer' && !darf(G, f, 'kurs')) return { text: 'Zieh den Hebel hoch: Los!', art: 'dran' };
    return { text: DU[a.was], art: 'dran' };
  }
  return { text: 'Schau zum Fernseher', art: 'ruhig' };
}

/** Was am Fernseher zählt: genau eine Hauptsache und höchstens eine Sprechblase, die dazu passt */
const PASST = ['strom', 'stromarm', 'stromlicht', 'stoss', 'danke', 'leck'];
export function hauptsache(G) {
  if (G.aufstieg) return { haupt: { art: 'aufstieg', text: 'Pumpt! Alle!' }, blase: null };
  const m = G.meldung;
  if (m?.art === 'gefahr') return { haupt: { art: 'meldung', text: m.text }, blase: null };
  const a = G.auftrag;
  if (!a && m) return { haupt: { art: 'meldung', text: m.text }, blase: null };
  // Sagt ein Mensch «Dorthin!», sehen es immer alle
  const mensch = ([id, b]) => b.s === 'dahin' && !G.figuren[id].bot;
  const passt = (b) => (G.lehre ? a?.was === 'ping' && b.s === 'frei' : a || G.gefahr ? PASST.includes(b.s) : true);
  // Die älteste bleibt stehen, bis sie abläuft, damit nichts flackert
  const blase = Object.entries(G.blasen)
    .filter((e) => G.figuren[e[0]] && (mensch(e) || passt(e[1])))
    .sort((p, q) => Number(mensch(q)) - Number(mensch(p)) || p[1].bis - q[1].bis)[0];
  if (!a && !G.gefahr && G.begegnung) {
    const ruf = blase && mensch(blase) ? { id: blase[0], ...blase[1] } : null;
    return { haupt: { art: 'begegnung', text: G.begegnung.text }, blase: ruf };
  }
  // Den tiefsten Rang haben Hilfen für Liegengebliebenes
  if (!a && !G.gefahr && G.anstoss) return { haupt: { art: 'anstoss', text: G.anstoss.text }, blase: null };
  return { haupt: a ? { art: 'auftrag', text: a.text } : null, blase: blase ? { id: blase[0], ...blase[1] } : null };
}

/** Jede Aufgabe sagt zuerst, wozu sie gut ist, und am Schluss, was sie gebracht hat */
const WOZU = {
  leck: () => 'Halt zu, sonst läuft sie voll',
  laden: () => 'Damit das Tentakel stossen kann',
  kueche: (j) => (j.wem ? `Suppe macht ${j.wem} munter` : 'Suppe macht munter'),
  fenster: () => 'Trübe Linse, kurzes Licht',
  funk: () => 'Lausch, wo ein Fund liegt',
  oel: () => 'Geölt wendet die Krake flinker',
  deck: () => 'Sauber lauft ihr doppelt so schnell',
  algen: () => 'Ohne Algen schwimmt sie schneller',
  adern: () => 'Entwirrt bleibt das Herz kühl',
  naepfe: () => 'Sauber reicht das Tentakel weiter',
  tinte: () => 'Tinte verjagt den nächsten Angreifer',
  viecher: () => 'Sie saugen Kraft. Weg damit!',
  naht: () => 'Näh sie zu, sonst entzündet sie sich',
};
const WIRKUNG = {
  leck: () => 'Zu! Das Wasser läuft ab',
  laden: () => 'Drei Stösse sind bereit',
  kueche: (j) => (j.wem ? `${j.wem} ist wieder munter` : 'Alle sind munter'),
  fenster: () => 'Das Licht reicht wieder weit',
  funk: () => 'Gehört! Schau zum Fernseher',
  oel: () => 'Die Krake wendet jetzt flinker',
  deck: () => 'Alle laufen doppelt so schnell',
  algen: () => 'Sie schwimmt jetzt schneller',
  adern: () => 'Das Herz bleibt jetzt kühl',
  naepfe: () => 'Das Tentakel reicht jetzt weiter',
  tinte: () => 'Die Tintenwolke ist bereit',
  viecher: () => 'Alle weg! Die Kraft bleibt',
  naht: () => 'Diese Wunde heilt jetzt',
};

/** Kurzer Satz im Band oben. art steuert die Farbe. */
function hinweis(G, f) {
  const st = stationVon(f.platz);
  if (G.phase === 'warten') return { text: f.platz ? 'Gleich geht es los' : 'Such dir einen Platz', art: 'ruhig' };
  if (G.phase !== 'level' || G.szene) return null;
  if (G.aufstieg) return { text: 'Pumpt! Alle zusammen!', art: 'gefahr' };
  if (f.lauf) return { text: 'Unterwegs …', art: 'ruhig' };
  if (f.schlaf) return { text: 'Eingenickt! Tippe dich wach', art: 'gefahr' };
  if (G.auftrag?.schritt) return schrittHinweis(G, f, st);
  if (!f.platz) return { text: 'Tippe unten auf einen Platz', art: 'dran' };
  if (f.job)
    return f.job.fertig ? { text: WIRKUNG[f.job.typ](f.job), art: 'gut' } : { text: WOZU[f.job.typ](f.job), art: 'ruhig' };
  const a = G.auftrag;
  if (a?.offen)
    return a.offen[st]
      ? { text: a.offen[st].text, art: 'dran' }
      : {
          text: { licht: 'Behalt es im Licht', maschine: 'Pump weiter!', arm: 'Halt dich bereit!', steuer: 'Halt sie ruhig!' }[
            st
          ],
          art: 'gefahr',
        };
  if (a) {
    if (a.was === 'riegel' && st === 'arm' && !a.hell) return { text: 'Zu dunkel! Erst Licht auf den Fels', art: 'ruhig' };
    if (a.was === 'riegel' && st === 'arm') return { text: 'Ziel auf die Risse, halt Stoss!', art: 'dran' };
    if (a.st === st && a.was !== 'stille') return { text: a.text.replace(/^[A-ZÄÖÜ][a-z]+: /, ''), art: 'dran' };
    if (a.was === 'tausch')
      return a.wer === f.id
        ? { text: 'Du bist müde. Wechsle unten!', art: 'dran' }
        : { text: 'Jemand möchte tauschen', art: 'ruhig' };
    if (a.was === 'stoss' && st === 'licht') return { text: 'Licht auf das Wesen!', art: 'dran' };
    if (a.was === 'befreien')
      return {
        text: { arm: 'Zieh an der hellen Ranke!', steuer: 'Halte still beim Wesen', maschine: 'Kraft für Licht und Tentakel!' }[
          st
        ],
        art: 'dran',
      };
    if (a.was === 'riegel' && st !== 'arm')
      return {
        text: {
          licht: 'Licht auf den Fels!',
          steuer: a.st === 'steuer' ? 'Schwimm näher zum Fels' : 'Bleib vor dem Fels',
          maschine: 'Kraft fürs Tentakel!',
        }[st],
        art: 'dran',
      };
    if (a.was === 'stille')
      return {
        text: {
          steuer: 'Halt an! Ganz leise',
          licht: 'Nicht rufen! Leise',
          maschine: 'Nicht pumpen! Leise',
          arm: 'Kein Stoss! Leise',
        }[st],
        art: 'gefahr',
      };
    if (a.was === 'bergen')
      return {
        text: {
          licht: 'Licht auf die Fracht!',
          steuer: 'Halte gegen die Strömung!',
          maschine: 'Kraft für Tentakel und Schwimmen!',
        }[st],
        art: 'dran',
      };
    if (a.was === 'holen')
      return {
        text: { licht: 'Leuchte auf die Boje!', steuer: 'Bleib nahe bei der Boje', maschine: 'Kraft fürs Tentakel!' }[st],
        art: 'dran',
      };
  }
  if (G.flucht)
    return {
      text: { steuer: 'Weg hier!', licht: 'Zeig den Weg!', maschine: 'Alle Kraft zum Schwimmen!', arm: 'Greif im Vorbeifahren!' }[
        st
      ],
      art: 'gefahr',
    };
  if (G.gefahr)
    return {
      text: {
        steuer: 'Weich aus, weg davon!',
        licht: 'Es ist wach! Licht drauf!',
        maschine: 'Kraft für Tentakel und Licht!',
        arm: 'Ziel auf das Wesen, Stoss!',
      }[st],
      art: 'gefahr',
    };
  if (G.anstoss?.wer === f.id) return { text: G.anstoss.du, art: 'dran' };
  if (offenesLeck(G) && ohneBots(G)) return { text: 'Eine Wunde! Tippe sie unten an', art: 'dran' };
  if (muedeStufe(f) >= 2) return { text: 'Du bist müde. Tausch!', art: 'dran' };
  const e = G.extra[st];
  if (e)
    return {
      text: {
        reiten: 'Extra: Reite die Strömung',
        logbuch: 'Extra: Leuchte die Qualle an',
        perle: 'Extra: Perle in Reichweite',
      }[e.typ],
      art: 'extra',
    };
  return { text: WEG_HINWEIS[st], art: 'ruhig' };
}

/** Vollständige Ansicht einer Person */
export function ansicht(G, id) {
  const f = G.figuren[id];
  if (!f) return null;
  const st = sitzt(f) && !f.schlaf ? stationVon(f.platz) : null;
  const n = Object.keys(G.figuren).length;
  const v = {
    phase: G.pausiert ? 'pause' : G.phase === 'level' && G.szene ? 'szene' : G.phase,
    ich: { id, name: f.name, hut: f.hut, stuecke: f.stuecke },
    platz: f.platz,
    laeuft: !!f.lauf,
    muede: muedeStufe(f),
    schlaf: f.schlaf,
    klang: f.klang,
    hinweis: hinweis(G, f),
    dran: gerufen(G, f),
    hilf: !!G.auftrag?.hilf && (G.auftrag.wer === id || (G.auftrag.was === 'probieren' && !f.probiert)),
    plan: plan(G),
    anfrage: f.anfrage ? { hut: f.anfrage.hut, name: f.anfrage.name } : null,
    gebeten: gebeten(G, f)?.platz ?? null,
    beben: beben(G, f),
    gefahr: G.gefahr,
    lehre: G.lehre,
    einfach: !!G.auftrag?.schritt,
    gelernt: Object.keys(f.gelernt),
    i: null,
    job: null,
    aufstieg: null,
    hafen: null,
    crew: n,
    helfer: aufteilung(G.stufe)[1],
    szene: G.szene
      ? {
          gelesen: !!f.gelesen,
          fehlen: anwesend(G).filter((q) => !q.bot && !q.gelesen).length,
          st: stationVon(f.platz) ?? null,
          jetzt: szenenteil(G).st ?? null,
        }
      : null,
    stueck:
      f.stueckwahl && !G.szene && !wahlRuht(G)
        ? {
            wahl: f.stueckwahl.wahl,
            namen: f.stueckwahl.wahl.map((k) => STUECKE[k].name),
            texte: f.stueckwahl.wahl.map((k) => STUECKE[k].text),
            rest: G.phase === 'warten' ? null : Math.ceil(WAHLZEIT - f.stueckwahl.t),
          }
        : null,
    klar: !!G.klar,
    weiter: !!G.gemerkt,
  };
  if (G.phase === 'level' && !G.szene) {
    if (G.aufstieg) v.aufstieg = { t: Math.ceil(G.aufstieg.t), n: rund(Math.min(1, G.aufstieg.zuege / G.aufstieg.noetig), 2) };
    else if (st) v.i = { st, ...STATION[st](G, f) };
    else if (f.job && sitzt(f))
      v.job = {
        typ: f.job.typ,
        fertig: !!f.job.fertig,
        ...(f.job.fertig ? {} : istPflege(f.job.typ) ? pflegeAnsicht(G, f) : JOB[f.job.typ](G, f)),
      };
  }
  if (G.phase === 'hafen') {
    const h = G.hafen;
    v.hafen = {
      zustand: h.zustand,
      wahl: h.wahl,
      namen: h.wahl.map((a) => AUSBAUTEN[a].name),
      texte: h.wahl.map((a) => AUSBAUTEN[a].text),
      stimme: f.stimme,
      sieger: h.zustand === 'waechst' || h.zustand === 'bereit' ? h.sieger : null,
      bereit: f.bereit,
      code: h.code,
      runde: h.runde,
      bau: h.zustand === 'bauen' ? bauAnsicht(G, f) : null,
    };
  }
  if (G.phase === 'schluss') v.hafen = { zustand: 'schluss' };
  return v;
}

/** Was alle am Fernseher sehen. Mehr wissen auch Computer-Mitspieler nicht, ausser ihrer eigenen Ansicht. */
export function fernsehbild(G) {
  const karte = G.phase === 'level' ? karteVon(G.level) : null;
  const sicht = (o) => Math.abs(o.x - G.boot.x) < 1000 && Math.abs(o.y - G.boot.y) < 600;
  return {
    zeit: G.zeit,
    phase: G.phase,
    gefahr: G.gefahr,
    stufe: G.stufe,
    huelle: G.huelle,
    wasser: G.wasser,
    lecks: G.lecks.map(Boolean),
    auftrag: G.auftrag
      ? {
          st: G.auftrag.st,
          was: G.auftrag.was,
          schritt: !!G.auftrag.schritt,
          danach: !!G.auftrag.danach,
          seit: G.auftrag.seit ?? 0,
          wer: G.auftrag.wer ?? null,
          frei: !!G.auftrag.frei,
          hilf: !!G.auftrag.hilf,
          offen: G.auftrag.offen ? Object.fromEntries(Object.entries(G.auftrag.offen).map(([st, q]) => [st, q.k])) : null,
          ort: G.auftrag.ort ? { w: Math.atan2(G.auftrag.ort.y - G.boot.y, G.auftrag.ort.x - G.boot.x) } : null,
          ring: G.auftrag.ring ? { x: G.auftrag.ring.x - G.boot.x, y: G.auftrag.ring.y - G.boot.y } : null,
        }
      : null,
    lehre: G.lehre,
    kette: G.kette && !G.kette.ende ? G.kette.art : null,
    herz: G.strom.druck < 0.45 ? 0 : G.strom.druck < 0.75 ? 1 : 2,
    ruf: G.ruf && G.zeit - G.ruf.t < 25 ? { ...G.ruf, alt: G.zeit - G.ruf.t } : null,
    blasen: G.blasen,
    aufstieg: !!G.aufstieg,
    flucht: !!G.flucht,
    hafen: G.hafen ? { zustand: G.hafen.zustand } : null,
    // Schwache Umrisse direkt ums Boot
    nah: karte
      ? Array.from({ length: 8 }, (_, i) => Math.round(karte.strahl(G.boot.x, G.boot.y - 20, (i * Math.PI) / 4, 620)))
      : [],
    wach: G.wesen
      .filter((w) => sicht(w) && ['wach', 'anzeige', 'vorstoss', 'zurueck'].includes(w.zust))
      .map((w) => ({ w: Math.atan2(w.y - G.boot.y, w.x - G.boot.x), d: entfernung(G, w.x, w.y), bald: w.zust === 'anzeige' })),
    schlaf: G.wesen
      .filter((w) => sicht(w) && w.zust === 'schlaf')
      .map((w) => ({ w: Math.atan2(w.y - G.boot.y, w.x - G.boot.x), d: entfernung(G, w.x, w.y) })),
    riese:
      G.wesen.filter((w) => w.typ === 'riese').map((w) => ({ w: Math.atan2(w.y - 60 - G.boot.y, w.x - 150 - G.boot.x) }))[0] ??
      null,
    armZiel: { w: G.zielen.w, d: G.zielen.d, besetzt: !!inhaber(G, 'arm1') },
    lichtW: G.licht.w,
    v: [G.boot.vx, G.boot.vy],
  };
}
