// Vermittlung: liefert die Seiten aus und reicht Nachrichten zwischen Fernseher und Handys weiter. Kennt das Spiel nicht.
import { createHash, randomInt } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import qrcode from 'qrcode-generator';
import { WebSocketServer } from 'ws';

const WURZEL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORDNER = ['spiel', 'bots', 'fernseher', 'handy', 'zeichnen', 'ton', 'schrift'];
const SEITEN = { '/': '/handy/index.html', '/fernseher': '/fernseher/index.html' };
const ARTEN = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.m4a': 'audio/mp4',
};
const BUCHSTABEN = 'ABCDEFGHJKLMNPRSTUVWXYZ';

export function wlanAdresse() {
  const alle = Object.entries(os.networkInterfaces())
    .filter(([name]) => /^(en|eth|wl)/.test(name))
    .flatMap(([, liste]) => liste ?? [])
    .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'));
  return alle[0]?.address ?? '127.0.0.1';
}
const frei = (port, host) =>
  new Promise((ja) => {
    const s = net
      .createServer()
      .once('error', () => ja(false))
      .once('listening', () => s.close(() => ja(true)));
    s.listen(port, host);
  });
/** Erster Port ab dem gewünschten, der lokal und im WLAN frei ist */
export async function freierPort(ab = 8080) {
  for (let p = ab; p < ab + 100; p++)
    if ((await frei(p, '127.0.0.1')) && (await frei(p, wlanAdresse())) && (await frei(p, '0.0.0.0'))) return p;
  throw new Error('Kein freier Port gefunden');
}

