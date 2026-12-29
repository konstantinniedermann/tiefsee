// Je Station ein eigenes Instrument. Zielen, Drehen und Takt rechnet das Handy selbst und schickt nur Ergebnisse.
import { kegelform } from '../spiel/boot.js';
import { klemme, winkelDiff } from '../spiel/hilfen.js';
import { istPflege } from '../spiel/pflege.js';
import { W } from '../spiel/werte.js';
import { figur } from '../zeichnen/figur.js';
import { an, eck, F, fuell, kegel, kreis, schild, spirale, strich, text, viel } from '../zeichnen/stift.js';
import { HERZ, laterne, symbol } from '../zeichnen/symbole.js';
import { ausschlag, fehl, gelungen, leichter, spuere, wackle } from './hilfe.js';
import { PFLEGETITEL, pflege } from './pflege.js';

const K = F.schwarz;
const TAU = Math.PI * 2;
/** Örtlicher Zustand der Instrumente */
export const L = {
  rad: 0,
  fahrt: 0,
  radT: -9,
  fahrtT: -9,
  licht: 0,
  breite: 0.6,
  breiteT: -9,
  hebelT: {},
  hebelN: {},
  lw: 0,
  lv: 0,
  zw: 0.4,
  zd: 480,
  schlagT: -9,
  schlagGut: false,
  treffer: 0,
  daneben: 0,
  wasch: null,
  dreh: 0,
  zug: 0,
  hebel: 0,
  rufT: -9,
  /** Richtung, in die der Finger bei «Dorthin!» gerade zeigt */
  dahin: /** @type {number|null} */ (null),
  luft: 0,
};
let faellig = new Map();
let gesendet = new Map();
/** Beim Ziehen höchstens 20-mal pro Sekunde, das letzte Ergebnis geht immer hinaus */
export function gedrosselt(sende, jetzt) {
  for (const [k, m] of faellig) {
    if (jetzt - (gesendet.get(k) ?? -99) < 50) continue;
    gesendet.set(k, jetzt);
    faellig.delete(k);
    sende(m);
  }
}
const spaeter = (k, m) => faellig.set(k, m);
export function vergiss() {
  faellig = new Map();
  gesendet = new Map();
}
/** Beim Setzen auf eine Station gilt, was dort eingestellt war */
export function uebernimm(i) {
  if (i.st === 'steuer') {
    L.rad = i.kurs;
    L.fahrt = i.fahrt;
  }
  if (i.st === 'licht') {
    L.licht = L.lw = i.ziel;
    L.breite = i.breite;
  }
  if (i.st === 'arm') {
    L.zw = i.w;
    L.zd = i.d;
    L.daneben = i.daneben;
  }
}
const rechne = (w) => Math.atan2(Math.sin(w), Math.cos(w));

const mini = (g, x, y, s) =>
  an(g, x, y, s, 0, () => {
    for (const [q, f] of [
      [-250, -1.2],
      [-130, -0.5],
      [0, 0],
      [130, 0.5],
      [250, 1.2],
    ])
      strich(g, `M${q} 180Q${q + f * 120} 330 ${q + f * 200 - 60} 470`, 64, K);
    fuell(
      g,
      'M0 -470Q-70 -372 -196 -314Q-352 -236 -366 -70Q-370 20 -318 84Q-300 130 -330 176Q-300 236 -200 246Q0 268 200 246Q300 236 330 176Q300 130 318 84Q370 20 366 -70Q352 -236 196 -314Q70 -372 0 -470Z',
      K,
    );
    g.fillStyle = F.gold;
    g.beginPath();
    g.ellipse(0, -30, 250, 130, 0, 0, 7);
    g.fill();
    kreis(g, -250, 186, 44, F.creme);
    kreis(g, 250, 186, 44, F.creme);
  });
function scheibe(g, x, y, r) {
  for (const [a, b] of eck(x, y, r + 7, Math.round(r / 4.6))) kreis(g, a, b, 12, K);
  kreis(g, x, y, r + 10, K);
  kreis(g, x, y, r, F.tiefe[2]);
  kreis(g, x, y, r * 0.7, F.tiefe[1]);
  kreis(g, x, y, r * 0.38, F.tiefe[0]);
}
const pfeil = (g, x, y, w, r, s, f) =>
  an(g, x + Math.cos(w) * r, y + Math.sin(w) * r, s, w, () => {
    strich(g, 'M-14 -5H2V-13L16 0L2 13V5H-14Z', 5, K);
    fuell(g, 'M-14 -5H2V-13L16 0L2 13V5H-14Z', f);
  });

/* ---------- Sprache der Formen ---------- */
/** Rillen auf einem Griff heissen: hier ziehen */
export function rillen(g, x, y, b, f = K) {
  for (const d of [-6, 0, 6]) strich(g, new Path2D(`M${x - b / 2} ${y + d}h${b}`), 2.5, f);
}
/** Leerer Ring heisst: halten, bis er voll ist */
export function haltering(g, x, y, r, n, f = F.gold) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.strokeStyle = K;
  g.lineWidth = 15;
  g.stroke();
  g.strokeStyle = F.tiefe[0];
  g.lineWidth = 7;
  g.stroke();
  if (!(n > 0)) return;
  g.beginPath();
  g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, n));
  g.strokeStyle = f;
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.stroke();
}
/** Gestrichelter Umriss heisst: hierhin */
export function umriss(g, pfad, f = F.creme) {
  g.setLineDash([7, 8]);
  strich(g, pfad, 3.5, f);
  g.setLineDash([]);
}
/** Gebogene Pfeile zu beiden Seiten eines Griffs heissen: drehen */
export function drehpfeile(g, x, y, r, w, f = F.creme) {
  for (const s of [-1, 1]) {
    const a = w + s * 0.3;
    const e = w + s * 0.56;
    g.beginPath();
    g.arc(x, y, r, a, e, s < 0);
    g.strokeStyle = f;
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.stroke();
    an(g, x + Math.cos(e) * r, y + Math.sin(e) * r, 1, e + (s * Math.PI) / 2, () => fuell(g, 'M-3 -9L11 0L-3 9Z', f));
  }
}
export const raste = (o) => {
  o.klang('kurbel');
  spuere(8);
};

