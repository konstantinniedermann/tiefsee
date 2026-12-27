// Techniktest (Wegwerfprogramm): liefert Seiten aus und vermittelt Nachrichten. Kennt das Spiel nicht.
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { appendFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import qrcode from 'qrcode-generator';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const PAGES = { '/': '/phone.html', '/host': '/host.html', '/testbild': '/testbild.html' };

export function lanAddress() {
  const all = Object.entries(os.networkInterfaces())
    .filter(([name]) => /^(en|eth|wl)/.test(name))
    .flatMap(([, list]) => list)
    .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'));
  return all[0]?.address ?? '127.0.0.1';
}

export async function startServer({ port, pingMs = 4000, logDir = null }) {
  let host = null;
  let nextId = 1;
  const ids = new Map(); // token -> id
  const phones = new Map(); // id -> ws
  const count = { inPhone: 0, inHost: 0 };
  let recent = [];

  // Protokoll: eine Zeile je Ereignis, ohne Adressen und ohne Kennung der Handys.
  const stamp = new Date().toLocaleString('sv-SE').replace(' ', '_').replaceAll(':', '-');
  const logFile = logDir && path.join(logDir, `${stamp}.jsonl`);
  if (logDir) mkdirSync(logDir, { recursive: true });
  const log = (von, d) => {
    if (!logFile) return;
    try { appendFileSync(logFile, JSON.stringify({ zeit: new Date().toLocaleString('sv-SE'), von, ...d }) + '\n'); } catch (e) { console.error('Protokoll nicht geschrieben:', e.message); }
  };

  const send = (ws, m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
  const tellPhones = (m) => phones.forEach((ws) => send(ws, m));
  const stats = () => {
    const now = Date.now();
    recent = recent.filter((t) => now - t < 60000);
    return { ...count, perMinute: recent.length, connections: phones.size + (host ? 1 : 0) };
  };

  const server = http.createServer(async (req, res) => {
    const reply = (code, type, body) => {
      res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
      res.end(body);
    };
    let p;
    try { p = decodeURIComponent(req.url.split('?')[0]); } catch { return reply(400, 'text/plain', 'Ungültig'); }
    const url = `http://${lanAddress()}:${server.address().port}`;
    if (p === '/qr.svg') {
      const qr = qrcode(0, 'M');
      qr.addData(url + '/');
      qr.make();
      return reply(200, 'image/svg+xml', qr.createSvgTag({ scalable: true, margin: 2 }));
    }
    if (p === '/info') return reply(200, 'application/json', JSON.stringify({ url, ...stats() }));
    const file = path.join(PUBLIC, PAGES[p] ?? p);
    if (!file.startsWith(PUBLIC + path.sep)) return reply(404, 'text/plain', 'Nicht gefunden');
    try {
      const body = await readFile(file);
      reply(200, TYPES[path.extname(file)] ?? 'application/octet-stream', body);
    } catch { reply(404, 'text/plain', 'Nicht gefunden'); }
  });

  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024 });

  function onHost(ws, agent) {
    log('fernseher', { was: 'verbunden', geraet: agent });
    if (host) { send(host, { t: 'replaced' }); host.close(); }
    host = ws;
    phones.forEach((_, id) => send(host, { t: 'join', id }));
    tellPhones({ t: 'host', on: true });
    ws.on('close', () => { if (host === ws) { host = null; log('fernseher', { was: 'getrennt', ...stats() }); tellPhones({ t: 'host', on: false }); } });
    return (m) => {
      if (m.t === 'out') for (const [id, d] of Object.entries(m.to ?? {})) send(phones.get(id), { t: 'view', d });
      if (m.t === 'pong') send(phones.get(m.id), { t: 'pong', n: m.n });
    };
  }

  function onPhone(ws, token, agent) {
    if (!ids.has(token)) ids.set(token, `p${nextId++}`);
    const id = ids.get(token);
    log(id, { was: 'verbunden', geraet: agent });
    const old = phones.get(id);
    phones.set(id, ws);
    if (old) { send(old, { t: 'replaced' }); old.close(); }
    send(host, { t: 'join', id });
    send(ws, { t: 'host', on: !!host });
    ws.on('close', () => { if (phones.get(id) === ws) { phones.delete(id); log(id, { was: 'getrennt' }); send(host, { t: 'leave', id }); } });
    return (m) => {
      if (m.t === 'in') send(host, { t: 'in', id, d: m.d });
      if (m.t === 'ping') send(host, { t: 'ping', id, n: m.n });
    };
  }

  wss.on('connection', (ws, req) => {
    const q = new URL(req.url, 'http://x').searchParams;
    const isHost = q.get('role') === 'host';
    const token = q.get('token');
    if (!isHost && !token) return ws.close();
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('error', () => {});
    const agent = String(req.headers['user-agent'] ?? '').slice(0, 200);
    const handle = isHost ? onHost(ws, agent) : onPhone(ws, token, agent);
    const who = isHost ? 'fernseher' : ids.get(token);
    ws.on('message', (raw) => {
      let m;
      try { m = JSON.parse(raw); } catch { m = null; }
      if (m?.t === 'log') {
        if (m.d && typeof m.d === 'object' && !Array.isArray(m.d) && raw.length < 20000) { log(who, { ...m.d, von: who }); send(ws, { t: 'saved' }); }
        return;
      }
      count[isHost ? 'inHost' : 'inPhone']++;
      recent.push(Date.now());
      if (m && typeof m === 'object') handle(m);
    });
  });

  // 'beat' ist für die Handys: Browser sehen WebSocket-Pings nicht.
  const timer = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (!ws.alive) return ws.terminate();
      ws.alive = false;
      ws.ping();
      send(ws, { t: 'beat' });
    });
  }, pingMs);

  await new Promise((res, rej) => { server.once('error', rej); server.listen(port, res); });
  return {
    port: server.address().port,
    stats,
    close: () => new Promise((res) => {
      clearInterval(timer);
      wss.clients.forEach((ws) => ws.terminate());
      wss.close();
      server.close(res);
      server.closeAllConnections();
    }),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const logDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'protokolle');
  const { port } = await startServer({ port: Number(process.env.PORT ?? 8080), pingMs: 2000, logDir });
  console.log(`Fernseher (Laptop):  http://${lanAddress()}:${port}/host`);
  console.log(`Handys:              http://${lanAddress()}:${port}/`);
  console.log(`Testbild (Laptop):   http://${lanAddress()}:${port}/testbild`);
}
