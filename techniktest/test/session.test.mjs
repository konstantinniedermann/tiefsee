import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../public/session.mjs';

function setup() {
  const out = [];
  const ses = createSession({ send: (m) => out.push(m), seed: 1 });
  ses.onMessage({ t: 'join', id: 'a' });
  ses.onMessage({ t: 'join', id: 'b' });
  return { ses, out };
}

test('sendet höchstens 5 Pakete pro Sekunde und nur Änderungen', () => {
  const { ses, out } = setup();
  ses.start();
  for (let t = 0; t < 1000; t += 16) ses.tick(t);
  assert.ok(out.length <= 5, String(out.length));
  const quiet = setup();
  for (let t = 0; t < 1000; t += 16) quiet.ses.tick(t);
  assert.equal(quiet.out.length, 1, 'in der Lobby ändert sich nichts');
});

test('wer zurückkehrt, erhält seine Ansicht auch ohne Änderung', () => {
  const { ses, out } = setup();
  ses.tick(0); ses.tick(250);
  out.length = 0;
  ses.onMessage({ t: 'join', id: 'a' });
  ses.tick(500);
  assert.ok(out[0].to.a);
});

test('Neustart behält die Crew', () => {
  const { ses } = setup();
  ses.start();
  ses.restart();
  assert.deepEqual(Object.keys(ses.sim.players), ['a', 'b']);
  assert.equal(ses.sim.phase, 'lobby');
});

test('Neustart übernimmt keine getrennten Handys', () => {
  const { ses } = setup();
  ses.onMessage({ t: 'leave', id: 'b' });
  ses.restart();
  assert.deepEqual(Object.keys(ses.sim.players), ['a']);
});

test('ein langer Aussetzer des Fensters überspringt höchstens 0.25 s Spielzeit', () => {
  const { ses } = setup();
  ses.start();
  ses.tick(0); ses.tick(60000);
  assert.ok(ses.sim.time <= 0.26);
});

test('Ping wird erst nach dem Zeichnen beantwortet', () => {
  const { ses, out } = setup();
  ses.onMessage({ t: 'ping', id: 'a', n: 3 });
  assert.equal(out.filter((m) => m.t === 'pong').length, 0);
  ses.drawn();
  assert.deepEqual(out.filter((m) => m.t === 'pong'), [{ t: 'pong', id: 'a', n: 3 }]);
});

test('angehaltene Runde steht still, beliefert Rückkehrer aber weiter', () => {
  const { ses, out } = setup();
  ses.start();
  ses.tick(0); ses.tick(250);
  const t = ses.sim.time;
  ses.hold = true;
  out.length = 0;
  ses.onMessage({ t: 'join', id: 'a' });
  ses.tick(500);
  assert.equal(ses.sim.time, t);
  assert.ok(out[0].to.a);
});