/* ---------- Steuer: Der goldene Griff zeigt, wohin sie schwimmt. Der Hebel regelt das Tempo. ---------- */
const FAHRT = ['Halt', 'Langsam', 'Schnell'];
function steuer(bl, i, o) {
  const { g } = bl;
  const { oben, unten, t } = o;
  const cy = (oben + unten) / 2;
  const beide = i.darfKurs && i.darfFahrt;
  const R = Math.min(beide ? 104 : 118, (unten - oben) / 2 - 24);
  const cx = beide ? 140 : i.darfKurs ? 195 : 112;
  const r = i.darfKurs ? R : 78;
  // Es gilt, was der Fernseher führt. Nur kurz nach der eigenen Bewegung ist das Handy voraus.
  if (bl.gedrueckt('rad')) L.radT = t;
  if (bl.gedrueckt('fahrt')) L.fahrtT = t;
  if (!i.darfKurs || t - L.radT > 0.7) L.rad = i.kurs;
  if (!i.darfFahrt || t - L.fahrtT > 0.7) L.fahrt = i.fahrt;
  const ab = Math.abs(winkelDiff(L.rad, i.ziel));
  const passt = ab < 0.3;
  an(g, cx + ausschlag('kurs'), cy, 1, 0, () => {
    kreis(g, 0, 0, r * 0.62 + 7, K);
    kreis(g, 0, 0, r * 0.62, F.tiefe[1]);
    mini(g, 0, 3, (r * 0.4) / 1150);
    if (Math.hypot(i.strom[0], i.strom[1]) > 0.6)
      for (const q of [-9, 0, 9])
        an(g, 0, 0, 1, Math.atan2(i.strom[1], i.strom[0]), () =>
          strich(g, `M${-r * 0.6 + 8 + ((t * 26 + q * 3) % 14)} ${q}h9`, 3.5, F.schlaf),
        );
    an(g, 0, 0, 1, L.rad, () => {
      for (let k = 0; k < 8; k++) {
        const w = (k / 8) * TAU;
        const [x, y] = [Math.cos(w), Math.sin(w)];
        strich(g, `M${x * r * 0.66} ${y * r * 0.66}L${x * r} ${y * r}`, 12, K);
        if (k) kreis(g, x * (r + 6), y * (r + 6), 10, K);
      }
    });
    g.beginPath();
    g.arc(0, 0, r - 8, 0, TAU);
    g.strokeStyle = K;
    g.lineWidth = 22;
    g.stroke();
    g.strokeStyle = passt ? F.greif : F.tiefe[0];
    g.lineWidth = 9;
    g.stroke();
    // Ziel: Pfeil im Innern, der nach aussen zeigt
    pfeil(g, 0, 0, i.ziel, r * 0.46, 1.25 + Math.sin(t * 4) * 0.1, passt ? F.greif : F.gold);
    const [gx, gy] = [Math.cos(L.rad) * (r - 2), Math.sin(L.rad) * (r - 2)];
    if (i.darfKurs && !bl.gedrueckt('rad')) drehpfeile(g, 0, 0, r + 16, L.rad);
    kreis(g, gx, gy, 27, K);
    kreis(g, gx, gy, 20, passt ? F.greif : F.gold);
    an(g, gx, gy, 0.8, L.rad, () => fuell(g, 'M-8 -11L12 0L-8 11Z', K));
  });
  if (i.extra) {
    pfeil(g, cx, cy, i.extra.w, r * 0.46, 1, F.schlaf);
    fortschritt(g, cx, cy, r * 0.62 + 4, i.extra.n);
  }
  if (i.darfKurs) {
    let vor = 0;
    let weg = 0;
    bl.flaeche(cx - r - 30, cy - r - 24, 2 * r + 56, 2 * r + 48, {
      id: 'rad',
      ab: (x, y) => {
        vor = Math.atan2(y - cy, x - cx);
        weg = 0;
      },
      zieh: (x, y) => {
        if (Math.hypot(x - cx, y - cy) < 22) return;
        const w = Math.atan2(y - cy, x - cx);
        const d = winkelDiff(w, vor);
        vor = w;
        weg += Math.abs(d);
        const alt = Math.floor(L.rad / 0.3);
        L.rad += d;
        if (Math.floor(L.rad / 0.3) !== alt) raste(o);
        spaeter('kurs', { a: 'kurs', w: rechne(L.rad) });
      },
      auf: (_x, _y, q) => {
        if (weg < 0.12 && q.weit < 10) return fehl('kurs', 'Drehen!');
        // Nahe am Pfeil rastet er ein
        if (Math.abs(winkelDiff(L.rad, i.ziel)) < (leichter('kurs') ? 0.8 : 0.15)) L.rad = i.ziel;
        spaeter('kurs', { a: 'kurs', w: rechne(L.rad) });
        gelungen('kurs');
        o.gelernt('kurs', weg > 0.4);
      },
    });
  }
  const hx = beide ? 332 : 292;
  const b = beide ? 78 : 104;
  const h = Math.min(112, (unten - oben) / 2 - 14);
  const stelle = (v) => cy + h - 26 - v * (2 * h - 52);
  if (i.darfFahrt) {
    fuell(g, new Path2D(schild(hx - b / 2 - 8, cy - h - 8, b + 16, 2 * h + 16, 4)), K);
    fuell(g, new Path2D(schild(hx - b / 2, cy - h, b, 2 * h, 3)), F.tiefe[2]);
    strich(g, new Path2D(`M${hx} ${stelle(0)}V${stelle(1)}`), 9, K);
    FAHRT.forEach((wort, k) => text(g, wort, hx, stelle(k / 2) + 6, 18, { farbe: F.tiefe[0], breit: b - 8 }));
    const y = stelle(L.fahrt);
    const dx = ausschlag('fahrt');
    fuell(g, new Path2D(schild(hx - b / 2 - 6 + dx, y - 25, b + 12, 50, 5)), K);
    fuell(g, new Path2D(schild(hx - b / 2 + 1 + dx, y - 18, b - 2, 36, 3)), F.gold);
    for (const s of [-1, 1]) rillen(g, hx + dx + s * (b / 2 - 9), y, 8);
    text(g, FAHRT[Math.round(L.fahrt * 2)], hx + dx, y + 7, 20, { farbe: K, breit: b - 28 });
    const setze = (_x, yy) => {
      const alt = L.fahrt;
      L.fahrt = Math.round(klemme((stelle(0) - yy) / (stelle(0) - stelle(1)), 0, 1) * 2) / 2;
      if (alt === L.fahrt) return;
      raste(o);
      spaeter('fahrt', { a: 'fahrt', v: L.fahrt });
      o.gelernt('fahrt', L.fahrt > 0);
    };
    bl.flaeche(hx - b / 2 - 12, cy - h - 16, b + 26, 2 * h + 32, { id: 'fahrt', ab: setze, zieh: setze });
  } else text(g, FAHRT[Math.round(L.fahrt * 2)], cx, unten - 2, 22, { farbe: F.creme });
  const y = unten + 6;
  const zieht = Math.hypot(i.strom[0], i.strom[1]) > 0.6;
  anzeige(g, 20, y, 350, 60, () => {
    const name = { feuer: 'Leuchtfeuer', auftrag: 'Auftrag', hafen: 'Hafen' }[i.art];
    text(
      g,
      L.fahrt ? (passt ? `Kurs auf ${name}` : `Pfeil zeigt zum ${name}`) : 'Sie steht still',
      195,
      y + (zieht ? 27 : 38),
      24,
      {
        farbe: passt && L.fahrt ? '#a5f0e2' : F.creme,
        breit: 320,
      },
    );
    if (zieht) text(g, 'Die Strömung schiebt sie zur Seite', 195, y + 50, 18, { farbe: F.schlaf, breit: 320 });
  });
  return [
    {
      k: 'kurs',
      an: i.darfKurs,
      noetig: ab > 0.4,
      satz: 'Dreh den Griff auf den Pfeil',
      weg: (u) => {
        const w = L.rad + winkelDiff(i.ziel, L.rad) * Math.min(1, u * 1.3) + (ab < 0.4 ? Math.sin(u * TAU) * 0.6 : 0);
        return [cx + Math.cos(w) * r, cy + Math.sin(w) * r];
      },
      marke: [cx, cy - r * 0.1],
    },
    {
      k: 'fahrt',
      an: i.darfFahrt,
      noetig: L.fahrt === 0,
      satz: 'Zieh den Hebel hoch: Los!',
      weg: (u) => [hx, stelle(0) + (stelle(1) - stelle(0)) * Math.min(1, u * 1.4)],
      marke: [hx - 40, cy - h + 10],
    },
  ];
}
function anzeige(g, x, y, b, h, tu) {
  fuell(g, schild(x, y, b, h, 8), K);
  tu();
}
function fortschritt(g, x, y, r, n) {
  if (!(n > 0)) return;
  g.beginPath();
  g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * n);
  g.strokeStyle = F.schlaf;
  g.lineWidth = 6;
  g.stroke();
}

