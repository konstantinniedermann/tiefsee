// Orte: Hintergrund, ferne Kulissen und Fels. Fels wird in Kacheln gebacken und danach nur verschoben.
import { an, F, fuell, kreis, kurve, leinwand, rnd, spirale, strich } from './stift.js';

const K = F.schwarz;
export const ORTE = {
  riff: { tiefe: ['#5b60c0', '#474ba4', '#363a86', '#272a68'], fels: '#191a4c', fern: '#2c2f74' },
  kelp: { tiefe: F.tiefe, fels: '#131238', fern: '#22225f' },
  wrack: { tiefe: ['#40808f', '#306678', '#234c60', '#19374a'], fels: '#0f2636', fern: '#1c4052' },
  graben: { tiefe: ['#2c2b68', '#201f52', '#17153e', '#0f0d2c'], fels: '#09081f', fern: '#131133' },
};
const KACHEL = 960;
const RASTER = 24;

/* ---------- Pflanzen und Trümmer. Fuss bei (0, 0), wachsen nach oben. ---------- */
function ranke(g, h, c, z, k = 1) {
  const sw = 26 + z() * 26;
  const ph = z() * 6;
  const at = (t) => [Math.sin(ph + t * 4.2) * sw * t, -h * t];
  strich(
    g,
    kurve(
      Array.from({ length: 13 }, (_, i) => at(i / 12)),
      false,
    ),
    10 * k,
    c,
  );
  const n = Math.max(2, Math.round(h / 58));
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 0.3);
    const [a, y] = at(t);
    const d = i % 2 ? 1 : -1;
    const s = (1 - t * 0.45) * k;
    if (i % 3 === 0) strich(g, spirale(a + d * 34 * s, y - 22 * s, 26 * s, d, d > 0 ? Math.PI * 0.8 : Math.PI * 0.2), 7 * k, c);
    else
      fuell(
        g,
        kurve([
          [a, y],
          [a + d * 22 * s, y - 34 * s],
          [a + d * 62 * s, y - 52 * s],
          [a + d * 50 * s, y - 14 * s],
        ]),
        c,
      );
  }
  const [ex, ey] = at(1);
  strich(g, spirale(ex + 20 * k, ey, 22 * k, 1, Math.PI), 8 * k, c);
}
function geweih(g, h, c, z, k = 1) {
  const ast = (x, y, a, l, w, n) => {
    const ex = x + Math.cos(a) * l;
    const ey = y + Math.sin(a) * l;
    strich(g, `M${x} ${y}Q${x + Math.cos(a - 0.4) * l * 0.5} ${y + Math.sin(a - 0.4) * l * 0.5} ${ex} ${ey}`, w, c);
    if (n > 0) {
      ast(ex, ey, a - 0.35 - z() * 0.35, l * 0.72, w * 0.72, n - 1);
      ast(ex, ey, a + 0.3 + z() * 0.4, l * 0.66, w * 0.72, n - 1);
    } else kreis(g, ex, ey, w * 0.8, c);
  };
  ast(0, 6, -Math.PI / 2 + (z() - 0.5) * 0.4, h * 0.4, 17 * k, 3);
}
function faecher(g, h, c, z, k = 1, loch = null) {
  const b = h * (0.55 + z() * 0.2);
  strich(g, `M0 8V${-h * 0.25}`, 14 * k, c);
  fuell(
    g,
    `M0 ${-h * 0.12}Q${-b} ${-h * 0.35} ${-b * 0.86} ${-h * 0.78}Q${-b * 0.4} ${-h * 1.12} 0 ${-h}Q${b * 0.4} ${-h * 1.12} ${b * 0.86} ${-h * 0.78}Q${b} ${-h * 0.35} 0 ${-h * 0.12}Z`,
    c,
  );
  if (loch)
    for (let i = -3; i <= 3; i++) {
      const w = i * 0.27;
      strich(
        g,
        `M${Math.sin(w) * h * 0.34} ${-h * 0.12 - Math.cos(w) * h * 0.26}L${Math.sin(w) * h * 0.72} ${-h * 0.12 - Math.cos(w) * h * 0.68}`,
        5 * k,
        loch,
      );
    }
}
function mast(g, h, c, z, k = 1) {
  an(g, 0, 0, 1, (z() - 0.5) * 0.7, () => {
    fuell(g, `M${-13 * k} 20L${-8 * k} ${-h}L${2 * k} ${-h + 24}L${9 * k} ${-h - 14}L${13 * k} 20Z`, c);
    const y = -h * (0.55 + z() * 0.2);
    strich(g, `M${-h * 0.3} ${y + 16}L${h * 0.26} ${y - 14}`, 11 * k, c);
    strich(
      g,
      `M${-h * 0.28} ${y + 16}Q${-h * 0.2} ${y + 90} ${-h * 0.05} -10M${h * 0.24} ${y - 12}Q${h * 0.2} ${y + 70} ${h * 0.03} -6`,
      3.5 * k,
      c,
    );
    fuell(
      g,
      `M${-h * 0.24} ${y + 14}Q${-h * 0.14} ${y + h * 0.2} ${-h * 0.2} ${y + h * 0.34}Q${-h * 0.08} ${y + h * 0.24} ${-4} ${y + h * 0.3}V${y + 4}Z`,
      c,
    );
  });
}
function spanten(g, h, c, z, k = 1) {
  const n = 4 + Math.floor(z() * 3);
  strich(g, `M${-n * 26} 4Q0 26 ${n * 30} -4`, 18 * k, c);
  for (let i = 0; i < n; i++) {
    const x = -n * 24 + i * 52;
    const hh = h * (0.7 + 0.3 * Math.sin((i + 1) * 0.9));
    strich(g, `M${x} 6Q${x - 46} ${-hh * 0.5} ${x + 14} ${-hh}`, 13 * k, c);
  }
}
function kette(g, h, c, _z, k = 1) {
  for (let y = 0, i = 0; y > -h; y -= 24 * k, i++) {
    g.beginPath();
    g.ellipse(Math.sin(i * 0.4) * 8, y, i % 2 ? 5 * k : 10 * k, 15 * k, 0, 0, 7);
    g.strokeStyle = c;
    g.lineWidth = 5 * k;
    g.stroke();
  }
}
function zacke(g, h, c, z, k = 1) {
  const b = 34 + z() * 40;
  fuell(
    g,
    `M${-b * k} 20L${-b * 0.4 * k} ${-h * 0.42}L${-b * 0.3 * k} ${-h * 0.36}L${(z() - 0.5) * 30} ${-h}L${b * 0.35 * k} ${-h * 0.3}L${b * 0.5 * k} ${-h * 0.38}L${b * k} 20Z`,
    c,
  );
}
function rippen(g, h, c, z, k = 1) {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x = (i - 2) * 58;
    const hh = h * (1 - Math.abs(i - 2) * 0.13);
    fuell(g, `M${x - 9 * k} 14Q${x - 70} ${-hh * 0.6} ${x + 34} ${-hh}Q${x - 38} ${-hh * 0.55} ${x + 11 * k} 14Z`, c);
  }
  if (z() > 0.4) strich(g, 'M-150 10Q0 -14 150 10', 13 * k, c);
}
const UNTEN = {
  riff: [geweih, faecher, geweih, faecher],
  kelp: [ranke, ranke, ranke],
  wrack: [mast, spanten, mast, kette],
  graben: [zacke, zacke, rippen, zacke],
};
const OBEN = { riff: [geweih], kelp: [ranke], wrack: [kette, kette], graben: [zacke] };

