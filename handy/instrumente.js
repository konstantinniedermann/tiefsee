// Je Station ein eigenes Instrument. Zielen, Drehen und Kurbeln rechnet das Handy selbst und schickt nur Ergebnisse.
import { klemme, winkelDiff } from '../spiel/hilfen.js';
import { W } from '../spiel/werte.js';
import { figur } from '../zeichnen/figur.js';
import { an, eck, F, fuell, kegel, kreis, schild, spirale, strich, text, viel } from '../zeichnen/stift.js';
import { HERZ, laterne, symbol } from '../zeichnen/symbole.js';

const K = F.schwarz;
const TAU = Math.PI * 2;
/** Örtlicher Zustand der Instrumente */
export const L = {
  rad: 0,
  tiefe: 0,
  licht: 0,
  lw: 0,
  lv: 0,
  zw: 0.4,
  zd: 480,
  kurbel: 0,
  kurbelRest: 0,
  wasch: null,
  pumpe: 0,
  dreh: 0,
  zug: 0,
  hebel: 0,
  rufT: -9,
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
    L.rad = i.ruder * 2;
    L.tiefe = i.tiefe;
  }
  if (i.st === 'licht') L.licht = L.lw = i.ziel;
  if (i.st === 'arm') {
    L.zw = i.w;
    L.zd = i.d;
  }
}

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