/* ---------- Licht und Sonar ---------- */
const SICHT = 2300;
function licht(bl, i, o) {
  const { g } = bl;
  const { oben, unten, t, dt, sende } = o;
  const cy = (oben + unten) / 2;
  const R = Math.min(136, (unten - oben) / 2 - 18);
  // Rechts daneben steht der Regler für breit oder tief
  const cx = i.darfKegel ? 172 : 195;
  const m = R / SICHT;
  // Dieselbe träge Bewegung wie am Fernseher
  L.lv += (winkelDiff(i.darfKegel ? L.licht : i.ziel, L.lw) * W.licht.feder - L.lv * W.licht.daempfung) * dt;
  L.lw += L.lv * dt + winkelDiff(i.w, L.lw) * Math.min(1, dt * 1.5);
  scheibe(g, cx, cy, R);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.clip();
  // Derselbe Kegel wie am Fernseher, im Massstab der Karte
  const form = kegelform(L.lw, i.halb, i.weit);
  const [kx, ky, weit] = [cx + form.x * m, cy + form.y * m, form.lang * m];
  // Zur Seite hin läuft das Licht aus
  [1, 0.93, 0.86, 0.8].forEach((r) => {
    kegel(g, kx, ky, L.lw, i.halb * r, weit);
    g.globalAlpha = r > 0.8 ? 0.35 : 1;
    g.fillStyle = F.licht[3];
    g.fill();
  });
  g.globalAlpha = 1;
  [0.72, 0.42].forEach((r, k) => {
    kegel(g, kx, ky, L.lw, i.halb * 0.8, weit * r);
    g.fillStyle = [F.licht[2], F.licht[0]][k];
    g.fill();
  });
  o.ort[0] += (i.ort[0] - o.ort[0]) * Math.min(1, dt * 8);
  o.ort[1] += (i.ort[1] - o.ort[1]) * Math.min(1, dt * 8);
  if (Math.hypot(i.ort[0] - o.ort[0], i.ort[1] - o.ort[1]) > 900) o.ort.splice(0, 2, ...i.ort);
  const p = i.ping;
  if (p) {
    const dx = p.x - o.ort[0];
    const dy = p.y - o.ort[1];
    const n = p.strahlen.length;
    const P = p.strahlen.map((d, k) => [
      cx + (dx + Math.cos((k / n) * TAU) * d * 10) * m,
      cy + (dy + Math.sin((k / n) * TAU) * d * 10) * m,
      d,
    ]);
    if (o.pingN !== p.n) {
      o.pingN = p.n;
      o.pingT = t;
    }
    const auf = klemme((t - o.pingT) / 0.9, 0, 1);
    g.save();
    g.beginPath();
    g.arc(cx, cy, R * auf + 1, 0, TAU);
    g.clip();
    g.globalAlpha = klemme(1.25 - i.alter / W.ping.sicht, 0.25, 1);
    // Fels: alles ausserhalb der Umrisse
    g.beginPath();
    g.arc(cx, cy, R + 30, 0, TAU);
    P.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = K;
    g.fill('evenodd');
    g.beginPath();
    let stift = false;
    for (let k = 0; k <= n; k++) {
      const [x, y, d] = P[k % n];
      const v = P[(k + n - 1) % n];
      const fels = d * 10 < W.ping.weite - 20;
      if (fels && stift && Math.abs(d - v[2]) < 45 + d * 0.22) g.lineTo(x, y);
      else if (fels) g.moveTo(x, y);
      stift = fels;
    }
    g.strokeStyle = '#8fe9ff';
    g.lineWidth = 4;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke();
    for (const [a, b, art] of p.punkte) {
      const x = cx + (dx + a) * m;
      const y = cy + (dy + b) * m;
      if (Math.hypot(x - cx, y - cy) > R - 6) continue;
      if (art === 'wach') {
        fuell(g, new Path2D(viel(eck(x, y, 21, 9, t, 0.6))), K);
        fuell(g, new Path2D(viel(eck(x, y, 14, 9, t, 0.6))), F.gefahr);
      } else if (art === 'schlaf') {
        kreis(g, x, y, 13, K);
        strich(g, new Path2D(`M${x - 6} ${y - 1}q6 6 12 0`), 3.5, F.schlaf);
      } else if (art === 'qualle') kreis(g, x, y, 5, F.schlaf);
      else {
        const s = art === 'richtig' ? 1 + Math.sin(t * 6) * 0.2 : 0.85;
        fuell(g, new Path2D(viel(eck(x, y, 16 * s, 4))), K);
        fuell(g, new Path2D(viel(eck(x, y, 10 * s, 4))), F.greif);
        if (art === 'richtig') {
          g.beginPath();
          g.arc(x, y, 20 * s, 0, TAU);
          g.strokeStyle = F.greif;
          g.lineWidth = 3;
          g.stroke();
        }
      }
    }
    g.restore();
  } else text(g, 'Dunkel. Ruf!', cx, cy + R * 0.62, 24, { farbe: F.schlaf });
  g.restore();
  mini(g, cx, cy, 0.052);
  if (i.darfKegel) {
    const w = L.licht;
    g.setLineDash([1, 9]);
    strich(
      g,
      new Path2D(`M${cx + Math.cos(w) * 34} ${cy + Math.sin(w) * 34}L${cx + Math.cos(w) * R} ${cy + Math.sin(w) * R}`),
      3.5,
      F.creme,
    );
    g.setLineDash([]);
    laterne(g, cx + Math.cos(w) * (R + 11), cy + Math.sin(w) * (R + 11), 0.62, i.kraft > 0.15 ? 1 : 0);
    const setze = (x, y) => {
      if (Math.hypot(x - cx, y - cy) < 14) return;
      L.licht = Math.atan2(y - cy, x - cx);
      spaeter('licht', { a: 'licht', w: L.licht });
    };
    bl.flaeche(cx - R - 26, cy - R - 24, 2 * R + 52, 2 * R + 48, {
      id: 'kegel',
      ab: setze,
      zieh: (x, y) => {
        setze(x, y);
        o.gelernt('kegel', true);
      },
    });
    regler(bl, i, o, 360, cy, R);
  }
  if (i.extra) {
    const x = cx + Math.cos(i.extra.w) * Math.min(R - 14, i.extra.d * m);
    const y = cy + Math.sin(i.extra.w) * Math.min(R - 14, i.extra.d * m);
    g.beginPath();
    g.arc(x, y, 15 + Math.sin(t * 5) * 2, 0, TAU);
    g.strokeStyle = F.schlaf;
    g.lineWidth = 3.5;
    g.stroke();
    fortschritt(g, x, y, 21, i.extra.n);
  }
  const y = unten + 6;
  bl.knopf('ping', 20, y, 170, 66, {
    sym: 'ping',
    wort: 'Ruf',
    an: i.darfPing && i.bereit,
    tu: {
      tipp: () => {
        sende({ a: 'ping' });
        spuere(20);
        o.gelernt('ping', true);
      },
    },
  });
  if (!o.einfach)
    bl.knopf('dahin', 200, y, 170, 66, {
      sym: 'frei',
      wort: L.dahin === null ? 'Dorthin!' : 'Loslassen!',
      farbe: F.creme,
      px: 28,
      an: t - L.rufT > 1.5,
      // Drücken, in die Richtung ziehen, loslassen. Der Lichtkegel bleibt, wo er ist.
      tu: {
        ab: () => (L.dahin = null),
        zieh: (x, yy) => {
          const q = bl.zug('dahin');
          const [dx, dy] = [x - q.x0, yy - q.y0];
          L.dahin = Math.hypot(dx, dy) < 26 ? null : Math.atan2(dy, dx);
        },
        auf: () => {
          const w = L.dahin;
          L.dahin = null;
          if (w === null) return fehl('dahin', 'In die Richtung ziehen');
          L.rufT = performance.now() / 1000;
          gelungen('dahin');
          spuere(20);
          sende({ a: 'sag', s: 'dahin', w });
          o.gelernt('dahin', true);
        },
        abbruch: () => (L.dahin = null),
      },
    });
  if (L.dahin !== null) pfeil(g, cx, cy, L.dahin, R * 0.64, 2.8, F.gold);
  if (i.trueb > 0.3) text(g, 'Das Auge ist trüb', 195, oben + 14, 18, { farbe: '#a6c05a' });
  return [
    {
      k: 'ping',
      an: i.darfPing && i.bereit,
      satz: 'Tippe Ruf: Echo zeigt Wände',
      weg: (u) => [105, y + 30 + Math.sin(u * TAU * 2) * 8],
      marke: [105, y - 22],
    },
    {
      k: 'kegel',
      an: i.darfKegel,
      satz: 'Zieh die Laterne: Sie zeigt, was da ist',
      marke: [cx, cy + R - 20],
      weg: (u) => [cx + Math.cos(-0.9 + u * 1.8) * R, cy + Math.sin(-0.9 + u * 1.8) * R],
    },
    {
      k: 'breite',
      an: i.darfKegel && !o.einfach,
      satz: 'Oben breit, unten weit',
      weg: (u) => [360, cy + Math.cos(u * TAU) * R * 0.5],
      marke: [250, cy + R + 4],
    },
    {
      k: 'dahin',
      an: !o.einfach,
      satz: 'Drück und zieh in die Richtung',
      // Freiwillig, darum am Knopf: Das Band oben bleibt für den Auftrag
      zettel: true,
      weg: (u) => [285 - Math.min(1, u * 1.4) * 70, y + 30 - Math.min(1, u * 1.4) * 60],
      marke: [250, y - 22],
    },
  ];
}
/** Schieber für das Licht: oben breit und kurz, unten schmal und weit */
function regler(bl, i, o, x, cy, R) {
  const { g } = bl;
  const { t } = o;
  if (bl.gedrueckt('breite')) L.breiteT = t;
  if (t - L.breiteT > 0.7) L.breite = i.breite;
  const h = R - 6;
  const lang = h - 42;
  fuell(g, new Path2D(schild(x - 24, cy - h, 48, 2 * h, 4)), K);
  strich(g, new Path2D(`M${x} ${cy - lang}V${cy + lang}`), 5, F.tiefe[1]);
  const zeichen = (y, halb, r) => {
    kegel(g, x, y + r / 2, -Math.PI / 2, halb, r);
    g.fillStyle = F.licht[1];
    g.fill();
  };
  zeichen(cy - h + 18, 0.85, 20);
  zeichen(cy + h - 19, 0.24, 28);
  const y = cy + lang - 14 - L.breite * (2 * lang - 28);
  fuell(g, new Path2D(schild(x - 27, y - 18, 54, 36, 4)), K);
  fuell(g, new Path2D(schild(x - 21, y - 13, 42, 26, 3)), F.gold);
  rillen(g, x, y, 22);
  const setze = (_x, yy) => {
    const alt = L.breite;
    L.breite = klemme((cy + lang - 14 - yy) / (2 * lang - 28), 0, 1);
    if (Math.floor(alt * 5) !== Math.floor(L.breite * 5)) raste(o);
    spaeter('breite', { a: 'breite', v: Math.round(L.breite * 100) / 100 });
    o.gelernt('breite', true);
  };
  bl.flaeche(x - 34, cy - h - 6, 68, 2 * h + 12, { id: 'breite', ab: setze, zieh: setze });
}

