// Dritter Spieltest: Hebel, Regler am Licht, Tausch mit Rückzug, Fels in drei Schritten, Hilfen, Vibration.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ansicht, hauptsache } from '../spiel/ansicht.js';
import { beleuchtet, halbwinkel, laterne, reichweite, stelle } from '../spiel/boot.js';
import { geh } from '../spiel/crew.js';
import { beitreten, handle, karteVon, neuesSpiel, schritt, setzeLevel, starte } from '../spiel/spiel.js';
import { spiele } from './lauf.js';

const lauf = (G, s) => {
  for (let i = 0; i < s * 30; i++) schritt(G);
};
function crew(plaetze, level = 2) {
  const G = neuesSpiel({ saat: 1, reise: { level, ausbau: [], material: 0, zweiter: false } });
  setzeLevel(G, level);
  plaetze.forEach((_, i) => beitreten(G, `p${i}`, { name: `P${i}`, hut: i }));
  starte(G, level);
  for (const f of Object.values(G.figuren)) f.platz = null;
  plaetze.forEach((p, i) => geh(G, G.figuren[`p${i}`], p));
  lauf(G, 2.5);
  return G;
}
const summe = (G) => Object.values(G.strom.kabel).reduce((a, b) => a + b, 0);

test('Hebel: vier Teile Kraft, ein steigender zieht den höchsten anderen herunter, senken gibt frei', () => {
  const G = crew(['maschine1']);
  G.strom.kabel = { antrieb: 2, licht: 1, arm: 1 };
  handle(G, 'p0', { a: 'kabel', z: 'arm', n: 3 });
  assert.deepEqual(G.strom.kabel.arm, 3);
  assert.equal(summe(G), 4);
  handle(G, 'p0', { a: 'kabel', z: 'arm', n: 0 });
  assert.equal(summe(G), 1);
  for (const n of [-1, 4, 1.5, '2', null]) assert.equal(stelle(G, 'licht', n), false);
  assert.equal(stelle(G, '__proto__', 1), false);
});
test('Licht: breiter heisst kürzer, die Fläche bleibt, der Ausbau vergrössert beides', () => {
  const G = crew(['licht1']);
  const mass = (v) => {
    handle(G, 'p0', { a: 'breite', v });
    return { h: halbwinkel(G), r: reichweite(G) };
  };
  const tief = mass(0);
  const breit = mass(1);
  assert.ok(breit.h > tief.h * 3 && breit.r < tief.r * 0.6);
  assert.ok(Math.abs((breit.h * breit.r ** 2) / (tief.h * tief.r ** 2) - 1) < 0.01);
  G.ausbau.push('licht');
  assert.ok(halbwinkel(G) > breit.h && reichweite(G) > breit.r);
  // Im weichen Rand gilt etwas bis zur Mitte des Auslaufs als beleuchtet
  const l = laterne(G);
  const punkt = (w) => [l.x - 120 * Math.cos(G.licht.w) + Math.cos(G.licht.w + w) * 400, l.y + Math.sin(G.licht.w + w) * 400];
  G.licht.w = 0;
  assert.ok(beleuchtet(G, .../** @type {[number, number]} */ (punkt(halbwinkel(G) * 0.85))));
  assert.ok(!beleuchtet(G, .../** @type {[number, number]} */ (punkt(halbwinkel(G) * 0.95))));
});
test('Tausch: eine Anfrage je Person, sie lässt sich zurückziehen und verfällt beim Weggehen', () => {
  const G = crew(['licht1', 'steuer1', 'arm1']);
  handle(G, 'p0', { a: 'platz', p: 'steuer1' });
  assert.equal(ansicht(G, 'p0').gebeten, 'steuer1');
  assert.ok(ansicht(G, 'p1').anfrage);
  handle(G, 'p2', { a: 'platz', p: 'steuer1' });
  assert.equal(G.figuren.p1.anfrage.von, 'p0', 'die zweite Anfrage verdrängt die erste nicht');
  handle(G, 'p0', { a: 'zurueck' });
  assert.equal(ansicht(G, 'p1').anfrage, null);
  handle(G, 'p0', { a: 'platz', p: 'steuer1' });
  handle(G, 'p0', { a: 'platz', p: 'arm1' });
  assert.equal(G.figuren.p1.anfrage, null, 'wer eine andere Person fragt, zieht die erste Anfrage zurück');
  handle(G, 'p0', { a: 'platz', p: 'maschine1' });
  assert.equal(G.figuren.p2.anfrage, null);
  handle(G, 'p0', { a: 'platz', p: 'steuer1' });
  handle(G, 'p1', { a: 'tausch', ja: true });
  assert.deepEqual([G.figuren.p0.platz, G.figuren.p1.platz], ['steuer1', 'maschine1']);
});
test('Fels: zuerst Licht, dann Schall, und niemand schwimmt hindurch', () => {
  const G = crew(['arm1'], 2);
  const karte = karteVon(2);
  const i = karte.D.lagen.findIndex((l) => l.typ === 'riegel');
  G.lagen.forEach((L, k) => k !== i && (L.z = 'fertig'));
  G.s = karte.stelle(karte.D.lagen[i].bei);
  Object.assign(G.boot, karte.wegPunkt(G.s));
  lauf(G, 0.2);
  const fels = G.funde.find((f) => f.art === 'brocken');
  const w = Math.atan2(fels.y - G.boot.y, fels.x - G.boot.x);
  Object.assign(G.licht, { w: w + 3, ziel: w + 3, v: 0 });
  Object.assign(G.boot, { kurs: w, fahrt: 1 });
  G.strom.druck = 1;
  schritt(G);
  assert.equal(G.auftrag.st, 'licht');
  assert.match(ansicht(G, 'p0').hinweis.text, /dunkel/);
  Object.assign(G.licht, { w, ziel: w, v: 0, breite: 0 });
  G.strom.kabel = { antrieb: 0, licht: 3, arm: 1 };
  schritt(G);
  assert.equal(G.auftrag.st, 'arm');
  geh(G, G.figuren.p0, 'steuer1');
  lauf(G, 12);
  assert.ok(Math.hypot(fels.x - G.boot.x, fels.y - G.boot.y) > 480, 'der Fels hält stand');
});
test('Hilfen: Liegengebliebenes wird erklärt, aber nie über eine Gefahr oder einen Auftrag', () => {
  const G = crew(['licht1', 'steuer1']);
  for (const L of G.lagen) L.z = 'fertig';
  G.gesehen = { tiefe: true, qualle: true, schlaf: true, stroemung: true };
  G.wesen = [];
  G.strom.druck = 0.33;
  lauf(G, 8);
  assert.equal(G.anstoss, null, 'zuerst Zeit, es selbst zu merken');
  lauf(G, 6);
  assert.equal(G.anstoss?.k, 'kraft');
  assert.equal(hauptsache(G).haupt.art, 'anstoss');
  const dran = Object.keys(G.figuren).filter((id) => ansicht(G, id).dran?.startsWith('anstoss'));
  assert.equal(dran.length, 1);
  G.auftrag = { st: 'arm', text: 'x', was: 'holen', x: 0, y: 0 };
  assert.equal(hauptsache(G).haupt.art, 'auftrag');
});
test('Vibration: Treffer für alle, Angriff nur für Arm und Licht, Pausen halten sie dezent', async () => {
  const G = crew(['arm1', 'steuer1']);
  G.ereignisse = [{ n: 900, zeit: G.zeit, typ: 'angriff' }];
  assert.equal(ansicht(G, 'p0').beben.art, 'wunde');
  assert.equal(ansicht(G, 'p1').beben, null);
  G.ereignisse.push({ n: 901, zeit: G.zeit, typ: 'treffer', grund: 'wesen' });
  assert.equal(ansicht(G, 'p1').beben.art, 'stoss');
  G.zeit += 3;
  assert.equal(ansicht(G, 'p0').beben, null, 'ein Platzwechsel weckt nichts Altes');
  const mal = [];
  Object.defineProperty(globalThis, 'navigator', { value: { vibrate: (m) => mal.push(m) > 0 }, configurable: true });
  const H = await import('../handy/hilfe.js');
  assert.ok(H.bebe('stoss', 10000) && !H.bebe('dran', 12000) && H.bebe('not', 13000) && H.bebe('dran', 19000));
  assert.equal(mal.length, 3);
});
test('Level 1 ist zu zweit 20 bis 30 Prozent kürzer als die 531 Sekunden vor dem dritten Spieltest', () => {
  const zeiten = [1, 2, 3, 4, 5].map((saat) => spiele({ nr: 1, n: 2, saat }).zeit);
  const schnitt = zeiten.reduce((a, b) => a + b, 0) / zeiten.length;
  assert.ok(schnitt > 531 * 0.68 && schnitt < 531 * 0.8, `${schnitt} s`);
});
