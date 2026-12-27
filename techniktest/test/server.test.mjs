import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import WebSocket from 'ws';
import { startServer } from '../server.mjs';

const PING = 60;
let srv, open, dir = null;
beforeEach(async () => { srv = await startServer({ port: 0, pingMs: PING }); open = []; });
afterEach(async () => { open.forEach((c) => c.ws.terminate()); await srv.close(); await new Promise((r) => setTimeout(r, 20)); if (dir) rmSync(dir, { recursive: true }); dir = null; });

function connect(query, opts) {
  const ws = new WebSocket(`ws://127.0.0.1:${srv.port}/ws?${query}`, opts);
  const c = { ws, msgs: [], send: (m) => ws.send(typeof m === 'string' ? m : JSON.stringify(m)) };
  ws.on('message', (b) => c.msgs.push(JSON.parse(b)));
  c.next = async (match, ms = 1000) => {
    const end = Date.now() + ms;
    for (;;) {
      const i = c.msgs.findIndex(match);
      if (i >= 0) return c.msgs.splice(i, 1)[0];
      if (Date.now() > end) throw new Error('Nachricht blieb aus, vorhanden: ' + JSON.stringify(c.msgs));
      await new Promise((r) => setTimeout(r, 5));
    }
  };
  open.push(c);
  return new Promise((res, rej) => { ws.on('open', () => res(c)); ws.on('error', rej); });
}
const is = (t) => (m) => m.t === t;

test('gleiches Handy erhält nach Neuverbindung dieselbe id', async () => {
  const host = await connect('role=host');
  const a = await connect('role=phone&token=aaa');
  const { id } = await host.next(is('join'));
  a.ws.close();
  assert.equal((await host.next(is('leave'))).id, id);
  await connect('role=phone&token=aaa');
  assert.equal((await host.next(is('join'))).id, id);
});

test('zweiter Tab ersetzt den ersten, ohne dass die Person als gegangen gilt', async () => {
  const host = await connect('role=host');
  const a = await connect('role=phone&token=aaa');
  const { id } = await host.next(is('join'));
  const b = await connect('role=phone&token=aaa');
  await a.next(is('replaced'));
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(host.msgs.filter(is('leave')).length, 0);
  host.send({ t: 'out', to: { [id]: { v: 1 } } });
  assert.deepEqual((await b.next(is('view'))).d, { v: 1 });
});

test('neu geladener Gastgeber erfährt alle verbundenen Handys', async () => {
  const h1 = await connect('role=host');
  await connect('role=phone&token=aaa');
  await connect('role=phone&token=bbb');
  await h1.next(is('join')); await h1.next(is('join'));
  const h2 = await connect('role=host');
  const ids = [(await h2.next(is('join'))).id, (await h2.next(is('join'))).id];
  assert.equal(new Set(ids).size, 2);
  await h1.next(is('replaced'));
});

test('jedes Handy erhält nur seine eigene Ansicht', async () => {
  const host = await connect('role=host');
  const a = await connect('role=phone&token=aaa');
  const ida = (await host.next(is('join'))).id;
  const b = await connect('role=phone&token=bbb');
  const idb = (await host.next(is('join'))).id;
  host.send({ t: 'out', to: { [ida]: 'A', [idb]: 'B' } });
  assert.equal((await a.next(is('view'))).d, 'A');
  assert.equal((await b.next(is('view'))).d, 'B');
  assert.equal(a.msgs.filter(is('view')).length, 0);
});

test('Eingaben tragen die id des Absenders', async () => {
  const host = await connect('role=host');
  const a = await connect('role=phone&token=aaa');
  const { id } = await host.next(is('join'));
  a.send({ t: 'in', d: { crank: 1 }, id: 'gefälscht' });
  assert.deepEqual(await host.next(is('in')), { t: 'in', id, d: { crank: 1 } });
});

