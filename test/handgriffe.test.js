// Ein Handgriff je Aufgabe, und jede sagt, wozu sie gut war.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ansicht } from '../spiel/ansicht.js';
import { geh } from '../spiel/crew.js';
import { beitreten, handle, neuesSpiel, schritt, setzeLevel, starte } from '../spiel/spiel.js';

function allein(platz) {
  const G = neuesSpiel({ saat: 1, reise: { level: 2, ausbau: [], material: 0, zweiter: false } });
  setzeLevel(G, 2);
  beitreten(G, 'p0', { name: 'P', hut: 0 });
  starte(G, 2);
  if (/^leck/.test(platz)) G.lecks[platz.at(-1)] = { dicht: 0, seit: 0 };
  if (/^(laden|kueche|fenster|funk)$/.test(platz)) G.jobs[platz] = { t: 0 };
  if (platz === 'laden') G.stoss.munition = 1;
  if (platz === 'fenster') G.algen = 0.8;
  geh(G, G.figuren.p0, platz);
  lauf(G, 1.5);
  return G;
}
const lauf = (G, s) => {
  for (let i = 0; i < s * 30; i++) schritt(G);
};
const tu = (G, a, mehr = {}) => handle(G, 'p0', { a, ...mehr });

test('der Griff am Rad zeigt, wohin sie schwimmt, der Hebel regelt das Tempo', () => {
  const G = allein('steuer1');
  tu(G, 'kurs', { w: Math.PI / 2 });
  lauf(G, 2);
  assert.ok(Math.hypot(G.boot.vx, G.boot.vy) < 3, 'ohne Fahrt bleibt sie stehen');
  tu(G, 'fahrt', { v: 1 });
  lauf(G, 2);
  assert.ok(G.boot.vy > 20 && Math.abs(G.boot.vx) < 5, 'schwimmt nach unten');
  tu(G, 'fahrt', { v: 0 });
  lauf(G, 6);
  assert.ok(G.boot.vy < 3);
});
test('im Takt gibt das Herz mehr Kraft, hektisches Drücken führt zu Herzrasen', () => {
  const gewinn = (gut) => {
    const G = allein('maschine1');
    G.strom.druck = 0.4;
    tu(G, 'herz', { gut });
    return G.strom.druck - 0.4;
  };
  assert.ok(gewinn(true) > gewinn(false) * 1.8 && gewinn(false) > 0);
  const G = allein('maschine1');
  for (let i = 0; i < 12; i++) {
    tu(G, 'herz', { gut: true });
    lauf(G, 0.2);
  }
  assert.ok(ansicht(G, 'p0').i.heiss);
});
test('der Schallstoss kommt beim Loslassen, und nur mit voller Luft', () => {
  const G = allein('arm1');
  tu(G, 'stoss', { an: true });
  lauf(G, 0.5);
  tu(G, 'stoss', { an: false });
  lauf(G, 2);
  assert.equal(G.statistik.stoesse, 0);
  tu(G, 'stoss', { an: true });
  lauf(G, 5);
  assert.equal(G.statistik.stoesse, 0, 'hält die Luft an');
  tu(G, 'stoss', { an: false });
  lauf(G, 0.1);
  assert.equal(G.statistik.stoesse, 1);
});
test('jede Aufgabe braucht einen Handgriff und nennt danach ihre Wirkung', () => {
  const tat = {
    leck0: (G) => (tu(G, 'job', { s: 'druck', an: true }), lauf(G, 4)),
    laden: (G) => (tu(G, 'job', { s: 'ein' }), tu(G, 'job', { s: 'ein' })),
    kueche: (G) => [...G.figuren.p0.job.rezept].forEach((i) => tu(G, 'job', { s: 'zutat', i })),
    fenster: (G) => Array.from({ length: 12 }, () => tu(G, 'job', { s: 'wisch', n: 0.1 })),
    funk: (G) => [...G.figuren.p0.job.ziel].forEach((i) => tu(G, 'job', { s: 'dreh', i })),
  };
  for (const [platz, mach] of Object.entries(tat)) {
    const G = allein(platz);
    const vorher = ansicht(G, 'p0').hinweis?.text;
    mach(G);
    const v = ansicht(G, 'p0');
    assert.ok(v.job.fertig, platz);
    assert.ok(vorher && v.hinweis.text && v.hinweis.text !== vorher, `${platz}: ${vorher} → ${v.hinweis?.text}`);
  }
});
test('nach mehreren Fehlversuchen geht es leichter, bis man den Platz wechselt', () => {
  const dauer = (leicht) => {
    const G = allein('leck0');
    if (leicht) tu(G, 'leicht', { k: 'leck' });
    tu(G, 'job', { s: 'druck', an: true });
    const t = G.zeit;
    while (G.lecks[0] && G.zeit - t < 20) schritt(G);
    return G.zeit - t;
  };
  assert.ok(dauer(true) < dauer(false) * 0.7);
  const G = allein('arm1');
  tu(G, 'leicht', { k: 'stoss' });
  tu(G, 'leicht', { k: '__proto__' });
  assert.deepEqual(Object.keys(G.figuren.p0.leicht), ['stoss']);
  geh(G, G.figuren.p0, 'licht1');
  assert.deepEqual(G.figuren.p0.leicht, {});
});
test('wer den Arm beim Luftholen verlässt, hinterlässt keinen geladenen Stoss', () => {
  const G = allein('arm1');
  tu(G, 'stoss', { an: true });
  lauf(G, 5);
  geh(G, G.figuren.p0, 'licht1');
  lauf(G, 3);
  assert.deepEqual([G.stoss.ladend, G.stoss.laden, G.statistik.stoesse], [false, 0, 0]);
  const H = allein('arm1');
  tu(H, 'stoss', { an: true });
  lauf(H, 5);
  tu(H, 'stoss', { an: false, ab: true });
  lauf(H, 0.2);
  assert.equal(H.statistik.stoesse, 0, 'vom Gerät unterbrochen');
});
test('fremde Namen in Nachrichten verderben die Kraft nicht', () => {
  const G = allein('maschine1');
  tu(G, 'kabel', { z: 'constructor' });
  lauf(G, 1);
  assert.deepEqual(Object.keys(G.strom.kabel), ['antrieb', 'licht', 'arm']);
  assert.ok(Number.isFinite(G.boot.x + G.strom.druck));
});
test('beim Lauschen steht das gesuchte Zeichen nie schon oben', () => {
  for (let i = 0; i < 20; i++) {
    const G = allein('funk');
    G.figuren.p0.job = { typ: 'funk', n: 0 };
    lauf(G, 0.1 + i / 30);
    const z = [0, ...G.figuren.p0.job.ziel];
    assert.ok(z.slice(1).every((v, k) => v !== z[k] && v >= 0 && v < 8));
  }
});
test('am geteilten Steuer sind im Einstieg beide dran', () => {
  const G = allein('steuer1');
  beitreten(G, 'p1', { name: 'Q', hut: 1 });
  geh(G, G.figuren.p1, 'steuer2');
  lauf(G, 1.5);
  G.auftrag = { schritt: true, was: 'steuer', st: 'steuer', wer: 'p0', text: '', seit: G.zeit };
  const [a, b] = ['p0', 'p1'].map((id) => ansicht(G, id));
  assert.deepEqual([a.dran, b.dran], ['steuer', 'steuer']);
  assert.match(a.hinweis.text, /Griff/);
  assert.match(b.hinweis.text, /Hebel/);
});
test('das Handy zählt Fehlversuche je Handgriff, Gelingen löscht sie', async () => {
  Object.defineProperty(globalThis, 'navigator', { value: { vibrate: () => true }, configurable: true });
  const H = await import('../handy/hilfe.js');
  const leichter = [];
  H.beiLeichter((k) => leichter.push(k));
  H.fehl('leck', 'Halten!');
  assert.equal(H.notfall(), null);
  H.fehl('leck', 'Halten!');
  assert.equal(H.notfall().wort, 'Halten!');
  H.gelungen('leck');
  assert.equal(H.notfall(), null);
  for (let i = 0; i < 4; i++) H.fehl('greif', 'Zielen', 'ziel');
  assert.equal(H.notfall().zeig, 'ziel');
  assert.deepEqual(leichter, ['greif']);
  H.vergissFehler();
  assert.ok(!H.leichter('greif') && !H.notfall());
});
