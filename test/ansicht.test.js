// Kein Handy erfährt, was nur eine andere Station weiss. Neue Felder müssen hier bewusst eingetragen werden.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ansicht } from '../spiel/ansicht.js';
import { geh } from '../spiel/crew.js';
import { beitreten, handle, neuesSpiel, schritt, starte } from '../spiel/spiel.js';

const ERLAUBT = {
  steuer: 'st kurs fahrt darfKurs darfFahrt v tempo meter strom ziel art fern extra still',
  licht: 'st w ziel halb breite weit kraft trueb darfKegel darfPing bereit ping alter ort extra',
  maschine: 'st druck hitze heiss laerm kabel darfHerz darfKabel batterie',
  arm: 'st w d dinge munition laden kraft frei haelt arm darfZiel darfGreif daneben weite extra',
};
const GEMEINSAM =
  'phase ich platz laeuft muede schlaf klang hinweis dran hilf plan anfrage gebeten beben gefahr lehre einfach gelernt i job aufstieg hafen szene crew helfer klar weiter stueck';

test('jede Station sieht nur ihr eigenes Wissen', () => {
  const G = neuesSpiel({ saat: 3 });
  for (const i of [0, 1, 2, 3]) beitreten(G, `p${i}`, { name: `P${i}`, hut: i });
  starte(G);
  for (let k = 0; k < 3000; k++) {
    if (k % 200 === 0) for (const i of [0, 1, 2, 3]) handle(G, `p${i}`, { a: 'ping' });
    if (k % 700 === 600)
      for (const i of [0, 1, 2, 3]) handle(G, `p${i}`, { a: 'platz', p: ['kueche', 'laden', 'leck0', 'fenster'][i] });
    if (k % 700 === 0) ['steuer1', 'licht1', 'maschine1', 'arm1'].forEach((p, i) => geh(G, G.figuren[`p${i}`], p));
    schritt(G);
    for (const i of [0, 1, 2, 3]) {
      const v = ansicht(G, `p${i}`);
      assert.deepEqual(
        Object.keys(v).filter((n) => !GEMEINSAM.split(' ').includes(n)),
        [],
      );
      if (v.i)
        assert.deepEqual(
          Object.keys(v.i).filter((n) => !ERLAUBT[v.i.st].split(' ').includes(n)),
          [],
        );
    }
  }
});

test('ungültige Handlungen richten nichts an', () => {
  const G = neuesSpiel({ saat: 3 });
  beitreten(G, 'p0', { name: '<b>Sehr langer Name</b>', hut: 99 });
  assert.ok([...G.figuren.p0.name].length <= 10);
  starte(G);
  for (let k = 0; k < 60; k++) schritt(G);
  const muell = [
    null,
    5,
    { a: 'platz', p: 'constructor1' },
    { a: 'platz', p: 7 },
    { a: 'kurs', w: Number.NaN },
    { a: 'fahrt', v: '1' },
    { a: 'kabel', z: '__proto__' },
    { a: 'wecken', id: 'constructor' },
    { a: 'sag', s: 'toString' },
    { a: 'job', s: 'zug' },
    { a: 'ziel', w: 1e99, d: -5 },
  ];
  for (const m of muell) handle(G, 'p0', m);
  schritt(G);
  assert.ok(Number.isFinite(G.boot.x + G.zielen.w + G.zielen.d));
  assert.equal(G.figuren.p0.platz, 'steuer1');
});
