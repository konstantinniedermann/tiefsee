// Grossereignisse: einmal je Level, mit Schritten für mehrere Stationen. Kleine Crews gehen sie nacheinander an, grosse zugleich.
import { beleuchtet, entfernung, leistung, schaden } from './boot.js';
import { klemme, melde, winkelDiff } from './hilfen.js';
import { leckAuf } from './jobs.js';
import { starteKette } from './kette.js';
import { W } from './werte.js';
import { neuesWesen } from './wesen.js';

const NAME = { licht: 'Licht', maschine: 'Herz', arm: 'Tentakel', steuer: 'Steuer' };
const zeit = (L, dt, gut, dauer, zurueck = 0.25) => klemme(L + (gut ? dt / dauer : -dt * zurueck), 0, 1);
/** Schallstösse in Richtung des Wesens, als Anteil der nötigen */
const stoesse = (G, L, dt, w) => {
  if (w.getroffen > (L.gezaehlt ?? 0)) {
    L.gezaehlt = w.getroffen;
    L.getroffen = (L.getroffen ?? 0) + 1;
    melde(G, 'weicht', { x: w.x, y: w.y });
  }
  return (L.getroffen ?? 0) / (G.stufe <= 3 ? 1 : G.stufe <= 7 ? 2 : 3);
};
const kraft = {
  st: 'maschine',
  k: 'kraft',
  text: 'Pump das Herz voll!',
  tun: (G, L, dt, w, n) => (G.strom.druck >= 0.85 ? 1 : n),
};
const weg = (G, w) => Math.atan2(G.boot.y - w.y, G.boot.x - w.x);

/**
 * folge: Gruppen von Schritten. Innerhalb einer Gruppe arbeiten ab vier Personen alle zugleich.
 * viele: nur in Crews ab vier Personen.
 * wut: Sekunden, bis das Ereignis zuschlägt. ort: wohin der Pfeil am Steuer zeigt.
 */
export const EREIGNISSE = {
  jaeger: {
    titel: 'Ein Jäger folgt eurer Spur!',
    wozu: 'Er sieht breites Licht und hört Lärm',
    nochmal: 'Er kommt zurück!',
    fertig: 'Er ist weg!',
    wut: 13,
    kette: 'kelp',
    schlag: 'Er hat euch entdeckt!',
    folge: [
      [
        {
          st: 'licht',
          k: 'schmal',
          text: 'Mach das Licht schmal!',
          tun: (G, _L, dt, w, n) => zeit(n, dt, G.licht.breite < 0.35 && !beleuchtet(G, w.x, w.y, 60), 1.5),
        },
        {
          st: 'maschine',
          k: 'drossel',
          text: 'Nimm Kraft vom Licht weg!',
          tun: (G, _L, dt, _w, n) => zeit(n, dt, G.strom.kabel.licht <= 1, 1),
        },
        {
          st: 'steuer',
          k: 'still',
          text: 'Halt an, versteck sie im Kelp!',
          tun: (G, _L, dt, _w, n) => zeit(n, dt, Math.hypot(G.boot.vx, G.boot.vy) < 32, 3.5),
        },
      ],
      [
        {
          st: 'licht',
          k: 'blend',
          text: 'Jetzt! Leuchte ihn an!',
          tun: (G, _L, dt, w, n) => zeit(n, dt, beleuchtet(G, w.x, w.y, 90), 1.2),
        },
      ],
      [{ st: 'arm', k: 'stoss', text: 'Schallstoss auf den Jäger!', tun: stoesse }],
    ],
  },
  krebs: {
    titel: 'Ein Riesenkrebs hält euch fest!',
    wozu: 'Allein kommt ihr da nicht los',
    nochmal: 'Er packt nochmals zu!',
    fertig: 'Losgerissen!',
    wut: 15,
    kette: 'infekt',
    schlag: 'Er drückt fester zu!',
    folge: [
      [
        {
          st: 'licht',
          k: 'blend',
          text: 'Blende den Krebs!',
          tun: (G, _L, dt, w, n) => zeit(n, dt, beleuchtet(G, w.x, w.y, 120), 2),
        },
        kraft,
        { st: 'arm', k: 'stoss', text: 'Stoss die Scheren auf!', tun: stoesse },
      ],
      [
        {
          st: 'steuer',
          k: 'weg',
          text: 'Reiss sie los!',
          tun: (G, _L, dt, w, n) => zeit(n, dt, G.boot.fahrt > 0.7 && Math.abs(winkelDiff(G.boot.kurs, weg(G, w))) < 0.9, 2.2),
        },
      ],
    ],
  },
  strudel: {
    titel: 'Ein Strudel zieht euch hinab!',
    wozu: 'Ein Schwarm frisst euer Licht',
    nochmal: 'Der Sog wird stärker!',
    fertig: 'Aus dem Strudel heraus!',
    wut: 15,
    kette: 'trueb',
    schlag: 'Der Strudel reisst euch herum!',
    folge: [
      [
        {
          st: 'licht',
          k: 'breit',
          text: 'Breites Licht in den Schwarm!',
          tun: (G, _L, dt, w, n) => zeit(n, dt, G.licht.breite > 0.65 && beleuchtet(G, w.x, w.y, 160), 2.2),
        },
        kraft,
        { st: 'arm', k: 'stoss', text: 'Stoss in den Schwarm!', tun: stoesse, viele: true },
      ],
      [
        {
          st: 'steuer',
          k: 'weg',
          text: 'Halte gegen den Sog!',
          tun: (G, _L, dt, w, n) =>
            zeit(n, dt, G.boot.fahrt > 0.7 && Math.abs(winkelDiff(G.boot.kurs, weg(G, w))) < 0.9 && G.strom.druck > 0.4, 4),
        },
      ],
    ],
  },
};
const SPAETESTENS = 130;