/* ---------- Herz: im Takt drücken gibt Kraft, die Adern verteilen sie ---------- */
/** @type {[string, string, string][]} */
const ADERN = [
  ['antrieb', 'steuer', 'Schwimmen'],
  ['licht', 'licht', 'Licht'],
  ['arm', 'arm', 'Tentakel'],
];
function maschine(bl, i, o) {
  const { g } = bl;
  const { oben, unten, t, sende } = o;
  // Die Hebel brauchen Höhe. Wer nur sie bedient, bekommt sie grösser.
  const hoch = o.einfach ? 0 : i.darfHerz ? 134 : 210;
  const y = unten + 76 - hoch;
  const boden = o.einfach ? unten : y - 14;
  const cy = (oben + boden) / 2;
  const cx = 195;
  const R = Math.min(128, (boden - oben) / 2 - 10);
  const T = W.herz.takt;
  // Adern vom Herz zu den drei Hebeln, so dick wie das, was hindurchfliesst
  if (!o.einfach)
    ADERN.forEach(([z], k) => {
      const x = 76 + k * 119;
      const p = new Path2D(`M${cx + (k - 1) * 46} ${cy + R - 14}Q${cx + (k - 1) * 90} ${y - 14} ${x} ${y + 6}`);
      strich(g, p, 10 + i.kabel[z] * 5, K);
      strich(g, p, 3 + i.kabel[z] * 5, i.kabel[z] ? F.leben : F.tiefe[1]);
    });
  kreis(g, cx, cy, R + 10, K);
  kreis(g, cx, cy, R, F.tiefe[2]);
  // Vorrat an Kraft als Ring
  g.lineCap = 'round';
  for (const [n, f] of /** @type {[number, string][]} */ ([
    [1, F.tiefe[3]],
    [Math.max(0.01, i.druck), i.druck < 0.45 ? F.leben : F.gold],
  ])) {
    g.beginPath();
    g.arc(cx, cy, R - 11, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * n));
    g.strokeStyle = f;
    g.lineWidth = 15;
    g.stroke();
  }
  text(g, 'Kraft', cx, cy + R - 9, 20, { farbe: F.gold });
  const u = (t % T) / T;
  const nah = Math.min(u, 1 - u) * T;
  const fenster = (leichter('herz') ? 0.34 : 0.2) + (o.lage().ich.stuecke.includes('uhr') ? 0.1 : 0);
  const seit = t - L.schlagT;
  const druck = bl.gedrueckt('herz') && !i.heiss;
  const s = (R / 118) * 0.74 * (druck ? 0.86 : 1 + Math.max(0, 1 - nah / 0.16) * 0.09);
  const zittern = i.heiss ? Math.sin(t * 50) * 3 : ausschlag('herz');
  const r0 = 46 * (R / 118);
  if (i.darfHerz && !i.heiss) {
    // Der Ring zieht sich zusammen. Trifft er das Herz, ist der Moment da.
    g.beginPath();
    g.arc(cx, cy, r0 + (R - 24 - r0) * (1 - u), 0, TAU);
    g.strokeStyle = nah < fenster ? F.gold : F.schlaf;
    g.lineWidth = nah < fenster ? 8 : 4;
    g.globalAlpha = 0.35 + u * 0.65;
    g.stroke();
    g.globalAlpha = 1;
  }
  an(g, cx + zittern, cy - 3, s, 0, () => {
    fuell(g, HERZ, K);
    an(g, 0, 3, 0.86, 0, () => fuell(g, HERZ, i.heiss ? F.gefahr : i.hitze > 0.55 ? '#ff7a4a' : F.rot));
  });
  if (seit < 0.45 && L.schlagGut) {
    g.globalAlpha = 1 - seit / 0.45;
    g.beginPath();
    g.arc(cx, cy, r0 + seit * 130, 0, TAU);
    g.strokeStyle = F.gold;
    g.lineWidth = 12;
    g.stroke();
    text(g, '+ Kraft', cx, cy - r0 - 12 - seit * 40, 26, { farbe: F.gold, rand: 7 });
    g.globalAlpha = 1;
  }
  if (i.heiss) text(g, 'Herzrasen! Kurz ruhen', cx, oben + 18, 24, { farbe: F.gefahr, rand: 6 });
  if (i.darfHerz)
    bl.flaeche(cx - R - 10, cy - R - 6, 2 * R + 20, 2 * R + 8, {
      id: 'herz',
      ab: () => {
        if (i.heiss) return wackle('herz');
        const jetzt = performance.now() / 1000;
        const v = (jetzt % T) / T;
        const gut = Math.min(v, 1 - v) * T < fenster;
        L.schlagT = jetzt;
        L.schlagGut = gut;
        sende({ a: 'herz', gut });
        if (gut) {
          o.klang('kurbel');
          spuere(18);
          gelungen('herz');
          o.gelernt('herz', ++L.treffer > 2);
        } else fehl('herz', 'Drück, wenn der Ring ankommt');
      },
      auf: (_x, _y, q) => q.weit > 60 && fehl('herz', 'Drücken statt drehen'),
    });
  if (!o.einfach) {
    ADERN.forEach((q, k) => hebel(bl, i, o, q, 76 + k * 119, y, hoch));
    // Lärm weckt Schlafende
    fuell(g, new Path2D(schild(349, cy - 58, 26, 90, 2)), K);
    const h = 78 * klemme(i.laerm, 0.02, 1);
    fuell(g, new Path2D(schild(355, cy + 26 - h, 14, h, 1)), i.laerm > 0.6 ? F.gefahr : F.schlaf);
    text(g, 'Lärm', 362, cy + 52, 17, { farbe: F.creme });
  }
  return [
    {
      k: 'herz',
      an: i.darfHerz && !i.heiss,
      noetig: true,
      satz: 'Drück, wenn der Ring ankommt',
      weg: () => [cx + 6, cy + 14 + Math.min(1, nah / 0.3) * 16],
      marke: [cx, cy - R + 8],
    },
    {
      k: 'kabel',
      an: i.darfKabel && !o.einfach,
      satz: 'Hebel hoch: mehr Kraft dorthin',
      weg: (v) => [76, y + hoch - 40 - Math.min(1, v * 1.5) * (hoch - 74)],
      marke: [cx, y - 14],
    },
  ];
}
/** Hebel mit vier Stellungen. Vier Teile Kraft gibt es: Steigt einer, sinkt notfalls ein anderer. */
function hebel(bl, i, o, [z, sym, wort], x, y, hoch) {
  const { g } = bl;
  const { t, sende } = o;
  const id = `h${z}`;
  if (bl.gedrueckt(id)) L.hebelT[z] = t;
  const n = t - (L.hebelT[z] ?? -9) < 0.6 ? (L.hebelN[z] ?? i.kabel[z]) : i.kabel[z];
  const oben = y + 20;
  const lang = hoch - 62;
  const stelle = (v) => oben + lang - (v / 3) * lang;
  fuell(g, new Path2D(schild(x - 54, y, 108, hoch, 5)), K);
  fuell(g, new Path2D(schild(x - 47, y + 6, 94, hoch - 12, 4)), F.tiefe[2]);
  strich(g, new Path2D(`M${x} ${stelle(0)}V${stelle(3)}`), 15, K);
  if (n) strich(g, new Path2D(`M${x} ${stelle(0)}V${stelle(n)}`), 8, F.leben);
  for (let k = 0; k < 4; k++)
    for (const s of [-1, 1])
      strich(g, new Path2D(`M${x + s * 24} ${stelle(k)}h${s * 12}`), 4, k && k <= n ? F.leben : F.tiefe[0]);
  const dy = stelle(n);
  const f = i.darfKabel ? F.gold : F.tiefe[0];
  fuell(g, new Path2D(schild(x - 31 + ausschlag(id), dy - 15, 62, 30, 4)), K);
  fuell(g, new Path2D(schild(x - 26 + ausschlag(id), dy - 11, 52, 22, 3)), f);
  if (i.darfKabel) rillen(g, x + ausschlag(id), dy, 28);
  symbol(g, sym, x - 32, y + hoch - 19, 0.62, F.gold);
  text(g, wort, x + 11, y + hoch - 13, 17, { farbe: F.creme, breit: 62 });
  if (!i.darfKabel) return;
  const setze = (_x, yy) => {
    const soll = Math.round(klemme((stelle(0) - yy) / lang, 0, 1) * 3);
    L.hebelT[z] = t;
    if (soll === (L.hebelN[z] ?? -1) && bl.gedrueckt(id)) return;
    L.hebelN[z] = soll;
    if (soll === i.kabel[z]) return;
    raste(o);
    sende({ a: 'kabel', z, n: soll });
    o.gelernt('kabel', true);
  };
  bl.flaeche(x - 58, y - 4, 116, hoch + 6, {
    id,
    ab: (xx, yy) => {
      L.hebelN[z] = i.kabel[z];
      setze(xx, yy);
    },
    zieh: setze,
  });
}

