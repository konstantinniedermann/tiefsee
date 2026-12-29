// Der sanfte Einstieg: eins nach dem anderen, Bots nehmen Menschen nichts weg, niemand bleibt hängen.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotCrew } from '../bots/bot.js';
import { ansicht, hauptsache } from '../spiel/ansicht.js';
import { geh } from '../spiel/crew.js';
import { beitreten, gehen, handle, karteVon, neuesSpiel, schritt, setzeBots, setzeLevel, starte } from '../spiel/spiel.js';
import { rufeRammer } from '../spiel/wesen.js';

/** Spiel mit Menschen an festen Plätzen und Bots. tu(G, was) läuft viermal pro Sekunde. */
function spiel({ menschen = ['licht1'], bots = 2, saat = 1 }) {
  const G = neuesSpiel({ saat });
  menschen.forEach((_, i) => beitreten(G, `p${i}`, { name: `P${i}`, hut: i }));
  setzeBots(G, bots);
  starte(G);
  // Bots räumen den Platz, den der Mensch hat
  menschen.forEach((p, i) => {
    for (const f of Object.values(G.figuren)) if (f.platz === p && f.id !== `p${i}`) geh(G, f, G.figuren[`p${i}`].platz);
    geh(G, G.figuren[`p${i}`], p);
  });
  return G;
}
function laufe(G, bis, tu = (_G) => {}, max = 400) {
  const crew = new BotCrew(1);
  for (let k = 0; !bis(G) && G.levelZeit < max; k++) {
    crew.takt(G);
    if (k % 8 === 0) tu(G);
    schritt(G);
  }
}
const einstieg = (G) => G.lagen[0];
const fertig = (G) => einstieg(G).z === 'fertig';

