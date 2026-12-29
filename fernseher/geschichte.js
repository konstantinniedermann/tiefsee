// Filme vor jedem Level aus bewegtem Papier: der Vorspann der Reise, danach vom Hafen hinab zum nächsten Ziel.
import { ortVon, stationVon } from '../spiel/crew.js';
import { GANZ_UNTEN, KAPITEL, ROLLE, szenenteil } from '../spiel/geschichte.js';
import { klemme } from '../spiel/hilfen.js';
import { LEVELS } from '../spiel/levels/alle.js';
import { bildnis, figur } from '../zeichnen/figur.js';
import { BLICK, krake } from '../zeichnen/krake.js';
import { an, eck, F, fuell, kreis, schild, strich, text, viel } from '../zeichnen/stift.js';
import { symbol } from '../zeichnen/symbole.js';
import { auge, augen, ding, qualle, riese, wesen } from '../zeichnen/wesen.js';
import { crewBild } from './bild.js';

const K = F.schwarz;
const weich = (u) => 1 - (1 - klemme(u, 0, 1)) ** 3;

const sanft = (u) => {
  const v = klemme(u, 0, 1);
  return v * v * (3 - 2 * v);
};
const zwischen = (a, b, u) => a + (b - a) * u;
const teile = (f) => [1, 3, 5].map((i) => Number.parseInt(f.slice(i, i + 2), 16));
const misch = (a, b, u) => {
  const q = teile(b);
  return `rgb(${teile(a)
    .map((v, i) => Math.round(zwischen(v, q[i], u)))
    .join(',')})`;
};
/** Papierschichten, die von einem Farbklang in den nächsten übergehen */
function grund(g, von, nach = von, u = 0, x = 960) {
  const f = von.map((q, i) => misch(q, nach[i], u));
  g.fillStyle = f[0];
  g.fillRect(0, 0, 1920, 1080);
  f.slice(1).forEach((q, i) => {
    g.fillStyle = q;
    g.beginPath();
    g.ellipse(x, 460, 1100 - i * 290, 740 - i * 190, 0, 0, 7);
    g.fill();
  });
}
const GOLD = ['#c65f32', '#e8842c', '#ffa94e', '#ffd277'];
const DAEMMER = ['#4a2352', '#6b2f60', '#8f4468', '#b8626a'];
const NACHT = ['#0f0d2c', '#17153e', '#201f52', '#292a70'];
const TAG = ['#292a70', '#38388a', '#4a4aa0', '#6a6ac0'];
const KELP = ['#1d1b4d', '#2b2a6c', '#3b3b8a', '#5050a4'];
const WRACK = ['#19374a', '#234c60', '#306678', '#40808f'];
const DUNKEL = '#07061a';
const boden = (g, y = 0) => an(g, 0, y, 1, 0, () => fuell(g, 'M0 900Q240 800 460 880T960 850T1420 890T1920 830V1100H0Z', DUNKEL));
/** Schwebende Teilchen: zeigen, wohin sich die Kamera bewegt */
function staub(g, t, weg, n = 40) {
  for (let i = 0; i < n; i++) {
    const tief = 0.4 + (i % 5) * 0.2;
    const x = (i * 397 + t * 9 * tief) % 1920;
    const y = (((i * 223 - weg * tief - t * 6) % 1080) + 1080) % 1080;
    kreis(g, x, y, 1.5 + tief * 1.6, 'rgba(190,196,255,.4)');
  }
}
function ringe(g, x, y, t, { weit = 760, ab = 0, n = 5, tempo = 0.22, farbe = F.gold } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (t * tempo + i / n) % 1;
    g.globalAlpha = (1 - u) * 0.85;
    g.beginPath();
    g.arc(x, y, ab + u * weit, 0, 7);
    g.strokeStyle = farbe;
    g.lineWidth = 10;
    g.stroke();
  }
  g.globalAlpha = 1;
}
const grosseKrake = (g, G, x, y, s, t, o = {}) =>
  an(g, x, y, s, 0, () =>
    krake(g, {
      t,
      gross: G.gross,
      ausbau: G.ausbau,
      zug: [0.4, 0.2],
      blick: [0.5, 0.6],
      lampe: [360, 260],
      // Alle an ihrem Platz: Im Film läuft niemand
      crew: crewBild(G, t).map((f, i) => {
        const p = Object.values(G.figuren)[i].platz;
        const [x, y] = p ? ortVon(G, p) : [f.x, f.y];
        return { ...f, x, y, geht: 0, blick: BLICK[p] ?? 1 };
      }),
      puls: 1 + Math.max(0, Math.sin(t * 5)) * 0.06,
      ...o,
    }),
  );
