// Der rote Faden und das gemeinsame Einbauen im Hafen.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotCrew } from '../bots/bot.js';
import { ansicht, hauptsache } from '../spiel/ansicht.js';
import { AUSBAU_IDS } from '../spiel/ausbau.js';
import { BAU, JE } from '../spiel/bauen.js';
import { GANZ_UNTEN, KAPITEL } from '../spiel/geschichte.js';
import { beitreten, handle, karteVon, neuesSpiel, oeffneHafen, schritt, setzeBots, starte } from '../spiel/spiel.js';

const lauf = (G, s, tu = () => {}) => {
  for (let i = 0; i < s * 30; i++) {
    tu();
    schritt(G);
  }
};
const reise = (level) => ({ level, ausbau: [], material: 0, zweiter: false });

test('jedes Level beginnt mit seinem Kapitel, und erst wenn alle weiter wollen, blättert es um', () => {
  for (const nr of [1, 2, 3, 4]) {
    const G = neuesSpiel({ saat: 1, reise: reise(nr), geschichte: true });
    beitreten(G, 'p0', { name: 'A' });
    beitreten(G, 'p1', { name: 'B' });
    setzeBots(G, 2);
    starte(G, nr);
    const x = G.boot.x;
    assert.equal(ansicht(G, 'p0').phase, 'szene');
    handle(G, 'p0', { a: 'weiter', k: G.szene.karte });
    lauf(G, 0.2);
    assert.equal(G.szene.karte, 0, 'eine Person allein blättert nicht um');
    for (let k = 0; k < KAPITEL[nr - 1].karten.length; k++) {
      for (const p of ['p0', 'p1']) handle(G, p, { a: 'weiter', k });
      lauf(G, 0.2);
    }
    assert.equal(G.szene, null);
    assert.equal(ansicht(G, 'p0').phase, 'level');
    assert.ok(Math.abs(G.boot.x - x) < 5, 'die Fahrt hat gewartet');
  }
});
test('ohne Zutun geht das Kapitel von selbst weiter', () => {
  const G = neuesSpiel({ saat: 1, reise: reise(2), geschichte: true });
  beitreten(G, 'p0', { name: 'A' });
  starte(G, 2);
  lauf(G, 40);
  assert.equal(G.szene, null);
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
test('eine offene Tauschanfrage und ein später Tipp stören das Kapitel nicht', () => {
  const G = neuesSpiel({ saat: 1, reise: reise(1), geschichte: true });
  beitreten(G, 'p0', { name: 'A' });
  G.figuren.p0.anfrage = { von: 'p1', hut: 1, name: 'B', bis: G.zeit + 12 };
  starte(G, 1);
  assert.equal(G.figuren.p0.anfrage, null);
  lauf(G, 7.8);
  assert.equal(G.szene.karte, 1);
  handle(G, 'p0', { a: 'weiter', k: 0 });
  lauf(G, 0.2);
  assert.equal(G.szene.karte, 1, 'der Tipp galt dem vorigen Bild');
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