/** Wo das Wesen sein will: Der Jäger umkreist die Krake, der Krebs klammert sich seitlich an, der Schwarm tanzt über dem Sog */
function bewege(G, L, art, w, dt) {
  const b = G.boot;
  let [zx, zy, eil] = [b.x, b.y, 2];
  if (art === 'jaeger') {
    const a = L.seite + Math.sin(L.t * 0.35) * 0.5;
    const nah = ['schmal', 'drossel', 'still'].includes(L.folge[L.gruppe]?.[0].k) ? 800 - L.wut * 200 : 640;
    [zx, zy, eil] = [b.x + Math.cos(a) * nah, b.y - 60 + Math.sin(a) * nah * 0.5, 1.6];
  } else if (art === 'krebs') [zx, zy, eil] = [b.x + L.neben, b.y + 215, 3.5];
  else {
    // Der Schwarm schwebt zwischen Krake und Sog, nie so nah, dass ihn die Laterne nicht mehr trifft
    const a = Math.atan2(L.y - b.y, L.x - b.x) + Math.sin(L.t * 0.8) * 0.45;
    [zx, zy, eil] = [b.x + Math.cos(a) * 700, b.y - 40 + Math.sin(a) * 360, 2.2];
  }
  if (L.ende) {
    const v = 620;
    zx = w.x + Math.cos(L.seite) * v;
    zy = w.y + (art === 'krebs' ? v : Math.sin(L.seite) * v);
  }
  const k = Math.min(1, dt * eil);
  const [x, y] = [w.x, w.y];
  w.x += (zx - w.x) * k;
  w.y += (zy - w.y) * k;
  w.vx = (w.x - x) / dt;
  w.vy = (w.y - y) / dt;
  if (Math.abs(b.x - w.x) > 60) w.blick = Math.sign(L.ende ? w.x - b.x : b.x - w.x);
}
const gruppen = (G, D) =>
  G.stufe >= 4
    ? D.folge
    : D.folge
        .flat()
        .filter((s) => !s.viele)
        .map((s) => [s]);

