// Vierter Spieltest: «Dorthin!» auf beiden Lichtplätzen, Linse ganz sauber, gleicher Lichtkegel, Namen im Plan, Hilfe erst nach 3 s.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Bot } from '../bots/bot.js';
import { ansicht } from '../spiel/ansicht.js';
import { halbwinkel, kegelform, reichweite } from '../spiel/boot.js';
import { geh } from '../spiel/crew.js';
import { LEVELS as ALLE } from '../spiel/levels/alle.js';
import { beitreten, handle, neuesSpiel, schritt, setzeLevel, starte } from '../spiel/spiel.js';
import { buehne, warte } from './schauen.js';

const lauf = (G, s) => {
  for (let i = 0; i < s * 30; i++) schritt(G);
};
function crew(namen, platz) {
  const G = neuesSpiel({ saat: 1, reise: { level: 2, ausbau: [], material: 0, zweiter: false } });
  setzeLevel(G, 2);
  namen.forEach((name, i) => beitreten(G, `p${i}`, { name, hut: i }));
  starte(G, 2);
  if (platz === 'fenster') {
    G.jobs.fenster = { t: 0 };
    G.algen = 0.8;
  }
  if (platz) geh(G, G.figuren.p0, platz);
  lauf(G, 1.5);
  return G;
}

test('die Linse ist erst fertig, wenn der letzte Fleck weg ist', () => {
  const G = crew(['A'], 'fenster');
  handle(G, 'p0', { a: 'job', s: 'wisch', rest: 0.02 });
  assert.ok(!ansicht(G, 'p0').job.fertig, 'ein Fleck ist noch da');
  assert.ok(G.algen > 0 && G.algen < 0.05, 'es wird mit jedem Fleck heller');
  for (const rest of [null, '0', Number.NaN, 0.9]) handle(G, 'p0', { a: 'job', s: 'wisch', rest });
  assert.equal(ansicht(G, 'p0').job.rest, 0.02, 'Unsinn und Veraltetes zählen nicht');
  handle(G, 'p0', { a: 'job', s: 'wisch', rest: 0 });
  assert.ok(ansicht(G, 'p0').job.fertig);
  assert.equal(G.algen, 0);
});
test('auch Computer-Mitspieler putzen die Linse bis zum letzten Fleck', () => {
  const G = crew(['A'], 'fenster');
  const bot = new Bot('p0', 1);
  bot.aus = [];
  for (let i = 0; i < 60 && !G.figuren.p0.job.fertig; i++) {
    bot.job(ansicht(G, 'p0').job, i);
    for (const m of bot.aus.splice(0)) handle(G, 'p0', m);
  }
  assert.ok(G.figuren.p0.job.fertig && G.algen === 0);
});
test('der Lichtkegel beginnt an der Laterne und behält bei jeder Breite seine Fläche', () => {
  const G = crew(['A'], 'licht1');
  const form = (v) => {
    G.licht.breite = v;
    return kegelform(0, halbwinkel(G), reichweite(G));
  };
  const [schmal, breit] = [form(0), form(1)];
  assert.ok(schmal.lang > breit.lang * 1.5 && schmal.halb < breit.halb / 3);
  assert.ok(Math.abs((schmal.halb * schmal.lang ** 2) / (breit.halb * breit.lang ** 2) - 1) < 0.01);
  assert.ok(schmal.x > 350 && schmal.x < 430, 'Spitze knapp hinter der Laterne, nicht in der Krake');
});
test('im Bootsplan steht der Anfangsbuchstabe, bei Gleichheit sind es zwei', () => {
  const G = crew(['Lea', 'jonas', 'Jo', 'J']);
  const p = Object.values(ansicht(G, 'p0').plan.stationen).flatMap((s) => s.p);
  const k = Object.fromEntries(p.filter(Boolean).map((w) => [w.id, w.kurz]));
  assert.deepEqual(k, { p0: 'L', p1: 'Jo', p2: 'Jo', p3: 'J' });
});
test('die Hilfe wartet 3 Sekunden ohne Eingabe', async () => {
  const H = await import('../handy/hilfe.js');
  H.eingabe(1000);
  assert.ok(!H.zoegert(3900));
  assert.ok(H.zoegert(4000));
  const j = { typ: 'laden' };
  assert.ok(H.beginntNeu({ ...j, fertig: true }, j), 'dieselbe Aufgabe nochmals');
  assert.ok(H.beginntNeu(null, j) && !H.beginntNeu(j, j) && !H.beginntNeu(j, { ...j, fertig: true }));
  H.eingabe(5000);
  assert.ok(!H.zoegert(5100));
});
test('Zurufe nennen den Platz beim Namen', () => {
  for (const D of ALLE) assert.doesNotMatch(JSON.stringify(D), /\bArm\b/);
});

