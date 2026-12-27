import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSim, start, join, leave, input, step, viewFor } from '../public/sim.mjs';

const run = (s, sec, dt = 0.1) => { for (let i = 0; i < Math.round(sec / dt); i++) step(s, dt); };
function crew(n) {
  const s = createSim({ seed: 1 });
  for (let i = 1; i <= n; i++) join(s, `p${i}`);
  start(s);
  return s;
}
const at = (s, station) => Object.values(s.players).find((p) => p.station === station).id;
const calm = (s) => { s.creatures = []; return s; };

test('vier Personen besetzen vier verschiedene Stationen', () => {
  const s = crew(4);
  assert.deepEqual(Object.values(s.players).map((p) => p.station).sort(), ['arm', 'engine', 'light', 'steer']);
});

test('zu zehnt sind acht Plätze doppelt besetzt und zwei Personen an der Pumpe', () => {
  const s = crew(10);
  const n = {};
  Object.values(s.players).forEach((p) => { n[p.station] = (n[p.station] ?? 0) + 1; });
  assert.deepEqual(n, { engine: 2, steer: 2, light: 2, arm: 2, pump: 2 });
});

test('Eingabe von einer fremden Station ändert nichts', () => {
  const s = calm(crew(4));
  run(s, 3);
  input(s, at(s, 'light'), { x: 1, y: 1 });
  assert.equal(s.boat.tx, 0);
  input(s, at(s, 'steer'), { x: 1, y: 0 });
  assert.equal(s.boat.tx, 1);
});

test('unbrauchbare Eingaben werden ignoriert', () => {
  const s = calm(crew(4));
  run(s, 3);
  const steer = at(s, 'steer');
  for (const d of [null, 5, { x: 'a', y: NaN }, { x: 99, y: 0 }, { go: 'mond' }, { plugs: 'x' }]) input(s, steer, d);
  input(s, 'niemand', { x: 1 });
  run(s, 1);
  assert.ok(Number.isFinite(s.boat.x) && Number.isFinite(s.boat.y));
  assert.ok(Math.abs(s.boat.tx) <= 1);
});

test('während des Laufwegs von 2 s wirkt man noch nicht', () => {
  const s = calm(crew(5));
  run(s, 3);
  leave(s, at(s, 'steer')); run(s, 16);
  const id = at(s, 'light');
  input(s, id, { go: 'steer' });
  run(s, 1);
  input(s, id, { x: 1, y: 0 });
  assert.notEqual(s.boat.tx, 1);
});

test('Müdigkeit: 44 s voll wirksam, danach schwächer, ab 90 s eingenickt', () => {
  const s = calm(crew(4));
  const id = at(s, 'engine');
  run(s, 44);
  assert.equal(viewFor(s, id).eff, 1);
  run(s, 45);
  assert.ok(viewFor(s, id).eff < 0.65 && viewFor(s, id).eff >= 0.6);
  assert.equal(viewFor(s, id).asleep, false);
  run(s, 3);
  assert.equal(viewFor(s, id).asleep, true);
});

test('Wechsel erholt doppelt so schnell', () => {
  const s = calm(crew(4));
  const id = at(s, 'engine');
  run(s, 60);
  input(s, id, { go: 'pump' });
  run(s, 20);
  assert.ok(Math.abs(s.players[id].tired.engine - 20) < 1);
});

test('in der Gefahr steigt Müdigkeit nicht', () => {
  const s = crew(4);
  const id = at(s, 'engine');
  s.creatures = [{ id: 'c', x: s.boat.x + 18, y: s.boat.y, state: 'awake', big: true }];
  step(s, 0.1);
  assert.equal(s.danger, true);
  const before = s.players[id].tired.engine;
  run(s, 5);
  assert.ok(s.players[id].tired.engine - before < 0.2);
});

test('zu dritt ermüdet man halb so schnell', () => {
  const s = calm(crew(3));
  run(s, 60);
  assert.ok(Math.abs(s.players.p1.tired.engine - 30) < 1);
});

test('Eingenickte lassen sich durch andere oder fünfmal selbst wecken', () => {
  for (const how of ['other', 'self']) {
    const s = calm(crew(4));
    const id = at(s, 'engine');
    run(s, 92);
    s.players[at(s, 'light')].asleep = false;
    if (how === 'other') input(s, at(s, 'light'), { wake: id });
    else for (let i = 0; i < 5; i++) input(s, id, { wake: true });
    assert.equal(s.players[id].asleep, false, how);
    assert.ok(viewFor(s, id).eff < 1, 'bleibt müde');
  }
});

test('Platz wird erst 15 s nach dem Verlassen frei', () => {
  const s = calm(crew(4));
  const id = at(s, 'steer');
  leave(s, id);
  run(s, 14);
  join(s, id);
  assert.equal(s.players[id].station, 'steer');
  leave(s, id);
  run(s, 16);
  assert.equal(s.players[id].station, null);
});

test('Tausch braucht Zustimmung', () => {
  const s = calm(crew(4));
  run(s, 3);
  const a = at(s, 'light'), b = at(s, 'steer');
  input(s, a, { go: 'steer' });
  assert.equal(s.players[a].station, 'light');
  assert.equal(viewFor(s, b).ask.id, a);
  input(s, b, { swap: true });
  assert.equal(s.players[a].station, 'steer');
  assert.equal(s.players[b].station, 'light');
});

test('Eingenickte werden ohne Zustimmung abgelöst', () => {
  const s = calm(crew(4));
  const a = at(s, 'light'), b = at(s, 'engine');
  s.players[b].asleep = true;
  input(s, a, { go: 'engine' });
  assert.equal(s.players[a].station, 'engine');
  assert.equal(s.players[b].station, 'light');
});

