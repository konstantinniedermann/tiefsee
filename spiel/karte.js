// Karte eines Levels: Freiraum als Vereinigung von Schläuchen zwischen Knoten. Daraus folgen Zusammenstoss, Sonar und Hauptweg.
import { klemme, misch } from './hilfen.js';

const ZELLE = 800;

export function baueKarte(D) {
  // Alle Strecken etwas länger, damit zwischen den Lagen Zeit zum Reden bleibt
  const DEHNE = D.dehne ?? 1.16;
  const K = Object.fromEntries(Object.entries(D.knoten).map(([k, [x, y, r]]) => [k, [x * DEHNE, y * DEHNE, r]]));
  /** @type {number[][]} */
  const kanten = [];
  const kette = (ids) => {
    for (let i = 1; i < ids.length; i++) kanten.push([...K[ids[i - 1]], ...K[ids[i]]]);
  };
  kette(D.weg);
  (D.abstecher ?? []).forEach(kette);
  const xs = Object.values(K).flatMap(([x, , r]) => [x - r, x + r]);
  const ys = Object.values(K).flatMap(([, y, r]) => [y - r, y + r]);
  const rand = { x0: Math.min(...xs) - 900, x1: Math.max(...xs) + 900, y0: Math.min(...ys) - 900, y1: Math.max(...ys) + 900 };
  const faecher = Array.from({ length: Math.ceil((rand.x1 - rand.x0) / ZELLE) }, (_, i) => {
    const a = rand.x0 + i * ZELLE;
    return kanten.filter(
      ([x1, , r1, x2, , r2]) => Math.min(x1 - r1, x2 - r2) - 900 < a + ZELLE && Math.max(x1 + r1, x2 + r2) + 900 > a,
    );
  });

  /** Abstand zur nächsten Wand. Über 0 ist Wasser, darunter Fels. */
  function frei(x, y) {
    const liste = faecher[klemme(Math.floor((x - rand.x0) / ZELLE), 0, faecher.length - 1)];
    let m = -2000;
    for (const [x1, y1, r1, x2, y2, r2] of liste) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const t = klemme(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const d = misch(r1, r2, t) - Math.hypot(x - x1 - dx * t, y - y1 - dy * t);
      const h = Math.max(140 - Math.abs(m - d), 0) / 140;
      m = Math.max(m, d) + h * h * 35;
    }
    return m + 24 * Math.sin(x / 170 + Math.sin(y / 230) * 1.3) + 16 * Math.sin(y / 140 + x / 310);
  }
  /** Richtung weg von der Wand */
  function lot(x, y) {
    const a = frei(x + 12, y) - frei(x - 12, y);
    const b = frei(x, y + 12) - frei(x, y - 12);
    const l = Math.hypot(a, b) || 1;
    return [a / l, b / l];
  }
  function strahl(x, y, w, weite) {
    const c = Math.cos(w);
    const s = Math.sin(w);
    let t = 0;
    while (t < weite) {
      const f = frei(x + c * t, y + s * t);
      if (f < 4) return t;
      t += Math.max(18, f * 0.75);
    }
    return weite;
  }

  const punkte = D.weg.map((k) => K[k]);
  const laengen = [0];
  for (let i = 1; i < punkte.length; i++)
    laengen.push(laengen[i - 1] + Math.hypot(punkte[i][0] - punkte[i - 1][0], punkte[i][1] - punkte[i - 1][1]));
  const laenge = laengen.at(-1);
  function wegPunkt(s) {
    let i = 1;
    while (i < laengen.length - 1 && laengen[i] < s) i++;
    const t = klemme((s - laengen[i - 1]) / (laengen[i] - laengen[i - 1]), 0, 1);
    return { x: misch(punkte[i - 1][0], punkte[i][0], t), y: misch(punkte[i - 1][1], punkte[i][1], t) };
  }
  /** Nächste Stelle auf dem Hauptweg zwischen a und b */
  function wegStelle(x, y, a, b) {
    let best = { s: a, d: Infinity };
    for (let i = 1; i < punkte.length; i++) {
      if (laengen[i] < a || laengen[i - 1] > b) continue;
      const [x1, y1] = punkte[i - 1];
      const l = laengen[i] - laengen[i - 1];
      const dx = (punkte[i][0] - x1) / l;
      const dy = (punkte[i][1] - y1) / l;
      const s = klemme(laengen[i - 1] + klemme((x - x1) * dx + (y - y1) * dy, 0, l), a, b);
      const q = s - laengen[i - 1];
      const d = Math.hypot(x - x1 - dx * q, y - y1 - dy * q);
      if (d < best.d) best = { s, d };
    }
    return best;
  }
  const stelle = (k) => {
    const i = D.weg.indexOf(k);
    return i < 0 ? wegStelle(K[k][0], K[k][1], 0, laenge).s : laengen[i];
  };
  const stroemungen = (D.stroemung ?? []).map((s) => ({ v: s.v, a: K[s.von], b: K[s.bis] }));
  function stroemung(x, y) {
    let vx = 0;
    let vy = 0;
    for (const { v, a, b } of stroemungen) {
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy);
      if (t < 0 || t > 1 || Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) > 900) continue;
      const k = Math.min(1, t * 6, (1 - t) * 6);
      vx += v[0] * k;
      vy += v[1] * k;
    }
    return [vx, vy];
  }
  return { D, frei, lot, strahl, rand, laenge, wegPunkt, wegStelle, stelle, stroemung, knoten: K };
}
