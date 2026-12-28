// Einbauen im Hafen: jede Person tut ihren Teil. Die Form zeigt den Handgriff wie an den Stationen.
import { winkelDiff } from '../spiel/hilfen.js';
import { W } from '../spiel/werte.js';
import { an, eck, F, fuell, kreis, schild, spirale, strich, text, viel } from '../zeichnen/stift.js';
import { AUSBAUBILD, HERZ, symbol } from '../zeichnen/symbole.js';
import { ausschlag, fehl, gelungen, spuere, vergissFehler } from './hilfe.js';
import { drehpfeile, haltering, raste, rillen, umriss } from './instrumente.js';

const K = F.schwarz;
const TAU = Math.PI * 2;
/** Eigener Stand im laufenden Schritt. Er eilt dem Fernseher voraus und wird gesendet, bis dieser ihn kennt. */
export const B = {
  key: '',
  n: 0,
  runde: -1,
  gesendet: -9,
  w: 0,
  rest: 0,
  halt: 0,
  zu: false,
  belag: [],
  schlagT: -9,
  gut: false,
  ziel: null,
  getippt: [],
  jetzt: null,
};

/** Was angesetzt wird, um den Nullpunkt, etwa 80 gross */
const TEIL = {
  matten: (g) => {
    strich(g, 'M0 34V2Q0 -34 26 -30Q46 -22 32 -4', 17, K);
    strich(g, 'M0 34V2Q0 -34 26 -30Q46 -22 32 -4', 8, F.gold);
    fuell(g, schild(-24, 22, 48, 34, 3), K);
    fuell(g, schild(-18, 28, 36, 22, 2), F.gold);
    rillen(g, 0, 39, 22);
  },
  panzer: (g) => {
    fuell(g, 'M-44 -46Q-44 22 0 52Q44 22 44 -46Z', K);
    fuell(g, 'M-34 -38Q-34 16 0 40Q34 16 34 -38Z', '#8a8fd0');
    rillen(g, 0, -10, 32);
  },
  batterie: (g) => {
    kreis(g, 0, 0, 46, K);
    kreis(g, 0, 0, 36, '#7ff0dc');
    kreis(g, 0, 0, 22, '#d8fff6');
    rillen(g, 0, 0, 26);
  },
  still: (g) => {
    for (const q of [-26, -13, 0, 13, 26]) strich(g, `M${q} 34Q${q * 1.6} 0 ${q * 1.3 + 8} -40`, 11, K);
    for (const q of [-26, -13, 0, 13, 26]) strich(g, `M${q} 30Q${q * 1.6} 0 ${q * 1.3 + 8} -36`, 4, '#a79ff0');
    fuell(g, schild(-36, 24, 72, 30, 3), K);
    rillen(g, 0, 39, 36, F.gold);
  },
};
const PLATZ = {
  matten: 'M-30 0A30 30 0 1 1 30 0A30 30 0 1 1 -30 0Z',
  panzer: 'M-44 -46Q-44 22 0 52Q44 22 44 -46Z',
  batterie: 'M-46 0A46 46 0 1 1 46 0A46 46 0 1 1 -46 0Z',
  still: 'M-36 -40H40L36 54H-36Z',
};