export const GROSS = {
  gefahr: true,
  auftrag: true,
  gross: true,
  start(G, L, D, karte) {
    const E = EREIGNISSE[D.art];
    const b = G.boot;
    // Wie die Crew beginnt, so geht sie das Ereignis zu Ende, auch wenn jemand geht oder kommt
    const runde = () => gruppen(G, E).map((g) => g.map((s) => ({ k: s.k, st: s.st, n: 0 })));
    L.folge = [...runde(), ...runde()];
    Object.assign(L, { gruppe: 0, wut: 0, kette: false, ende: 0, getroffen: 0, gezaehlt: 0, luft: 0 });
    L.seite = karte.frei(b.x + 800, b.y) > karte.frei(b.x - 800, b.y) ? 0.2 : Math.PI - 0.2;
    L.neben = Math.cos(L.seite) * 520;
    // Seitlich, damit Sog und Schwarm im Bild bleiben
    const v = [0, 0.5, -0.5, Math.PI, Math.PI - 0.5, Math.PI + 0.5]
      .map((a) => ({ x: b.x + Math.cos(a) * 620, y: b.y + Math.sin(a) * 430 }))
      .sort((p, q) => karte.frei(q.x, q.y) - karte.frei(p.x, p.y))[0];
    Object.assign(L, v);
    const von = { jaeger: [Math.cos(L.seite) * 1500, 0], krebs: [L.neben, 1100], strudel: [v.x - b.x, v.y - b.y] }[D.art];
    L.wesen = neuesWesen(G, D.art === 'strudel' ? 'schwarm' : D.art, b.x + von[0], b.y + von[1], { eigen: true }).id;
    G.stoss.munition = 3;
    melde(G, 'grossruf', { x: b.x + von[0], y: b.y + von[1] });
    melde(G, 'warnung', { art: 'gross' });
    G.meldung = { text: E.titel, bis: G.zeit + 3, art: 'gefahr' };
  },
  schritt(G, L, D, _karte, dt) {
    const E = EREIGNISSE[D.art];
    const w = G.wesen.find((q) => q.id === L.wesen);
    if (!w) return true;
    bewege(G, L, D.art, w, dt);
    if (L.ende) {
      L.ende += dt;
      G.auftrag = null;
      if (L.ende < 3) return false;
      G.wesen = G.wesen.filter((q) => q !== w);
      return true;
    }
    if (D.art === 'krebs' && L.t > 2.5) G.schub = 0.12;
    if (D.art === 'strudel') {
      const d = Math.max(1, entfernung(G, L.x, L.y));
      const s = d > 430 ? 34 + L.wut * 30 : 0;
      G.sog = { x: ((L.x - G.boot.x) / d) * s, y: ((L.y - G.boot.y) / d) * s };
      G.strudel = { x: L.x, y: L.y, n: L.wut };
    }
    // Erst sehen, was los ist, dann handeln
    if (L.t < 3 || L.t < L.luft) return false;
    if (!L.kette) {
      L.kette = true;
      if (D.art === 'krebs') melde(G, 'griff', { x: w.x, y: w.y });
      starteKette(G, E.kette);
    }
    const alle = E.folge.flat();
    const jetzt = L.folge[L.gruppe];
    for (const s of jetzt) {
      if (s.n >= 1) continue;
      s.n = Math.min(1, alle.find((q) => q.k === s.k && q.st === s.st).tun(G, L, dt, w, s.n));
      if (s.n < 1) continue;
      if (s.k === 'blend') w.geblendet = true;
      if (s.k === 'stoss') w.auf = true;
      if (s.k === 'breit') w.lichtscheu = true;
      melde(G, 'antwort', { x: w.x, y: w.y });
      L.wut = Math.max(0, L.wut - 0.5);
    }
    const offen = jetzt.filter((s) => s.n < 1);
    if (!offen.length) {
      L.gruppe++;
      L.getroffen = 0;
      L.gezaehlt = w.getroffen ?? 0;
      G.stoss.munition = 3;
      if (L.gruppe === L.folge.length / 2) {
        // Zweiter Anlauf: kurz Luft, dann kommt es von der anderen Seite
        L.luft = L.t + 3;
        L.wut = 0;
        w.geblendet = w.auf = w.lichtscheu = false;
        L.seite = Math.PI - L.seite;
        L.neben = -L.neben;
        G.auftrag = null;
        G.meldung = { text: E.nochmal, bis: G.zeit + 3, art: 'gefahr' };
        melde(G, 'grossruf', { x: w.x, y: w.y });
        return false;
      }
    }
    if (L.gruppe >= L.folge.length || L.t > SPAETESTENS) {
      L.ende = dt;
      G.auftrag = null;
      w.zust = 'flucht';
      w.t = 0;
      G.meldung = { text: E.fertig, bis: G.zeit + 3.5, art: 'gut' };
      melde(G, 'flucht', { x: w.x, y: w.y });
      melde(G, 'geschafft');
      return false;
    }
    if (!offen.length) return false;
    zorn(G, L, D, E, w, dt);
    const satz = (s) => alle.find((q) => q.k === s.k && q.st === s.st).text;
    const schritte = L.folge.flat();
    // Wer sich versteckt, soll nirgends hin
    const ziel = D.art === 'jaeger' ? {} : fluchtpunkt(G, w);
    G.auftrag = {
      was: 'gross',
      art: D.art,
      st: offen[0].st,
      text: offen.length > 1 ? E.titel : `${NAME[offen[0].st]}: ${satz(offen[0])}`,
      wozu: offen.length > 1 ? `Zusammen: ${offen.map((s) => NAME[s.st]).join(', ')}` : E.wozu,
      offen: Object.fromEntries(offen.map((s) => [s.st, { k: s.k, text: satz(s) }])),
      ort: { x: w.x, y: w.y },
      fortschritt: schritte.reduce((a, s) => a + s.n, 0) / schritte.length,
      ...ziel,
    };
    return false;
  },
};
const fluchtpunkt = (G, w) => {
  const a = weg(G, w);
  return { x: G.boot.x + Math.cos(a) * 700, y: G.boot.y + Math.sin(a) * 700 };
};
/** Bleibt ein Schritt liegen, schlägt das Ereignis zu. Beim Jäger zählt, wie auffällig die Krake ist. */
function zorn(G, L, D, E, w, dt) {
  const milde = (G.stufe <= 3 ? 0.62 : 1) * (G.hilfe ? 0.6 : 1);
  let eil = 1;
  if (D.art === 'jaeger' && ['schmal', 'drossel', 'still'].includes(L.folge[L.gruppe][0].k))
    eil =
      0.35 +
      (G.licht.breite > 0.5 ? 0.5 : 0) +
      (leistung(G, 'licht') > 1.5 ? 0.35 : 0) +
      (G.laerm > 0.5 ? 0.4 : 0) +
      (beleuchtet(G, w.x, w.y, 60) ? 0.6 : 0);
  const vor = L.wut;
  L.wut += (dt / E.wut) * eil * milde;
  if (vor < 0.8 && L.wut >= 0.8) melde(G, 'angriff', { x: w.x, y: w.y, w: weg(G, w) });
  w.zust = L.wut > 0.8 ? 'anzeige' : 'wach';
  if (L.wut < 1) return;
  if (G.tinte) {
    // Tinte verschafft hier nur Luft
    G.tinte = false;
    L.wut = 0.1;
    melde(G, 'tintenwolke', { x: w.x, y: w.y });
    G.meldung = { text: 'Tinte! Kurz Luft holen', bis: G.zeit + 2.5, art: 'gut' };
    return;
  }
  L.wut = 0;
  const getroffen = schaden(G, W.gross.schaden, 'gross', { x: (w.x + G.boot.x) / 2, y: (w.y + G.boot.y) / 2 });
  if (getroffen && G.stufe >= 4 && D.art !== 'strudel') leckAuf(G);
  G.meldung = { text: E.schlag, bis: G.zeit + 2.5, art: 'gefahr' };
}