const QUALLEN = [
  [210, 260, 1],
  [380, 660, 0.75],
  [1610, 240, 0.9],
  [1500, 700, 0.8],
  [160, 500, 0.55],
  [1770, 520, 0.6],
];

/* ---------- Vorspann ---------- */
/** Fortschritt eines Abschnitts: 0 vorher, 1 nachher */
function stand(G, k) {
  let von = 0;
  const jetzt = szenenteil(G);
  for (const q of KAPITEL[0].teile) {
    const d = q.k === jetzt.k ? jetzt.d : q.d;
    if (q.k === k) return jetzt.k === k ? klemme((G.szene.t - von) / d, 0, 1) : jetzt.von < von ? 0 : 1;
    if (q.k === jetzt.k) return 0;
    von += d;
  }
  return 0;
}
/** Weg im Bauch: unten zur Leiter in der Mitte, hinauf, hinaus zum Platz */
function wegIm(x0, x, y, u) {
  const punkte = y < 60 ? [[x0, 127], [0, 127], [0, y], [x, y]] : [[x0, 127], [x, y]]; // biome-ignore format: ein Weg je Zeile
  const l = punkte.slice(1).map((p, i) => Math.hypot(p[0] - punkte[i][0], p[1] - punkte[i][1]));
  let rest = klemme(u, 0, 1) * l.reduce((a, b) => a + b, 0);
  for (let i = 0; i < l.length; i++) {
    if (rest <= l[i] || i === l.length - 1) {
      const v = l[i] ? Math.min(1, rest / l[i]) : 1;
      return [zwischen(punkte[i][0], punkte[i + 1][0], v), zwischen(punkte[i][1], punkte[i + 1][1], v)];
    }
    rest -= l[i];
  }
  return [x, y];
}
function vorspann(g, G, t) {
  const licht = stand(G, 'licht');
  const schlaf = stand(G, 'schlaf');
  const ein = stand(G, 'krake');
  const crew = stand(G, 'crew');
  const ruf = stand(G, 'ruf');
  const aus = sanft(schlaf * 1.35 - 0.12);
  if (aus < 0.5) grund(g, GOLD, DAEMMER, aus * 2);
  else grund(g, DAEMMER, NACHT, aus * 2 - 1);
  if (ruf > 0) grund(g, NACHT, TAG, sanft(ruf * 2) * 0.7);
  const wer = G.szene.wer.map((id) => G.figuren[id]).filter(Boolean);
  // Kamera steigt vom Wesen auf, die Krake kommt ins Bild
  const hoch = sanft(ein * 2.2) * 1250;
  if (aus < 1)
    for (let i = 0; i < 11; i++) {
      const w = i * 0.571 + t * 0.05;
      const strahl = [
        [900, 440],
        [900 + Math.cos(w) * 1700, 440 + Math.sin(w) * 1700],
        [900 + Math.cos(w + 0.2) * 1700, 440 + Math.sin(w + 0.2) * 1700],
      ];
      fuell(g, viel(strahl), `rgba(255,240,196,${(0.24 * (1 - aus)).toFixed(3)})`);
    }
  if (hoch < 1240) {
    const wach = klemme(1 - aus * 1.15, 0, 1);
    const s = 0.8 + sanft(licht) * 0.06;
    an(g, 760, 440 + hoch, s, 0, () => riese(g, 0, 0, wach, t, DUNKEL, wach));
    QUALLEN.forEach(([x, y, q], i) => {
      g.globalAlpha = klemme(1 - (schlaf * 1.5 - 0.3 - i * 0.14) * 5, 0.06, 1);
      qualle(g, x, y + hoch * 1.1 + Math.sin(t + i) * 14, q, t, i);
      g.globalAlpha = 1;
    });
  }
  if (aus >= 1) staub(g, t, -hoch + ruf * 500);
  if (ein <= 0) return;
  const n = wer.length;
  const platzUnten = (i) => (i - (n - 1) / 2) * Math.min(46, 300 / n);
  const nah = sanft(crew * G.szene.wer.length * 0.9) * (1 - sanft(ruf * 3.2));
  const fort = sanft(ruf * 3.2);
  const auf = sanft(ein * 1.9 - 0.15);
  const fahrt = sanft(ruf * 1.6 - 0.65);
  const kx = zwischen(zwischen(-420, 960, auf), 560 + fahrt * 150, fort) + Math.sin(t * 0.6) * 8;
  const ky = zwischen(zwischen(zwischen(120, 430, auf), 455, nah), 370 + fahrt * 40, fort) + Math.sin(t * 0.9) * 10 * (1 - nah);
  const ks = zwischen(zwischen(0.86, 1.72, nah), 0.62, fort);
  if (ruf > 0) {
    boden(g, 120 * (1 - fort));
    ringe(g, 1340, 1500, t, { weit: 1500, ab: 200, tempo: 0.16 });
  }
  const drin = [];
  wer.forEach((f, i) => {
    // Vom Meeresgrund schweben sie hinauf in den Bauch
    const an0 = 0.42 + (i / Math.max(4, n)) * 0.3;
    const v = sanft((ein - an0) / 0.24);
    const unten = platzUnten(i);
    if (v >= 1 || crew > 0) {
      const u = crew * n - i;
      const [x, y] = f.platz ? ortVon(G, f.platz) : [unten, 127];
      const p = wegIm(unten, x, y, u * 1.7);
      const geht = u > 0 && u * 1.7 < 1;
      const jetzt = u > 0 && (u < 1 || (i === n - 1 && u <= 1)) && crew < 1;
      drin.push({
        hut: f.hut,
        stuecke: f.stuecke,
        x: p[0],
        y: p[1],
        s: 1,
        blick: geht ? Math.sign(x - p[0]) || 1 : u > 0 ? (BLICK[f.platz] ?? 1) : i % 2 ? 1 : -1,
        geht: geht ? t : 0,
        arm: u * 1.7 >= 1 ? 0.1 + Math.sin(t * 5 + i) * 0.25 : 0.12,
        rand: jetzt ? F.creme : null,
      });
    } else f.schwebt = { v, i };
  });
  const lampe = [Math.cos(t * 0.5) * 60 + 350, 200 + Math.sin(t * 0.7) * 50];
  grosseKrake(g, G, kx, ky, ks, t, {
    crew: drin,
    zug: [auf < 1 || fahrt > 0 ? 0.9 : 0.2, 0.2 + Math.sin(t) * 0.15],
    blick: ruf > 0 ? [1, 0.7] : [0.3, ein < 1 ? 1 : 0.2],
    lampe: ruf > 0 ? [420, 200] : lampe,
  });
  wer.forEach((f, i) => {
    if (!f.schwebt) return;
    const { v } = f.schwebt;
    delete f.schwebt;
    const x0 = 960 + (i - (n - 1) / 2) * Math.min(230, 1500 / n);
    const steig = sanft((ein - 0.12) * 3.4);
    const x = zwischen(x0, kx + platzUnten(i) * ks, v);
    const y = zwischen(zwischen(1250, 800, steig) + Math.sin(t * 1.3 + i) * 10, ky + 127 * ks, v) - Math.sin(v * Math.PI) * 40;
    const s = zwischen(1.35, ks, v);
    kreis(g, x, y - 60 * s, 82 * s, 'rgba(255,196,92,.13)');
    figur(g, f.hut, { x, y, s, blick: i < n / 2 ? 1 : -1, arm: -0.9, rand: F.kante });
  });
  if (ruf > 0) {
    const da = sanft(ruf * 3 - 0.3);
    if (ruf > 0.4) ringe(g, 1400, 560, t, { weit: 330, ab: 70, n: 3, tempo: 0.4, farbe: F.greif });
    an(g, 1400, zwischen(1300, 560, da), 1.55, Math.sin(t * 0.9) * 0.08, () => ding(g, { art: 'boje' }, 0, 0, t, true));
  }
}