/* ---------- Kacheln ---------- */
export class Welt {
  constructor(karte) {
    this.karte = karte;
    this.ort = karte.D.ort;
    this.farben = ORTE[this.ort];
    this.kacheln = new Map();
    this.wunsch = [];
    this.grund = this.backeGrund();
    this.fern = [this.backeFern(this.farben.fern), this.backeFern('#e07a35')];
    this.vorn = this.backeVorn();
  }
  backeGrund() {
    const T = this.farben.tiefe;
    const a = leinwand(1920, 1080);
    a.g.fillStyle = T[3];
    a.g.fillRect(0, 0, 1920, 1080);
    [1050, 800, 560, 330].forEach((r, i) => {
      a.g.fillStyle = [T[3], T[2], T[1], T[0]][i];
      a.g.beginPath();
      a.g.ellipse(900, -60, r * 1.35, r, 0, 0, 7);
      a.g.fill();
    });
    // Dieselbe Fläche mit gestuftem Loch: Ausserhalb der Nähe verschwindet die Welt im Dunkeln
    const b = leinwand(1920, 1080);
    b.g.drawImage(a.c, 0, 0);
    b.g.globalCompositeOperation = 'destination-out';
    [
      [640, 0.12],
      [560, 0.3],
      [480, 0.5],
      [400, 1],
    ].forEach(([r, al]) => {
      b.g.fillStyle = `rgba(0,0,0,${al})`;
      b.g.beginPath();
      b.g.ellipse(960, 560, r * 1.12, r, 0, 0, 7);
      b.g.fill();
    });
    return { bild: a.c, loch: b.c };
  }
  backeFern(farbe) {
    const b = leinwand(2400, 1080);
    const z = rnd(this.ort.length * 77 + 5);
    const teile = UNTEN[this.ort];
    for (let i = 0; i < 15; i++) {
      const x = 80 + i * 160 + z() * 60;
      const h = 380 + z() * 460;
      const saat = i * 991 + 7;
      for (const v of [-2400, 0, 2400])
        if (x + v > -400 && x + v < 2800)
          an(b.g, x + v, 1090, 1, 0, () =>
            teile[i % teile.length](b.g, this.ort === 'riff' ? h * 0.75 : h, farbe, rnd(saat), 0.95),
          );
    }
    return b.c;
  }
  backeVorn() {
    const b = leinwand(1300, 900);
    const z = rnd(41);
    const t = UNTEN[this.ort];
    an(b.g, 560, 900, 1, 0, () => t[0](b.g, this.ort === 'riff' ? 330 : 430, '#07061a', z, 1.7));
    an(b.g, 800, 910, 1, 0, () => t[1 % t.length](b.g, this.ort === 'riff' ? 210 : 320, '#07061a', z, 1.6));
    return b.c;
  }
  kachel(cx, cy, hell) {
    const k = `${cx}|${cy}|${hell ? 1 : 0}`;
    let b = this.kacheln.get(k);
    if (b === undefined) {
      if (this.kacheln.size > 44) this.kacheln.delete(this.kacheln.keys().next().value);
      b = this.backe(cx, cy, hell);
    } else this.kacheln.delete(k);
    this.kacheln.set(k, b);
    return b;
  }
  backe(cx, cy, hell) {
    const { frei } = this.karte;
    const x0 = cx * KACHEL;
    const y0 = cy * KACHEL;
    const N = KACHEL / RASTER;
    const werte = new Float32Array((N + 1) * (N + 1));
    let min = 1e9;
    let max = -1e9;
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const v = frei(x0 + i * RASTER, y0 + j * RASTER);
        werte[j * (N + 1) + i] = v;
        if (v < min) min = v;
        if (v > max) max = v;
      }
    if (min > 420) return null; // nur Wasser
    const farbe = hell ? K : this.farben.fels;
    const b = leinwand(KACHEL, KACHEL);
    b.g.translate(-x0, -y0);
    if (max > -60) this.bewuchs(b.g, x0, y0, farbe, hell);
    b.g.translate(x0, y0);
    this.flaeche(b.g, werte, N, 0, farbe);
    this.flaeche(b.g, werte, N, -58, hell ? '#06051a' : this.farben === ORTE.graben ? '#060516' : '#0c0a26');
    return b.c;
  }
  /** Fläche, in der der Freiraum unter der Schwelle liegt */
  flaeche(g, werte, N, schwelle, farbe) {
    g.beginPath();
    const R = RASTER;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const q = j * (N + 1) + i;
        const v = [werte[q] - schwelle, werte[q + 1] - schwelle, werte[q + N + 2] - schwelle, werte[q + N + 1] - schwelle];
        if (v[0] < 0 && v[1] < 0 && v[2] < 0 && v[3] < 0) {
          let e = i;
          while (e + 1 < N && werte[j * (N + 1) + e + 2] < schwelle && werte[(j + 1) * (N + 1) + e + 2] < schwelle) e++;
          g.rect(i * R, j * R, (e - i + 1) * R, R);
          i = e;
          continue;
        }
        if (v[0] >= 0 && v[1] >= 0 && v[2] >= 0 && v[3] >= 0) continue;
        const E = [
          [i * R, j * R],
          [(i + 1) * R, j * R],
          [(i + 1) * R, (j + 1) * R],
          [i * R, (j + 1) * R],
        ];
        let erst = true;
        const zu = (x, y) => {
          if (erst) g.moveTo(x, y);
          else g.lineTo(x, y);
          erst = false;
        };
        for (let e = 0; e < 4; e++) {
          const n = (e + 1) % 4;
          if (v[e] < 0) zu(E[e][0], E[e][1]);
          if (v[e] < 0 !== v[n] < 0) {
            const t = v[e] / (v[e] - v[n]);
            zu(E[e][0] + (E[n][0] - E[e][0]) * t, E[e][1] + (E[n][1] - E[e][1]) * t);
          }
        }
        g.closePath();
      }
    g.fillStyle = farbe;
    g.fill();
  }
  /** Bewuchs steht an festen Spalten, damit er über Kachelgrenzen passt */
  bewuchs(g, x0, y0, farbe, hell) {
    const { frei } = this.karte;
    const B = 150;
    for (let s = Math.floor((x0 - 320) / B); s * B < x0 + KACHEL + 320; s++) {
      const z = rnd(s * 7349 + 11);
      const x = s * B + z() * 90;
      let vor = frei(x, y0 - 460);
      for (let y = y0 - 436; y < y0 + KACHEL + 460; y += 24) {
        const v = frei(x, y);
        const unten = vor >= 0 && v < 0;
        const oben = vor < 0 && v >= 0;
        if (unten || oben) {
          const q = rnd(Math.round(s * 131 + Math.round(y / 200) * 17));
          const liste = (unten ? UNTEN : OBEN)[this.ort];
          const platz = Math.abs(frei(x, y + (unten ? -260 : 260)));
          const h = (unten ? 120 + q() * 210 : 70 + q() * 130) * (platz < 200 ? 0.6 : 1);
          if (q() < (unten ? 0.8 : 0.5))
            an(g, x, y - (unten ? 8 : 16), [1, unten ? 1 : -1], 0, () =>
              liste[Math.floor(q() * liste.length)](g, h, farbe, q, 0.8, hell ? '#f79443' : this.farben.tiefe[2]),
            );
        }
        vor = v;
      }
    }
  }
  /** Bereitet pro Bild höchstens eine Kachel vor, damit nichts stockt */
  bereite(x, y, vx, vy, alle = false) {
    const cx = Math.floor((x - 960) / KACHEL);
    const cy = Math.floor((y - 560) / KACHEL);
    for (const hell of [false, true])
      for (let i = vx < 0 ? -1 : 0; i <= 2 + (vx > 0 ? 1 : 0); i++)
        for (let j = vy < 0 ? -1 : 0; j <= 1 + (vy > 0 ? 1 : 0); j++) {
          if (this.kacheln.has(`${cx + i}|${cy + j}|${hell ? 1 : 0}`)) continue;
          this.kachel(cx + i, cy + j, hell);
          if (!alle) return;
        }
  }
  zeichneFels(g, kx, ky, hell) {
    for (let cy = Math.floor(ky / KACHEL); cy * KACHEL < ky + 1080; cy++)
      for (let cx = Math.floor(kx / KACHEL); cx * KACHEL < kx + 1920; cx++) {
        const b = this.kachel(cx, cy, hell);
        if (b) g.drawImage(b, cx * KACHEL - kx, cy * KACHEL - ky);
      }
  }
  zeichneFern(g, kx, ky, hell) {
    const x = -((((kx * 0.45) % 2400) + 2400) % 2400);
    const y = Math.max(-60, Math.min(240, -(ky * 0.12) % 300));
    const b = this.fern[hell ? 1 : 0];
    g.drawImage(b, Math.round(x), Math.round(y));
    if (x < -480) g.drawImage(b, Math.round(x + 2400), Math.round(y));
  }
  zeichneVorn(g, kx, t) {
    const b = this.vorn;
    const teil = 4200;
    const x = 1920 - ((((kx * 1.7) % teil) + teil) % teil);
    if (x > -1300 && x < 1920) {
      g.save();
      g.transform(1, 0, Math.sin(t * 0.7) * 0.03, 1, x, 190);
      g.drawImage(b, 0, 0);
      g.restore();
    }
  }
}
/** Haus mit Spitzdach */
export function haus(g, x, b, w, h, f, wand, hell = '#fff0c4', warm = '#ff9d3f') {
  fuell(
    g,
    `M${x - w / 2} ${b}V${b - h}L${x - w / 2 - 16} ${b - h + 6}Q${x - w * 0.12} ${b - h - w * 0.35} ${x} ${b - h - w * 0.95}Q${x + w * 0.12} ${b - h - w * 0.35} ${x + w / 2 + 16} ${b - h + 6}L${x + w / 2} ${b - h}V${b}Z`,
    wand,
  );
  for (let j = 0; j < f; j++)
    for (const q of [-1, 1]) {
      const X = x + q * w * 0.22;
      const Y = b - h + 34 + j * 74;
      fuell(
        g,
        `M${X - 11} ${Y + 34}V${Y + 10}Q${X} ${Y - 8} ${X + 11} ${Y + 10}V${Y + 34}Z`,
        (j + q + Math.round(x)) % 3 ? hell : warm,
      );
    }
}