/** Zeichnet den eigenen Teil und liefert, was die Hand vormacht */
export function bauen(bl, b, o) {
  const { g } = bl;
  const { t, sende } = o;
  const key = `${b.ausbau}${b.nr}`;
  if (B.key !== key) {
    Object.assign(B, { key, n: b.mein, runde: -1, gesendet: -9, zu: false });
    vergissFehler();
  }
  B.jetzt = b;
  B.n = Math.max(B.n, b.mein);
  if (B.n > b.mein && t - B.gesendet > 0.4) {
    B.gesendet = t;
    sende({ a: 'bau', nr: b.nr, n: B.n });
  }
  const runde = Math.floor(B.n / b.je);
  if (B.runde !== runde) Object.assign(B, { runde, w: 0, rest: 0, belag: Array.from({ length: 49 }, () => true), getippt: [] });
  const fertig = B.n >= b.je;
  // Oben das Ziel, unten der Stand aller
  fuell(g, schild(16, 74, 358, 50, 6), K);
  text(g, b.text, 195, 107, 25, { breit: 330, farbe: F.gold });
  const u = bl.h - 40;
  text(g, 'Alle zusammen', 195, u - 26, 20, { farbe: F.creme });
  fuell(g, schild(30, u - 14, 330, 26, 3), K);
  if (b.alle > 0) fuell(g, new Path2D(schild(36, u - 8, 318 * b.alle, 14, 1)), F.greif);
  const cy = (190 + u - 90) / 2;
  B.ziel = null;
  if (fertig && !b.helfen) {
    kreis(g, 195, cy - 20, 74, K);
    symbol(g, 'gut', 195, cy - 20, 3.6, F.greif);
    text(g, 'Dein Teil sitzt!', 195, cy + 92, 30);
    text(g, 'Die anderen sind noch dran', 195, cy + 124, 22, { farbe: F.gold });
    return [];
  }
  // Eigener Fortschritt als Punkte
  for (let k = 0; k < b.je; k++) kreis(g, 195 + (k - (b.je - 1) / 2) * 26, u - 62, 8, k < B.n % b.je || fertig ? F.gold : K);
  if (fertig) text(g, 'Hilf den anderen!', 195, u - 80, 20, { farbe: F.greif });
  /** Ein Handgriff ist getan */
  const getan = (stark = 25) => {
    // Ein gehaltener Finger zählt nach dem eigenen Teil nicht weiter
    if (B.key !== key || (B.n >= b.je && !B.jetzt.helfen)) return;
    B.n++;
    o.gelernt('bau', true);
    spuere(stark);
    o.klang('gut');
    gelungen('bau');
  };
  const h = ART[b.art](bl, b, { ...o, cx: 195, cy, R: Math.min(140, (u - 90 - 190) / 2), i: B.n % b.je, getan });
  return [{ k: 'bau', an: true, immer: B.n === 0, marke: [195, 156], ...h }];
}