export async function starteServer({
  port,
  pingMs = 3000,
  code = Array.from({ length: 4 }, () => BUCHSTABEN[randomInt(BUCHSTABEN.length)]).join(''),
}) {
  let fernseher = null;
  const handys = new Map();
  const zaehler = { vonHandy: 0, vonFernseher: 0 };
  const sende = (ws, m) => {
    if (ws?.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m));
  };

  const server = http.createServer(async (req, res) => {
    const antworte = (status, art, inhalt) => {
      const packen =
        /text|json|javascript|ttf/.test(art) && inhalt.length > 1000 && /gzip/.test(String(req.headers['accept-encoding']));
      res.writeHead(status, {
        'content-type': art,
        'cache-control': 'no-cache',
        'x-content-type-options': 'nosniff',
        ...(packen ? { 'content-encoding': 'gzip' } : {}),
      });
      res.end(packen ? gzipSync(inhalt) : inhalt);
    };
    let p;
    try {
      p = decodeURIComponent((req.url ?? '/').split('?')[0]);
    } catch {
      return antworte(400, 'text/plain', 'Ungültig');
    }
    if (p === '/info') {
      const url = `http://${wlanAdresse()}:${port}`;
      const qr = qrcode(0, 'M');
      qr.addData(`${url}/?r=${code}`);
      qr.make();
      const n = qr.getModuleCount();
      const punkte = Array.from({ length: n }, (_, y) =>
        Array.from({ length: n }, (_, x) => (qr.isDark(y, x) ? '1' : '0')).join(''),
      );
      return antworte(200, 'application/json', JSON.stringify({ url: url.replace('http://', ''), code, qr: punkte }));
    }
    if (p === '/klaenge') {
      // Welche eigenen Aufnahmen gibt es? Alles andere kommt aus den Platzhaltern
      const liste = await readdir(path.join(WURZEL, 'ton/eigen')).catch(() => []);
      const eigene = liste.filter((f) => /^[a-z-]+\.m4a$/.test(f)).map((f) => f.slice(0, -4));
      return antworte(200, 'application/json', JSON.stringify(eigene));
    }
    if (p === '/stimmen') {
      const liste = await readdir(path.join(WURZEL, 'ton/stimme')).catch(() => []);
      const seiten = liste.map((f) => /^erzaehler-([a-z]+)\.m4a$/.exec(f)?.[1]).filter(Boolean);
      return antworte(200, 'application/json', JSON.stringify(seiten));
    }
    const datei = path.join(WURZEL, SEITEN[p] ?? p);
    const teil = path.relative(WURZEL, datei).split(path.sep);
    if (!ORDNER.includes(teil[0]) || teil.some((t) => t.startsWith('.')) || !ARTEN[path.extname(datei)])
      return antworte(404, 'text/plain', 'Nicht gefunden');
    try {
      if (!(await stat(datei)).isFile()) throw new Error('kein File');
      const inhalt = await readFile(datei);
      // Safari spielt Videos nur ab, wenn der Server Teilabrufe beantwortet
      const bereich = /^bytes=(\d+)-(\d*)$/.exec(String(req.headers.range ?? ''));
      if (bereich && Number(bereich[1]) < inhalt.length) {
        const von = Number(bereich[1]);
        if (bereich[2] && Number(bereich[2]) < von) {
          res.writeHead(416, { 'content-range': `bytes */${inhalt.length}` });
          return res.end();
        }
        const bis = Math.min(bereich[2] ? Number(bereich[2]) : inhalt.length - 1, inhalt.length - 1);
        res.writeHead(206, {
          'content-type': ARTEN[path.extname(datei)],
          'content-range': `bytes ${von}-${bis}/${inhalt.length}`,
          'accept-ranges': 'bytes',
          'cache-control': 'no-cache',
        });
        return res.end(inhalt.subarray(von, bis + 1));
      }
      antworte(200, ARTEN[path.extname(datei)], inhalt);
    } catch {
      antworte(404, 'text/plain', 'Nicht gefunden');
    }
  });

  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024 });
  wss.on('connection', (ws, req) => {
    // Nur die eigenen Seiten dürfen mitreden, nicht irgendeine Webseite im selben Browser
    const herkunft = req.headers.origin;
    if (herkunft && herkunft.replace(/^https?:\/\//, '') !== req.headers.host) return ws.close(4003, 'Fremde Herkunft');
    const q = new URL(req.url ?? '/', 'http://x').searchParams;
    ws.on('error', () => {});
    /** @type {any} */ (ws).lebt = true;
    ws.on('pong', () => {
      /** @type {any} */ (ws).lebt = true;
    });
    if (q.get('rolle') === 'fernseher') {
      if (fernseher?.readyState === 1 && !q.has('neu')) {
        sende(ws, { t: 'besetzt' });
        return ws.close(4003, 'besetzt');
      }
      return alsFernseher(ws);
    }
    const kennung = q.get('kennung') ?? '';
    if (kennung.length < 8 || kennung.length > 80) return ws.close(4000, 'Kennung fehlt');
    if ((q.get('raum') ?? '').toUpperCase() !== code) return ws.close(4001, 'Falscher Raumcode');
    alsHandy(ws, `h${createHash('sha256').update(kennung).digest('hex').slice(0, 10)}`);
  });

  function alsFernseher(ws) {
    if (fernseher) {
      sende(fernseher, { t: 'ersetzt' });
      fernseher.close(4002, 'ersetzt');
    }
    fernseher = ws;
    for (const id of handys.keys()) sende(ws, { t: 'da', id });
    handys.forEach((h) => sende(h, { t: 'fernseher', an: true }));
    ws.on('message', (roh) => {
      zaehler.vonFernseher++;
      let m;
      try {
        m = JSON.parse(String(roh));
      } catch {
        return;
      }
      if (m?.t === 'an' && m.an && typeof m.an === 'object')
        for (const [id, d] of Object.entries(m.an)) sende(handys.get(id), { t: 'v', d });
    });
    ws.on('close', () => {
      if (fernseher !== ws) return;
      fernseher = null;
      handys.forEach((h) => sende(h, { t: 'fernseher', an: false }));
    });
  }
  function alsHandy(ws, id) {
    const alt = handys.get(id);
    handys.set(id, ws);
    if (alt) {
      sende(alt, { t: 'ersetzt' });
      alt.close(4002, 'ersetzt');
    }
    sende(ws, { t: 'fernseher', an: !!fernseher });
    sende(fernseher, { t: 'da', id });
    let marken = 60;
    let zuletzt = Date.now();
    ws.on('message', (roh) => {
      // Handys schicken wenig. Was darüber hinausgeht, fällt weg.
      const jetzt = Date.now();
      marken = Math.min(60, marken + ((jetzt - zuletzt) / 1000) * 60);
      zuletzt = jetzt;
      if (--marken < 0 || /** @type {Buffer} */ (roh).length > 600) return;
      zaehler.vonHandy++;
      let d;
      try {
        d = JSON.parse(String(roh));
      } catch {
        return;
      }
      if (d && typeof d === 'object') sende(fernseher, { t: 'von', id, d });
    });
    ws.on('close', () => {
      if (handys.get(id) !== ws) return;
      handys.delete(id);
      sende(fernseher, { t: 'weg', id });
    });
  }

  // Browser sehen WebSocket-Pings nicht, darum zusätzlich ein Lebenszeichen als Nachricht.
  const takt = setInterval(() => {
    for (const ws of wss.clients) {
      const w = /** @type {any} */ (ws);
      if (!w.lebt) {
        ws.terminate();
        continue;
      }
      w.lebt = false;
      ws.ping();
      sende(ws, { t: 'puls' });
    }
  }, pingMs);
  await new Promise((ja, nein) => {
    server.once('error', nein);
    server.listen(port, () => ja(null));
  });
  return {
    port,
    code,
    zaehler,
    schliesse: () =>
      new Promise((ja) => {
        clearInterval(takt);
        for (const ws of wss.clients) ws.terminate();
        wss.close();
        server.close(() => ja(null));
        server.closeAllConnections();
      }),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = await freierPort(Number(process.env.PORT ?? 8080));
  await starteServer({ port });
  console.log('\n  Tiefsee läuft.\n');
  console.log(`  Fernseher (im Browser öffnen):  http://${wlanAdresse()}:${port}/fernseher`);
  console.log('  Handys: den QR-Code am Fernseher scannen\n');
  console.log('  Beenden mit Ctrl+C\n');
}
