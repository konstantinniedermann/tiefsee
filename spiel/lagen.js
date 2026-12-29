// Lagen: was auf dem Weg geschieht. Die Levels beschreiben sie als Daten, hier steht, wie jede Art abläuft.
import { beleuchtet, entfernung, laterne, loslassen, schaden } from './boot.js';
import { anwesend, besetzt, stationVon } from './crew.js';
import { EINSTIEG, freierPunkt } from './einstieg.js';
import { GROSS } from './gross.js';
import { klemme, melde, winkelDiff } from './hilfen.js';
import { leckAuf } from './jobs.js';
import { feindlich, neuesWesen, rufeRammer } from './wesen.js';

/** Hinweis am Fernseher, der eine Station hervorhebt */
export const LEHREN = {
  tausch: { st: null, text: 'Jemand gähnt', wozu: 'Wer lange dasselbe tut, wird müde. Wechselt!' },
  stoss: {
    st: 'arm',
    text: 'Tentakel: Ziel darauf, halt Stoss!',
    wozu: 'Es ist erschrocken, nicht böse. Schall schickt es heim',
  },
};
const LEHRDAUER = 70;

const fund = (G, art, x, y, mehr = {}) => {
  const f = { id: `a${++G.laufNr}`, art, x: Math.round(x), y: Math.round(y), ...mehr };
  G.funde.push(f);
  return f.id;
};
const weg = (G, id) => {
  G.funde = G.funde.filter((f) => f.id !== id);
  for (const a of G.arme) if (a.id === id) loslassen(G, a);
};
/** Bei einem Auftrag hält sich die Krake am Grund fest, damit niemand dauernd gegensteuern muss */
const anker = (G, dt) => {
  const { x, y } = G.auftrag;
  const d = entfernung(G, x, y);
  if (d < 420 || d > 1500) return;
  const v = Math.min(60, (d - 420) * 0.3) * dt;
  G.boot.x += ((x - G.boot.x) / d) * v;
  G.boot.y += ((y - G.boot.y) / d) * v;
};
const gehalten = (G, id) => G.arme.some((a) => a.phase === 'halten' && a.id === id);