/* ---------- Filme im Hafen: oben, was erreicht ist, dann hinab zum nächsten Ziel ---------- */
const FARBEN = [null, [TAG, KELP], [KELP, WRACK], [WRACK, NACHT]];
function horn(g, x, y, s, t) {
  an(g, x, y, s, -0.18 + Math.sin(t * 0.8) * 0.04, () => {
    fuell(g, 'M-190 -22Q-40 -10 60 -52Q130 -84 176 -130Q210 0 176 130Q130 84 60 44Q-40 14 -190 12Z', K);
    fuell(g, 'M-170 -12Q-30 0 66 -34Q120 -56 158 -96Q178 0 158 96Q120 56 66 28Q-30 6 -170 4Z', F.greif);
    for (const q of [-120, -60, 0]) strich(g, `M${q} -16V14`, 8, K);
    g.fillStyle = '#17423c';
    g.beginPath();
    g.ellipse(168, 0, 20, 104, 0, 0, 7);
    g.fill();
  });
}
function wal(g, x, y, s, blick, frei, t) {
  an(g, x, y, s, 0, () => {
    const w = { typ: 'gross', blick, zust: frei ? 'frei' : 'fest', saat: 2, t };
    wesen(g, w, 0, 0, true, K, t);
    augen(g, w, 0, 0, t);
  });
}
/** Oben: das Erreichte. Die Krake bringt es mit. */
const OBEN = {
  2(g, G, t, u, x, y) {
    ringe(g, x + 330, y + 250, t, { weit: 520, ab: 60, tempo: 0.3 });
    an(g, x + 330, y + 250, 1.3, Math.sin(t * 0.9) * 0.1, () => ding(g, { art: 'boje' }, 0, 0, t, true));
  },
  3(g, G, t, u, x, y) {
    wal(g, zwischen(1750, 960, sanft(u * 1.4)), y + 150 + Math.sin(t * 0.8) * 20, 0.8, -1, true, t);
  },
  4(g, G, t, u, x, y) {
    ringe(g, x + 480, y + 190, t, { weit: 620, ab: 40, tempo: 0.3, farbe: F.greif });
    horn(g, x + 400, y + 200, 1, t);
  },
};
/** Unten: das nächste Ziel */
const UNTEN = {
  2(g, _G, t) {
    boden(g);
    const zerrt = Math.sin(t * 2.2) * Math.max(0, Math.sin(t * 0.7)) * 16;
    wal(g, 880 + zerrt, 500, 1.05, -1, false, t);
    for (let i = 0; i < 6; i++) {
      const x = 560 + i * 130;
      const d = `M${x} 1000Q${x + 90} 700 ${Math.round(x - 30 + Math.sin(t + i) * 8 + zerrt)} 480T${x + 40} 120`;
      strich(g, new Path2D(d), 24, DUNKEL);
    }
  },
  3(g, _G, t) {
    fuell(g, 'M200 900L410 520L500 560L550 330L620 590L980 640L1310 560L1390 900Z', '#0b2230');
    strich(g, 'M550 560V130M550 210L770 370M550 210L380 390', 18, '#0b2230');
    boden(g);
    const p = 0.5 + Math.sin(t * 2) * 0.2;
    kreis(g, 960, 600, 230, `rgba(88,214,192,${(p * 0.22).toFixed(3)})`);
    kreis(g, 960, 600, 150, `rgba(88,214,192,${(p * 0.3).toFixed(3)})`);
    horn(g, 960, 600 + Math.sin(t) * 6, 0.95, t);
  },
  4(g, _G, t) {
    an(g, 760, 480, 0.74, 0, () => riese(g, 0, 0, 0, t, DUNKEL, 0));
    boden(g, 60);
  },
};
function hinab(g, G, t) {
  const q = szenenteil(G);
  const nr = G.level;
  const u = q.k === 'oben' ? klemme(G.szene.t / q.d, 0, 1) : 1;
  const v = q.k === 'unten' ? G.szene.t - q.von : 0;
  const p = sanft(v / 3);
  const [von, nach] = FARBEN[nr - 1];
  grund(g, von, nach, p, 720);
  staub(g, t, p * 1900);
  if (p > 0) an(g, 0, (1 - p) * 1150, 1, 0, () => UNTEN[nr](g, G, t));
  const x = zwischen(zwischen(-260, 500, sanft(u * 2.2)), 270, p);
  const y = zwischen(400, 330, p) + Math.sin(t * 0.9) * 12;
  if (p < 1) an(g, 0, -p * 1150, 1, 0, () => OBEN[nr](g, G, t, u, x, y));
  grosseKrake(g, G, x, y, zwischen(0.66, 0.36, p), t, { zug: [u < 0.5 ? 0.9 : 0.3, p > 0 && p < 1 ? -0.8 : 0.2] });
  leiter(g, nr, t, zwischen(LEVELS[nr - 2].tiefe, LEVELS[nr - 1].tiefe, p));
}