test('das Steuer erfährt weder Wände noch Wesen, das Licht nach dem Ping schon', () => {
  const s = crew(4);
  run(s, 3);
  const light = at(s, 'light');
  input(s, light, { ping: true });
  step(s, 0.1);
  const steer = JSON.stringify(viewFor(s, at(s, 'steer')));
  assert.doesNotMatch(steer, /sonar|gaps|things|targets/);
  const v = viewFor(s, light);
  assert.ok(v.me.sonar.segs.length > 0);
  assert.doesNotMatch(JSON.stringify(v), /power|plugs/);
});

test('Schallstoss trifft nur mit Licht, Strom und Richtung', () => {
  const setup = () => {
    const s = crew(4);
    run(s, 3);
    s.creatures = [{ id: 'c', x: s.boat.x + 18, y: s.boat.y, state: 'awake', big: true }];
    s.power = 1; s.plugs = ['light', 'arm']; s.light = s.lightTo = 0; s.aim = s.aimTo = 0;
    return s;
  };
  const fire = (s) => {
    const id = at(s, 'arm');
    step(s, 0.01); input(s, id, { lock: 'fire' });
    for (let i = 0; i < 4; i++) input(s, id, { charge: 2 });
    run(s, 1);
    return s.creatures[0].state;
  };
  assert.equal(fire(setup()), 'fled');
  let s = setup(); s.light = s.lightTo = 180; assert.equal(fire(s), 'awake');
  s = setup(); s.plugs = ['light', 'drive']; assert.equal(fire(s), 'awake');
  s = setup(); s.aim = s.aimTo = 90; assert.equal(fire(s), 'awake');
});

test('Scheinwerfer schwenkt auf kürzestem Weg weich zum Zielwinkel', () => {
  const s = calm(crew(4));
  run(s, 3);
  s.light = s.lightTo = 170;
  input(s, at(s, 'light'), { angle: -170 });
  assert.equal(s.light, 170, 'springt nicht');
  let before = s.light;
  for (let i = 0; i < 60; i++) {
    step(s, 1 / 60);
    const jump = Math.abs(((s.light - before + 540) % 360) - 180);
    assert.ok(jump <= 2.5, `Sprung ${jump}`);
    before = s.light;
  }
  assert.ok(Math.abs(((s.light + 170 + 540) % 360) - 180) < 2, `steht bei ${s.light}`);
});

test('Schuss braucht Festlegen und Aufladen, erst danach wirkt er', () => {
  const s = calm(crew(4));
  run(s, 3);
  s.power = 1; s.plugs = ['light', 'arm'];
  const id = at(s, 'arm');
  input(s, id, { charge: 6 });
  assert.equal(s.load, null, 'ohne Festlegen lädt nichts');
  input(s, id, { lock: 'fire' });
  input(s, id, { aim: 90 });
  assert.equal(s.aimTo, 0, 'festgelegt heisst fest');
  input(s, id, { charge: 2 });
  assert.equal(s.shots, 0);
  for (let i = 0; i < 4; i++) input(s, id, { charge: 2 });
  assert.equal(s.shots, 0, 'Vorankündigung am Fernseher');
  run(s, 1);
  assert.equal(s.shots, 1);
  assert.equal(s.load, null);
});

test('Festlegen lässt sich lösen', () => {
  const s = calm(crew(4));
  run(s, 3);
  s.power = 1; s.plugs = ['light', 'arm'];
  const id = at(s, 'arm');
  input(s, id, { lock: 'grab' });
  input(s, id, { unlock: true });
  assert.equal(s.load, null);
  input(s, id, { aim: 90 });
  assert.equal(s.aimTo, 90);
});

test('Wände stoppen das Boot', () => {
  const s = calm(crew(4));
  s.segs = [{ x0: 30, x1: 36, gaps: [] }];
  run(s, 3);
  input(s, at(s, 'steer'), { x: 1, y: 0 });
  run(s, 40);
  assert.ok(s.boat.x < 30);
});

test('ist die Hülle am Ende, geht es beim Leuchtfeuer weiter', () => {
  const s = calm(crew(4));
  s.beacon = 101; s.boat.x = 150; s.hull = 0;
  step(s, 0.1);
  assert.ok(Math.abs(s.boat.x - 101) < 1);
  assert.ok(s.hull >= 50);
  assert.equal(s.phase, 'play');
});

test('mit einer verbliebenen Person läuft die Runde weiter', () => {
  const s = crew(4);
  run(s, 5);
  for (const id of ['p1', 'p2', 'p3']) leave(s, id);
  run(s, 60);
  assert.equal(s.phase, 'play');
  assert.ok(viewFor(s, 'p4'));
});

test('ohne verbundene Person pausiert die Runde', () => {
  const s = crew(2);
  leave(s, 'p1'); leave(s, 'p2');
  const t = s.time;
  run(s, 10);
  assert.equal(s.time, t);
});

test('wer angekommen gemeldet wird, hat auch seine Station', () => {
  const s = calm(crew(4));
  for (let i = 0; i < 250; i++) {
    step(s, 0.01);
    const v = viewFor(s, 'p1');
    assert.equal(v.me === null, v.walk > 0, `bei ${s.time}`);
  }
});

test('wer vor dem Start geht, gibt seinen Platz sofort frei', () => {
  const s = createSim({ seed: 1 });
  join(s, 'a');
  leave(s, 'a');
  join(s, 'b');
  assert.equal(s.players.b.station, 'engine');
});