test('am Handy: «Dorthin!» am Sonarplatz ziehen und die Linse ganz putzen', async () => {
  const b = await buehne();
  try {
    const [h] = b.handys;
    const T = (f, x) => b.tv.evaluate(f, x);
    await h.fill('#name', 'Test');
    await h.click('#mit');
    for (let i = 0; i < 7; i++) await b.tv.click('[data-b="1"]');
    await b.tv.waitForFunction(() => Object.keys(/** @type {any} */ (window).tiefsee.spiel().figuren).length === 8);
    await b.tv.click('#los');
    await T(() => {
      const G = /** @type {any} */ (window).tiefsee.spiel();
      const ich = Object.values(G.figuren).find((f) => !f.bot);
      // Ruhige Lage: keine Geschichte, kein Einstieg, nichts Feindliches
      Object.assign(G, { einfuehrung: false, szene: null, lehre: false, auftrag: null, lagen: [], wesen: [] });
      for (const f of /** @type {any[]} */ (Object.values(G.figuren))) if (/^licht/.test(f.platz ?? '')) f.platz = null;
      Object.assign(ich, { platz: 'licht2', lauf: null });
      Object.assign(Object.values(G.figuren).find((f) => f.bot && !f.platz) ?? {}, { platz: 'licht1', lauf: null });
    });
    const flaeche = (id) =>
      h.evaluate((i) => {
        const B = /** @type {any} */ (window).handy.blatt;
        const f = B.flaechen.find((q) => q.id === i);
        return f && { ...f, mass: innerHeight / B.h };
      }, id);
    const bis = (id) =>
      h.waitForFunction((i) => /** @type {any} */ (window).handy.blatt.flaechen.some((q) => q.id === i), id, { timeout: 8000 });
    await bis('dahin');
    const k = await flaeche('dahin');
    const [x, y] = [k.x + k.b / 2, (k.y + k.h / 2) * k.mass];
    // Was das Handy hinausschickt, ohne Meldungen über Gelerntes
    await h.evaluate(() => {
      const w = /** @type {any} */ (window);
      w.post = [];
      const alt = WebSocket.prototype.send;
      WebSocket.prototype.send = function (d) {
        w.post.push(JSON.parse(String(d)).a);
        return alt.call(this, d);
      };
    });
    const gesendet = () =>
      h.evaluate(() => /** @type {any} */ (window).post.splice(0).filter((a) => ['sag', 'licht', 'breite'].includes(a)));
    const ansage = () => T(() => /** @type {any} */ (window).tiefsee.spiel().ruf?.typ === 'dahin');
    await h.mouse.move(x, y);
    await h.mouse.down();
    await h.mouse.up();
    await warte(150);
    assert.equal(await ansage(), false, 'Antippen allein sagt keine Richtung');
    await h.mouse.down();
    await h.mouse.move(x - 30, y - 30);
    await h.mouse.move(x - 80, y - 80);
    await h.mouse.up();
    await b.tv.waitForFunction(() => /** @type {any} */ (window).tiefsee.spiel().ruf?.typ === 'dahin', null, { timeout: 3000 });
    const G = await T(() => {
      const q = /** @type {any} */ (window).tiefsee.spiel();
      return { w: q.ruf.w, darf: q.figuren[q.ruf.von].platz };
    });
    assert.equal(G.darf, 'licht2');
    assert.ok(Math.abs(G.w - (-3 * Math.PI) / 4) < 0.1, `Richtung ${G.w}`);
    assert.deepEqual(await gesendet(), ['sag'], 'der Lichtkegel bleibt, wo er ist');

    // Dasselbe am Platz mit dem Lichtkegel
    await T(() => {
      const q = /** @type {any} */ (window).tiefsee.spiel();
      const ich = Object.values(q.figuren).find((f) => !f.bot);
      for (const f of /** @type {any[]} */ (Object.values(q.figuren))) if (f.platz === 'licht1') f.platz = null;
      Object.assign(ich, { platz: 'licht1', lauf: null });
      q.ruf = null;
    });
    await bis('kegel');
    await bis('dahin');
    await gesendet();
    await h.mouse.move(x, y);
    await h.mouse.down();
    await h.mouse.move(x - 80, y);
    await h.mouse.up();
    await b.tv.waitForFunction(() => /** @type {any} */ (window).tiefsee.spiel().ruf?.typ === 'dahin', null, { timeout: 3000 });
    assert.deepEqual(await gesendet(), ['sag']);

    // Linse: alles ausser der untersten Reihe, dann der Rest
    await T(() => {
      const q = /** @type {any} */ (window).tiefsee.spiel();
      q.jobs.fenster = { t: q.zeit };
      q.algen = 0.9;
    });
    await h.evaluate(() => /** @type {any} */ (window).handy.sende({ a: 'platz', p: 'fenster' }));
    await bis('wisch');
    const f = await flaeche('wisch');
    const wische = async (von, zu) => {
      await h.mouse.move(20, von * f.mass);
      await h.mouse.down();
      for (let yy = von; yy <= zu; yy += 18) {
        await h.mouse.move(20, yy * f.mass);
        await h.mouse.move(370, yy * f.mass);
      }
      await h.mouse.up();
      await warte(250);
      return h.evaluate(() => /** @type {any} */ (window).handy.ansicht().job);
    };
    const mitte = f.y + f.h / 2;
    const halb = await wische(f.y + 4, mitte);
    assert.ok(!halb.fertig && halb.rest > 0.1 && halb.rest < 0.7, JSON.stringify(halb));
    // Neu geladen geht es dort weiter, wo man war
    await h.reload();
    await bis('wisch');
    await warte(300);
    assert.ok(Math.abs((await h.evaluate(() => /** @type {any} */ (window).handy.ansicht().job.rest)) - halb.rest) < 0.05);
    assert.ok((await wische(f.y + 4, f.y + f.h - 4)).fertig);
    assert.deepEqual(b.fehler, []);
  } finally {
    await b.ende();
  }
});
