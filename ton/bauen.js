// npm run ton: baut alle Klänge. Eigene Aufnahmen aus audio/ landen in ton/eigen/ (nicht in Git), sonst entstehen Platzhalter in ton/klang/.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { ATEM, KAPITEL } from '../spiel/geschichte.js';
import { KLAENGE, UEBERHANG } from './klaenge.js';
import { platzhalter, RATE } from './platzhalter.js';
import { AUSKLANG, mische, noten } from './vorspann.js';

const lauf = promisify(execFile);
const HIER = path.dirname(fileURLToPath(import.meta.url));
const QUELLE = process.env.AUDIO ?? path.join(HIER, '../audio');
const ZIEL = process.env.TON_ZIEL ?? HIER;

function wav(kanaele, rate) {
  const n = kanaele[0].length;
  const z = kanaele.length;
  const b = Buffer.alloc(44 + n * z * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + n * z * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(z, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * z * 2, 28);
  b.writeUInt16LE(z * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * z * 2, 40);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < z; k++)
      b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, kanaele[k][i])) * 32767), 44 + (i * z + k) * 2);
  return b;
}
function liesWav(b) {
  let p = 12;
  let z = 1;
  let rate = 48000;
  while (p < b.length - 8) {
    const art = b.toString('latin1', p, p + 4);
    const l = b.readUInt32LE(p + 4);
    if (art === 'fmt ') {
      z = b.readUInt16LE(p + 10);
      rate = b.readUInt32LE(p + 12);
    }
    if (art === 'data') {
      const n = Math.floor(Math.min(l, b.length - p - 8) / 2 / z);
      return {
        rate,
        kanaele: Array.from({ length: z }, (_, k) =>
          Float32Array.from({ length: n }, (_, i) => b.readInt16LE(p + 8 + (i * z + k) * 2) / 32768),
        ),
      };
    }
    p += 8 + l + (l % 2);
  }
  throw new Error('keine Tondaten');
}
/** Stille vorn und hinten weg */
function schneide(kanaele, rate) {
  const laut = (i) => kanaele.some((k) => Math.abs(k[i]) > 0.004);
  let a = 0;
  let b = kanaele[0].length - 1;
  while (a < b && !laut(a)) a++;
  while (b > a && !laut(b)) b--;
  a = Math.max(0, a - Math.round(rate * 0.01));
  b = Math.min(kanaele[0].length, b + Math.round(rate * 0.05));
  return kanaele.map((k) => k.slice(a, b));
}
/** Ende in den Anfang überblenden */
function glaette(kanaele, rate) {
  const n = kanaele[0].length;
  const f = Math.min(Math.round(rate * 1.5), Math.floor(n / 4));
  return kanaele.map((k) => {
    const aus = k.slice(0, n - f);
    for (let i = 0; i < f; i++) aus[i] = k[i] * Math.sqrt(i / f) + k[n - f + i] * Math.sqrt(1 - i / f);
    return aus;
  });
}
/** Auf gleiche Lautheit bringen, Spitzen begrenzen. Gemessen wird das lauteste Viertel, damit Pausen nicht zählen. */
function gleiche(kanaele, rate) {
  const w = Math.round(rate * 0.05);
  const e = [];
  let spitze = 0;
  for (let i = 0; i < kanaele[0].length; i += w) {
    let s = 0;
    let m = 0;
    for (const k of kanaele)
      for (let j = i; j < Math.min(i + w, k.length); j++) {
        s += k[j] * k[j];
        m++;
        spitze = Math.max(spitze, Math.abs(k[j]));
      }
    e.push(s / m);
  }
  e.sort((a, b) => b - a);
  const top = e.slice(0, Math.max(1, Math.ceil(e.length / 4)));
  const rms = Math.sqrt(top.reduce((a, b) => a + b, 0) / top.length) || 1;
  const g = Math.min(0.16 / rms, 0.89 / (spitze || 1));
  return kanaele.map((k) => k.map((v) => v * g));
}
/** Schleifen bekommen vorn und hinten Überhang, einzelne Klänge weiche Ränder */
function rand(kanaele, rate, schleife) {
  const n = kanaele[0].length;
  const u = Math.round(rate * UEBERHANG);
  if (schleife) return kanaele.map((k) => Float32Array.from({ length: n + 2 * u }, (_, i) => k[(((i - u) % n) + n) % n]));
  const f = Math.min(Math.round(rate * 0.015), Math.floor(n / 4));
  return kanaele.map((k) => k.map((v, i) => v * Math.min(1, (n - i) / f)));
}

