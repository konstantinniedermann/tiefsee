// Fehler, die die Prüfung gefunden hat. Jeder Test zeigte den Fehler vor der Korrektur.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import WebSocket from 'ws';
import { BotCrew } from '../bots/bot.js';
import { freierPort, starteServer } from '../server/server.js';
import { geh } from '../spiel/crew.js';
import { karteVon, neueRunde, neuesSpiel, schritt, setzeBots, setzeLevel, sichere, starte } from '../spiel/spiel.js';

const neu = (level, n, saat = 1) => {
  const G = neuesSpiel({ saat, reise: { level, ausbau: [], material: 0, zweiter: false } });
  setzeLevel(G, level);
  setzeBots(G, n);
  starte(G, level);
  return G;
};
test('Sichern mitten in einem Auftrag hinterlässt keine herrenlosen Dinge', () => {
  const G = neu(4, 4);
  const karte = karteVon(4);
  const g = karte.stelle('g');
  Object.assign(G.boot, { x: karte.knoten.g[0], y: karte.knoten.g[1] });
  G.s = g;
  for (const L of G.lagen) if (karte.stelle(karte.D.lagen[L.i].bei) < g) L.z = 'fertig';
  for (let i = 0; i < 900 && !G.funde.some((f) => f.art === 'stein'); i++) schritt(G);
  assert.ok(
    G.funde.some((f) => f.art === 'stein'),
    'Auftrag läuft',
  );
  sichere(G);
  assert.equal(G.sicherung.funde.filter((f) => f.art === 'stein').length, 0);
  G.huelle = 0;
  G.notWeg = true;
  schritt(G);
  const crew = new BotCrew(1);
  while (G.phase === 'level' && G.zeit < 900) {
    crew.takt(G);
    schritt(G);
  }
  assert.notEqual(G.phase, 'level');
});
test('Neue Reise startet auch, wenn jemand zuletzt am Leck war', () => {
  const alt = neu(1, 9);
  alt.figuren.b0.job = { typ: 'leck', n: 0 };
  for (const f of Object.values(alt.figuren)) f.job ??= { typ: 'leck', n: 0 };
  const G = neueRunde(alt, { saat: 2 });
  starte(G);
  for (let i = 0; i < 300; i++) schritt(G);
  assert.equal(G.phase, 'level');
});
test('ein neues Leck am selben Ort lässt sich wieder abdichten', () => {
  const G = neu(1, 1);
  const f = G.figuren.b0;
  G.lecks[0] = { dicht: 0, zuege: 0, seit: 0 };
  geh(G, f, 'leck0');
  for (let i = 0; i < 90; i++) schritt(G);
  G.lecks[0] = null;
  f.job.fertig = true;
  for (let i = 0; i < 90; i++) schritt(G);
  G.lecks[0] = { dicht: 0, zuege: 0, seit: 0 };
  for (let i = 0; i < 90; i++) schritt(G);
  assert.ok(!f.job.fertig);
});
test('ein zweiter Fernseher verdrängt den ersten nur auf Wunsch, fremde Seiten nie', async (t) => {
  const port = await freierPort(8700);
  const s = await starteServer({ port, code: 'TEST' });
  t.after(() => s.schliesse());
  const verbinde = (mehr = '', kopf = {}) =>
    new Promise((ja) => {
      const w = new WebSocket(`ws://127.0.0.1:${port}/ws?rolle=fernseher${mehr}`, { headers: kopf });
      const h = { w, zu: 0 };
      w.on('error', () => {});
      w.on('close', (c) => (h.zu = c || 1));
      setTimeout(() => ja(h), 150);
    });
  const a = await verbinde();
  const b = await verbinde();
  const c = await verbinde('&neu=1', { origin: 'http://fremd.example' });
  assert.equal(a.zu, 0);
  assert.equal(b.zu, 4003);
  assert.ok(c.zu);
  await verbinde('&neu=1', { origin: `http://127.0.0.1:${port}` });
  assert.equal(a.zu, 4002);
});