const ART = {
  ziehen(bl, b, o) {
    const { g } = bl;
    const { cx, cy, R, i, getan, t } = o;
    const s = i % 2 ? 1 : -1;
    const z = [cx + s * 92, cy - R * 0.5];
    const a = [cx, cy + R * 0.62];
    B.ziel = { von: a, nach: z };
    const f = [...bl.finger.values()].find((q) => q.f.id === 'bau');
    const [x, y] = f ? [a[0] + f.x - f.x0, a[1] + f.y - f.y0] : [a[0] + ausschlag('bau'), a[1]];
    if (b.ausbau === 'matten') {
      // Balken mit Ringen, dazwischen hängt die Matte am Seil
      strich(g, `M20 ${z[1] - 44}H370`, 20, K);
      for (const q of [-1, 1]) {
        g.beginPath();
        g.arc(cx + q * 92, z[1] - 8, 24, 0, TAU);
        g.strokeStyle = K;
        g.lineWidth = 15;
        g.stroke();
        g.strokeStyle = F.gold;
        g.lineWidth = 6;
        g.stroke();
      }
      const fest = i % 2 ? [cx - 92, z[1] + 20] : [36, cy + R * 0.9];
      strich(g, new Path2D(`M${fest[0]} ${fest[1]}Q${(fest[0] + x) / 2} ${Math.max(fest[1], y) + 70} ${x} ${y + 40}`), 30, K);
      strich(
        g,
        new Path2D(`M${fest[0]} ${fest[1]}Q${(fest[0] + x) / 2} ${Math.max(fest[1], y) + 70} ${x} ${y + 40}`),
        20,
        F.creme,
      );
    } else {
      for (const q of [-1, 1]) if (q === -1 && i % 2) an(g, cx + q * 92, z[1], 1, 0, () => TEIL[b.ausbau](g));
      strich(g, `M20 ${z[1] + 66}Q195 ${z[1] + 100} 370 ${z[1] + 66}`, 26, K);
    }
    an(g, z[0], z[1], 1 + Math.sin(t * 4) * 0.04, 0, () => umriss(g, PLATZ[b.ausbau]));
    an(g, x, y, 1, 0, () => TEIL[b.ausbau](g));
    bl.flaeche(a[0] - 64, a[1] - 64, 128, 128, {
      id: 'bau',
      zieh: () => {},
      auf: (_x, _y, q) => {
        if (q.weit < 15) return fehl('bau', 'Ziehen!');
        if (Math.hypot(a[0] + q.x - q.x0 - z[0], a[1] + q.y - q.y0 - z[1]) > 62) return fehl('bau', 'Bis in den Umriss ziehen');
        getan(30);
      },
    });
    return { satz: 'In den Umriss ziehen', weg: (v) => [a[0] + (z[0] - a[0]) * v, a[1] + (z[1] - a[1]) * v] };
  },
  drehen(bl, b, o) {
    const { g } = bl;
    const { cx, cy, R, getan, i } = o;
    const r = R * 0.72;
    const y0 = cy + 14;
    B.ziel = { mitte: [cx, y0], r };
    if (b.ausbau === 'matten') {
      // Das Seil strafft sich mit jeder Raste
      const durch = 60 * (1 - (i + B.rest / Math.PI) / b.je);
      strich(g, new Path2D(`M6 ${cy - R + 8}Q195 ${cy - R + 8 + durch * 2} 384 ${cy - R + 8}`), 18, K);
      strich(g, new Path2D(`M6 ${cy - R + 8}Q195 ${cy - R + 8 + durch * 2} 384 ${cy - R + 8}`), 8, F.creme);
    }
    an(g, cx + ausschlag('bau'), y0, 1, 0, () => {
      kreis(g, 0, 0, r + 10, K);
      kreis(g, 0, 0, r, b.ausbau === 'licht' ? F.licht[1] : F.tiefe[2]);
      if (b.ausbau === 'licht') {
        kreis(g, 0, 0, r * 0.66, F.licht[0]);
        for (let k = 0; k < 12; k++) {
          const w = (k / 12) * TAU + B.w;
          strich(
            g,
            new Path2D(`M${Math.cos(w) * r * 0.78} ${Math.sin(w) * r * 0.78}L${Math.cos(w) * r} ${Math.sin(w) * r}`),
            7,
            K,
          );
        }
      } else strich(g, spirale(0, 0, r * 0.8, 1, B.w, 2.4), 12, F.creme);
      const [gx, gy] = [Math.cos(B.w) * r, Math.sin(B.w) * r];
      strich(g, new Path2D(`M0 0L${gx} ${gy}`), 20, K);
      if (!bl.gedrueckt('bau')) drehpfeile(g, 0, 0, r + 30, B.w);
      kreis(g, gx, gy, 29, K);
      kreis(g, gx, gy, 21, F.gold);
    });
    let vor = 0;
    let weg = 0;
    bl.flaeche(cx - r - 44, y0 - r - 40, 2 * r + 88, 2 * r + 80, {
      id: 'bau',
      ab: (x, y) => {
        vor = Math.atan2(y - y0, x - cx);
        weg = 0;
      },
      zieh: (x, y) => {
        if (Math.hypot(x - cx, y - y0) < 20) return;
        const w = Math.atan2(y - y0, x - cx);
        const d = winkelDiff(w, vor);
        vor = w;
        weg += Math.abs(d);
        const alt = Math.floor(B.w / 0.4);
        B.w += d;
        if (Math.floor(B.w / 0.4) !== alt) raste(o);
        B.rest += Math.abs(d);
        if (B.rest >= Math.PI) {
          B.rest -= Math.PI;
          getan();
        }
      },
      auf: () => weg < 0.15 && fehl('bau', 'Im Kreis drehen!'),
    });
    return { satz: 'Im Kreis drehen', weg: (v) => [cx + Math.cos(B.w + v * TAU) * r, y0 + Math.sin(B.w + v * TAU) * r] };
  },
  halten(bl, b, o) {
    const { g } = bl;
    const { cx, cy, getan, dt } = o;
    B.ziel = { mitte: [cx, cy] };
    const drauf = bl.gedrueckt('bau');
    if (drauf && !B.zu) {
      B.halt += dt / 1.4;
      if (B.halt >= 1) {
        B.zu = true;
        B.halt = 0;
        getan(35);
      }
    } else if (!drauf) B.halt = Math.max(0, B.halt - dt * 1.5);
    an(g, cx + ausschlag('bau'), cy, 1, 0, () => {
      haltering(g, 0, 0, 104, B.zu ? 1 : B.halt, F.greif);
      kreis(g, 0, 0, drauf ? 78 : 84, K);
      kreis(g, 0, drauf ? 0 : -6, 76, F.gold);
      an(g, 0, drauf ? 0 : -6, 1.05, 0, () => AUSBAUBILD[b.ausbau](g));
    });
    text(g, B.zu ? 'Sitzt! Loslassen' : drauf ? 'Halten …' : 'Halten', cx, cy + 142, 24);
    bl.flaeche(cx - 120, cy - 120, 240, 240, {
      id: 'bau',
      ab: () => {
        B.zu = false;
        spuere(12);
      },
      auf: () => {
        if (!B.zu) fehl('bau', 'Halten, bis der Ring voll ist');
        B.zu = false;
      },
      abbruch: () => (B.zu = false),
    });
    return { satz: 'Finger drauf und halten', weg: () => [cx, cy] };
  },
  takt(bl, _b, o) {
    const { g } = bl;
    const { cx, cy, R, getan, t } = o;
    B.ziel = { mitte: [cx, cy] };
    const T = W.herz.takt;
    const u = (t % T) / T;
    const nah = Math.min(u, 1 - u) * T;
    const seit = t - B.schlagT;
    kreis(g, cx, cy, R * 0.9 + 8, K);
    kreis(g, cx, cy, R * 0.9, F.tiefe[2]);
    g.beginPath();
    g.arc(cx, cy, 52 + (R * 0.9 - 62) * (1 - u), 0, TAU);
    g.strokeStyle = nah < 0.22 ? F.gold : F.schlaf;
    g.lineWidth = nah < 0.22 ? 9 : 4;
    g.stroke();
    an(g, cx + ausschlag('bau'), cy - 4, bl.gedrueckt('bau') ? 0.72 : 0.84, 0, () => {
      fuell(g, HERZ, K);
      an(g, 0, 3, 0.86, 0, () => fuell(g, HERZ, seit < 0.3 && B.gut ? F.gold : F.rot));
    });
    bl.flaeche(cx - R, cy - R, 2 * R, 2 * R, {
      id: 'bau',
      ab: () => {
        const jetzt = performance.now() / 1000;
        const v = (jetzt % T) / T;
        // Ein Schlag zählt höchstens einmal
        const gut = Math.min(v, 1 - v) * T < 0.22 && jetzt - B.schlagT > 0.5;
        B.schlagT = jetzt;
        B.gut = gut;
        if (gut) getan();
        else fehl('bau', 'Drück, wenn der Ring ankommt');
      },
    });
    return { satz: 'Drück, wenn der Ring ankommt', weg: () => [cx + 6, cy + 14 + Math.min(1, nah / 0.3) * 16] };
  },
  wischen(bl, b, o) {
    const { g } = bl;
    const { cx, cy, R, getan } = o;
    B.ziel = { mitte: [cx, cy], r: R };
    const N = 7;
    const z = (2 * R) / N;
    const ort = (k) => [cx - R + ((k % N) + 0.5) * z, cy - R + (Math.floor(k / N) + 0.5) * z];
    const linse = b.ausbau === 'licht';
    an(g, cx + ausschlag('bau'), cy, 1, 0, () => {
      if (linse) {
        kreis(g, 0, 0, R + 8, K);
        [F.licht[3], F.licht[2], F.licht[1], F.licht[0]].forEach((f, k) => kreis(g, 0, 0, R * (1 - k * 0.22), f));
      } else {
        fuell(g, new Path2D(schild(-R - 6, -R * 0.8, 2 * R + 12, R * 1.6, 12)), K);
        for (let k = 0; k < 18; k++)
          strich(g, `M${-R + 10 + k * ((2 * R - 20) / 17)} ${Math.round(R * 0.6)}q14 -60 26 -90`, 5, '#a79ff0');
      }
    });
    g.save();
    g.beginPath();
    if (linse) g.arc(cx, cy, R, 0, TAU);
    else g.rect(cx - R, cy - R * 0.74, 2 * R, R * 1.48);
    g.clip();
    B.belag.forEach((voll, k) => {
      if (!voll) return;
      const [x, y] = ort(k);
      if (linse) {
        kreis(g, x, y, z * 0.66, k % 2 ? '#6b5a8a' : '#5a4a78');
      } else fuell(g, new Path2D(viel(eck(x, y, z * 0.78, 7, k, 0.45))), k % 2 ? '#5b52a8' : '#4a438f');
    });
    g.restore();
    const wisch = (x, y) => {
      const vorher = Math.floor((B.belag.filter((v) => !v).length / 49) * b.je);
      B.belag.forEach((voll, k) => {
        const [a, c] = ort(k);
        if (voll && Math.hypot(a - x, c - y) < z * 0.85) B.belag[k] = false;
        // Was ausserhalb der runden Linse liegt, sieht niemand
        if (Math.hypot(a - cx, c - cy) > R * 1.02 || (!linse && Math.abs(c - cy) > R * 0.74)) B.belag[k] = false;
      });
      const jetzt = Math.floor((B.belag.filter((v) => !v).length / 49) * b.je);
      for (let k = vorher; k < jetzt; k++) getan(10);
    };
    bl.flaeche(cx - R - 20, cy - R - 20, 2 * R + 40, 2 * R + 40, {
      id: 'bau',
      zieh: wisch,
      auf: (_x, _y, q) => q.weit < 20 && fehl('bau', 'Mit dem Finger wischen'),
    });
    return { satz: 'Mit dem Finger wischen', weg: (v) => [cx + Math.sin(v * TAU * 2) * R * 0.6, cy - R * 0.4 + v * R * 0.8] };
  },
  tippen(bl, b, o) {
    const { g } = bl;
    const { cx, cy, R, getan } = o;
    const orte = Array.from({ length: b.je }, (_, k) => [
      cx + ((k % 3) - 1 + (k > 2 ? 0.5 : 0)) * 104,
      cy + (k > 2 ? 0.42 : -0.42) * R,
    ]);
    B.ziel = { orte: orte.filter((_, k) => !B.getippt[k]) };
    orte.forEach(([x, y], k) => {
      const fest = B.getippt[k];
      an(g, x + (fest ? 0 : ausschlag('bau')), y, 1.05, 0, () => {
        fuell(g, 'M-44 -46Q-44 22 0 52Q44 22 44 -46Z', K);
        an(g, 0, fest ? 0 : -9, 1, 0, () => fuell(g, 'M-36 -40Q-36 16 0 42Q36 16 36 -40Z', fest ? '#5b5f9c' : F.gold));
        if (fest) symbol(g, 'gut', 0, -8, 1.2, F.greif);
      });
      if (fest) return;
      bl.flaeche(x - 50, y - 56, 100, 112, {
        id: 'bau',
        tipp: () => {
          if (B.getippt[k] || B.key !== `${b.ausbau}${b.nr}`) return;
          B.getippt[k] = true;
          getan(30);
        },
      });
    });
    const [x, y] = B.ziel.orte[0] ?? [cx, cy];
    return { satz: 'Tipp sie fest', weg: (v) => [x, y + Math.abs(Math.sin(v * TAU * 2)) * 12] };
  },
};
