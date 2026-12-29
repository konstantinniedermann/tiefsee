// Kleine Aufgaben: jede hat einen Handgriff, einen Nutzen und meist einen Nachteil, wenn sie liegt.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ansicht } from '../spiel/ansicht.js';
import { armweite } from '../spiel/boot.js';
import { geh, stationVon } from '../spiel/crew.js';
import { grenze, PFLEGE, viecherAuf } from '../spiel/pflege.js';
import { beitreten, handle, neuesSpiel, schritt, setzeBots, setzeLevel, starte } from '../spiel/spiel.js';
import { W } from '../spiel/werte.js';
import { neuesWesen } from '../spiel/wesen.js';
import { erhitzung, gepflegt, laufzeit, tempo, wendigkeit } from '../spiel/wohl.js';

function los(level = 2, bots = 0) {
  const G = neuesSpiel({ saat: 3, reise: { level, ausbau: [], material: 0, zweiter: false } });
  setzeLevel(G, level);
  beitreten(G, 'p0', { name: 'P', hut: 0 });
  if (bots) setzeBots(G, bots);
  starte(G, level);
  G.szene = null;
  G.pflege.in = 9999;
  G.wesen = [];
  return G;
}
const lauf = (G, s) => {
  for (let i = 0; i < s * 30; i++) schritt(G);
};
function erledige(G, platz) {
  geh(G, G.figuren.p0, platz);
  lauf(G, 3);
  for (let k = 0; k < 20 && !G.figuren.p0.job.fertig; k++) handle(G, 'p0', { a: 'job', s: 'tat', i: G.figuren.p0.job.n });
  assert.ok(G.figuren.p0.job.fertig, platz);
}
test('gepflegt geht es besser, liegen gelassen schlechter', () => {
  for (const { k, wert, richtung } of [
    { k: 'oel', wert: wendigkeit, richtung: -1 },
    { k: 'deck', wert: laufzeit, richtung: -1 },
    { k: 'algen', wert: tempo, richtung: 1 },
    { k: 'adern', wert: erhitzung, richtung: -1 },
  ]) {
    const G = los();
    assert.equal(wert(G), 1);
    G.jobs[k] = { t: G.zeit };
    lauf(G, 45);
    assert.ok((wert(G) - 1) * richtung < -0.1, `${k} liegt`);
    erledige(G, k);
    assert.ok(gepflegt(G, k) && (wert(G) - 1) * richtung > 0.1, `${k} gepflegt`);
    assert.equal(ansicht(G, 'p0').hinweis.art, 'gut');
  }
  const G = los();
  G.jobs.naepfe = { t: G.zeit };
  erledige(G, 'naepfe');
  assert.ok(armweite(G) > W.arm.reichweite);
});
test('Ungeziefer saugt Kraft, wird mehr und verschwindet erst mit dem letzten', () => {
  const G = los();
  viecherAuf(G, 3);
  lauf(G, 30);
  assert.ok(G.pflege.viecher > 3);
  G.strom.druck = 1;
  const ohne = los();
  ohne.strom.druck = 1;
  lauf(G, 5);
  lauf(ohne, 5);
  assert.ok(G.strom.druck < ohne.strom.druck);
  erledige(G, 'viecher');
  assert.equal(G.pflege.viecher, 0);
  assert.ok(!G.jobs.viecher);
});
test('eine Wunde will genäht werden, sonst entzündet sie sich; in Level 1 genügt Zuhalten', () => {
  for (const level of [1, 2]) {
    const G = los(level);
    G.lecks[0] = { dicht: 0.98, seit: G.zeit };
    geh(G, G.figuren.p0, 'leck0');
    lauf(G, 2);
    handle(G, 'p0', { a: 'job', s: 'druck', an: true });
    lauf(G, 1);
    assert.equal(G.lecks[0], null);
    assert.equal(!!G.wunden[0], level === 2);
    if (level === 1) continue;
    lauf(G, W.pflege.infekt + 1);
    assert.ok(G.wunden[0].entzuendet && G.pflege.viecher > 0);
    erledige(G, 'naht0');
    assert.equal(G.wunden[0], null);
  }
});
test('Tinte verjagt den nächsten Angreifer von selbst', () => {
  const G = los();
  G.jobs.tinte = { t: G.zeit };
  erledige(G, 'tinte');
  assert.ok(G.tinte);
  neuesWesen(G, 'rammer', G.boot.x + 600, G.boot.y);
  lauf(G, 25);
  assert.ok(!G.tinte);
  assert.equal(G.statistik.vertrieben, 1);
  assert.equal(G.huelle, 1);
});
test('es liegen nie mehr Aufgaben an, als die Crew tragen kann, und mit mehr Personen kommen sie öfter', () => {
  const zahl = [2, 4, 7, 10].map((n) => {
    const G = los(2, n - 1);
    G.pflege.in = 0;
    let neu = 0;
    let alt = [];
    for (let i = 0; i < 90 * 30; i++) {
      G.gefahr = false;
      schritt(G);
      const jetzt = Object.keys(PFLEGE).filter((k) => G.jobs[k]);
      assert.ok(jetzt.length <= grenze(G));
      neu += jetzt.filter((k) => !alt.includes(k)).length;
      alt = jetzt;
      // Was zehn Sekunden lag, gilt hier als getan
      for (const k of jetzt) if (G.zeit - G.jobs[k].t > 10) delete G.jobs[k];
      if (!G.jobs.viecher) G.pflege.viecher = 0;
    }
    return neu;
  });
  assert.ok(zahl[0] >= 2 && zahl[3] > zahl[0], `${zahl}`);
});
test('Unsinn und doppelt Gesendetes zählen nicht, und eine Aufgabe ist nie eine Station', () => {
  const G = los();
  G.jobs.algen = { t: G.zeit };
  geh(G, G.figuren.p0, 'algen');
  lauf(G, 3);
  for (const m of [{ s: 'tat' }, { s: 'tat', i: 7 }, { s: 'x', i: 0 }, { s: 'tat', i: '0' }]) handle(G, 'p0', { a: 'job', ...m });
  assert.equal(G.figuren.p0.job.n, 0);
  handle(G, 'p0', { a: 'job', s: 'tat', i: 0 });
  handle(G, 'p0', { a: 'job', s: 'tat', i: 0 });
  assert.equal(G.figuren.p0.job.n, 1);
  for (const k of [...Object.keys(PFLEGE), 'naht1', 'leck1']) assert.equal(stationVon(k), null);
});