/* ---------- Tentakel und Abwehr ---------- */
const ARMSICHT = 1150;
function arm(bl, i, o) {
  const { g } = bl;
  const { oben, unten, t, sende } = o;
  const cy = (oben + unten) / 2;
  const cx = 195;
  const R = Math.min(142, (unten - oben) / 2 - 18);
  const m = R / ARMSICHT;
  if (!i.darfZiel) {
    L.zw = i.w;
    L.zd = i.d;
  }
  scheibe(g, cx, cy, R);
  g.beginPath();
  g.arc(cx, cy, W.arm.reichweite * m, 0, TAU);
  g.setLineDash([4, 8]);
  g.strokeStyle = F.greif;
  g.lineWidth = 3;
  g.stroke();
  g.setLineDash([]);
  mini(g, cx, cy, 0.062);
  for (const d of i.dinge) {
    const x = cx + d.x * m;
    const y = cy + d.y * m;
    const e = Math.hypot(x - cx, y - cy);
    if (e > R + 4) continue;
    if (d.art === 'wach') {
      const s = d.bald ? 1.25 + Math.sin(t * 16) * 0.15 : 1;
      fuell(g, new Path2D(viel(eck(x, y, 24 * s, 9, t, 0.6))), K);
      fuell(g, new Path2D(viel(eck(x, y, 16 * s, 9, t, 0.6))), F.gefahr);
    } else if (d.art === 'schlaf') {
      kreis(g, x, y, 15, K);
      strich(g, new Path2D(`M${x - 7} ${y - 1}q7 7 14 0`), 4, F.schlaf);
    } else if (d.art === 'brocken') {
      const s = 1 + Math.sin(t * 5) * 0.08;
      fuell(g, viel(eck(x, y, 30 * s, 7, 0.3)), K);
      strich(g, `M${Math.round(x - 8)} ${Math.round(y - 20)}l12 14l-12 10l10 16`, 6, F.gold);
      for (let k = 0; k < (d.noch ?? 0); k++) kreis(g, x + (k - (d.noch - 1) / 2) * 13, y + 42, 5, F.gold);
    } else {
      const s = d.art === 'perle' ? 0.7 : d.richtig ? 1.15 + Math.sin(t * 6) * 0.15 : 1;
      const grau = d.art === 'ranke' && !d.richtig;
      fuell(g, new Path2D(viel(eck(x, y, 20 * s, 4))), K);
      fuell(g, new Path2D(viel(eck(x, y, 13 * s, 4))), grau ? '#8d93a8' : F.greif);
      if (d.zug > 0) {
        g.beginPath();
        g.arc(x, y, 25, -Math.PI / 2, -Math.PI / 2 + TAU * d.zug);
        g.strokeStyle = F.greif;
        g.lineWidth = 6;
        g.stroke();
      }
    }
  }
  const zx = cx + Math.cos(L.zw) * L.zd * m;
  const zy = cy + Math.sin(L.zw) * L.zd * m;
  strich(
    g,
    new Path2D(`M${cx + Math.cos(L.zw) * 26} ${cy + Math.sin(L.zw) * 26}L${zx} ${zy}`),
    4,
    i.laden > 0 ? F.gold : F.creme,
  );
  const kreuz = new Path2D(`M${zx - 27} ${zy}h15M${zx + 27} ${zy}h-15M${zx} ${zy - 27}v15M${zx} ${zy + 27}v-15`);
  kreis(g, zx, zy, 18, K);
  kreis(g, zx, zy, 13, F.gold);
  strich(g, kreuz, 9, K);
  strich(g, kreuz, 4.5, F.creme);
  if (i.darfZiel) {
    const setze = (x, y) => {
      let dx = (x - cx) / m;
      let dy = (y - cy) / m;
      // Rastet nahe bei Zielen ein
      const nah = i.dinge
        .map((d) => ({ d, e: Math.hypot(d.x - dx, d.y - dy) }))
        .filter((q) => q.e < 26 / m)
        .sort((a, b) => a.e - b.e)[0];
      if (nah) {
        dx = nah.d.x;
        dy = nah.d.y;
      }
      L.zw = Math.atan2(dy, dx);
      L.zd = klemme(Math.hypot(dx, dy), 150, 1000);
      L.fest = nah?.d.id ?? null;
      spaeter('ziel', { a: 'ziel', w: L.zw, d: L.zd });
    };
    // Bleibt am Ziel, während sich das Boot bewegt
    const f = L.fest && i.dinge.find((d) => d.id === L.fest);
    if (f && !bl.gedrueckt('ziel')) {
      const w = Math.atan2(f.y, f.x);
      const d = klemme(Math.hypot(f.x, f.y), 150, 1000);
      if (Math.abs(winkelDiff(w, L.zw)) > 0.03 || Math.abs(d - L.zd) > 20) spaeter('ziel', { a: 'ziel', w, d });
      L.zw = w;
      L.zd = d;
    }
    bl.flaeche(cx - R - 16, cy - R - 16, 2 * R + 32, 2 * R + 32, {
      id: 'ziel',
      ab: setze,
      zieh: (x, y) => {
        setze(x, y);
        o.gelernt('ziel', true);
      },
    });
  }
  if (i.daneben !== L.daneben) {
    L.daneben = i.daneben;
    if (i.darfZiel) fehl('greif', 'Zuerst das Kreuz aufs Ziel ziehen', 'ziel');
    else fehl('greif', 'Warte, bis das Kreuz auf dem Ziel ist');
  } else if (i.arm === 'holen' || i.arm === 'halten') gelungen('greif');
  const y = unten + 6;
  const wort = i.haelt && !i.frei ? 'Hält …' : i.arm === 'strecken' ? '…' : 'Greifen';
  bl.knopf('greif', 20, y, 170, 66, {
    sym: 'greif',
    wort,
    px: 30,
    an: i.darfGreif && i.frei && i.arm !== 'strecken',
    tu: {
      tipp: () => {
        sende({ a: 'greif' });
        o.gelernt('greif', true);
      },
    },
  });
  if (!o.einfach) {
    // Halten füllt den Ring mit Luft, Loslassen stösst
    const bereit = i.darfGreif && i.munition > 0;
    const drauf = bl.gedrueckt('stoss');
    const voll = i.laden >= 0.95;
    const sx = 200 + ausschlag('stoss');
    fuell(g, new Path2D(schild(sx, y, 170, 66, 8)), K);
    haltering(g, sx + 36, y + 33, 24, i.laden, voll ? F.greif : F.gold);
    kreis(g, sx + 36, y + 33, drauf ? 14 : 17, bereit ? F.creme : F.tiefe[2]);
    symbol(g, 'stoss', sx + 36, y + 33, 0.6, K);
    text(g, !bereit ? 'Leer' : voll && drauf ? 'Loslassen!' : drauf ? 'Luft holen' : 'Halten', sx + 114, y + 32, 23, {
      farbe: voll ? F.greif : bereit ? F.creme : F.tiefe[0],
      breit: 98,
    });
    text(g, 'Schallstoss', sx + 114, y + 53, 16, { farbe: F.gold, breit: 98 });
    bl.flaeche(200, y, 170, 66, {
      id: 'stoss',
      ab: () => {
        if (!bereit) return wackle('stoss');
        spuere(15);
        L.luft = 0;
        sende({ a: 'stoss', an: true });
      },
      auf: () => {
        sende({ a: 'stoss', an: false });
        if (!bereit) return;
        if (L.luft >= 0.85) {
          spuere(45);
          gelungen('stoss');
          o.gelernt('stoss', true);
        } else fehl('stoss', 'Halten, bis der Ring voll ist');
      },
      abbruch: () => sende({ a: 'stoss', an: false, ab: true }),
    });
    L.luft = i.laden;
  }
  for (let k = 0; k < 3; k++)
    fuell(g, `M352 ${unten - 58 + k * 24}m-8 6v-12q0 -8 8 -10q8 2 8 10v12z`, k < i.munition ? F.gold : K);
  const nah = i.dinge
    .filter((d) => !['wach', 'schlaf', 'brocken'].includes(d.art) && Math.hypot(d.x, d.y) < W.arm.reichweite)
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0];
  if (i.kraft < 0.2) text(g, 'Wenig Kraft', 195, oben + 14, 19, { farbe: F.leben });
  return [
    {
      k: 'ziel',
      an: i.darfZiel,
      satz: 'Zieh das Kreuz aufs Ziel',
      weg: (u) => (nah ? [cx + (nah.x * m - 40) + u * 40, cy + (nah.y * m + 40) - u * 40] : [cx + 30 + u * 70, cy + 40 - u * 90]),
      marke: [cx, cy + R - 20],
    },
    {
      k: 'greif',
      an: i.darfGreif && i.dinge.some((d) => !['wach', 'schlaf', 'brocken'].includes(d.art)),
      satz: 'Greif Türkises: Material!',
      weg: (u) => [105, y + 30 + Math.sin(u * TAU * 2) * 7],
      marke: [150, y - 22],
    },
    {
      k: 'stoss',
      an: !o.einfach && i.darfGreif && i.dinge.some((d) => d.art === 'wach' || d.art === 'brocken'),
      satz: 'Halten, dann loslassen',
      weg: () => [236, y + 32],
      marke: [250, y - 22],
    },
  ];
}

