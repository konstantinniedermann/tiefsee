// Grossereignisse, Folgeketten und Regie.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotCrew } from '../bots/bot.js';
import { ansicht } from '../spiel/ansicht.js';
import { starteKette } from '../spiel/kette.js';
import { PFLEGE } from '../spiel/pflege.js';
import { neueRegie } from '../spiel/regie.js';
import { karteVon, neuesSpiel, oeffneHafen, schritt, setzeBots, setzeLevel, sichere, starte, zumFeuer } from '../spiel/spiel.js';

function los(level, n, saat = 1) {
  const G = neuesSpiel({ saat, reise: { level, ausbau: [], material: 0, zweiter: false } });
  setzeLevel(G, level);
  setzeBots(G, n);
  starte(G, level);
  G.szene = null;
  return G;
}
const lauf = (G, s, crew = null) => {
  for (let i = 0; i < s * 30; i++) {
    crew?.takt(G);
    schritt(G);
  }
};
/** Stellt die Krake direkt vor das Grossereignis */
function davor(G) {
  const karte = karteVon(G.level);
  const nr = karte.D.lagen.findIndex((l) => l.typ === 'gross');
  const p = karte.wegPunkt(karte.stelle(karte.D.lagen[nr].bei) - 40);
  Object.assign(G.boot, { x: p.x, y: p.y });
  G.s = karte.stelle(karte.D.lagen[nr].bei) + 1;
  for (const L of G.lagen) L.z = L.i === nr ? 'wartet' : 'fertig';
  G.wesen = [];
  return G.lagen[nr];
}
test('jedes Grossereignis lässt sich zu zweit und zu zehnt überstehen und hinterlässt seine Kette', () => {
  for (const { level, kette } of [
    { level: 2, kette: 'kelp' },
    { level: 3, kette: 'infekt' },
    { level: 4, kette: 'trueb' },
  ])
    for (const n of [2, 3, 9]) {
      const G = los(level, n);
      const L = davor(G);
      const crew = new BotCrew(level);
      const stationen = new Set();
      let gesehen = null;
      let t = 0;
      for (; t < 130 && L.z !== 'fertig'; t += 1 / 30) {
        crew.takt(G);
        schritt(G);
        const offen = Object.keys(G.auftrag?.offen ?? {});
        if (n <= 3) assert.ok(offen.length <= 1, 'kleine Crews tun eins nach dem anderen');
        for (const st of offen) stationen.add(st);
        gesehen ??= G.kette?.art;
      }
      assert.equal(L.z, 'fertig');
      assert.ok(t < 110, `Level ${level} zu ${n}: ${t.toFixed(0)} s`);
      assert.equal(gesehen, kette);
      assert.ok(stationen.size >= 3, `${[...stationen]}`);
      assert.ok(G.huelle > 0.3, `Hülle ${G.huelle}`);
      assert.ok(!G.wesen.some((w) => w.eigen));
    }
});
test('tut niemand etwas, schlägt es zu, hört aber von selbst auf', () => {
  for (const level of [2, 3, 4]) {
    const G = los(level, 2);
    const L = davor(G);
    for (const f of Object.values(G.figuren)) Object.assign(f, { bot: false, platz: null });
    let huelle = 1;
    for (let i = 0; i < 150 * 30 && L.z !== 'fertig'; i++) {
      schritt(G);
      huelle = Math.min(huelle, G.huelle);
    }
    assert.equal(L.z, 'fertig');
    assert.ok(huelle < 1);
  }
});
test('jede Folgekette wird ohne Pflege schlimmer und lässt sich in jeder Stufe stoppen', () => {
  const heile = {
    kelp: (G) => delete G.jobs.algen,
    infekt: (G) => {
      G.lecks = [null, null, null];
      G.wunden = [null, null, null];
      G.pflege.viecher = 0;
    },
    trueb: (G) => (G.algen = 0),
  };
  for (const { level, art } of [
    { level: 2, art: 'kelp' },
    { level: 3, art: 'infekt' },
    { level: 4, art: 'trueb' },
  ])
    for (const stufe of [0, 1, 2]) {
      const G = los(level, 2);
      for (const f of Object.values(G.figuren)) Object.assign(f, { bot: false, platz: null });
      G.lagen = [];
      G.wesen = [];
      G.pflege.in = 9999;
      starteKette(G, art);
      // Zuhalten schliesst die Wunde, genäht ist sie damit noch nicht
      if (art === 'infekt') {
        G.lecks = [null, null, null];
        G.wunden[0] = { seit: G.zeit, entzuendet: false, tief: true };
      }
      for (let i = 0; i < 120 * 30 && G.kette.stufe < stufe; i++) {
        G.boe = null;
        G.regie = neueRegie();
        schritt(G);
      }
      assert.equal(G.kette?.stufe, stufe, `${art} Stufe ${stufe}`);
      assert.ok(G.huelle > 0.5, 'die Kette allein bringt die Krake nicht zu Fall');
      heile[art](G);
      lauf(G, 1);
      assert.ok(G.kette.ende, `${art} in Stufe ${stufe} gestoppt`);
      lauf(G, 6);
      assert.equal(G.kette, null);
    }
});
test('eine Kette endet spätestens im Hafen', () => {
  const G = los(2, 3);
  starteKette(G, 'kelp');
  oeffneHafen(G);
  starte(G, 3);
  assert.equal(G.kette, null);
});
test('nie länger als 30 Sekunden ohne Ereignis, Aufgabe oder Auftrag', () => {
  for (const level of [2, 3, 4])
    for (const n of [2, 4, 9]) {
      const G = los(level, n, 5);
      const crew = new BotCrew(5);
      let ruhig = 0;
      let max = 0;
      while (G.phase === 'level' && G.zeit < 1300) {
        crew.takt(G);
        schritt(G);
        const los = G.gefahr || G.auftrag || G.boe || G.lecks.some(Boolean) || Object.keys(PFLEGE).some((k) => G.jobs[k]);
        ruhig = los ? 0 : ruhig + 1 / 30;
        max = Math.max(max, ruhig);
      }
      assert.ok(max <= 30, `Level ${level} zu ${n}: ${max.toFixed(0)} s`);
    }
});
test('geht es der Krake schlecht, wartet die Regie', () => {
  const G = los(3, 3);
  G.lagen = [];
  G.wesen = [];
  G.pflege.in = 9999;
  for (let i = 0; i < 60 * 30; i++) {
    G.huelle = 0.3;
    schritt(G);
  }
  assert.ok(!G.ereignisse.some((e) => e.typ === 'regie'));
  G.huelle = 1;
  lauf(G, 5);
  assert.ok(G.ereignisse.some((e) => e.typ === 'regie'));
});
test('das Handy sagt jeder Station, was sie jetzt tun soll', () => {
  const G = los(3, 4);
  davor(G);
  lauf(G, 5, new BotCrew(1));
  const saetze = Object.keys(G.figuren).map((id) => ansicht(G, id).hinweis?.text);
  assert.ok(saetze.every(Boolean));
  assert.ok(Object.keys(G.auftrag.offen).length >= 2);
});
test('zurück am Leuchtfeuer ist alles frisch, und gezähltes Material liegt nicht nochmals da', () => {
  const G = los(4, 3);
  G.funde = [
    { id: 'm1', art: 'material', x: 0, y: 0 },
    { id: 'm2', art: 'material', x: 9, y: 0 },
  ];
  sichere(G);
  starteKette(G, 'trueb');
  G.funde.shift();
  G.genommen.push('m1');
  Object.assign(G, { notWeg: true, strudel: { x: 0, y: 0, n: 1 }, stau: { s: 9000, t: 20, bis: 0 } });
  zumFeuer(G);
  assert.ok(!G.kette && !G.strudel && !G.notWeg);
  assert.deepEqual([G.stau.s, G.stau.t], [G.s, 0]);
  assert.deepEqual(
    G.funde.map((f) => f.id),
    ['m2'],
  );
});
test('eine halb geputzte Linse bleibt eine Aufgabe, solange die Kette läuft', () => {
  const G = los(4, 2);
  Object.assign(G, { lagen: [], wesen: [] });
  starteKette(G, 'trueb');
  G.algen = 0.3;
  lauf(G, 2);
  assert.ok(G.kette && G.jobs.fenster);
  G.algen = 0.02;
  lauf(G, 1);
  assert.ok(G.kette.ende && !G.jobs.fenster);
});
