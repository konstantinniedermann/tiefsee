// Pflege der Krake: acht kleine Aufgaben, jede mit eigenem Handgriff. Das Handy zählt selbst und meldet jeden Handgriff einzeln.
import { klemme, winkelDiff } from '../spiel/hilfen.js';
import { an, eck, F, fuell, kreis, rnd, schild, strich, text, viel } from '../zeichnen/stift.js';
import { ausschlag, fehl, gelungen, leichter, spuere } from './hilfe.js';
import { drehpfeile, haltering, rillen, umriss } from './instrumente.js';

const K = F.schwarz;
const TAU = Math.PI * 2;
const ALGE = ['#5f8a3a', '#7aa348'];
/** Örtlicher Stand. n eilt dem Fernseher voraus, bis dieser jeden Handgriff kennt. weg: der Handgriff, der als Nächstes hilft. */
export const P = { typ: '', n: 0, gesendet: -9, bis: -1, rest: [], tiere: [], naechstes: 0, enden: [0, 0], luft: 0, weg: [] };
const frisch = (typ) =>
  Object.assign(P, { typ, n: 0, gesendet: -9, bis: -1, rest: [], tiere: [], naechstes: 0, enden: [0, 0], luft: 0, weg: [] });
export const vergissPflege = () => frisch('');
export const PFLEGETITEL = {
  oel: 'Steuerrad ölen',
  deck: 'Deck schrubben',
  algen: 'Algen abziehen',
  adern: 'Adern entwirren',
  naepfe: 'Saugnäpfe putzen',
  tinte: 'Tinte sammeln',
  viecher: 'Ungeziefer!',
  naht: 'Wunde nähen',
};

export function pflege(bl, j, o) {
  if (P.typ !== j.typ || j.n < P.bis) frisch(j.typ);
  P.bis = j.n;
  P.n = Math.max(P.n, j.n);
  if (P.n > j.n && (P.zuletzt !== j.n || o.t - P.gesendet > 0.4)) {
    P.gesendet = o.t;
    P.zuletzt = j.n;
    o.sende({ a: 'job', s: 'tat', i: j.n });
  }
  const getan = (k = j.typ) => {
    P.n++;
    spuere(25);
    gelungen(k);
  };
  // Unten bleibt Platz für den Satz, was zu tun ist
  const unten = o.unten - 48;
  const mass = { unten, cy: (o.oben + unten) / 2, R: Math.min(o.R, (unten - o.oben) / 2 - 8) };
  const liste = ART[j.typ](bl, j, { ...o, ...mass, getan });
  P.weg = liste[0] ? Array.from({ length: 25 }, (_, k) => liste[0].weg(k / 24)) : [];
  return liste.map((q) => ({ an: true, k: j.typ, immer: P.n === 0, ...q }));
}
/** Woran noch zu tun ist: der erste offene Teil */
const offen = (n, weg) => Array.from({ length: n }, (_, k) => k).filter((k) => !weg[k]);
const reiben = (x, y, r) => (u) => [x + Math.sin(u * TAU * 3) * r, y + Math.cos(u * TAU * 1.5) * r * 0.4];

