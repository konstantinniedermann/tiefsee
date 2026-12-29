// Alle Klänge aus docs/audio.md sind da, und eine eigene Aufnahme ersetzt den Platzhalter ohne Codeänderung.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { KAPITEL } from '../spiel/geschichte.js';
import { KLAENGE } from '../ton/klaenge.js';
import { AUSKLANG, noten } from '../ton/vorspann.js';

test('Klangnamen stimmen mit audio.md überein, Platzhalter vorhanden', () => {
  const doku = [...readFileSync('docs/audio.md', 'utf8').matchAll(/^### `([a-z-]+)`/gm)].map((m) => m[1]);
  assert.equal(doku.length, 56);
  assert.deepEqual(Object.keys(KLAENGE).toSorted(), doku.toSorted());
  for (const n of doku) assert.ok(existsSync(`ton/klang/${n}.m4a`), n);
  const summe = readdirSync('ton/klang').reduce((a, f) => a + statSync(`ton/klang/${f}`).size, 0);
  assert.ok(summe < 20e6);
});
test('eigene Datei wird übernommen, kaputte gemeldet', () => {
  const t = mkdtempSync(path.join(tmpdir(), 'tiefsee-test-'));
  mkdirSync(path.join(t, 'audio'));
  // Ein Sekundenton als Aufnahme, dazu eine unlesbare Datei
  const n = 48000;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(n, 24);
  b.writeUInt32LE(n * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 12) * 9000), 44 + i * 2);
  writeFileSync(path.join(t, 'audio/ping.wav'), b);
  copyFileSync(path.join(t, 'audio/ping.wav'), path.join(t, 'audio/krake-schwimmen.wav'));
  writeFileSync(path.join(t, 'audio/fund.wav'), 'kaputt');
  const aus = execFileSync('node', ['ton/bauen.js'], {
    env: { ...process.env, AUDIO: path.join(t, 'audio'), TON_ZIEL: t },
    encoding: 'utf8',
  });
  assert.match(aus, /davon 2 eigene/);
  assert.match(aus, /fund\.wav/);
  assert.deepEqual(readdirSync(path.join(t, 'eigen')).toSorted(), ['krake-schwimmen.m4a', 'ping.m4a']);
  assert.ok(existsSync(path.join(t, 'klang/fund.m4a')));
});
test('jede Seite des Buchs hat Musik, die mit ihr beginnt, auch wenn die Stimme andere Längen vorgibt', () => {
  for (const mal of [1, 0.7, 1.3]) {
    let von = 0;
    const seiten = KAPITEL[0].teile.map(({ k, d }) => {
      const q = { k, von, d: d * mal };
      von += q.d;
      return q;
    });
    const alle = noten(seiten).flatMap((s) => s.noten);
    for (const q of seiten)
      assert.ok(
        alle.some((n) => Math.abs(n[0] - q.von) < 0.05),
        `${q.k} beginnt ohne Ton`,
      );
    for (const [t, note, dauer, stark] of alle) {
      assert.ok(t >= 0 && t + dauer < von + AUSKLANG, `${t}`);
      assert.ok(note >= 28 && note <= 108 && stark > 0 && stark < 128);
    }
  }
});