/* ---------- Steuer ---------- */
function steuer(bl, i, o) {
  const { g } = bl;
  const { oben, unten, t, sende } = o;
  const cy = (oben + unten) / 2;
  const beide = i.darfRuder && i.darfTiefe;
  const R = Math.min(beide ? 112 : 140, (unten - oben) / 2 - 16);
  const cx = beide ? 143 : 195;
  if (i.darfRuder) {
    an(g, cx, cy, 1, L.rad, () => {
      for (let k = 0; k < 8; k++) {
        const [x, y] = eck(0, 0, R + 9, 8)[k];
        strich(g, `M${x * 0.42} ${y * 0.42}L${x} ${y}`, 13, K);
        kreis(g, x, y, k === 0 ? 17 : 13, K);
        kreis(g, x, y, k === 0 ? 11 : 7, k === 0 ? F.gold : F.tiefe[0]);
      }
      g.beginPath();
      g.arc(0, 0, R - 16, 0, TAU);
      g.strokeStyle = K;
      g.lineWidth = 24;
      g.stroke();
      g.strokeStyle = F.gold;
      g.lineWidth = 9;
      g.stroke();
    });
    let letzter = 0;
    bl.flaeche(cx - R - 24, cy - R - 24, 2 * R + 48, 2 * R + 48, {
      id: 'rad',
      ab: (x, y) => (letzter = Math.atan2(y - cy, x - cx)),
      zieh: (x, y) => {
        // Drehen am Rand oder einfach nach links und rechts ziehen
        const w = Math.atan2(y - cy, x - cx);
        const nah = Math.hypot(x - cx, y - cy) < 46;
        const f = [...bl.finger.values()].find((q) => q.f.id === 'rad');
        L.rad = klemme(L.rad + (nah ? (x - (f?.x ?? x)) / 60 : winkelDiff(w, letzter)), -2, 2);
        letzter = w;
        spaeter('ruder', { a: 'ruder', x: Math.abs(L.rad) < 0.16 ? 0 : L.rad / 2 });
        o.gelernt('ruder', Math.abs(L.rad) > 0.6);
      },
      auf: () => {
        if (Math.abs(L.rad) < 0.16) L.rad = 0;
      },
    });
  }
  // Kompass: Ziel golden, Strömung hellblau, eigene Fahrt cremeweiss
  const kx = i.darfRuder ? cx : 112;
  const kr = i.darfRuder ? R * 0.52 : 78;
  kreis(g, kx, cy, kr + 7, K);
  kreis(g, kx, cy, kr, F.tiefe[1]);
  mini(g, kx, cy + 3, kr / 1150);
  const v = Math.hypot(i.v[0], i.v[1]);
  if (v > 3) pfeil(g, kx, cy, Math.atan2(i.v[1], i.v[0]), kr * 0.66, klemme(v / 22, 0.45, 0.85), F.creme);
  if (Math.hypot(i.strom[0], i.strom[1]) > 0.6)
    for (const q of [-9, 0, 9])
      an(g, kx, cy, 1, Math.atan2(i.strom[1], i.strom[0]), () =>
        strich(g, `M${-kr + 10 + ((t * 26 + q * 3) % 14)} ${q}h9`, 3.5, F.schlaf),
      );
  pfeil(g, kx, cy, i.ziel, kr + 6, 1.25 + Math.sin(t * 4) * 0.08, F.gold);
  symbol(
    g,
    i.art === 'auftrag' ? 'fund' : 'licht',
    kx + Math.cos(i.ziel) * (kr + 34),
    cy + Math.sin(i.ziel) * (kr + 34),
    0.62,
    i.art === 'auftrag' ? F.greif : F.creme,
  );
  if (i.darfTiefe) {
    const x = beide ? 330 : 292;
    const b = beide ? 62 : 96;
    const h = Math.min(125, (unten - oben) / 2 - 12);
    fuell(g, schild(x - b / 2 - 8, cy - h - 8, b + 16, 2 * h + 16, 4), K);
    fuell(g, schild(x - b / 2, cy - h, b, 2 * h, 3), F.tiefe[2]);
    pfeil(g, x, cy - h + 22, -Math.PI / 2, 0, 0.9, F.tiefe[0]);
    pfeil(g, x, cy + h - 22, Math.PI / 2, 0, 0.9, F.tiefe[0]);
    strich(g, `M${x - b / 2 + 8} ${cy}H${x + b / 2 - 8}`, 4, F.tiefe[0]);
    const y = cy + L.tiefe * (h - 26);
    fuell(g, schild(x - b / 2 - 5, y - 21, b + 10, 42, 5), K);
    fuell(g, schild(x - b / 2 + 2, y - 14, b - 4, 28, 3), F.gold);
    const setze = (_x, yy) => {
      L.tiefe = klemme((yy - cy) / (h - 26), -1, 1);
      if (Math.abs(L.tiefe) < 0.1) L.tiefe = 0;
      spaeter('tiefe', { a: 'tiefe', y: L.tiefe });
      o.gelernt('tiefe', Math.abs(L.tiefe) > 0.3);
    };
    bl.flaeche(x - b / 2 - 16, cy - h - 16, b + 32, 2 * h + 32, { id: 'schieber', ab: setze, zieh: setze });
  }
  const y = unten + 6;
  bl.knopf('halt', 20, y, 170, 66, {
    wort: 'Halt',
    farbe: F.creme,
    tu: {
      tipp: () => {
        L.rad = 0;
        L.tiefe = 0;
        if (i.darfRuder) sende({ a: 'ruder', x: 0 });
        if (i.darfTiefe) sende({ a: 'tiefe', y: 0 });
      },
    },
  });
  anzeige(g, 200, y, 170, 66, () => {
    text(g, `${i.meter} m tief`, 285, y + 30, 23);
    text(g, i.still ? 'fährt lautlos' : `Ziel ${i.fern * 5} m`, 285, y + 53, 20, { farbe: F.gold });
  });
  if (i.extra) {
    pfeil(g, kx, cy, i.extra.w, kr + 34, 1.1, F.schlaf);
    fortschritt(g, kx, cy, kr + 13, i.extra.n);
  }
  return [
    {
      k: 'ruder',
      an: i.darfRuder,
      satz: 'Dreh: So lenkst du die Krake',
      weg: (u) => [cx + Math.cos(-1.9 + u * 1.5) * R, cy + Math.sin(-1.9 + u * 1.5) * R],
    },
    {
      k: 'tiefe',
      an: i.darfTiefe,
      satz: 'Schieb: tiefer oder höher',
      weg: (u) => [beide ? 330 : 292, cy + Math.sin(u * TAU) * 60],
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
  const cx = 195;
  const R = Math.min(142, (unten - oben) / 2 - 18);
  const m = R / SICHT;
  // Dieselbe träge Bewegung wie am Fernseher
  L.lv += (winkelDiff(i.darfKegel ? L.licht : i.ziel, L.lw) * W.licht.feder - L.lv * W.licht.daempfung) * dt;
  L.lw += L.lv * dt + winkelDiff(i.w, L.lw) * Math.min(1, dt * 1.5);
  scheibe(g, cx, cy, R);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.clip();
  const weit = (i.weit + 430) * m * 1.25;
  [1, 0.72, 0.42].forEach((r, k) => {
    kegel(g, cx, cy, L.lw, i.halb, weit * r);
    g.fillStyle = [F.licht[3], F.licht[2], F.licht[0]][k];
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
    bl.flaeche(cx - R - 40, cy - R - 24, 2 * R + 80, 2 * R + 48, {
      id: 'kegel',
      ab: setze,
      zieh: (x, y) => {
        setze(x, y);
        o.gelernt('kegel', true);
      },
    });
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
        o.gelernt('ping', true);
      },
    },
  });
  bl.knopf('dahin', 200, y, 170, 66, {
    sym: 'frei',
    wort: 'Dorthin!',
    farbe: F.creme,
    px: 28,
    an: t - L.rufT > 1.5,
    tu: {
      tipp: () => {
        L.rufT = t;
        sende({ a: 'sag', s: 'dahin', w: L.licht });
      },
    },
  });
  if (i.trueb > 0.3) text(g, 'Fenster trüb', 195, oben + 14, 18, { farbe: '#a6c05a' });
  return [
    { k: 'ping', an: i.darfPing, satz: 'Tippe Ruf: Echo zeigt Wände', weg: (u) => [105, y + 30 + Math.sin(u * TAU * 2) * 8] },
    {
      k: 'kegel',
      an: i.darfKegel,
      satz: 'Zieh: Licht zeigt, was da ist',
      weg: (u) => [cx + Math.cos(-0.9 + u * 1.8) * R, cy + Math.sin(-0.9 + u * 1.8) * R],
    },
  ];
}