const tmp = mkdtempSync(path.join(tmpdir(), 'tiefsee-ton-'));
const eigene = [];
const fehler = [];
async function baue(name) {
  const { sekunden, schleife } = KLAENGE[name];
  const stereo = /^(musik|umgebung)-/.test(name);
  const roh = ['wav', 'mp3'].map((e) => path.join(QUELLE, `${name}.${e}`)).find(existsSync);
  let daten = null;
  let rate = RATE;
  if (roh) {
    try {
      const w = path.join(tmp, `${name}-roh.wav`);
      await lauf('afconvert', ['-f', 'WAVE', '-d', 'LEI16@48000', '-c', stereo ? '2' : '1', roh, w]);
      const r = liesWav(readFileSync(w));
      rate = r.rate;
      daten = schneide(r.kanaele, rate);
      if (daten[0].length < rate * 0.02) throw new Error('nur Stille');
      if (schleife) daten = glaette(daten, rate);
      eigene.push(name);
    } catch (e) {
      fehler.push(`${path.basename(roh)}: ${/** @type {Error} */ (e).message.split('\n')[0]}`);
      daten = null;
      rate = RATE;
    }
  }
  const eigen = !!daten;
  daten ??= platzhalter(name, sekunden, schleife, stereo);
  const ein = path.join(tmp, `${name}.wav`);
  writeFileSync(ein, wav(rand(gleiche(daten, rate), rate, schleife), rate));
  const bit = eigen ? (stereo ? 96000 : 64000) : stereo ? 48000 : 32000;
  const aus = path.join(ZIEL, eigen ? 'eigen' : 'klang', `${name}.m4a`);
  await lauf('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(bit), ein, aus]);
}
for (const o of ['klang', 'eigen']) mkdirSync(path.join(ZIEL, o), { recursive: true });
// Nimmt der Nutzer eine Aufnahme weg, gilt wieder der Platzhalter
for (const n of Object.keys(KLAENGE)) rmSync(path.join(ZIEL, 'eigen', `${n}.m4a`), { force: true });
const namen = Object.keys(KLAENGE);
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let n = namen.shift(); n; n = namen.shift()) await baue(n);
  }),
);
/** Erzähler: eigene Aufnahme aus audio/, sonst die Computerstimme des Macs. Nicht in Git, die Stimme gehört Apple. */
let gelesen = 0;
/** @type {Record<string, number>} */
const laenge = {};
async function sprich(/** @type {any} */ { k, text }) {
  const roh = ['wav', 'mp3'].map((e) => path.join(QUELLE, `erzaehler-${k}.${e}`)).find(existsSync);
  const w = path.join(tmp, `erzaehler-${k}.wav`);
  try {
    let von = roh;
    if (!von) {
      von = path.join(tmp, `erzaehler-${k}.aiff`);
      await lauf('say', ['-v', 'Reed (Deutsch (Deutschland))', '-r', '135', '-o', von, text]);
    }
    await lauf('afconvert', ['-f', 'WAVE', '-d', 'LEI16@48000', '-c', '1', von, w]);
    const r = liesWav(readFileSync(w));
    const fertig = rand(gleiche(schneide(r.kanaele, r.rate), r.rate), r.rate, false);
    writeFileSync(w, wav(fertig, r.rate));
    await lauf('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', w, path.join(ZIEL, 'stimme', `erzaehler-${k}.m4a`)]);
    laenge[k] = fertig[0].length / r.rate;
    if (roh) gelesen++;
  } catch (e) {
    if (roh) fehler.push(`${path.basename(roh)}: ${/** @type {Error} */ (e).message.split('\n')[0]}`);
  }
}
rmSync(path.join(ZIEL, 'stimme'), { recursive: true, force: true });
mkdirSync(path.join(ZIEL, 'stimme'), { recursive: true });
const seiten = KAPITEL[0].teile.filter((q) => q.text);
await Promise.all(seiten.map(sprich));
/** Musik zum Vorspann, auf die Länge der gesprochenen Seiten komponiert. Die Instrumente gehören zu macOS, darum nicht in Git. */
async function vertone() {
  let von = 0;
  const teile = KAPITEL[0].teile.map((/** @type {any} */ q, i) => {
    const d = laenge[q.k] ? laenge[q.k] + ATEM : q.d;
    const teil = { k: q.k, von, d, stimme: laenge[q.k] ?? 0, blatt: i > 0 && !q.wie };
    von += d;
    return teil;
  });
  const [ein, roh, fertig] = ['noten.json', 'musik.wav', 'vorspann.wav'].map((f) => path.join(tmp, f));
  writeFileSync(ein, JSON.stringify({ dauer: von + AUSKLANG, spuren: noten(teile) }));
  await lauf('swift', [path.join(HIER, 'instrumente.swift'), ein, roh]);
  const r = liesWav(readFileSync(roh));
  if (r.kanaele[0].length < von * r.rate) throw new Error('Musik zu kurz');
  writeFileSync(fertig, wav(mische(r.kanaele, r.rate, teile), r.rate));
  await lauf('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '128000', fertig, path.join(ZIEL, 'stimme', 'vorspann.m4a')]);
  return `Musik zum Vorspann: ${Math.round(von)} s`;
}
const musik = await vertone().catch(
  (e) => `Keine Musik zum Vorspann: ${/** @type {Error} */ (e).message.split('\n').slice(0, 3).join(' ')}`,
);
rmSync(tmp, { recursive: true, force: true });
console.log(musik);
console.log(`${seiten.length} Seiten des Erzählers, davon ${gelesen} eigene`);
console.log(`${Object.keys(KLAENGE).length} Klänge gebaut, davon ${eigene.length} eigene: ${eigene.join(', ') || 'keine'}`);
if (fehler.length) console.log(`Nicht lesbar, Platzhalter bleibt:\n  ${fehler.join('\n  ')}`);