const HOCH = [150, 900];
/** Leiter in die Tiefe: die vier Orte und ganz unten der Schlafende. m: wo die Krake gerade ist */
function leiter(g, nr, t, m) {
  const x = 1590;
  fuell(g, 'M1420 60Q1640 30 1868 60Q1886 540 1868 1020Q1640 1050 1420 1020Q1402 540 1420 60Z', K);
  const ort = (q) => HOCH[0] + Math.sqrt(q / GANZ_UNTEN) * (HOCH[1] - HOCH[0]);
  text(g, 'Der Weg hinab', 1644, 116, 50, { farbe: F.gold, breit: 400 });
  strich(g, `M${x - 90} ${HOCH[0]}V${HOCH[1]}`, 8, F.tiefe[1]);
  LEVELS.forEach((L, i) => {
    const y = ort(L.tiefe) + (i === 0 ? 24 : 0);
    const hier = L.nr === nr;
    kreis(g, x - 90, y, 13, L.nr < nr ? F.greif : F.tiefe[0]);
    text(g, L.name, x - 48, y + 16, hier ? 54 : 48, {
      mitte: 'left',
      farbe: hier ? F.gold : L.nr < nr ? '#a5f0e2' : F.creme,
      breit: 290,
    });
  });
  const y = ort(m) + (m <= LEVELS[0].tiefe ? 24 : 0);
  kreis(g, x - 90, y, 30 + Math.sin(t * 4) * 4, 'rgba(255,196,92,.35)');
  kreis(g, x - 90, y, 20, F.gold);
  strich(g, `M${x - 126} ${HOCH[1]}q36 32 72 0`, 10, F.schlaf);
  text(g, 'Der Schlafende', x - 34, HOCH[1] + 6, 48, { mitte: 'left', farbe: F.schlaf, breit: 280 });
  text(g, `${GANZ_UNTEN} m`, x - 34, HOCH[1] + 62, 48, { mitte: 'left', farbe: F.schlaf });
}