/** @type {Record<string, {start: Function, schritt: Function, gefahr?: boolean, auftrag?: boolean, gross?: boolean}>} */
export const ARTEN = {
  einstieg: EINSTIEG,
  gross: GROSS,
  lehre: {
    start(G, L, D, karte) {
      const m = LEHREN[D.was];
      G.auftrag = { ...m, was: D.was };
      if (D.was === 'tausch') {
        // Menschen lernen es selbst, darum gähnt wenn möglich ein Mensch
        const f = anwesend(G)
          .filter((q) => stationVon(q.platz))
          .sort((a, b) => Number(a.bot) - Number(b.bot) || b.muede[stationVon(b.platz)] - a.muede[stationVon(a.platz)])[0];
        if (f) {
          f.muede[stationVon(f.platz)] = 135;
          L.wer = f.id;
          L.platz = f.platz;
          Object.assign(G.auftrag, { wer: f.id, text: `${f.name} gähnt` });
          melde(G, 'gaehnen', { hut: f.hut });
        }
      }
      if (D.was === 'stoss') {
        G.stoss.munition = 3;
        rufeRammer(G, karte, 1, true);
      }
    },
    schritt(G, L, D) {
      G.lehre = true;
      let ok = false;
      if (D.was === 'tausch') ok = L.t > 4 && G.figuren[L.wer]?.platz !== L.platz;
      if (D.was === 'stoss') ok = L.t > 1 && !G.wesen.some(feindlich);
      if (ok) melde(G, 'gelernt', { was: D.was });
      else if (L.t < LEHRDAUER) return false;
      if (D.was === 'stoss')
        for (const w of G.wesen)
          if (w.neugierig && feindlich(w))
            Object.assign(w, { zust: 'flucht', t: 0, fluchtW: Math.atan2(w.y - G.boot.y, w.x - G.boot.x) });
      G.auftrag = null;
      return true;
    },
  },
  rammer: {
    gefahr: true,
    start(G, _L, D, karte) {
      const n = (D.anzahl ?? 1) + (G.stufe >= 8 ? 1 : 0) - (G.hilfe ? 1 : 0);
      rufeRammer(G, karte, Math.max(1, G.stufe <= 3 ? Math.min(1, n) : n));
      G.meldung = { text: D.text ?? 'Es ist wach!', bis: G.zeit + 4, art: 'gefahr' };
    },
    schritt: (G, L) => L.t > 1 && !G.wesen.some(feindlich),
  },
  leck: {
    gefahr: true,
    start(G, _L, D) {
      melde(G, 'warnung', { art: 'leck' });
      G.meldung = { text: D.text ?? 'Es knackt …', bis: G.zeit + 3, art: 'gefahr' };
    },
    schritt(G, L, D) {
      if (L.t < 2) return false;
      if (!L.auf) {
        L.auf = true;
        for (let i = 0; i < (D.n ?? 1) + (G.stufe >= 8 ? 1 : 0); i++) leckAuf(G);
      }
      return true;
    },
  },
  text: {
    start(G, _L, D) {
      G.meldung = { text: D.text, bis: G.zeit + 4, art: 'ruhig' };
    },
    schritt: () => true,
  },
  holen: {
    auftrag: true,
    start(G, L, D, karte) {
      const [x, y] = karte.knoten[D.bei];
      L.id = fund(G, D.art, x + (D.dx ?? 0), y + (D.dy ?? 0));
      G.auftrag = { st: 'arm', text: D.text, was: 'holen', x: x + (D.dx ?? 0), y: y + (D.dy ?? 0) };
    },
    schritt(G, L, D) {
      if (entfernung(G, G.auftrag?.x ?? 0, G.auftrag?.y ?? 0) < 900) G.schub = 0.55;
      if (!G.genommen.includes(L.id)) return false;
      G.fracht = D.art;
      G.meldung = { text: D.fertig, bis: G.zeit + 4, art: 'gut' };
      G.auftrag = null;
      melde(G, 'geschafft');
      return true;
    },
  },
  befreien: {
    auftrag: true,
    start(G, L, D, karte) {
      const [x, y] = karte.knoten[D.bei];
      const n = G.stufe <= 3 ? 3 : G.stufe <= 7 ? 4 : 6;
      L.wesen = neuesWesen(G, 'gross', x + D.dx, y + D.dy, { zust: 'fest', gesamt: n }).id;
      L.ranken = Array.from({ length: n }, (_, i) => {
        const w = Math.PI + (i / (n - 1) - 0.5) * 2.4;
        return fund(G, 'ranke', x + D.dx + Math.cos(w) * 330, y + D.dy + Math.sin(w) * 300, { haltbar: true });
      });
      L.zug = 0;
      L.ruhe = 0;
      G.auftrag = { st: 'licht', text: D.text, was: 'befreien', x: x + D.dx - 300, y: y + D.dy };
      melde(G, 'grossruf', { x, y });
    },
    schritt(G, L, D, _karte, dt) {
      if (entfernung(G, G.auftrag.x, G.auftrag.y) < 900) G.schub = 0.45;
      const da = G.funde.filter((f) => L.ranken.includes(f.id));
      if (!da.length) {
        const w = G.wesen.find((q) => q.id === L.wesen);
        if (w) w.zust = 'frei';
        G.meldung = { text: D.fertig, bis: G.zeit + 5, art: 'gut' };
        G.auftrag = null;
        melde(G, 'grossfrei');
        melde(G, 'geschafft');
        return true;
      }
      // Die mittlere der übrigen Ranken ist an der Reihe: Ordnung wechselt je Ranke
      const richtig = da[(da.length * 2 + 1) % da.length];
      for (const f of da) f.richtig = f === richtig;
      G.auftrag.fortschritt = 1 - da.length / L.ranken.length;
      anker(G, dt);
      // Der Auftrag wandert zur Station, die gerade gebraucht wird
      if (beleuchtet(G, richtig.x, richtig.y, 60))
        Object.assign(G.auftrag, { st: 'arm', text: 'Tentakel: Zieh an der hellen Ranke!' });
      else Object.assign(G.auftrag, { st: 'licht', text: D.text });
      if (gehalten(G, richtig.id)) {
        const ruhig = Math.hypot(G.boot.vx, G.boot.vy) < 90;
        const hell = beleuchtet(G, richtig.x, richtig.y, 60);
        L.zug += (dt / 2.4) * (ruhig ? 1 : 0.4) * (hell ? 1 : 0.35);
        richtig.zug = klemme(L.zug, 0, 1);
        if (L.zug >= 1) {
          L.zug = 0;
          weg(G, richtig.id);
          melde(G, 'ranke', { x: richtig.x, y: richtig.y });
        }
      } else L.zug = Math.max(0, L.zug - dt * 0.3);
      for (const f of da) {
        if (f === richtig || !gehalten(G, f.id)) continue;
        L.ruhe += dt;
        if (L.ruhe > 0.7) {
          L.ruhe = 0;
          for (const a of G.arme) if (a.id === f.id) loslassen(G, a, true);
          G.laermStoss = 0.4;
          G.meldung = { text: 'Falsche Ranke!', bis: G.zeit + 2, art: 'gefahr' };
          melde(G, 'grossruf', {});
        }
      }
      return false;
    },
  },
  bergen: {
    auftrag: true,
    start(G, L, D, karte) {
      const [x, y] = karte.knoten[D.bei];
      const n = G.stufe >= 8 ? 4 : 3;
      L.kisten = Array.from({ length: n }, (_, i) =>
        fund(G, D.art ?? 'fracht', x + D.dx + (i - (n - 1) / 2) * 190, y + D.dy + (i % 2) * 50, { haltbar: true }),
      );
      L.zug = {};
      G.auftrag = { st: 'arm', text: D.text, was: 'bergen', x: x + D.dx, y: y + D.dy - 330 };
    },
    schritt(G, L, D, _karte, dt) {
      if (entfernung(G, G.auftrag.x, G.auftrag.y) < 900) G.schub = 0.6;
      const da = G.funde.filter((f) => L.kisten.includes(f.id));
      G.auftrag.fortschritt = 1 - da.length / L.kisten.length;
      anker(G, dt);
      for (const f of da) {
        if (!gehalten(G, f.id)) continue;
        L.zug[f.id] = (L.zug[f.id] ?? 0) + (dt / 3.2) * (beleuchtet(G, f.x, f.y, 60) ? 1 : 0.35);
        f.zug = klemme(L.zug[f.id], 0, 1);
        if (L.zug[f.id] >= 1) {
          weg(G, f.id);
          G.genommen.push(f.id);
          melde(G, 'fund', { art: f.art, x: f.x, y: f.y });
        }
      }
      if (da.length) return false;
      if (!D.art) G.fracht = 'fracht';
      G.meldung = { text: D.fertig, bis: G.zeit + 4, art: 'gut' };
      G.auftrag = null;
      melde(G, 'geschafft');
      return true;
    },
  },
  /** Fels versperrt den Weg: Das Licht zeigt ihn, der Arm zertrümmert ihn mit Schallstössen */
  riegel: {
    auftrag: true,
    start(G, L, D, karte) {
      const p = karte.wegPunkt(karte.stelle(D.bei) + 780);
      L.kraft = L.von = G.stufe <= 3 ? 2 : G.stufe <= 7 ? 3 : 5;
      L.id = fund(G, 'brocken', p.x, p.y, { fest: true, heil: 1, ort: karte.D.ort });
      L.stoesse = G.statistik.stoesse;
      // Genug Munition für alle Stösse, damit es am Zeigen und Zielen liegt
      G.stoss.munition = Math.max(Math.min(3, L.kraft), G.stoss.munition);
      const v = karte.wegPunkt(karte.stelle(D.bei));
      G.auftrag = { st: 'arm', text: D.text, was: 'riegel', x: v.x, y: v.y, ort: p };
    },
    schritt(G, L, D) {
      const f = G.funde.find((q) => q.id === L.id);
      if (!f) return true;
      const d = entfernung(G, f.x, f.y);
      const w = Math.atan2(f.y - G.boot.y, f.x - G.boot.x);
      if (d < 600) {
        const v = G.boot.vx * Math.cos(w) + G.boot.vy * Math.sin(w);
        G.boot.vx -= Math.cos(w) * (Math.max(0, v) + 6);
        G.boot.vy -= Math.sin(w) * (Math.max(0, v) + 6);
        // Niemand schwimmt durch den Fels
        if (d < 540) {
          G.boot.x -= Math.cos(w) * Math.min(10, 540 - d);
          G.boot.y -= Math.sin(w) * Math.min(10, 540 - d);
        }
      }
      // Sitzt niemand am Steuer, wartet die Krake vor dem Fels
      if (d < 950 && !besetzt(G, 'steuer')) G.liegt = true;
      // Drei Schritte: Der Fels ist da, das Licht zeigt die Risse, der Arm sprengt ihn
      const hell = beleuchtet(G, f.x, f.y, 90);
      L.nah ||= d < 1250;
      Object.assign(
        G.auftrag,
        hell
          ? {
              st: 'arm',
              text: D.text,
              wozu: L.kraft > 1 ? `Noch ${L.kraft} Schallstösse, dann bricht er` : 'Noch ein Schallstoss!',
            }
          : { st: 'licht', text: D.sperre ?? 'Ein Fels versperrt den Weg', wozu: 'Leuchtet ihn an: Das Licht zeigt seine Risse' },
        { hell },
      );
      if (!L.nah) Object.assign(G.auftrag, { st: 'steuer', wozu: 'Schwimmt näher heran' });
      if (G.statistik.stoesse > L.stoesse) {
        L.stoesse = G.statistik.stoesse;
        if (d < 1050 && Math.abs(winkelDiff(G.zielen.w, w)) < 0.45) {
          if (hell) {
            L.kraft--;
            melde(G, 'brocken', { x: f.x, y: f.y });
          } else G.meldung = { text: 'Zu dunkel zum Zielen!', bis: G.zeit + 3, art: 'gefahr' };
        }
      }
      f.heil = L.kraft / L.von;
      f.noch = L.kraft;
      f.gesehen ||= hell;
      G.auftrag.fortschritt = 1 - f.heil;
      if (L.kraft > 0 && L.t < 150) return false;
      weg(G, L.id);
      melde(G, 'ranke', { x: f.x, y: f.y });
      G.meldung = { text: D.fertig, bis: G.zeit + 4, art: 'gut' };
      G.auftrag = null;
      melde(G, 'geschafft');
      return true;
    },
  },
  /** Etwas Riesiges zieht vorbei: Alle müssen leise sein */
  stille: {
    gefahr: true,
    auftrag: true,
    start(G, L, D) {
      L.laut = 0;
      L.dauer = 16;
      const x = G.boot.x;
      const y = G.boot.y;
      G.auftrag = { st: 'maschine', text: D.text, was: 'stille', x, y };
      melde(G, 'grossruf', { x: x - 1200, y });
    },
    schritt(G, L, D, karte, dt) {
      // Zuerst Zeit zum Abdrehen, dann zählt der Lärm
      if (L.t > 5 && G.laerm > 0.5) L.laut += dt;
      G.schub = 0.35;
      G.schatten = { x: L.t / L.dauer };
      G.auftrag.fortschritt = klemme(L.t / L.dauer, 0, 1);
      const gehoert = L.laut > 2.5;
      if (L.t < L.dauer && !gehoert) return false;
      G.schatten = null;
      G.auftrag = null;
      G.meldung = gehoert
        ? { text: 'Es hat uns gehört!', bis: G.zeit + 4, art: 'gefahr' }
        : { text: D.fertig, bis: G.zeit + 4, art: 'gut' };
      if (gehoert) rufeRammer(G, karte, 1);
      else melde(G, 'geschafft');
      return true;
    },
  },
  flucht: {
    gefahr: true,
    start(G, L, D) {
      L.front = G.s - 900;
      G.meldung = { text: D.text, bis: G.zeit + 4, art: 'gefahr' };
      melde(G, 'warnung', { art: 'flucht' });
    },
    schritt(G, L, D, karte, dt) {
      const ende = karte.stelle(D.bis);
      G.flucht = { front: L.front, art: D.art };
      G.schub = D.hilfe ? 1.35 : 1.15;
      // Auch der Arm hat zu tun: Vor dem Boot treibt immer wieder etwas vorbei
      if (L.t > (L.wurf ?? 2)) {
        L.wurf = L.t + 7;
        const p = freierPunkt(G, karte, 620);
        fund(G, 'perle', p.x, p.y);
      }
      if (L.t > 3) L.front += (G.hilfe ? 70 : 95) * dt;
      if (L.front > G.s - 330) {
        L.front = G.s - 1000;
        schaden(G, 0.08, 'flucht', { x: G.boot.x - 200, y: G.boot.y - 200 });
        leckAuf(G);
      }
      if (G.s < ende - 200 && L.t < 90) return false;
      G.flucht = null;
      G.meldung = { text: D.fertig, bis: G.zeit + 4, art: 'gut' };
      melde(G, 'geschafft');
      return true;
    },
  },
  finale: {
    gefahr: true,
    auftrag: true,
    start(G, L, D, karte) {
      const [x, y] = karte.knoten[D.bei];
      L.x = x + D.dx;
      L.y = y + D.dy;
      L.wesen = neuesWesen(G, 'riese', L.x, L.y, { zust: 'schlaf', wach: 0 }).id;
      const paar = ['licht', 'maschine', 'steuer', 'arm'];
      L.folge = G.stufe <= 3 ? paar : G.stufe <= 7 ? [...paar, 'ping', 'arm'] : [...paar, 'ping', 'licht', 'maschine', 'arm'];
      L.nr = 0;
      L.n = 0;
      L.seit = 0;
      melde(G, 'grossruf', { x: L.x, y: L.y });
    },
    schritt(G, L, D, karte, dt) {
      const w = G.wesen.find((q) => q.id === L.wesen);
      const RUF = {
        licht: { st: 'licht', text: 'Licht: Leuchte ihm ins Auge!' },
        ping: { st: 'licht', text: 'Licht: Antworte mit einem Ruf!' },
        maschine: { st: 'maschine', text: 'Herz: Pump im Takt!' },
        steuer: { st: 'steuer', text: 'Steuer: Schwimm in den Ring!' },
        arm: { st: 'arm', text: 'Tentakel: Schallstoss ins Horn!' },
      };
      if (L.nr >= L.folge.length) {
        G.auftrag = null;
        G.halt = true;
        L.ende = (L.ende ?? 0) + dt;
        if (w) w.wach = Math.min(1, w.wach + dt / 5);
        G.gold = klemme(L.ende / 7, 0, 1);
        if (L.ende < 11) return false;
        return true;
      }
      const was = L.folge[L.nr];
      if (!L.ruf) {
        // Zwischen zwei Antworten kurz Luft holen
        L.seit += dt;
        if (L.seit < 2) return false;
        L.ruf = true;
        L.seit = 0;
        L.n = 0;
        L.pingN = G.ping?.n ?? 0;
        L.stoesse = G.statistik.stoesse;
        if (was === 'steuer') {
          const p = [0, 1, 2, 3, 4, 5]
            .map((i) => ({ x: L.x - 620 + (i % 3) * 260 - (i > 2 ? 200 : 0), y: L.y + (i % 2 ? 260 : -160) }))
            .filter((q) => karte.frei(q.x, q.y) > 380);
          p.sort((a, b) => entfernung(G, b.x, b.y) - entfernung(G, a.x, a.y));
          L.ring = p[0] ?? { x: G.boot.x - 200, y: G.boot.y };
        }
        if (was === 'maschine') G.strom.druck = Math.min(G.strom.druck, 0.5);
        if (was === 'arm') G.stoss.munition = Math.max(1, G.stoss.munition);
        melde(G, 'grossruf', { x: L.x, y: L.y });
      }
      G.auftrag = {
        ...RUF[was],
        was: `finale-${was}`,
        x: was === 'steuer' ? L.ring.x : L.x - 260,
        y: was === 'steuer' ? L.ring.y : L.y,
        fortschritt: L.nr / L.folge.length,
        ring: was === 'steuer' ? L.ring : null,
      };
      G.schub = 0.6;
      L.seit += dt;
      if (was === 'licht') L.n += beleuchtet(G, L.x - 150, L.y - 60, 120) ? dt / 1.5 : 0;
      if (was === 'ping') L.n = (G.ping?.n ?? 0) > L.pingN ? 1 : 0;
      if (was === 'maschine') L.n = G.strom.druck >= 0.9 ? 1 : 0;
      if (was === 'steuer') L.n += entfernung(G, L.ring.x, L.ring.y) < 200 ? dt / 1.2 : 0;
      if (was === 'arm') L.n = G.statistik.stoesse > L.stoesse ? 1 : 0;
      if (L.n >= 1 || L.seit > 50) {
        L.nr++;
        L.ruf = false;
        L.seit = 0;
        if (w) w.wach = (L.nr / L.folge.length) * 0.5;
        melde(G, 'antwort', { i: L.nr, x: laterne(G).x, y: laterne(G).y });
      }
      return false;
    },
  },
};