test('Bots lösen die Lektion eines Menschen nicht, und die Krake liegt bis zum Steuer still', () => {
  const G = spiel({ menschen: ['licht1'] });
  const start = { ...G.boot };
  let pingZeit = null;
  laufe(G, fertig, () => {
    if (G.ping && pingZeit === null) pingZeit = G.zeit;
    if (['ziel', 'probieren', 'strom', 'ping'].includes(G.auftrag?.was))
      assert.ok(Math.hypot(G.boot.x - start.x, G.boot.y - start.y) < 30, 'liegt still');
    if (G.auftrag?.was === 'probieren') handle(G, 'p0', { a: 'licht', w: 1 });
    // Der Mensch zögert zehn Sekunden mit dem Ruf
    if (G.auftrag?.was === 'ping' && G.zeit - G.auftrag.seit > 10) handle(G, 'p0', { a: 'ping' });
    if (G.auftrag?.was === 'ping' && G.zeit - G.auftrag.seit < 9) assert.equal(G.ping, null, 'nur der Mensch ruft');
  });
  assert.ok(pingZeit, 'der Mensch hat gerufen');
  assert.ok(fertig(G) && G.levelZeit < 120, `Einstieg dauerte ${G.levelZeit}`);
});
test('niemand bleibt hängen: untätig, allein, zu zweit, mit Doppelplätzen, oder jemand geht', () => {
  for (const [menschen, bots, weg] of /** @type {[string[], number, boolean?][]} */ ([
    [['licht1'], 2],
    [['steuer1'], 0],
    [['licht1', 'arm1'], 0],
    [['maschine2'], 7],
    [['maschine1', 'licht1'], 2, true],
  ])) {
    const G = spiel({ menschen, bots });
    laufe(G, fertig, () => weg && G.levelZeit > 15 && gehen(G, 'p0'), 330);
    assert.ok(fertig(G), `${menschen} mit ${bots} Bots hängt bei ${G.auftrag?.was}`);
  }
});
test('Müdigkeit und Nebenaufgaben kommen erst später, Gefahr erst nach dem ersten Leuchtfeuer', () => {
  const G = spiel({ menschen: [], bots: 3 });
  laufe(
    G,
    () => G.feuer.length >= 2,
    () => {
      if (!G.feuer.length) {
        assert.equal(G.gefahr, false);
        assert.ok(Object.values(G.figuren).every((f) => Object.values(f.muede).every((m) => m === 0)));
        assert.equal(G.huelle, 1);
      }
      if (G.feuer.length < 2) {
        assert.deepEqual(Object.values(G.extra).filter(Boolean), []);
        assert.ok(
          Object.keys(G.jobs).length <= (G.feuer.length ? 1 : 0),
          'höchstens eine Pflegeaufgabe, ab dem ersten Leuchtfeuer',
        );
      }
    },
  );
  assert.equal(G.feuer.length, 2);
});
test('am Fernseher steht eine Hauptsache und höchstens eine Sprechblase', () => {
  const G = spiel({ menschen: [], bots: 4 });
  const gesehen = new Set();
  laufe(
    G,
    () => G.phase !== 'level',
    () => {
      const { haupt, blase } = hauptsache(G);
      if (haupt) gesehen.add(haupt.art);
      assert.ok(!Array.isArray(blase));
      if (G.lehre && G.auftrag?.was !== 'ping') assert.equal(blase, null);
      if (G.meldung?.art === 'gefahr') assert.equal(haupt.text, G.meldung.text);
    },
    900,
  );
  assert.ok(gesehen.has('auftrag') && gesehen.has('meldung'));
});
test('das Handy ruft nur, wer gebraucht wird', () => {
  const G = spiel({ menschen: ['licht1', 'steuer1'], bots: 2 });
  laufe(G, () => G.auftrag?.was === 'ping');
  schritt(G);
  assert.equal(ansicht(G, 'p0').dran, 'ping');
  assert.equal(ansicht(G, 'p1').dran, null);
  G.auftrag = null;
  G.lehre = false;
  G.gefahr = true;
  rufeRammer(G, karteVon(1), 1);
  assert.ok(ansicht(G, 'p0').dran);
  assert.equal(ansicht(G, 'p1').dran, null);
});
test('eine fortgesetzte Reise überspringt den Einstieg', () => {
  const G = neuesSpiel({ saat: 1, reise: { level: 1, ausbau: [], material: 0, zweiter: false } });
  setzeLevel(G, 1);
  setzeBots(G, 2);
  starte(G, 1);
  schritt(G);
  assert.equal(einstieg(G).z, 'fertig');
});
test('am Steuer fährt erst los, wer selbst dreht, und ohne Zutun wird kein Erfolg gemeldet', () => {
  const G = spiel({ menschen: ['steuer1'] });
  laufe(
    G,
    () => G.auftrag?.was === 'steuer',
    () => G.auftrag?.was === 'probieren' && handle(G, 'p0', { a: 'fahrt', v: 1 }),
  );
  assert.equal(G.boot.fahrt, 0);
  laufe(G, () => G.auftrag?.danach);
  assert.ok(G.zeit - G.auftrag.seit > 40, 'wartet auf den Menschen');
  assert.doesNotMatch(G.auftrag.text, /Wir fahren/);
});
test('am geteilten Arm zielt der Mensch und der Bot greift', () => {
  const G = spiel({ menschen: ['arm1'], bots: 9 });
  laufe(G, () => G.auftrag?.was === 'greifen');
  schritt(G);
  assert.equal(ansicht(G, 'p0').dran, 'greifen');
  laufe(G, fertig, () => {
    const d = ansicht(G, 'p0').i?.dinge?.find((q) => q.art === 'material');
    if (d) handle(G, 'p0', { a: 'ziel', w: Math.atan2(d.y, d.x), d: Math.hypot(d.x, d.y) });
  });
  assert.equal(G.statistik.funde > 0, true);
});
test('«Dorthin!» eines Menschen ist auch bei einem Auftrag zu sehen', () => {
  const G = spiel({ menschen: ['licht1'] });
  laufe(G, fertig, () => {}, 330);
  G.auftrag = { st: 'arm', text: 'x', was: 'holen' };
  G.meldung = null;
  G.blasen = { b0: { s: 'stoss', w: null, text: '', bis: G.zeit + 1 } };
  handle(G, 'p0', { a: 'sag', s: 'dahin', w: 1 });
  assert.equal(hauptsache(G).blase.id, 'p0');
});