/** Wer gerade vorgestellt wird: Bildnis, Name und was die Person für die Krake tut */
function vorstellung(g, G, q, mitte, auf) {
  const wer = G.szene.wer;
  const u = klemme((G.szene.t - q.von) / q.d, 0, 0.9999) * wer.length;
  const f = G.figuren[wer[Math.floor(u)]];
  if (!f) return;
  const st = stationVon(f.platz);
  an(g, 0, (1 - Math.min(auf, weich((u % 1) * 5))) * 260, 1, 0, () => {
    fuell(g, schild(mitte - 520, 846, 1040, 190), K);
    bildnis(g, f.hut, mitte - 410, 941, 62);
    text(g, f.name, mitte - 310, 926, 66, { mitte: 'left', breit: 640 });
    text(g, ROLLE[st] ?? 'packt überall mit an', mitte - 310, 1002, 56, { mitte: 'left', farbe: F.gold, breit: 640 });
    if (st) symbol(g, st, mitte + 430, 941, 2, F.gold);
  });
}
export function kapitel(g, G, t) {
  const q = szenenteil(G);
  const erstes = G.level === 1;
  if (erstes) vorspann(g, G, t);
  else hinab(g, G, t);
  const mitte = erstes ? 960 : 715;
  if (!erstes || q.k === 'ruf')
    text(g, `Kapitel ${G.level}: ${KAPITEL[G.level - 1].titel}`, 60, 110, 76, {
      rand: 16,
      mitte: 'left',
      farbe: F.gold,
      breit: 1280,
    });
  const da = G.szene.t - q.von;
  const auf = Math.min(weich((da - 0.5) * 2), weich((q.d - da) * 4));
  if (q.k === 'crew') vorstellung(g, G, q, mitte, auf);
  else
    an(g, 0, (1 - auf) * 260, 1, 0, () => {
      fuell(g, schild(mitte - 655, 846, 1310, 190), K);
      q.text.forEach((z, i) => text(g, z, mitte, 926 + i * 76, 62, { breit: 1230, farbe: i ? F.gold : F.creme }));
    });
}
/** Schmale Leiter im Level: wie tief die Krake ist, unten das geschlossene Auge */
export function tiefenleiste(g, m, t, wach) {
  const [a, b] = [270, 800];
  const x = 1872;
  strich(g, `M${x} ${a}V${b}`, 14, K);
  strich(g, `M${x} ${a}V${b}`, 5, F.tiefe[0]);
  const y = a + klemme(m / GANZ_UNTEN, 0, 1) * (b - a);
  fuell(g, viel(eck(x, y, 24, 4)), K);
  fuell(g, viel(eck(x, y, 15, 4)), F.gold);
  kreis(g, x, b + 34, 32, K);
  if (wach) auge(g, x, b + 34, 20, 0.8);
  else strich(g, `M${x - 17} ${b + 30 + Math.sin(t) * 1.5}q17 16 34 0`, 6, F.schlaf);
}