export function schrittLagen(G, karte, dt) {
  G.lehre = false;
  G.schub = 1;
  G.halt = false;
  G.liegt = false;
  G.auftragLaeuft = false;
  G.schatten = null;
  G.sog = null;
  G.strudel = null;
  const D = karte.D.lagen;
  let belegt = G.lagen.some((L) => L.z === 'laeuft');
  for (const L of G.lagen) {
    const d = D[L.i];
    const art = ARTEN[d.typ];
    if (L.z === 'wartet') {
      if (belegt || (art.gefahr && (G.gefahr || G.zeit - G.gefahrBis < 8)) || G.s < karte.stelle(d.bei) - (d.vor ?? 0)) continue;
      L.z = 'laeuft';
      L.t = 0;
      art.start(G, L, d, karte);
      belegt = true;
    }
    if (L.z !== 'laeuft') continue;
    L.t += dt;
    if (art.auftrag) G.auftragLaeuft = true;
    if (art.schritt(G, L, d, karte, dt)) {
      L.z = 'fertig';
      belegt = false;
    }
  }
  const laufend = G.lagen.some((L) => L.z === 'laeuft' && ARTEN[D[L.i].typ].gefahr);
  const vorher = G.gefahr;
  G.gefahr = !G.lehre && (laufend || G.wesen.some(feindlich));
  if (vorher && !G.gefahr) {
    G.gefahrBis = G.zeit;
    melde(G, 'ruhe');
  }
  if (G.gefahr) G.gefahrZeit += dt;
}

