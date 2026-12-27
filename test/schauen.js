// Werkzeug: startet Server, Fernsehseite und ein Handy im Headless-Browser und macht Bilder.
// node test/schauen.js <zielordner> <webkit|chromium>
import { chromium, webkit } from 'playwright';
import { freierPort, starteServer } from '../server/server.js';

export const warte = (ms) => new Promise((ja) => setTimeout(ja, ms));
export async function buehne({ art = 'chromium', handys = 1, code = 'TEST', hoehe = 664 } = {}) {
  const port = await freierPort(8300 + Math.floor(Math.random() * 400));
  const server = await starteServer({ port, code });
  const browser = await (art === 'webkit' ? webkit : chromium).launch();
  const fehler = [];
  const horche = (seite, name) => {
    seite.on('pageerror', (e) => fehler.push(`${name}: ${e.message} ${e.stack?.split('\n')[1] ?? ''}`));
    seite.on('console', (m) => m.type() === 'error' && fehler.push(`${name}: ${m.text()} ${m.location().url}`));
  };
  const url = `http://127.0.0.1:${port}`;
  const tv = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  horche(tv, 'Fernseher');
  await tv.goto(`${url}/fernseher`);
  const H = [];
  for (let i = 0; i < handys; i++) {
    const s = await (
      await browser.newContext({ viewport: { width: 390, height: hoehe }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })
    ).newPage();
    horche(s, `Handy ${i}`);
    await s.goto(`${url}/?r=${code}`);
    H.push(s);
  }
  return { tv, handys: H, fehler, url, server, ende: async () => (await browser.close(), await server.schliesse()) };
}
