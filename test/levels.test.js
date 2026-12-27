// Jedes Level mit 2, 4 und 10 Personen je dreimal, dazu Kommen und Gehen, Ausbau-Wege, Notaufstieg und Crew-Code.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotCrew } from '../bots/bot.js';
import { ansicht } from '../spiel/ansicht.js';
import { crewCode, liesCode } from '../spiel/ausbau.js';
import { karteVon, neuesSpiel, oeffneHafen, schritt, setzeBots, setzeLevel, starte } from '../spiel/spiel.js';
import { spiele } from './lauf.js';

const zeiten = {};
for (const nr of [1, 2, 3, 4])
  test(`Level ${nr} mit 2, 4 und 10 Personen`, () => {
    for (const n of [2, 4, 10])
      for (const saat of [1, 2, 3]) {
        const e = spiele({ nr, n, saat });
        assert.ok(e.geschafft, `Level ${nr}, ${n} Personen, Saat ${saat}: ${e.G.auftrag?.was} bei ${Math.round(e.G.s)}`);
        // Jeder Auftrag muss wirklich gespielt worden sein, nicht nur übersprungen
        const soll = karteVon(nr).D.lagen.filter((l) =>
          ['bergen', 'holen', 'befreien', 'riegel', 'flucht'].includes(l.typ),
        ).length;
        assert.ok((e.ereignisse.geschafft ?? 0) >= soll, `Level ${nr}: ${e.ereignisse.geschafft} von ${soll} Aufträgen`);
        if (nr === 4) assert.ok(e.ereignisse.antwort >= 4, 'Finale mit allen Antworten');
        zeiten[nr] = [...(zeiten[nr] ?? []), e.zeit];
      }
    console.log(`Level ${nr}: ${Math.min(...zeiten[nr])} bis ${Math.max(...zeiten[nr])} s`);
  });
test('Personen kommen und gehen', () => {
  for (const nr of [1, 2, 3, 4]) assert.ok(spiele({ nr, n: 5, saat: 4, wechselnd: true }).geschafft, `Level ${nr}`);
});
test('drei verschiedene Ausbau-Wege schaffen die Reise', () => {
  for (const weg of [
    ['licht', 'arm', 'panzer'],
    ['still', 'batterie', 'matten'],
    ['panzer', 'still', 'licht'],
  ])
    for (const nr of [2, 3, 4])
      assert.ok(spiele({ nr, n: 4, saat: 7, ausbau: weg.slice(0, nr - 1) }).geschafft, `${weg} in Level ${nr}`);
});
test('Leerlauf bleibt kurz', () => {
  const G = neuesSpiel({ saat: 3, reise: { level: 2, ausbau: ['licht'], material: 0, zweiter: false } });
  setzeLevel(G, 2);
  setzeBots(G, 4);
  const crew = new BotCrew(3);
  starte(G, 2);
  const seit = {};
  let ruhig = 0;
  let gefahr = 0;
  while (G.phase === 'level' && G.zeit < 900) {
    crew.takt(G);
    schritt(G);
    for (const f of Object.values(G.figuren)) {
      const v = ansicht(G, f.id);
      const i = v.i;
      // Zu tun hat, wer einen Auftrag, eine Gefahr, eine Aufgabe oder an der eigenen Station etwas zu bedienen hat
      const zuTun =
        G.auftrag?.was === 'stille' ||
        v.job ||
        v.laeuft ||
        v.aufstieg ||
        ['dran', 'extra'].includes(v.hinweis?.art) ||
        Object.values(v.plan.jobs).includes(null) ||
        (i?.st === 'steuer' && Math.hypot(...i.v) > 8) ||
        (i?.st === 'licht' && (i.bereit || i.ping)) ||
        (i?.st === 'maschine' && i.druck < 0.95) ||
        (i?.st === 'arm' && (i.dinge.length || i.munition < 3));
      if (zuTun) seit[f.id] = G.zeit;
      const leer = G.zeit - (seit[f.id] ??= G.zeit);
      if (G.gefahr) gefahr = Math.max(gefahr, leer);
      else ruhig = Math.max(ruhig, leer);
    }
  }
  console.log(`Längster Leerlauf: ${ruhig.toFixed(0)} s, in Gefahr ${gefahr.toFixed(0)} s`);
  assert.ok(ruhig <= 20 && gefahr <= 20);
});
test('Notaufstieg: gemeinsam pumpen rettet, sonst geht es am Leuchtfeuer weiter', () => {
  for (const pumpt of [true, false]) {
    const G = neuesSpiel({ saat: 3 });
    setzeBots(G, 3);
    starte(G, 1);
    const crew = new BotCrew(3);
    for (let i = 0; i < 300; i++) schritt(G);
    G.huelle = 0;
    schritt(G);
    assert.ok(G.aufstieg);
    for (let i = 0; i < 30 * 40 && G.aufstieg; i++) {
      if (pumpt) crew.takt(G);
      schritt(G);
    }
    assert.equal(G.aufstieg, null);
    assert.ok(G.huelle > 0.2, `Hülle ${G.huelle}`);
    assert.equal(G.phase, 'level');
  }
});
test('Crew-Code stellt die Reise wieder her', () => {
  const G = neuesSpiel({ saat: 1, reise: { level: 3, ausbau: ['licht', 'arm'], material: 0, zweiter: false } });
  setzeBots(G, 4);
  setzeLevel(G, 3);
  starte(G, 3);
  oeffneHafen(G);
  const r = liesCode(G.hafen.code);
  assert.ok(r);
  assert.deepEqual(r.ausbau.toSorted(), ['arm', 'licht']);
  assert.equal(r.level, 4);
  assert.equal(crewCode(r), G.hafen.code);
  assert.equal(liesCode('????'), null);
});
