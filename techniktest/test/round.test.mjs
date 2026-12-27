import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSim, start, join, leave, input, step, viewFor } from '../public/sim.mjs';
import { botInput } from '../bots.mjs';

export function play(n, seed, { change } = {}) {
  const s = createSim({ seed });
  const talk = {};
  for (let i = 1; i <= n; i++) join(s, `p${i}`);
  start(s);
  let next = 0, sent = 0;
  while (s.phase === 'play' && s.time < 600) {
    if (s.time >= next) {
      next += 0.5;
      for (const p of Object.values(s.players)) {
        if (!p.connected) continue;
        const d = botInput(viewFor(s, p.id), s.time, talk);
        if (d) { sent++; input(s, p.id, d); }
      }
    }
    change?.(s);
    step(s, 0.05);
  }
  return { time: Math.round(s.time), phase: s.phase, resets: s.resets, hull: Math.round(s.hull), rate: sent / s.time / n };
}

for (const n of [2, 4, 10]) {
  test(`Crew mit ${n} Bots schafft die Runde in 150 bis 300 s`, () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const r = play(n, seed);
      assert.equal(r.phase, 'done', JSON.stringify({ seed, ...r }));
      assert.ok(r.time >= 150 && r.time <= 300, JSON.stringify({ seed, ...r }));
      assert.ok(r.rate <= 2, `Nachrichten je Handy und Sekunde: ${r.rate}`);
    }
  });
}

test('Crew schafft die Runde, auch wenn unterwegs zwei von sechs gehen', () => {
  const r = play(6, 2, { change: (s) => { if (s.time > 60 && s.players.p1.connected) { leave(s, 'p1'); leave(s, 'p2'); } } });
  assert.equal(r.phase, 'done', JSON.stringify(r));
});
