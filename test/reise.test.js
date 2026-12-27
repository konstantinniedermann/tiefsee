// Ein Mensch am Handybrowser und drei Computer-Mitspieler: vom QR-Code bis in den Hafen und weiter, im Zeitraffer.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mensch } from './mensch.js';
import { buehne, warte } from './schauen.js';

test('vom QR-Code bis in den Hafen', { timeout: 170000 }, async () => {
  const b = await buehne({ handys: 1 });
  try {
    const [h] = b.handys;
    await h.fill('#name', 'Test');
    await h.click('#mit');
    for (let i = 0; i < 3; i++) await b.tv.click('[data-b="1"]');
    await warte(600);
    const m = new Mensch(h);
    await b.tv.evaluate(() => /** @type {any} */ (window).tiefsee.raffer(6));
    await b.tv.click('#los');
    const lage = () =>
      b.tv.evaluate(() => {
        const G = /** @type {any} */ (window).tiefsee.spiel();
        return { phase: G.phase, level: G.level, zeit: G.zeit, s: G.s, huelle: G.huelle, code: G.hafen?.code };
      });
    const ende = Date.now() + 140000;
    let G = await lage();
    let hafen = null;
    while (Date.now() < ende && !(hafen && G.phase === 'level')) {
      await m.schritt();
      await warte(25);
      G = await lage();
      if (G.phase === 'hafen') hafen ??= G;
    }
    assert.ok(hafen, `Hafen nicht erreicht: ${JSON.stringify(G)} ${JSON.stringify(m.tat)}`);
    assert.equal(G.level, 2, 'nach dem Hafen beginnt Level 2');
    assert.deepEqual(b.fehler, []);
    // Neu laden: der Stand ist gesichert
    await b.tv.reload();
    await b.tv.waitForSelector('#weiter:not([hidden])', { timeout: 5000 });
    await b.tv.click('#weiter');
    await warte(300);
    assert.equal((await lage()).level, 2);
    console.log(`Hafen nach ${Math.round(hafen.zeit)} s Spielzeit, Handgriffe: ${JSON.stringify(m.tat)}`);
  } finally {
    await b.ende();
  }
});
