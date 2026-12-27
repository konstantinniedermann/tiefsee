import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beatOffset, summary, createMetrics } from '../public/measure.mjs';
import { createSim, start, join, step } from '../public/sim.mjs';

test('Abstand zum nächsten Taktschlag hat ein Vorzeichen', () => {
  assert.equal(beatOffset(5120, 0, 1000), 120);
  assert.equal(beatOffset(4950, 0, 1000), -50);
  assert.equal(beatOffset(5120, 100, 1000), 20);
});

test('Auswertung lässt die ersten vier Tipps weg und nimmt den mittleren Wert', () => {
  const r = summary([900, 900, 900, 900, 100, 110, 120, 130, 400], 4);
  assert.equal(r.mitte, 120);
  assert.equal(r.anzahl, 5);
  assert.equal(summary([1, 2], 4), null);
});

test('Spielwerte: Zeit je Station und längste Untätigkeit', () => {
  const s = createSim({ seed: 1 });
  join(s, 'a'); join(s, 'b'); start(s); s.creatures = [];
  const m = createMetrics();
  for (let i = 0; i < 200; i++) {
    step(s, 0.1); m.tick(0.1, s);
    if (i === 100) m.input('a', { crank: 1 });
  }
  const r = m.result(s);
  assert.equal(r.dauer, 20);
  const a = r.personen.a;
  assert.ok(Math.abs(a.stationen.engine - 19) <= 1, JSON.stringify(a));
  assert.ok(Math.abs(a.laengsteStille - 10) <= 1, JSON.stringify(a));
  assert.equal(a.eingaben, 1);
  assert.ok(r.personen.b.laengsteStille >= 18);
});