export const INSTRUMENT = { steuer, licht, maschine, arm };

/* ---------- Zulieferaufgaben ---------- */
const ZUTAT = [
  (g) => strich(g, spirale(0, 0, 22, 1, 0), 7, F.greif),
  (g) => fuell(g, viel(eck(0, 0, 25, 5, -Math.PI / 2, 0.5)), F.gold),
  (g) => fuell(g, 'M0 -26Q22 0 0 26Q-22 0 0 -26Z', F.leben),
  (g) => {
    kreis(g, 0, 0, 20, F.creme);
    kreis(g, 0, 0, 9, K);
  },
  (g) => strich(g, 'M-20 14L0 -16L20 14M-12 22H12', 8, '#b48cff'),
];
const RUNEN = [
  (g, f) => fuell(g, viel(eck(0, 0, 15, 4)), f),
  (g, f) => kreis(g, 0, 0, 11, f),
  (g, f) => fuell(g, viel(eck(0, 0, 16, 3)), f),
  (g, f) => strich(g, 'M-11 -11L11 11M11 -11L-11 11', 6, f),
  (g, f) => strich(g, 'M-12 -6q6 -8 12 0t12 0M-12 7q6 -8 12 0t12 0', 5, f),
  (g, f) => fuell(g, viel(eck(0, 0, 16, 5, -Math.PI / 2, 0.45)), f),
  (g, f) => strich(g, 'M0 -13V13M-9 -5L0 -13L9 -5', 6, f),
  (g, f) => strich(g, 'M-10 -11V11M0 -11V11M10 -11V11', 5.5, f),
];
const TITEL = {
  leck: 'Wunde!',
  laden: 'Nachladen',
  kueche: 'Kombüse',
  fenster: 'Linse putzen',
  funk: 'Lauschen',
  ...PFLEGETITEL,
};
export function aufgabe(bl, j, o) {
  const { g } = bl;
  const { oben, unten: u0, dt, sende } = o;
  const unten = u0 + 74;
  const cy = (oben + unten) / 2;
  const cx = 195;
  const R = Math.min(150, (unten - oben) / 2 - 12);
  if (j.fertig) {
    L.wasch = null;
    kreis(g, cx, cy - 16, 74, K);
    symbol(g, 'gut', cx, cy - 16, 3.6, F.greif);
    text(g, 'Wähle unten deinen nächsten Platz', cx, cy + 96, 22, { breit: 340 });
    return [];
  }
  if (istPflege(j.typ)) return pflege(bl, j, { ...o, cx, cy, R, unten });
  if (j.typ === 'leck') return wunde(bl, j, { ...o, cx, cy, R });
  if (j.typ === 'laden') return laden(bl, j, { ...o, cx, cy, R });
  if (j.typ === 'kueche') return kueche(bl, j, { ...o, cx, unten });
  if (j.typ === 'fenster') return auge(bl, j, { ...o, cx, cy, R, unten });
  // Lauschen: Muschel drehen, bis das gesuchte Zeichen oben steht
  const mx = 222;
  const r = Math.min(110, (unten - oben - 92) / 2);
  const ry = oben + 24 + r;
  j.ziel.forEach((z, k) => {
    const y = ry + (k - 1) * 62;
    kreis(g, 42, y, 27, K);
    if (k < j.n) symbol(g, 'gut', 42, y, 1.2, F.greif);
    else an(g, 42, y, 1, 0, () => RUNEN[z % 8](g, k === j.n ? F.gold : F.tiefe[0]));
  });
  const FELD = TAU / 8;
  const da = () => ((-Math.round(L.dreh / FELD) % 8) + 8) % 8;
  an(g, mx + ausschlag('funk'), ry, 1, 0, () => {
    if (!bl.gedrueckt('funk')) {
      L.dreh += winkelDiff(Math.round(L.dreh / FELD) * FELD, L.dreh) * Math.min(1, dt * 12);
      drehpfeile(g, 0, 0, r + 17, 0);
      drehpfeile(g, 0, 0, r + 17, Math.PI);
    }
    for (let k = 0; k < 8; k++) kreis(g, Math.cos(k * FELD + L.dreh) * (r + 5), Math.sin(k * FELD + L.dreh) * (r + 5), 11, K);
    kreis(g, 0, 0, r + 8, K);
    kreis(g, 0, 0, r, F.gold);
    kreis(g, 0, 0, r - 7, F.tiefe[1]);
    strich(g, spirale(0, 0, r * 0.45, 2, L.dreh), 5, F.tiefe[0]);
    RUNEN.forEach((z, k) => {
      const w = -Math.PI / 2 + k * FELD + L.dreh;
      const gesucht = leichter('funk') && k === j.ziel[j.n];
      an(g, Math.cos(w) * r * 0.74, Math.sin(w) * r * 0.74, 1, 0, () => z(g, gesucht ? F.gold : F.creme));
    });
    fuell(g, new Path2D(`M-16 ${-r - 16}H16L0 ${-r + 10}Z`), F.gold);
  });
  const fern = () => Math.abs(winkelDiff(-j.ziel[j.n] * FELD, L.dreh));
  let w0 = 0;
  let weg = 0;
  let vorher = 0;
  bl.flaeche(mx - r - 26, ry - r - 20, 2 * r + 52, 2 * r + 40, {
    id: 'funk',
    ab: (x, y) => {
      w0 = Math.atan2(y - ry, x - mx);
      weg = 0;
      vorher = fern();
    },
    zieh: (x, y) => {
      const w = Math.atan2(y - ry, x - mx);
      const d = winkelDiff(w, w0);
      w0 = w;
      weg += Math.abs(d);
      const alt = da();
      L.dreh += d;
      if (da() !== alt) raste(o);
    },
    auf: () => {
      if (weg < 0.12) return fehl('funk', 'Drehen!');
      if (da() === j.ziel[j.n]) {
        gelungen('funk');
        sende({ a: 'job', s: 'dreh', i: da() });
      } else if (fern() >= vorher) fehl('funk', 'Das goldene Zeichen nach oben');
    },
  });
  return [
    {
      k: 'funk',
      an: true,
      satz: 'Dreh das goldene Zeichen nach oben',
      weg: (u) => [mx + Math.cos(-0.6 + u) * r, ry + Math.sin(-0.6 + u) * r],
      marke: [cx, unten - 28],
    },
  ];
}
/** Halten: Ring füllt sich, beim Loslassen läuft er zurück */
function wunde(bl, j, o) {
  const { g } = bl;
  const { cx, cy, R, t, sende } = o;
  const drauf = bl.gedrueckt('leck');
  fuell(g, new Path2D(schild(40, cy - R, 310, 2 * R, 10)), K);
  fuell(g, new Path2D(schild(52, cy - R + 12, 286, 2 * R - 24, 8)), F.bauch[3]);
  if (!drauf)
    for (let k = 0; k < 7; k++) {
      const v = (t * 1.8 + k / 7) % 1;
      kreis(g, cx + (k - 3) * 34 * v, cy + v * R * 0.8, 9 * (1 - v) + 4, '#a9dcff');
    }
  an(g, cx + ausschlag('leck'), cy, 1, 0, () => {
    haltering(g, 0, 0, 86, j.dicht, F.creme);
    kreis(g, 0, 0, drauf ? 60 : 66, K);
    kreis(g, 0, drauf ? 0 : -5, 58, F.gold);
    fuell(g, new Path2D(viel(eck(0, drauf ? 0 : -5, 34 * (1 - j.dicht * 0.8), 9, 0.3, 0.55))), K);
  });
  text(g, drauf ? 'Gut so, halten …' : 'Halten', cx, cy + R - 24, 24, { farbe: F.creme, rand: 7 });
  bl.flaeche(40, cy - R, 310, 2 * R, {
    id: 'leck',
    ab: () => {
      spuere(15);
      sende({ a: 'job', s: 'druck', an: true });
    },
    auf: () => {
      sende({ a: 'job', s: 'druck', an: false });
      const jetzt = o.lage().job;
      if (jetzt?.typ !== 'leck' || jetzt.fertig) gelungen('leck');
      else fehl('leck', 'Halten, bis der Ring voll ist');
    },
    abbruch: () => sende({ a: 'job', s: 'druck', an: false }),
  });
  return [{ k: 'leck', an: true, satz: 'Finger drauf und halten', weg: () => [cx, cy], marke: [cx, cy - R + 30], immer: true }];
}
/** Ziehen: Griff mit Rillen in einer Schiene, Ziel als Umriss */
function laden(bl, j, o) {
  const { g } = bl;
  const { cx, cy, R, sende } = o;
  const zy = cy + R * 0.42;
  const start = cy - R * 0.58;
  const HUELSE = 'M-26 34V-10Q-26 -34 0 -46Q26 -34 26 -10V34Z';
  fuell(g, new Path2D(schild(cx - 52, start - 56, 104, zy - start + 112, 6)), K);
  fuell(g, new Path2D(schild(cx - 42, start - 46, 84, zy - start + 92, 4)), F.tiefe[3]);
  for (const v of [0.35, 0.5, 0.65])
    an(g, cx, start + (zy - start) * v, 1, Math.PI / 2, () => fuell(g, 'M-6 -13L8 0L-6 13Z', F.tiefe[0]));
  an(g, cx, zy, 1.05, 0, () => umriss(g, HUELSE));
  for (let k = 0; k < 3; k++) kreis(g, cx + 92, zy - k * 32, 12, k < j.munition ? F.gold : K);
  const f = [...bl.finger.values()].find((q) => q.f.id === 'huelse');
  const y = f ? klemme(start + f.y - f.y0, start, zy) : start;
  an(g, cx + ausschlag('laden'), y, 1, 0, () => {
    strich(g, HUELSE, 9, K);
    fuell(g, HUELSE, F.gold);
    rillen(g, 0, 10, 30);
  });
  bl.flaeche(cx - 90, start - 60, 180, zy - start + 130, {
    id: 'huelse',
    zieh: () => {},
    auf: (_x, _y, q) => {
      if (q.y - q.y0 > (zy - start) * 0.75) {
        sende({ a: 'job', s: 'ein' });
        spuere(30);
        gelungen('laden');
      } else fehl('laden', q.weit < 15 ? 'Ziehen!' : 'Bis in den Umriss ziehen');
    },
  });
  return [
    {
      k: 'laden',
      an: true,
      satz: 'Zieh die Ladung in den Umriss',
      weg: (u) => [cx, start + u * (zy - start)],
      marke: [cx, o.unten + 44],
      immer: j.munition < 2,
    },
  ];
}
function kueche(bl, j, o) {
  const { g } = bl;
  const { oben, unten, cx, t, sende } = o;
  j.rezept.forEach((z, k) => {
    const x = cx + (k - 1) * 70;
    kreis(g, x, oben + 34, 30, K);
    kreis(g, x, oben + 34, 25, k < j.n ? F.greif : F.tiefe[1]);
    if (k < j.n) symbol(g, 'gut', x, oben + 34, 1.3, K);
    else an(g, x, oben + 34, 0.75, 0, () => ZUTAT[z](g));
    if (k !== j.n) return;
    g.beginPath();
    g.arc(x, oben + 34, 33 + Math.sin(t * 5) * 2, 0, TAU);
    g.strokeStyle = F.gold;
    g.lineWidth = 5;
    g.stroke();
  });
  const zy = oben + (unten - oben < 300 ? 116 : 132);
  const ty = Math.max(unten - 74, zy + 74);
  const tief = unten - ty;
  fuell(
    g,
    new Path2D(
      `M${cx - 104} ${ty - 22}H${cx + 104}Q${cx + 100} ${ty + tief} ${cx} ${ty + tief}Q${cx - 100} ${ty + tief} ${cx - 104} ${ty - 22}Z`,
    ),
    K,
  );
  g.fillStyle = F.licht[2];
  g.beginPath();
  g.ellipse(cx, ty - 20, 92, 18, 0, 0, TAU);
  g.fill();
  an(g, cx, ty + 26, 1, 0, () => umriss(g, 'M-26 0A26 26 0 1 1 26 0A26 26 0 1 1 -26 0Z'));
  const finger = [...bl.finger.values()].find((q) => /^z\d$/.test(q.f.id));
  ZUTAT.forEach((z, k) => {
    const x = 47 + k * 74;
    const mit = finger?.f.id === `z${k}` ? finger : null;
    const [px, py] = mit ? [mit.x, mit.y] : [x + (k === j.rezept[j.n] ? ausschlag('kueche') : 0), zy];
    if (mit) kreis(g, x, zy, 30, F.tiefe[3]);
    kreis(g, px, py, 34, K);
    kreis(g, px, py - 3, 28, leichter('kueche') && k === j.rezept[j.n] ? F.creme : '#5a4a9a');
    an(g, px, py - 3, 0.85, 0, () => z(g));
    bl.flaeche(x - 36, zy - 40, 72, 80, {
      id: `z${k}`,
      zieh: () => {},
      auf: (_x, _y, q) => {
        if (q.weit < 20) return fehl('kueche', 'In den Topf ziehen');
        if (q.y < ty - 40 || Math.abs(q.x - cx) > 130) return fehl('kueche', 'Bis in den Topf ziehen');
        if (k === j.rezept[j.n]) {
          gelungen('kueche');
          spuere(20);
        } else fehl('kueche', 'Zuerst, was oben golden leuchtet');
        sende({ a: 'job', s: 'zutat', i: k });
      },
    });
  });
  const x0 = 47 + (j.rezept[j.n] ?? 0) * 74;
  return [
    {
      k: 'kueche',
      an: true,
      satz: 'Zieh die Zutat in den Topf',
      weg: (u) => [x0 + (cx - x0) * u, zy + (ty - zy) * u],
      marke: [cx, ty + tief - 26],
    },
  ];
}
/** Wischen: Der Belag liegt über dem Auge und geht unter dem Finger weg */
function auge(bl, j, o) {
  const { g } = bl;
  const { oben, unten, cx, cy, R, t, sende } = o;
  const N = 7;
  if (!L.wasch) {
    // Lädt die Seite mittendrin neu, bleiben so viele Flecken, wie noch da waren
    let n = 0;
    const zellen = Array.from({ length: N * N }, (_, k) => Math.hypot((k % N) - 3, Math.floor(k / N) - 3) < 3.6 && !!++n);
    let bleibt = Math.ceil(n * j.rest);
    L.wasch = { zellen: zellen.map((voll) => voll && bleibt-- > 0), von: n, gesagt: j.rest, t: 0 };
  }
  an(g, cx + ausschlag('wisch'), cy, 1, 0, () => {
    kreis(g, 0, 0, R + 8, K);
    kreis(g, 0, 0, R - 6, F.creme);
    kreis(g, 0, 0, R * 0.62, F.gold);
    kreis(g, 0, 0, R * 0.5, F.licht[3]);
    // Schlitzpupille wie bei einer Krake
    fuell(g, new Path2D(schild(-R * 0.36, -R * 0.12 + Math.sin(t) * 3, R * 0.72, R * 0.24, 8)), K);
    kreis(g, -R * 0.24, -R * 0.26, R * 0.08, '#fff8d8');
  });
  g.save();
  g.beginPath();
  g.arc(cx, cy, R - 6, 0, TAU);
  g.clip();
  const z = (2 * R) / N;
  const ort = (k) => [cx - R + ((k % N) + 0.5) * z, cy - R + (Math.floor(k / N) + 0.5) * z];
  L.wasch.zellen.forEach((voll, k) => {
    if (!voll) return;
    const [x, y] = ort(k).map(Math.round);
    const a = Math.round(z * 0.6);
    const b = Math.round(z * 0.9);
    fuell(g, `M${x - a} ${y}Q${x} ${y - b} ${x + a} ${y}Q${x} ${y + b} ${x - a} ${y}Z`, k % 2 ? '#5f8a3a' : '#7aa348');
  });
  g.restore();
  const breit = z * (o.lage().ich.stuecke.includes('guertel') ? 1.2 : 0.8);
  let traf = false;
  // Auch ein schneller Strich wischt alles, worüber er fährt
  const wisch = (x, y, dx = 0, dy = 0) => {
    const l = dx * dx + dy * dy;
    let neu = false;
    L.wasch?.zellen.forEach((voll, k) => {
      if (!voll) return;
      const [a, b] = ort(k);
      const u = l ? klemme(((a - x) * dx + (b - y) * dy) / l, -1, 0) : 0;
      if (Math.hypot(a - x - u * dx, b - y - u * dy) > breit) return;
      L.wasch.zellen[k] = false;
      neu = true;
    });
    if (neu) spuere(6);
    traf ||= neu;
  };
  // Geht eine Nachricht verloren, folgt sie nochmals
  const rest = L.wasch.zellen.filter(Boolean).length / L.wasch.von;
  if (rest < L.wasch.gesagt || (rest < j.rest - 0.01 && t - L.wasch.t > 1)) {
    sende({ a: 'job', s: 'wisch', rest });
    L.wasch.gesagt = rest;
    L.wasch.t = t;
  }
  bl.flaeche(0, oben, 390, unten - oben, {
    id: 'wisch',
    ab: (x, y) => wisch(x, y),
    zieh: wisch,
    auf: (_x, _y, q) => (q.weit < 20 && !traf ? fehl('wisch', 'Mit dem Finger wischen') : gelungen('wisch')),
  });
  return [
    {
      k: 'wisch',
      an: true,
      satz: 'Wisch alle Flecken weg',
      weg: (u) => [cx + Math.sin(u * TAU * 2) * R * 0.6, cy - R * 0.4 + u * R * 0.8],
      marke: [cx, cy + R - 14],
    },
  ];
}
/** Pumpe mit Hebel: jeder volle Zug zählt */
export function pumpe(bl, o, cx, cy, R, zug, n) {
  const { g } = bl;
  const y = cy + L.hebel * R * 0.6;
  fuell(g, schild(cx - 60, cy - R, 120, 2 * R, 5), K);
  fuell(g, schild(cx - 48, cy - R + 12, 96, 2 * R - 24, 3), F.tiefe[3]);
  const h = (2 * R - 30) * klemme(n, 0, 1);
  if (h > 2) fuell(g, new Path2D(schild(cx - 44, cy + R - 15 - h, 88, h, 2)), F.leben);
  fuell(g, new Path2D(schild(cx - 110, y - 27, 220, 54, 8)), K);
  fuell(g, new Path2D(schild(cx - 101, y - 18, 202, 36, 5)), F.gold);
  for (const s of [-1, 1]) rillen(g, cx + s * 78, y, 26);
  bl.flaeche(0, cy - R - 10, 390, 2 * R + 20, {
    id: 'pumpe',
    zieh: (_x, _y, _dx, dy) => {
      const vor = L.hebel;
      L.hebel = klemme(L.hebel + dy / (R * 0.55), -1, 1);
      if (L.hebel > 0.5 && vor <= 0.5 && L.zug <= 0) {
        L.zug = 1;
        zug();
      } else if (L.hebel < -0.5 && vor >= -0.5 && L.zug >= 0) {
        L.zug = -1;
        zug();
      }
    },
  });
}
export { figur, TITEL };
