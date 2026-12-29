// Persönliche Stücke: wählen, nachholen, wirken.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotCrew } from '../bots/bot.js';
import { ansicht } from '../spiel/ansicht.js';
import { reichweite } from '../spiel/boot.js';
import { geh } from '../spiel/crew.js';
import { beitreten, handle, neueRunde, neuesSpiel, oeffneHafen, schritt, setzeBots, starte } from '../spiel/spiel.js';
import { STUECKE, WAHLZEIT } from '../spiel/stuecke.js';

const lauf = (G, s, tu = () => {}) => {
  for (let i = 0; i < s * 30; i++) {
    tu();
    schritt(G);
  }
};
const spiel = (level, n = 1) => {
  const G = neuesSpiel({ saat: 1, reise: { level, ausbau: [], material: 0, zweiter: false } });
  for (let i = 0; i < n; i++) beitreten(G, `p${i}`, { name: `P${i}` });
  return G;
};
/** Eine Person mit einem Stück an ihrem Platz, ohne dass sonst etwas geschieht */
function an(platz, stuecke, level = 1) {
  const G = spiel(level);
  starte(G, level);
  Object.assign(G, { lagen: [], wesen: [], szene: null, lehre: false });
  G.pflege.in = 9999;
  G.figuren.p0.stuecke = stuecke;
  geh(G, G.figuren.p0, platz);
  return G;
}

test('im Hafen wählen alle ihr eigenes Stück, bis zum Finale sind es drei', () => {
  const G = spiel(1, 1);
  setzeBots(G, 3);
  const crew = new BotCrew(1);
  for (const nr of [1, 2, 3]) {
    starte(G, nr);
    oeffneHafen(G);
    let gewaehlt = false;
    for (let i = 0; i < 200 * 30 && G.phase === 'hafen'; i++) {
      crew.takt(G);
      const v = ansicht(G, 'p0');
      if (v.stueck) {
        assert.equal(v.hafen.zustand, 'stueck', 'erst nach dem gemeinsamen Ausbau');
        assert.equal(new Set(v.stueck.wahl).size, 3);
        assert.ok(v.stueck.wahl.every((k) => STUECKE[k] && !v.ich.stuecke.includes(k)));
        handle(G, 'p0', { a: 'stueck', k: v.stueck.wahl[1] });
        gewaehlt = true;
      }
      if (v.hafen.zustand === 'bereit') handle(G, 'p0', { a: 'bereit' });
      schritt(G);
    }
    assert.ok(gewaehlt);
    for (const f of Object.values(G.figuren)) assert.equal(new Set(f.stuecke).size, nr);
  }
});
test('wer nicht wählt, bekommt nach 20 Sekunden eines zugelost', () => {
  const G = spiel(2);
  starte(G, 2);
  Object.assign(G, { lagen: [], wesen: [] });
  lauf(G, WAHLZEIT - 2);
  assert.equal(G.figuren.p0.stuecke.length, 0);
  lauf(G, 3);
  assert.equal(G.figuren.p0.stuecke.length, 1);
});
test('wer mit Code fortsetzt oder erst in Level 4 kommt, holt alles nach, Unsinn zählt nicht', () => {
  const G = spiel(4);
  lauf(G, 30);
  assert.equal(ansicht(G, 'p0').stueck.rest, null, 'im Warteraum drängt nichts');
  for (const k of [null, 7, 'constructor', 'gibtsnicht']) handle(G, 'p0', { a: 'stueck', k });
  assert.deepEqual(G.figuren.p0.stuecke, []);
  starte(G, 4);
  beitreten(G, 'p1', { name: 'B' });
  Object.assign(G, { lagen: [], wesen: [] });
  for (let i = 0; i < 6; i++) {
    lauf(G, 0.2);
    for (const p of ['p0', 'p1']) {
      const w = ansicht(G, p).stueck;
      if (w) handle(G, p, { a: 'stueck', k: w.wahl[0] });
    }
  }
  for (const p of ['p0', 'p1']) assert.equal(G.figuren[p].stuecke.length, 3);
  assert.deepEqual(neueRunde(G, { saat: 1 }).figuren.p0.stuecke, [], 'eine neue Reise beginnt ohne');
});
test('in Gefahr wählt niemand, und im ersten Level gibt es nichts', () => {
  const G = spiel(3);
  starte(G, 3);
  lauf(G, 0.2);
  G.gefahr = true;
  assert.equal(ansicht(G, 'p0').stueck, null);
  const E = spiel(1);
  starte(E, 1);
  lauf(E, 1);
  assert.equal(ansicht(E, 'p0').stueck, null);
});
test('jedes Stück wirkt spürbar, aber nur bei der Person, die es trägt', () => {
  const weit = (st) => {
    const G = an('licht1', st);
    lauf(G, 3);
    return reichweite(G);
  };
  assert.ok(weit(['brille']) > weit([]) * 1.15);
  assert.equal(weit(['kapitaen']), weit([]));

  const wende = (st) => {
    const G = an('steuer1', st);
    lauf(G, 3);
    Object.assign(G.boot, { vx: 0, vy: 0, kurs: 0, fahrt: 1 });
    lauf(G, 0.5);
    return G.boot.vx;
  };
  assert.ok(wende(['kapitaen']) > wende([]) * 1.2);

  const weg = (st) => an('steuer1', st).figuren.p0.lauf.dauer;
  assert.ok(weg(['stiefel']) <= weg([]) * 0.6);

  const muede = (st) => {
    const G = an('steuer1', st, 2);
    G.figuren.p0.stuecke = [...st];
    lauf(G, 10);
    return G.figuren.p0.muede.steuer;
  };
  assert.ok(muede(['schal']) < muede([]) * 0.6);

  const griffe = (typ, st) => {
    const G = an(null, st);
    if (typ === 'naht') G.wunden[0] = { seit: G.zeit, entzuendet: false, tief: false };
    else G.jobs[typ] = { t: G.zeit };
    geh(G, G.figuren.p0, typ === 'naht' ? 'naht0' : typ);
    lauf(G, 3);
    return ansicht(G, 'p0').job.tat;
  };
  assert.ok(griffe('deck', ['guertel']) < griffe('deck', []));
  assert.ok(griffe('tinte', ['guertel']) < griffe('tinte', []));
  assert.ok(griffe('naht', ['naehzeug']) < griffe('naht', []));
  assert.equal(griffe('naht', ['guertel']), griffe('naht', []));

  const trifft = (st) => {
    const G = an('arm1', st);
    lauf(G, 3);
    G.boot.fahrt = 0;
    G.zielen = { w: 0, d: 500, pause: 0 };
    G.funde = [{ id: 'x', art: 'perle', x: G.boot.x + 500, y: G.boot.y + 160 }];
    G.funde[0].hell = true;
    handle(G, 'p0', { a: 'greif' });
    lauf(G, 4);
    return !G.funde.length;
  };
  assert.deepEqual([trifft([]), trifft(['handschuhe'])], [false, true]);
});