/* ---------- Maschine ---------- */
function maschine(bl, i, o) {
  const { g } = bl;
  const { oben, unten, t, sende } = o;
  const cy = (oben + unten) / 2;
  const cx = 195;
  const R = Math.min(132, (unten - oben) / 2 - 16);
  kreis(g, cx, cy, R + 12, K);
  kreis(g, cx, cy, R, F.tiefe[2]);
  // Vorrat als Ring
  g.beginPath();
  g.arc(cx, cy, R - 12, Math.PI * 0.75, Math.PI * 2.25);
  g.strokeStyle = F.tiefe[3];
  g.lineWidth = 18;
  g.lineCap = 'round';
  g.stroke();
  g.beginPath();
  g.arc(cx, cy, R - 12, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * Math.max(0.01, i.druck)));
  g.strokeStyle = i.druck < 0.45 ? F.leben : F.gold;
  g.stroke();
  const schlag = 1 + Math.max(0, Math.sin(t * (3 + i.druck * 7))) * 0.06;
  an(g, cx, cy - 4, (R / 118) * 0.92 * schlag, 0, () => {
    fuell(g, HERZ, K);
    an(g, 0, 3, 0.86, 0, () => fuell(g, HERZ, i.heiss ? F.gefahr : F.rot));
  });
  text(g, `${Math.round(i.druck * 100)}`, cx, cy + R - 8, 26);
  if (i.darfKurbel) {
    const r = R * 0.62;
    const kx = cx + Math.cos(L.kurbel) * r;
    const ky = cy + Math.sin(L.kurbel) * r;
    strich(g, new Path2D(`M${cx} ${cy}L${kx} ${ky}`), 17, K);
    strich(g, new Path2D(`M${cx} ${cy}L${kx} ${ky}`), 7, F.creme);
    kreis(g, kx, ky, 29, K);
    kreis(g, kx, ky, 22, i.heiss ? F.tiefe[0] : F.gold);
    let w0 = 0;
    bl.flaeche(cx - R - 20, cy - R - 10, 2 * R + 40, 2 * R + 20, {
      id: 'kurbel',
      ab: (x, y) => (w0 = Math.atan2(y - cy, x - cx)),
      zieh: (x, y) => {
        const w = Math.atan2(y - cy, x - cx);
        const d = winkelDiff(w, w0);
        w0 = w;
        if (Math.hypot(x - cx, y - cy) < 18) return;
        const vor = Math.floor(L.kurbel / (TAU / 8));
        L.kurbel += d;
        if (Math.floor(L.kurbel / (TAU / 8)) !== vor) o.klang('kurbel');
        L.kurbelRest += Math.abs(d) / TAU;
        o.gelernt('kurbel', L.kurbelRest > 0 && (o.gekurbelt = (o.gekurbelt ?? 0) + Math.abs(d)) > 9);
      },
    });
    if (L.kurbelRest > 0 && !faellig.has('kurbel') && t - (o.kurbelT ?? -9) > 0.05) {
      o.kurbelT = t;
      sende({ a: 'kurbel', n: Math.min(0.6, L.kurbelRest) });
      L.kurbelRest = 0;
    }
  }
  if (i.heiss) text(g, 'Zu heiss! Kurz warten', cx, oben + 16, 24, { farbe: F.gefahr, rand: 6 });
  // Hitze links, Lärm rechts
  const saeule = (x, n, f, sym) => {
    fuell(g, schild(x - 13, cy - 62, 26, 112, 2), K);
    const h = 100 * klemme(n, 0.02, 1);
    fuell(g, schild(x - 7, cy + 44 - h, 14, h, 1), f);
    symbol(g, sym, x, cy + 72, 0.72, F.creme);
  };
  saeule(28, i.hitze, i.hitze > 0.75 ? F.gefahr : F.licht[2], 'herz');
  saeule(362, i.laerm, i.laerm > 0.6 ? F.gefahr : F.schlaf, 'stoss');
  const y = unten + 6;
  [
    ['antrieb', 'steuer'],
    ['licht', 'licht'],
    ['arm', 'arm'],
  ].forEach(([z, sym], k) => {
    const x = 20 + k * 119;
    const an1 = i.darfKabel;
    fuell(g, schild(x, y, 112, 66, 6), K);
    fuell(g, schild(x + 6, y + 6, 100, 54, 4), an1 ? F.gold : F.tiefe[2]);
    symbol(g, sym, x + 30, y + 33, 1.1, K);
    for (let q = 0; q < 3; q++) fuell(g, schild(x + 56, y + 43 - q * 15, 40, 11, 2), q < i.kabel[z] ? K : 'rgba(11,9,32,.2)');
    if (an1)
      bl.flaeche(x, y, 112, 66, {
        id: `k${z}`,
        tipp: () => {
          sende({ a: 'kabel', z });
          o.gelernt('kabel', true);
        },
      });
  });
  if (i.extra?.typ === 'rohre')
    i.extra.offen.forEach((offen, k) => {
      if (!offen) return;
      const w = -2.2 + k * 0.62;
      const x = cx + Math.cos(w) * (R + 2);
      const yy = cy + Math.sin(w) * (R + 2);
      for (let q = 0; q < 3; q++)
        kreis(
          g,
          x + Math.cos(w) * (18 + ((t * 40 + q * 12) % 34)),
          yy + Math.sin(w) * (18 + ((t * 40 + q * 12) % 34)),
          6,
          'rgba(255,240,196,.5)',
        );
      kreis(g, x, yy, 19, K);
      kreis(g, x, yy, 13, F.creme);
      strich(g, new Path2D(`M${x - 7} ${yy}h14M${x} ${yy - 7}v14`), 4, K);
      bl.flaeche(x - 26, yy - 26, 52, 52, { id: `v${k}`, tipp: () => sende({ a: 'extra', i: k }) });
    });
  return [
    {
      k: 'kurbel',
      an: i.darfKurbel,
      satz: 'Kurble im Kreis für Strom',
      weg: (u) => [cx + Math.cos(u * TAU * 2) * R * 0.62, cy + Math.sin(u * TAU * 2) * R * 0.62],
    },
    {
      k: 'kabel',
      an: i.darfKabel,
      satz: 'Tippe, wer Strom braucht',
      weg: (u) => [76 + Math.floor(u * 3) * 119, y + 30 + Math.sin(u * TAU * 3) * 6],
    },
  ];
}

