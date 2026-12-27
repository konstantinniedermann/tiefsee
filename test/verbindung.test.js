// Zehn simulierte Handys spielen eine Minute über echte Verbindungen. Eines fällt aus und kommt zurück.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import WebSocket from 'ws';
import { Leitung } from '../fernseher/leitung.js';
import { freierPort, starteServer } from '../server/server.js';
import { neuesSpiel, schritt, starte } from '../spiel/spiel.js';

const warte = (ms) => new Promise((ja) => setTimeout(ja, ms));

test('zehn Handys, eine Minute, eines kehrt zurück', { timeout: 90000 }, async () => {
  const port = await freierPort(8200);
  const server = await starteServer({ port, code: 'TEST' });
  const url = `ws://127.0.0.1:${port}/ws`;
  const tv = new WebSocket(`${url}?rolle=fernseher`);
  await new Promise((ja) => tv.once('open', ja));
  const G = neuesSpiel({ saat: 5 });
  const leitung = new Leitung({ spiel: G, sende: (m) => tv.send(JSON.stringify(m)) });
  tv.on('message', (d) => leitung.empfange(JSON.parse(String(d))));
  const takt = setInterval(() => {
    schritt(G);
    leitung.takt(performance.now());
  }, 1000 / 30);

  let abbrueche = 0;
  const handy = (i) => {
    const h = { ws: /** @type {any} */ (null), v: /** @type {any} */ ({}), gewollt: false };
    h.verbinde = () => {
      h.gewollt = false;
      h.ws = new WebSocket(`${url}?raum=test&kennung=handy-nummer-${i}`);
      h.ws.on('open', () => h.ws.send(JSON.stringify({ a: 'hallo', name: `P${i}`, hut: i })));
      h.ws.on('message', (d) => {
        const m = JSON.parse(String(d));
        if (m.t === 'v') Object.assign(h.v, m.d);
      });
      h.ws.on('close', () => {
        if (!h.gewollt) abbrueche++;
      });
    };
    h.verbinde();
    return h;
  };
  const handys = Array.from({ length: 10 }, (_, i) => handy(i));
  await warte(600);
  assert.equal(Object.keys(G.figuren).length, 10);
  starte(G);
  const ziehen = setInterval(() => {
    const t = performance.now() / 1000;
    for (const h of handys) {
      if (h.ws.readyState !== 1) continue;
      const i = h.v.i;
      const m = !i
        ? null
        : i.st === 'steuer'
          ? { a: 'ruder', x: Math.sin(t) }
          : i.st === 'licht'
            ? { a: 'licht', w: Math.sin(t) * 3 }
            : i.st === 'maschine'
              ? { a: 'kurbel', n: 0.05 }
              : { a: 'ziel', w: Math.sin(t), d: 500 };
      if (m) h.ws.send(JSON.stringify(m));
    }
  }, 50);

  await warte(20000);
  const h = handys[3];
  const vorher = { ...h.v.ich };
  const platz = h.v.platz;
  h.gewollt = true;
  h.ws.terminate();
  await warte(1500);
  h.v = {};
  const los = performance.now();
  h.verbinde();
  while (!h.v.ich && performance.now() - los < 5000) await warte(20);
  assert.deepEqual(h.v.ich, vorher, 'dieselbe Figur');
  assert.equal(h.v.platz, platz, 'derselbe Platz');
  assert.ok(performance.now() - los < 5000);
  await warte(38000);

  clearInterval(takt);
  clearInterval(ziehen);
  assert.equal(abbrueche, 0, 'kein Abbruch');
  assert.ok(G.zeit > 50, 'Spiel lief durch');
  const falsch = new WebSocket(`${url}?raum=XXXX&kennung=fremdes-handy`);
  const grund = await new Promise((ja) => falsch.once('close', ja));
  assert.equal(grund, 4001, 'falscher Raumcode wird abgewiesen');
  await server.schliesse();
});