const ART = {
  /** Öltropfen auf die trockenen Gelenke ziehen */
  oel(bl, j, o) {
    const { g } = bl;
    const { cx, R, oben, unten, t } = o;
    const r = R * 0.62;
    const my = oben + r + 34;
    const gelenk = (k) => [cx + Math.cos(-Math.PI / 2 + (k * TAU) / 3) * r, my + Math.sin(-Math.PI / 2 + (k * TAU) / 3) * r];
    const zu = offen(3, P.rest);
    const dreh = zu.length ? 0 : t * 3;
    an(g, cx, my, 1, dreh, () => {
      for (let k = 0; k < 6; k++)
        an(g, 0, 0, 1, (k * TAU) / 6, () => {
          strich(g, `M0 0V${-r - 20}`, 22, K);
          strich(g, `M0 0V${-r - 16}`, 9, F.gold);
        });
      for (const [b, f] of [
        [30, K],
        [15, F.gold],
      ]) {
        g.beginPath();
        g.arc(0, 0, r, 0, TAU);
        g.strokeStyle = f;
        g.lineWidth = b;
        g.stroke();
      }
      kreis(g, 0, 0, 30, K);
      kreis(g, 0, 0, 20, F.gold);
    });
    for (let k = 0; k < 3; k++) {
      const [x, y] = gelenk(k);
      an(g, x + (P.rest[k] ? 0 : ausschlag('oel')), y, 1, 0, () => {
        kreis(g, 0, 0, 32, K);
        kreis(g, 0, 0, 24, P.rest[k] ? F.licht[0] : '#8a4a2c');
        if (P.rest[k]) return strich(g, 'M-10 -8Q-4 -14 4 -13', 5, '#fff');
        for (const [a, b] of [
          [-9, -6],
          [8, -2],
          [-2, 9],
        ])
          kreis(g, a, b, 5, '#5e2d1c');
        umriss(g, 'M-32 0A32 32 0 1 1 32 0A32 32 0 1 1 -32 0Z');
      });
    }
    const TROPFEN = 'M0 -36Q26 -4 26 12A26 25 0 0 1 -26 12Q-26 -4 0 -36Z';
    const von = [cx, Math.min(unten - 34, my + r + 88)];
    const f = [...bl.finger.values()].find((q) => q.f.id === 'oel');
    const [x, y] = f ? [von[0] + f.x - f.x0, von[1] + f.y - f.y0] : von;
    fuell(g, new Path2D(schild(cx - 62, von[1] + 18, 124, 30, 6)), K);
    if (zu.length)
      an(g, x + ausschlag('oel'), y, 1, 0, () => {
        strich(g, TROPFEN, 10, K);
        fuell(g, TROPFEN, F.gold);
        strich(g, 'M-12 12Q-12 0 -4 -8', 5, F.licht[0]);
      });
    bl.flaeche(0, oben, 390, unten - oben + 20, {
      id: 'oel',
      zieh: () => {},
      auf: (_x, _y, q) => {
        const [zx, zy] = [von[0] + q.x - q.x0, von[1] + q.y - q.y0];
        const k = zu.find((v) => Math.hypot(gelenk(v)[0] - zx, gelenk(v)[1] - zy) < (leichter('oel') ? 90 : 56));
        if (k === undefined) return fehl('oel', q.weit < 20 ? 'Den Tropfen ziehen' : 'Auf ein rostiges Gelenk ziehen');
        P.rest[k] = true;
        o.getan();
      },
    });
    const z = gelenk(zu.at(-1) ?? 0);
    return [
      {
        satz: 'Zieh Öl auf den Rost',
        weg: (u) => [von[0] + (z[0] - von[0]) * u, von[1] + (z[1] - von[1]) * u],
        marke: [cx, unten + 24],
      },
    ];
  },
  /** Flecken wegreiben */
  deck(bl, _j, o) {
    const { g } = bl;
    const { cx, oben, unten, t } = o;
    const h = unten - oben;
    fuell(g, new Path2D(schild(18, oben, 354, h, 5)), K);
    for (let k = 0; k < 5; k++) {
      const y = oben + 10 + (k * (h - 20)) / 5;
      fuell(g, new Path2D(schild(28, y + 2, 334, (h - 20) / 5 - 4, 2)), k % 2 ? '#e08a45' : '#ee9a50');
      kreis(g, 40, y + (h - 20) / 10, 3.5, K);
      kreis(g, 350, y + (h - 20) / 10, 3.5, K);
    }
    const ORT = [
      [96, 0.2],
      [286, 0.24],
      [190, 0.5],
      [90, 0.78],
      [290, 0.76],
    ].map(([x, v]) => [x, oben + h * v]);
    const zu = offen(
      5,
      ORT.map((_, k) => (P.rest[k] ?? 0) >= 1),
    );
    for (const k of zu) {
      const [x, y] = ORT[k];
      const z = rnd(k * 7 + 3);
      const m = 1 - (P.rest[k] ?? 0) * 0.55;
      const zacken = Array.from({ length: 9 }, (_, q) => {
        const a = (q * TAU) / 9;
        const r = (34 + z() * 18) * m;
        return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8];
      });
      g.globalAlpha = 1 - (P.rest[k] ?? 0) * 0.5;
      strich(g, new Path2D(viel(zacken)), 14, '#3c4a2c');
      fuell(g, new Path2D(viel(zacken)), '#3c4a2c');
      kreis(g, x - 10 * m, y - 6 * m, 9 * m, '#5f7a3e');
      kreis(g, x + 14 * m, y + 8 * m, 6 * m, '#5f7a3e');
      g.globalAlpha = 1;
    }
    ORT.forEach(([x, y], k) => {
      if (zu.includes(k)) return;
      const s = 1 + Math.sin(t * 4 + k) * 0.15;
      an(g, x, y, s, 0, () => fuell(g, viel(eck(0, 0, 20, 4, 0, 0.3)), F.licht[0]));
    });
    const f = [...bl.finger.values()].find((q) => q.f.id === 'deck');
    if (f)
      an(g, f.x, f.y, 1, 0, () => {
        fuell(g, schild(-44, -20, 88, 36, 5), K);
        fuell(g, schild(-37, -14, 74, 24, 3), F.greif);
        for (let k = -3; k <= 3; k++) strich(g, `M${k * 10} 14V28`, 5, F.creme);
      });
    bl.flaeche(0, oben, 390, h, {
      id: 'deck',
      zieh: (x, y, dx, dy) => {
        for (const k of zu) {
          if (Math.hypot(x - ORT[k][0], y - ORT[k][1]) > (leichter('deck') ? 90 : 64) || (P.rest[k] ?? 0) >= 1) continue;
          P.rest[k] = (P.rest[k] ?? 0) + Math.hypot(dx, dy) / 330;
          if (P.rest[k] >= 1) o.getan();
        }
      },
      auf: (_x, _y, q) => q.weit < 20 && fehl('deck', 'Auf dem Fleck reiben'),
    });
    const z = ORT[zu[0] ?? 0];
    return [{ satz: 'Reib die Flecken weg', weg: reiben(z[0], z[1], 42), marke: [cx, unten + 24] }];
  },
  /** Algen in ihrer Wuchsrichtung vom Arm ziehen */
  algen(bl, _j, o) {
    const { g } = bl;
    const { cx, oben, unten, t } = o;
    const h = unten - oben;
    const arm = `M-20 ${oben + h * 0.62}Q110 ${oben + h * 0.36} 200 ${oben + h * 0.56}T410 ${oben + h * 0.4}`;
    strich(g, new Path2D(arm), h * 0.27 + 12, F.kante);
    strich(g, new Path2D(arm), h * 0.27, K);
    const BUESCHEL = [
      [66, 0.53, -2.2],
      [150, 0.5, 1.25],
      [238, 0.53, -1.05],
      [326, 0.47, 1.75],
    ].map(([x, v, w]) => ({ x, y: oben + h * v, w }));
    for (const x of [30, 108, 194, 282, 364]) kreis(g, x, oben + h * 0.52, 9, F.gold);
    const lang = Math.min(112, h * 0.4);
    const zu = offen(4, P.rest);
    const finger = [...bl.finger.values()].find((q) => /^alge/.test(q.f.id));
    for (const k of zu) {
      const { x, y, w } = BUESCHEL[k];
      const gezogen = finger?.f.id === `alge${k}` ? finger : null;
      const zug = gezogen ? klemme((gezogen.x - gezogen.x0) * Math.cos(w) + (gezogen.y - gezogen.y0) * Math.sin(w), 0, 90) : 0;
      an(g, x + Math.cos(w) * zug * 0.4, y + Math.sin(w) * zug * 0.4, 1, w, () => {
        for (let q = -2; q <= 2; q++) {
          const s = Math.sin(t * 2 + q + k) * 7 * (zug ? 0.2 : 1);
          const d = `M0 ${q * 7}Q${lang * 0.45} ${q * 17 + s} ${lang + zug * 0.5} ${q * 13 - s}`;
          strich(g, new Path2D(d), 15, K);
          strich(g, new Path2D(d), 9, ALGE[Math.abs(q) % 2]);
        }
        // Pfeil in Wuchsrichtung
        an(g, lang + 26 + ((t * 26) % 12), 0, 1, 0, () => {
          strich(g, 'M-9 -13L6 0L-9 13', 13, K);
          strich(g, 'M-9 -13L6 0L-9 13', 6, F.creme);
        });
      });
    }
    for (const k of zu) {
      const { x, y, w } = BUESCHEL[k];
      const [mx, my] = [x + Math.cos(w) * lang * 0.5, y + Math.sin(w) * lang * 0.5];
      bl.flaeche(mx - 46, my - lang * 0.62, 92, lang * 1.24, {
        id: `alge${k}`,
        zieh: () => {},
        auf: (_x, _y, q) => {
          const [dx, dy] = [q.x - q.x0, q.y - q.y0];
          const weit = Math.hypot(dx, dy);
          if (weit < 40) return fehl('algen', 'Festhalten und ziehen');
          if (Math.abs(winkelDiff(Math.atan2(dy, dx), w)) > (leichter('algen') ? 1.5 : 0.85))
            return fehl('algen', 'In Richtung des Pfeils');
          if (P.rest[k]) return;
          P.rest[k] = true;
          o.getan();
        },
      });
    }
    const z = BUESCHEL[zu[0] ?? 0];
    return [
      {
        satz: 'Zieh in Pfeilrichtung',
        weg: (u) => [z.x + Math.cos(z.w) * (lang * 0.4 + u * 90), z.y + Math.sin(z.w) * (lang * 0.4 + u * 90)],
        marke: [cx, unten + 24],
      },
    ];
  },
  /** Knoten lösen: beide Enden nach aussen ziehen */
  adern(bl, j, o) {
    const { g } = bl;
    const { cx, cy, unten, t } = o;
    const fertig = P.n >= j.tat;
    const farbe = [F.leben, '#b48cff', F.schlaf][P.n % 3];
    const lose = (P.enden[0] + P.enden[1]) / 2;
    const zug = [...bl.finger.values()];
    const x = [cx - 62 - P.enden[0] * 92, cx + 62 + P.enden[1] * 92];
    // Der Knoten wird mit jedem Zug lockerer
    const b = 58 * (1 - lose);
    const d = `M${x[0]} ${cy}C${cx - 10} ${cy - b * 2.6} ${cx + 90 * (1 - lose)} ${cy + b * 0.6} ${cx} ${cy + b}S${cx - 100 * (1 - lose)} ${cy - b * 0.4} ${cx} ${cy - b}S${cx + 20} ${cy + b * 2.4} ${x[1]} ${cy}`;
    strich(g, `M0 ${cy}H390`, 30, F.tiefe[3]);
    strich(g, new Path2D(d), 32, K);
    strich(g, new Path2D(d), 20, farbe);
    strich(g, new Path2D(d), 5, 'rgba(255,255,255,.35)');
    [0, 1].forEach((s) => {
      const id = `ende${s}`;
      const drauf = zug.some((q) => q.f.id === id);
      const q = s ? 1 : -1;
      an(g, x[s] + ausschlag('adern'), cy, 1, 0, () => {
        kreis(g, 0, 0, 38, K);
        kreis(g, 0, drauf ? 0 : -3, 30, F.gold);
        rillen(g, 0, 0, 24);
        if (P.enden[s] < 1 && !drauf)
          an(g, q * (54 + ((t * 22) % 10)), 0, [q, 1], 0, () => {
            strich(g, 'M-8 -12L6 0L-8 12', 13, K);
            strich(g, 'M-8 -12L6 0L-8 12', 6, F.creme);
          });
      });
      if (fertig) return;
      bl.flaeche(s ? cx : 0, cy - 100, 195, 200, {
        id,
        zieh: (_x, _y, dx) => {
          P.enden[s] = klemme(P.enden[s] + (dx * q) / (leichter('adern') ? 60 : 92), 0, 1);
          if (P.enden[0] >= 1 && P.enden[1] >= 1) {
            P.enden = [0, 0];
            bl.loslassen();
            o.getan();
          }
        },
        auf: (_x, _y, f) =>
          P.enden[s] < 1 && P.n === j.n && fehl('adern', f.weit < 20 ? 'Ziehen!' : 'Beide Enden ganz nach aussen'),
      });
    });
    punkte(g, cx, unten - 20, j.tat);
    const s = P.enden[0] < 1 ? 0 : 1;
    return [
      {
        satz: 'Zieh beide Enden auseinander',
        weg: (u) => [x[s] + (s ? 1 : -1) * u * 100, cy],
        marke: [cx, unten + 24],
      },
    ];
  },
  /** Saugnäpfe mit kreisendem Finger putzen */
  naepfe(bl, _j, o) {
    const { g } = bl;
    const { cx, oben, unten, t } = o;
    const h = unten - oben;
    const r = Math.min(62, h * 0.2);
    const ORT = [
      [92, 0.28],
      [286, 0.42],
      [130, 0.75],
    ].map(([x, v]) => [x, oben + h * v]);
    const arm = `M20 ${oben - 10}Q160 ${oben + h * 0.2} 210 ${oben + h * 0.5}T300 ${unten + 20}`;
    g.save();
    g.beginPath();
    g.rect(0, oben, 390, h);
    g.clip();
    strich(g, new Path2D(arm), 190, F.kante);
    strich(g, new Path2D(arm), 182, K);
    g.restore();
    const zu = offen(
      3,
      ORT.map((_, k) => (P.rest[k] ?? 0) >= 1),
    );
    ORT.forEach(([x, y], k) => {
      const m = P.rest[k] ?? 0;
      an(g, x + (m < 1 ? ausschlag('naepfe') : 0), y, 1, 0, () => {
        kreis(g, 0, 0, r + 8, K);
        kreis(g, 0, 0, r, m >= 1 ? F.gold : '#8a6a44');
        kreis(g, 0, 0, r * 0.66, K);
        kreis(g, 0, 0, r * 0.5, m >= 1 ? F.licht[0] : '#5b4530');
        if (m >= 1) return strich(g, `M${-r * 0.7} ${-r * 0.4}Q${-r * 0.4} ${-r * 0.8} 0 ${-r * 0.82}`, 6, '#fff');
        const z = rnd(k + 5);
        for (let q = 0; q < 14; q++) {
          const [a, b, c] = [z() * TAU, z() * r * 0.9, z()];
          if (c > m) kreis(g, Math.cos(a) * b, Math.sin(a) * b, 7 + c * 6, ALGE[q % 2]);
        }
        haltering(g, 0, 0, r + 14, m, F.greif);
        drehpfeile(g, 0, 0, r + 26, t);
      });
      if (m >= 1) return;
      let w0 = null;
      bl.flaeche(x - r - 28, y - r - 28, 2 * r + 56, 2 * r + 56, {
        id: `napf${k}`,
        zieh: (fx, fy) => {
          const w = Math.atan2(fy - y, fx - x);
          const alt = P.winkel?.[k] ?? w0 ?? w;
          P.winkel = { [k]: w };
          w0 = w;
          if (Math.hypot(fx - x, fy - y) < 8 || (P.rest[k] ?? 0) >= 1) return;
          P.rest[k] = (P.rest[k] ?? 0) + Math.min(0.8, Math.abs(winkelDiff(w, alt))) / (TAU * (leichter('naepfe') ? 1.2 : 2));
          if (P.rest[k] >= 1) o.getan();
        },
        auf: (_x, _y, q) => {
          P.winkel = null;
          if (q.weit < 20) fehl('naepfe', 'Im Kreis reiben');
        },
        abbruch: () => (P.winkel = null),
      });
    });
    const z = ORT[zu[0] ?? 0];
    return [
      {
        satz: 'Reib sie im Kreis blank',
        weg: (u) => [z[0] + Math.cos(u * TAU * 2.4) * r * 0.7, z[1] + Math.sin(u * TAU * 2.4) * r * 0.7],
        marke: [cx, unten + 24],
      },
    ];
  },
  /** Halten, bis die Tinte in der Marke steht, dann loslassen */
  tinte(bl, j, o) {
    const { g } = bl;
    const { cx, oben, unten, dt, t } = o;
    const [von, bis] = leichter('tinte') ? [0.55, 0.97] : [0.68, 0.92];
    const drauf = bl.gedrueckt('tinte');
    if (drauf) P.luft = Math.min(1.12, P.luft + dt / 1.9);
    else P.luft = Math.max(0, P.luft - dt * 2.4);
    const h = unten - oben - 96;
    const y0 = oben + 8 + h;
    const drin = P.luft >= von && P.luft <= bis;
    const BLASE = `M${cx - 34} ${oben + 2}H${cx + 34}V${oben + 24}Q${cx + 112} ${oben + 60} ${cx + 104} ${y0 - h * 0.3}Q${cx + 92} ${y0} ${cx} ${y0}Q${cx - 92} ${y0} ${cx - 104} ${y0 - h * 0.3}Q${cx - 112} ${oben + 60} ${cx - 34} ${oben + 24}Z`;
    const f = new Path2D(BLASE);
    strich(g, f, 18, K);
    fuell(g, f, F.tiefe[1]);
    g.save();
    g.clip(f);
    fuell(g, `M0 ${Math.round(y0 - h * bis)}H390V${Math.round(y0 - h * von)}H0Z`, drin ? F.greif : F.gold);
    const y = y0 - h * Math.min(1, P.luft);
    g.beginPath();
    g.moveTo(0, y0 + 20);
    for (let x = 60; x <= 330; x += 18) g.lineTo(x, y + Math.sin(x * 0.05 + t * 5) * 5);
    g.lineTo(390, y0 + 20);
    g.closePath();
    g.globalAlpha = 0.88;
    g.fillStyle = '#150f33';
    g.fill();
    g.globalAlpha = 1;
    g.restore();
    // Marke auch am Rand, damit sie der Finger nicht verdeckt
    for (const s of [-1, 1])
      an(g, cx + s * 128, y0 - h * ((von + bis) / 2), [-s, 1], 0, () =>
        fuell(g, 'M-12 -16L14 0L-12 16Z', drin ? F.greif : F.gold),
      );
    an(g, cx + ausschlag('tinte'), unten - 34, 1, 0, () => {
      fuell(g, schild(-96, -34, 192, 70, 8), K);
      if (!drauf) fuell(g, schild(-88, -20, 176, 48, 5), '#b06a2a');
      fuell(g, schild(-88, drauf ? -24 : -30, 176, 50, 5), F.gold);
      text(g, drauf ? (drin ? 'Jetzt los!' : 'Halten …') : 'Halten', 0, drauf ? 10 : 4, 30, { farbe: K });
    });
    const ende = () => {
      if (P.luft >= von && P.luft <= bis) {
        P.luft = 0;
        return o.getan();
      }
      fehl('tinte', P.luft < von ? 'Länger halten' : 'Früher loslassen');
    };
    bl.flaeche(30, oben, 330, unten - oben + 10, { id: 'tinte', ab: () => (P.luft = 0), auf: ende, abbruch: () => (P.luft = 0) });
    punkte(g, 356, unten - 24, j.tat);
    return [{ satz: 'Halten, bei der Marke loslassen', weg: () => [cx, unten - 30], marke: [cx, unten + 24] }];
  },
  /** Krabbelnde Tiere antippen */
  viecher(bl, j, o) {
    const { g } = bl;
    const { cx, cy, oben, unten, t } = o;
    const h = unten - oben;
    fuell(g, new Path2D(schild(18, oben, 354, h, 8)), K);
    fuell(g, new Path2D(schild(30, oben + 12, 330, h - 24, 6)), F.bauch[3]);
    an(g, cx, cy, 1.6, 0, () => strich(g, 'M-70 40Q-30 -30 0 0T74 -44M-20 -8Q-10 40 24 52', 16, F.bauch[4]));
    const n = klemme(j.tat - P.n, 0, 12);
    while (P.tiere.length < n) P.tiere.push({ s: P.naechstes++ });
    const ort = ({ s }) => {
      const a = t * (0.5 + (s % 4) * 0.12) + s * 2.4;
      return [cx + Math.sin(a) * 130, cy + Math.sin(a * 1.37 + s * 1.7) * (h / 2 - 48), Math.cos(a)];
    };
    const lebend = P.tiere.slice(0, n);
    for (const q of lebend) {
      const [x, y, vor] = ort(q);
      an(g, x, y, [vor > 0 ? 1 : -1, 1], 0, () => {
        for (const b of [-1, 0, 1]) {
          const w = Math.sin(t * 16 + b * 2) * 5;
          strich(g, `M${b * 11} 0L${Math.round(b * 13 + w)} -25M${b * 11} 0L${Math.round(b * 13 - w)} 25`, 5, K);
        }
        fuell(g, 'M-24 0Q-20 -17 4 -16Q26 -10 26 0Q26 10 4 16Q-20 17 -24 0Z', K);
        fuell(g, 'M-17 0Q-14 -11 2 -10Q10 -6 10 0Q10 6 2 10Q-14 11 -17 0Z', F.gefahr);
        strich(g, 'M24 -4L36 -11M24 4L36 11', 4, K);
      });
    }
    bl.flaeche(0, oben - 6, 390, h + 12, {
      id: 'viecher',
      ab: (x, y) => {
        const nah = lebend.map((q) => ({ q, d: Math.hypot(ort(q)[0] - x, ort(q)[1] - y) })).sort((a, b) => a.d - b.d)[0];
        if (!nah || nah.d > (leichter('viecher') ? 78 : 50)) return n && fehl('viecher', 'Direkt auf das Tier tippen');
        P.tiere.splice(P.tiere.indexOf(nah.q), 1);
        o.getan();
      },
    });
    return [{ satz: 'Tippe sie an!', weg: () => (lebend[0] ? ort(lebend[0]) : [cx, cy]), marke: [cx, unten + 24] }];
  },
  /** Faden von Punkt zu Punkt ziehen */
  naht(bl, j, o) {
    const { g } = bl;
    const { cx, oben, unten, t } = o;
    const h = unten - oben;
    const PUNKT = [
      [72, 0.32],
      [134, 0.72],
      [196, 0.28],
      [258, 0.72],
      [320, 0.32],
    ].map(([x, v]) => [x, oben + h * v]);
    fuell(g, new Path2D(schild(18, oben, 354, h, 8)), K);
    fuell(g, new Path2D(schild(30, oben + 12, 330, h - 24, 6)), j.schlimm ? '#8c7a35' : F.bauch[3]);
    const mitte = oben + h / 2;
    // Die Wunde schliesst sich von links her
    const zu = klemme(P.n / j.tat, 0, 1);
    const a = 52 + zu * 286;
    if (zu < 1) {
      const b = h * 0.13 * (1 + Math.sin(t * 3) * 0.05);
      const d = `M${a} ${mitte}Q${(a + 340) / 2} ${mitte - b * 2} 340 ${mitte}Q${(a + 340) / 2} ${mitte + b * 2} ${a} ${mitte}Z`;
      strich(g, new Path2D(d), 10, K);
      fuell(g, new Path2D(d), j.schlimm ? '#b9d04a' : F.gefahr);
    }
    if (zu > 0) strich(g, `M52 ${Math.round(mitte)}H${Math.round(a)}`, 7, K);
    const n = Math.min(P.n, j.tat);
    for (let k = 0; k < n; k++) {
      strich(g, new Path2D(`M${PUNKT[k]}L${PUNKT[k + 1]}`), 14, K);
      strich(g, new Path2D(`M${PUNKT[k]}L${PUNKT[k + 1]}`), 6, F.creme);
    }
    const f = [...bl.finger.values()].find((q) => q.f.id === 'naht');
    if (f && P.faden && n < j.tat) {
      strich(g, new Path2D(`M${PUNKT[n]}L${f.x} ${f.y}`), 14, K);
      strich(g, new Path2D(`M${PUNKT[n]}L${f.x} ${f.y}`), 6, F.creme);
    }
    PUNKT.forEach(([x, y], k) => {
      if (k > j.tat) return;
      const jetzt = k === n && n < j.tat;
      const ziel = k === n + 1;
      an(g, x + (jetzt ? ausschlag('naht') : 0), y, 1, 0, () => {
        kreis(g, 0, 0, jetzt || ziel ? 26 : 18, K);
        kreis(g, 0, 0, jetzt || ziel ? 18 : 10, jetzt ? F.greif : k <= n ? F.creme : ziel ? F.gold : F.tiefe[0]);
        if (ziel) {
          g.beginPath();
          g.arc(0, 0, 32 + Math.sin(t * 5) * 3, 0, TAU);
          g.strokeStyle = F.gold;
          g.lineWidth = 5;
          g.stroke();
        }
      });
    });
    const nah = (x, y, k, r = leichter('naht') ? 74 : 48) => PUNKT[k] && Math.hypot(PUNKT[k][0] - x, PUNKT[k][1] - y) < r;
    bl.flaeche(0, oben, 390, h, {
      id: 'naht',
      ab: (x, y) => (P.faden = nah(x, y, P.n)),
      zieh: (x, y) => {
        if (!P.faden || P.n >= j.tat || !nah(x, y, P.n + 1, 40)) return;
        o.getan();
      },
      auf: (_x, _y, q) => {
        const los = P.faden;
        P.faden = false;
        if (!los) fehl('naht', 'Beim türkisen Punkt beginnen');
        else if (P.n === j.n && q.weit > 0) fehl('naht', 'Bis zum goldenen Punkt ziehen');
      },
      abbruch: () => (P.faden = false),
    });
    const [p, q] = [PUNKT[n] ?? PUNKT[0], PUNKT[n + 1] ?? PUNKT[1]];
    return [
      {
        satz: 'Zieh den Faden zum goldenen Punkt',
        weg: (u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u],
        marke: [cx, unten + 24],
      },
    ];
  },
};
function punkte(g, x, y, n) {
  for (let k = 0; k < n; k++) kreis(g, x + (k - (n - 1) / 2) * 24, y, 8, k < P.n ? F.gold : K);
}