/* ---------- Greifarm und Abwehr ---------- */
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
  bl.knopf('stoss', 200, y, 170, 66, {
    sym: 'stoss',
    wort: 'Stoss',
    px: 30,
    farbe: F.creme,
    an: i.darfGreif && i.munition > 0,
    fuellung: i.laden,
    tu: {
      ab: () => sende({ a: 'stoss', an: true }),
      auf: () => {
        sende({ a: 'stoss', an: false });
        o.gelernt('stoss', true);
      },
    },
  });
  for (let k = 0; k < 3; k++)
    fuell(g, `M352 ${unten - 58 + k * 24}m-8 6v-12q0 -8 8 -10q8 2 8 10v12z`, k < i.munition ? F.gold : K);
  if (i.kraft < 0.2) text(g, 'Wenig Strom', 195, oben + 14, 19, { farbe: F.leben });
  return [
    { k: 'ziel', an: i.darfZiel, satz: 'Zieh das Kreuz aufs Ziel', weg: (u) => [cx + 30 + u * 70, cy + 40 - u * 90] },
    {
      k: 'greif',
      an: i.darfGreif && i.dinge.some((d) => !['wach', 'schlaf', 'brocken'].includes(d.art)),
      satz: 'Greif Türkises: Material!',
      weg: (u) => [105, y + 30 + Math.sin(u * TAU * 2) * 7],
    },
    {
      k: 'stoss',
      an: i.darfGreif && i.dinge.some((d) => d.art === 'wach' || d.art === 'brocken'),
      satz: 'Halten vertreibt Wesen',
      weg: () => [285, y + 32],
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
const TITEL = { leck: 'Leck!', laden: 'Nachladen', kueche: 'Kombüse', fenster: 'Bullauge putzen', funk: 'Funken' };
export function aufgabe(bl, j, o) {
  const { g } = bl;
  const { oben, unten: u0, t, dt, sende } = o;
  const unten = u0 + 74;
  const cy = (oben + unten) / 2;
  const cx = 195;
  const R = Math.min(150, (unten - oben) / 2 - 12);
  if (j.fertig) {
    kreis(g, cx, cy, 74, K);
    symbol(g, 'gut', cx, cy, 3.6, F.greif);
    return [];
  }
  if (j.typ === 'leck') {
    fuell(g, schild(40, cy - R, 310, 2 * R, 10), K);
    fuell(g, schild(52, cy - R + 12, 286, 2 * R - 24, 8), F.bauch[3]);
    if (j.dicht < 1) {
      for (let k = 0; k < 7; k++) {
        const v = (t * 1.8 + k / 7) % 1;
        kreis(g, cx + (k - 3) * 17 * v * 2, cy + v * R * 0.8, 9 * (1 - v) + 4, '#a9dcff');
      }
      fuell(g, viel(eck(cx, cy, 40 * (1 - j.dicht * 0.7), 9, 0.3, 0.55)), K);
      const drauf = bl.gedrueckt('leck');
      if (drauf)
        an(g, cx, cy, 1, 0.1, () => {
          fuell(g, 'M-56 -46H56V46H-56Z', K);
          fuell(g, 'M-48 -38H48V38H-48Z', F.gold);
        });
      g.beginPath();
      g.arc(cx, cy, 82, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(j.dicht, 0.001));
      g.strokeStyle = F.creme;
      g.lineWidth = 11;
      g.stroke();
      bl.flaeche(40, cy - R, 310, 2 * R, {
        id: 'leck',
        ab: () => sende({ a: 'job', s: 'druck', an: true }),
        auf: () => sende({ a: 'job', s: 'druck', an: false }),
      });
      return [{ k: 'leck', an: true, satz: 'Drück fest auf das Loch', weg: () => [cx, cy], immer: true }];
    }
    pumpe(bl, o, cx, cy, R, () => sende({ a: 'job', s: 'zug' }), j.zuege / j.von);
    return [
      {
        k: 'pumpe',
        an: j.zuege < 2,
        satz: 'Pump: rauf und runter',
        weg: (u) => [cx + 50, cy + Math.sin(u * TAU * 2) * R * 0.5],
        immer: true,
      },
    ];
  }
  if (j.typ === 'laden') {
    const ky = cy + R * 0.42;
    fuell(g, schild(cx - 74, ky - 46, 148, 92, 8), K);
    fuell(g, schild(cx - 60, ky - 32, 120, 64, 5), j.n ? F.gold : F.tiefe[3]);
    for (let k = 0; k < 3; k++) kreis(g, cx - 26 + k * 26, cy + R - 4, 8, k < j.munition ? F.gold : K);
    if (!j.n) {
      const f = [...bl.finger.values()].find((q) => q.f.id === 'huelse');
      const [x, y] = f ? [f.x, f.y] : [cx, cy - R * 0.55];
      an(g, x, y, 2.1, 0, () => {
        fuell(g, 'M-14 18V-6Q-14 -20 0 -26Q14 -20 14 -6V18Z', K);
        fuell(g, 'M-9 13V-5Q-9 -15 0 -20Q9 -15 9 -5V13Z', F.gold);
      });
      bl.flaeche(0, oben, 390, unten - oben, {
        id: 'huelse',
        zieh: () => {},
        auf: (_x, yy) => yy > ky - 60 && sende({ a: 'job', s: 'ein' }),
      });
      return [{ k: 'laden', an: true, satz: 'Zieh die Ladung hinein', weg: (u) => [cx, cy - R * 0.55 + u * R], immer: true }];
    }
    bl.knopf('riegel', 75, cy - R * 0.75, 240, 80, { wort: 'Verriegeln', tu: { tipp: () => sende({ a: 'job', s: 'riegel' }) } });
    return [];
  }
  if (j.typ === 'kueche') {
    j.rezept.forEach((z, k) => {
      const x = cx + (k - 1) * 92;
      kreis(g, x, oben + 62, 40, K);
      kreis(g, x, oben + 62, 34, k < j.n ? F.greif : F.tiefe[1]);
      if (k < j.n) symbol(g, 'gut', x, oben + 62, 1.6, K);
      else an(g, x, oben + 62, 1, 0, () => ZUTAT[z](g));
      if (k === j.n) {
        g.beginPath();
        g.arc(x, oben + 62, 44 + Math.sin(t * 5) * 2, 0, TAU);
        g.strokeStyle = F.creme;
        g.lineWidth = 4;
        g.stroke();
      }
    });
    ZUTAT.forEach((z, k) => {
      const x = k < 3 ? 78 + k * 117 : 137 + (k - 3) * 117;
      const y = oben + 158 + (k < 3 ? 0 : 96);
      kreis(g, x, y, 45, K);
      kreis(g, x, y + (bl.gedrueckt(`z${k}`) ? 2 : 0), 38, '#5a4a9a');
      an(g, x, y, 1.1, 0, () => z(g));
      bl.flaeche(x - 50, y - 46, 100, 92, { id: `z${k}`, ab: () => sende({ a: 'job', s: 'zutat', i: k }) });
    });
    return [
      {
        k: 'kueche',
        an: true,
        satz: 'Koch nach: von links nach rechts',
        weg: (u) => [
          (j.rezept[j.n] ?? 0) < 3 ? 78 + (j.rezept[j.n] ?? 0) * 117 : 137 + ((j.rezept[j.n] ?? 0) - 3) * 117,
          oben + 170 + ((j.rezept[j.n] ?? 0) < 3 ? 0 : 96) + Math.sin(u * TAU * 2) * 7,
        ],
      },
    ];
  }
  if (j.typ === 'fenster') {
    const N = 7;
    if (!L.wasch || L.wasch.weg)
      L.wasch = {
        zellen: Array.from({ length: N * N }, (_, k) => Math.hypot((k % N) - 3, Math.floor(k / N) - 3) < 3.6),
        rest: 0,
        weg: false,
      };
    kreis(g, cx, cy, R + 8, K);
    kreis(g, cx, cy, R - 6, F.tiefe[0]);
    kreis(g, cx + 20, cy - 24, R * 0.5, '#6a6ac8');
    g.save();
    g.beginPath();
    g.arc(cx, cy, R - 6, 0, TAU);
    g.clip();
    const z = (2 * R) / N;
    L.wasch.zellen.forEach((voll, k) => {
      if (!voll) return;
      const x = cx - R + ((k % N) + 0.5) * z;
      const y = cy - R + (Math.floor(k / N) + 0.5) * z;
      fuell(
        g,
        `M${Math.round(x - z * 0.6)} ${Math.round(y)}Q${Math.round(x)} ${Math.round(y - z * 0.9)} ${Math.round(x + z * 0.6)} ${Math.round(y)}Q${Math.round(x)} ${Math.round(y + z * 0.9)} ${Math.round(x - z * 0.6)} ${Math.round(y)}Z`,
        k % 2 ? '#5f8a3a' : '#7aa348',
      );
    });
    g.restore();
    const wisch = (x, y) => {
      L.wasch.zellen.forEach((voll, k) => {
        if (!voll || Math.hypot(cx - R + ((k % N) + 0.5) * z - x, cy - R + (Math.floor(k / N) + 0.5) * z - y) > z * 0.8) return;
        L.wasch.zellen[k] = false;
        L.wasch.rest += 0.045;
      });
      if (!L.wasch.zellen.some(Boolean)) L.wasch.weg = true;
    };
    if (L.wasch.rest > 0.04) {
      sende({ a: 'job', s: 'wisch', n: Math.min(0.12, L.wasch.rest) });
      L.wasch.rest = 0;
    }
    bl.flaeche(0, oben, 390, unten - oben, { id: 'wisch', ab: wisch, zieh: wisch });
    return [
      {
        k: 'wisch',
        an: true,
        satz: 'Wisch die Algen weg',
        weg: (u) => [cx + Math.sin(u * TAU * 2) * R * 0.6, cy - R * 0.4 + u * R * 0.8],
      },
    ];
  }
  // Funken: Rad drehen, bis das gesuchte Zeichen oben steht
  j.ziel.forEach((z, k) => {
    const x = cx + (k - 1) * 66;
    kreis(g, x, oben + 34, 28, K);
    if (k < j.n) symbol(g, 'gut', x, oben + 34, 1.2, F.greif);
    else an(g, x, oben + 34, 1, 0, () => RUNEN[z % 8](g, k === j.n ? F.gold : F.tiefe[0]));
  });
  const ry = oben + 72 + Math.min(118, (unten - oben - 80) / 2);
  const r = Math.min(112, (unten - oben - 92) / 2);
  kreis(g, cx, ry, r + 8, K);
  kreis(g, cx, ry, r, F.tiefe[1]);
  if (!bl.gedrueckt('funk')) L.dreh += winkelDiff((Math.round(L.dreh / (TAU / 8)) * TAU) / 8, L.dreh) * Math.min(1, dt * 12);
  RUNEN.forEach((z, k) => {
    const w = -Math.PI / 2 + (k / 8) * TAU + L.dreh;
    an(g, cx + Math.cos(w) * r * 0.76, ry + Math.sin(w) * r * 0.76, 1, 0, () => z(g, F.creme));
  });
  fuell(
    g,
    new Path2D(
      viel([
        [cx - 15, ry - r - 12],
        [cx + 15, ry - r - 12],
        [cx, ry - r + 12],
      ]),
    ),
    F.gold,
  );
  let w0 = 0;
  bl.flaeche(cx - r - 20, ry - r - 20, 2 * r + 40, 2 * r + 40, {
    id: 'funk',
    ab: (x, y) => (w0 = Math.atan2(y - ry, x - cx)),
    zieh: (x, y) => {
      const w = Math.atan2(y - ry, x - cx);
      L.dreh += winkelDiff(w, w0);
      w0 = w;
    },
    auf: () => sende({ a: 'job', s: 'dreh', i: ((-Math.round(L.dreh / (TAU / 8)) % 8) + 8) % 8 }),
  });
  return [
    {
      k: 'funk',
      an: true,
      satz: 'Dreh das Zeichen nach oben',
      weg: (u) => [cx + Math.cos(-0.6 + u) * r, ry + Math.sin(-0.6 + u) * r],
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
