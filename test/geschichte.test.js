// Der rote Faden und das gemeinsame Einbauen im Hafen.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotCrew } from '../bots/bot.js';
import { ansicht, hauptsache } from '../spiel/ansicht.js';
import { AUSBAU_IDS } from '../spiel/ausbau.js';
import { BAU, JE } from '../spiel/bauen.js';
import { GANZ_UNTEN, KAPITEL, szenenteil } from '../spiel/geschichte.js';
import { beitreten, handle, karteVon, neuesSpiel, oeffneHafen, schritt, setzeBots, starte } from '../spiel/spiel.js';

const lauf = (G, s, tu = () => {}) => {
  for (let i = 0; i < s * 30; i++) {
    tu();
    schritt(G);
  }
};
const reise = (level) => ({ level, ausbau: [], material: 0, zweiter: false });

test('jedes Level beginnt mit seinem Film, und erst wenn alle weiter wollen, ist er vorbei', () => {
  for (const nr of [1, 2, 3, 4]) {
    const G = neuesSpiel({ saat: 1, reise: reise(nr), geschichte: true });
    beitreten(G, 'p0', { name: 'A' });
    beitreten(G, 'p1', { name: 'B' });
    setzeBots(G, 2);
    starte(G, nr);
    const x = G.boot.x;
    assert.equal(ansicht(G, 'p0').phase, 'szene');
    handle(G, 'p0', { a: 'weiter' });
    lauf(G, 0.2);
    assert.ok(G.szene, 'eine Person allein überspringt nichts');
    assert.equal(ansicht(G, 'p0').szene.fehlen, 1);
    handle(G, 'p1', { a: 'weiter' });
    lauf(G, 0.2);
    assert.equal(G.szene, null);
    assert.equal(ansicht(G, 'p0').phase, 'level');
    assert.ok(Math.abs(G.boot.x - x) < 5, 'die Fahrt hat gewartet');
  }
});
test('das Buch dauert höchstens gut 3 Minuten und stellt alle vor, die Filme im Hafen 15 bis 25 Sekunden', () => {
  for (const nr of [1, 2, 3, 4])
    for (const n of [1, 4, 9]) {
      const G = neuesSpiel({ saat: 1, reise: reise(nr), geschichte: true });
      setzeBots(G, n);
      beitreten(G, 'p0', { name: 'A' });
      starte(G, nr);
      assert.equal(G.szene.wer[0], 'p0', 'Menschen zuerst');
      assert.equal(G.szene.wer.length, Object.keys(G.figuren).length);
      const teile = new Set();
      let t = 0;
      for (; G.szene && t < 240; t += 1 / 30) {
        teile.add(szenenteil(G).k);
        schritt(G);
      }
      assert.ok(nr === 1 ? t >= 150 && t <= 195 : t >= 15 && t <= 25, `Level ${nr} zu ${n + 1}: ${t.toFixed(0)} s`);
      assert.equal(teile.size, KAPITEL[nr - 1].teile.length);
    }
});
test('eine Seite dauert so lange wie ihre Aufnahme, und das letzte Bild geht ohne Sprung ins Spiel über', () => {
  const G = neuesSpiel({ saat: 1, reise: reise(1), geschichte: true });
  setzeBots(G, 8);
  G.stimme = { ort: 30 };
  starte(G, 1);
  // Lädt eine Aufnahme erst später fertig, springt der laufende Film nicht
  G.stimme = { ort: 5 };
  lauf(G, 5);
  assert.equal(szenenteil(G).k, 'ort');
  assert.ok(szenenteil(G).d > 30 && szenenteil(G).d < 33);
  let vorher = null;
  for (let i = 0; G.szene && i < 9000; i++) {
    vorher = { x: G.boot.x, plaetze: Object.values(G.figuren).map((f) => [f.x, f.y]) };
    schritt(G);
  }
  assert.equal(G.szene, null);
  assert.ok(G.boot.x > 40 && G.boot.x < 200, `${G.boot.x}`);
  lauf(G, 0.1);
  assert.ok(Math.abs(G.boot.x - vorher.x) < 6);
  assert.ok(Object.values(G.figuren).every((f) => !f.lauf));
  assert.deepEqual(
    Object.values(G.figuren).map((f) => [f.x, f.y]),
    vorher.plaetze,
  );
});
test('die Pause hält Buch und Fahrt an und geht danach genau dort weiter', () => {
  const G = neuesSpiel({ saat: 1, reise: reise(1), geschichte: true });
  beitreten(G, 'p0', { name: 'A' });
  setzeBots(G, 3);
  starte(G, 1);
  lauf(G, 6);
  const t = G.szene.t;
  G.angehalten = true;
  lauf(G, 10);
  assert.equal(G.szene.t, t);
  assert.equal(ansicht(G, 'p0').phase, 'pause');
  G.angehalten = false;
  lauf(G, 1);
  assert.ok(Math.abs(G.szene.t - t - 1) < 0.05);
  assert.equal(ansicht(G, 'p0').phase, 'szene');
});
test('was man zum ersten Mal trifft, wird einmal erklärt, nie in Gefahr oder neben einem Auftrag', () => {
  const texte = [];
  for (const nr of [1, 2, 3]) {
    const G = neuesSpiel({ saat: 2, reise: reise(nr) });
    setzeBots(G, 4);
    starte(G, nr);
    const crew = new BotCrew(2);
    let alt = null;
    while (G.phase === 'level' && G.levelZeit < 900) {
      crew.takt(G);
      schritt(G);
      const b = G.begegnung;
      // Früh unterbrochene dürfen wiederkommen, gelesene nicht
      if (alt && b !== alt && G.zeit - alt.von >= 4.5) texte.push([nr, alt.text]);
      alt = b;
      const h = hauptsache(G).haupt;
      if (h?.art === 'begegnung') assert.ok(!G.gefahr && !G.auftrag);
    }
    const hier = texte.filter((q) => q[0] === nr).map((q) => q[1]);
    assert.equal(new Set(hier).size, hier.length, `doppelt in Level ${nr}: ${hier}`);
  }
  for (const wort of [/Quallen/, /schläft/, /Strömung/, /tief/])
    assert.ok(
      texte.some((q) => wort.test(q[1])),
      String(wort),
    );
});
test('jeder Ausbau hat zwei verschiedene Handgriffe', () => {
  assert.deepEqual(Object.keys(BAU).toSorted(), AUSBAU_IDS.toSorted());
  for (const s of Object.values(BAU)) {
    assert.equal(s.length, 2);
    assert.notEqual(s[0].art, s[1].art);
    for (const q of s) assert.ok(JE[q.art]);
  }
  assert.deepEqual(
    BAU.matten.map((q) => q.art),
    ['ziehen', 'drehen'],
  );
});
function imBau(a) {
  const G = neuesSpiel({ saat: 1, reise: reise(1) });
  beitreten(G, 'p0', { name: 'A' });
  setzeBots(G, 2);
  starte(G, 1);
  oeffneHafen(G);
  G.hafen.wahl[0] = a;
  const crew = new BotCrew(1);
  for (let i = 0; i < 900 && G.hafen.zustand !== 'bauen'; i++) {
    for (const f of Object.values(G.figuren)) f.stimme = a;
    schritt(G);
  }
  return { G, crew };
}
test('nach der Abstimmung bauen alle mit, erst dann wirkt der Ausbau', () => {
  for (const a of AUSBAU_IDS) {
    const { G, crew } = imBau(a);
    assert.equal(G.hafen.sieger, a);
    lauf(G, 10, () => crew.takt(G));
    assert.equal(G.hafen.bau.nr, 0, 'ohne den Menschen fehlt sein Teil');
    assert.ok(!G.ausbau.includes(a));
    lauf(G, 14, () => {
      crew.takt(G);
      const b = ansicht(G, 'p0').hafen.bau;
      if (b && b.mein < b.je) handle(G, 'p0', { a: 'bau', nr: b.nr, n: b.mein + 1 });
    });
    assert.deepEqual(G.ausbau, [a]);
  }
});
test('schaut jemand nur zu, helfen die anderen aus, und Unsinn zählt nicht', () => {
  const { G, crew } = imBau('matten');
  for (const m of [{ n: Number.NaN }, { n: 1e9, nr: 1 }, { n: '3', nr: 0 }, { n: 99, nr: 0 }])
    handle(G, 'p0', { a: 'bau', ...m });
  assert.equal(ansicht(G, 'p0').hafen.bau.mein, JE.ziehen, 'höchstens der eigene Teil');
  handle(G, 'p0', { a: 'bau', nr: 0, n: 0 });
  lauf(G, 75, () => crew.takt(G));
  assert.deepEqual(G.ausbau, ['matten']);
});
test('eine offene Tauschanfrage verdeckt den Film nicht', () => {
  const G = neuesSpiel({ saat: 1, reise: reise(1), geschichte: true });
  beitreten(G, 'p0', { name: 'A' });
  G.figuren.p0.anfrage = { von: 'p1', hut: 1, name: 'B', bis: G.zeit + 12 };
  starte(G, 1);
  assert.equal(G.figuren.p0.anfrage, null);
});
test('«Dorthin!» von Menschen bleibt auch neben einer Begegnung sichtbar', () => {
  const G = neuesSpiel({ saat: 1, reise: reise(2) });
  beitreten(G, 'p0', { name: 'A' });
  starte(G, 2);
  Object.assign(G, { auftrag: null, meldung: null, gefahr: false, lehre: null });
  G.begegnung = { k: 'qualle', text: 'x', von: G.zeit, bis: G.zeit + 7 };
  G.blasen = { p0: { s: 'dahin', bis: G.zeit + 3 } };
  const h = hauptsache(G);
  assert.equal(h.haupt.art, 'begegnung');
  assert.equal(h.blase?.id, 'p0');
});
test('die Leiter endet dort, wo die Reise endet', () => {
  const { D, laenge, wegPunkt } = karteVon(4);
  const tief = D.tiefe + wegPunkt(laenge).y / 12;
  assert.ok(Math.abs(tief - GANZ_UNTEN) < 25, `${tief}`);
});