/** Nächstes grosses Ziel: Auftrag, Leuchtfeuer oder Hafen. Dorthin zeigt der Pfeil am Steuer. */
export function ziel(G, karte) {
  const D = karte.D;
  if (G.auftrag?.was === 'ziel') {
    const l = D.lagen.find((q) => q.typ === 'holen');
    const [x, y] = karte.knoten[l.bei];
    return { x, y, art: 'auftrag', name: l.wohin };
  }
  if (G.auftrag?.was === 'riegel') return { ...G.auftrag.ort, art: 'auftrag', name: 'Fels' };
  if (G.auftrag?.x !== undefined) {
    const L = G.lagen.find((q) => q.z === 'laeuft' && ARTEN[D.lagen[q.i].typ].auftrag);
    return {
      x: G.auftrag.x,
      y: G.auftrag.y,
      art: 'auftrag',
      name: G.auftrag.was === 'gross' ? 'Weg hier' : (D.lagen[L?.i]?.wohin ?? 'Auftrag'),
    };
  }
  const punkte = [
    ...D.feuer.map((k) => ({ k, art: 'feuer', name: 'Leuchtfeuer' })),
    ...D.lagen
      .filter((l) => ARTEN[l.typ].auftrag && !ARTEN[l.typ].gross)
      .map((l) => ({ k: l.bei, art: 'auftrag', name: l.wohin ?? 'Auftrag' })),
    { k: D.weg.at(-1), art: 'hafen', name: D.nr < 4 ? 'Hafen' : 'Der Schlafende' },
  ]
    .map((q) => ({ ...q, s: karte.stelle(q.k) }))
    .filter((q) => q.s > G.s + (q.art === 'hafen' ? -1e9 : 60))
    .sort((a, b) => a.s - b.s);
  const [x, y] = karte.knoten[punkte[0].k];
  return { x, y, art: punkte[0].art, name: punkte[0].name };
}
/** Bis hierher lässt sich der Weg im Moment zurücklegen: offene Aufträge halten den Fortschritt fest */
export function sperre(G, karte) {
  const offen = G.lagen.filter(
    (L) => L.z !== 'fertig' && (ARTEN[karte.D.lagen[L.i].typ].auftrag || ['lehre', 'einstieg'].includes(karte.D.lagen[L.i].typ)),
  );
  return Math.min(karte.laenge, ...offen.map((L) => karte.stelle(karte.D.lagen[L.i].bei) + 500));
}