test('Ping läuft über den Gastgeber und zurück', async () => {
  const host = await connect('role=host');
  const a = await connect('role=phone&token=aaa');
  const { id } = await host.next(is('join'));
  a.send({ t: 'ping', n: 7 });
  assert.deepEqual(await host.next(is('ping')), { t: 'ping', id, n: 7 });
  host.send({ t: 'pong', id, n: 7 });
  assert.equal((await a.next(is('pong'))).n, 7);
});

test('stummes Handy gilt nach 2.5 Ping-Abständen als gegangen', async () => {
  const host = await connect('role=host');
  await connect('role=phone&token=aaa', { autoPong: false });
  await host.next(is('join'));
  const t0 = Date.now();
  await host.next(is('leave'));
  assert.ok(Date.now() - t0 <= 2.5 * PING, `dauerte ${Date.now() - t0} ms`);
});

test('Handy erfährt, ob der Gastgeber da ist', async () => {
  const a = await connect('role=phone&token=aaa');
  assert.equal((await a.next(is('host'))).on, false);
  const host = await connect('role=host');
  assert.equal((await a.next(is('host'))).on, true);
  host.ws.close();
  assert.equal((await a.next(is('host'))).on, false);
});

test('unbrauchbare Nachrichten stören den Betrieb nicht', async () => {
  const host = await connect('role=host');
  const a = await connect('role=phone&token=aaa');
  await host.next(is('join'));
  for (const bad of ['{kaputt', 'null', '5', '{"t":"out","to":null}']) { a.send(bad); host.send(bad); }
  a.send({ t: 'in', d: { ok: 1 } });
  assert.deepEqual((await host.next(is('in'))).d, { ok: 1 });
});

test('Zähler trennt Handys und Gastgeber', async () => {
  const host = await connect('role=host');
  const a = await connect('role=phone&token=aaa');
  await host.next(is('join'));
  a.send({ t: 'in', d: 1 }); a.send({ t: 'in', d: 2 });
  await host.next((m) => m.d === 2);
  host.send({ t: 'pong', id: 'niemand', n: 1 });
  await new Promise((r) => setTimeout(r, 30));
  const s = srv.stats();
  assert.deepEqual([s.inPhone, s.inHost, s.connections], [2, 1, 2]);
});

test('liefert Seiten aus, aber nichts ausserhalb von public', async () => {
  const get = (p) => fetch(`http://127.0.0.1:${srv.port}${p}`);
  const qr = await get('/qr.svg');
  assert.equal(qr.status, 200);
  assert.match(await qr.text(), /<svg/);
  for (const p of ['/..%2fpackage.json', '/%2e%2e/server.mjs', '/package.json', '/%E0%A4%A']) {
    assert.ok([400, 404].includes((await get(p)).status), p);
  }
});

test('auch ein zweiter Tab wird dem Gastgeber gemeldet, damit er eine Ansicht erhält', async () => {
  const host = await connect('role=host');
  await connect('role=phone&token=aaa');
  const { id } = await host.next(is('join'));
  await connect('role=phone&token=aaa');
  assert.equal((await host.next(is('join'))).id, id);
});

test('Messwerte landen mit Zeit und Absender im Protokoll und zählen nicht als Spielnachricht', async () => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'protokoll-'));
  await srv.close();
  srv = await startServer({ port: 0, pingMs: PING, logDir: dir });
  const host = await connect('role=host');
  const a = await connect('role=phone&token=geheim');
  const { id } = await host.next(is('join'));
  a.send({ t: 'log', d: { was: 'test', wert: 5 } });
  await a.next(is('saved'));
  const text = readFileSync(path.join(dir, readdirSync(dir)[0]), 'utf8');
  const lines = text.trim().split('\n').map((l) => JSON.parse(l));
  const line = lines.find((l) => l.was === 'test');
  assert.equal(line.von, id);
  assert.equal(line.wert, 5);
  assert.ok(line.zeit);
  assert.ok(lines.some((l) => l.was === 'verbunden' && l.von === id));
  assert.doesNotMatch(text, /geheim/);
  assert.equal(srv.stats().inPhone, 0);
});
