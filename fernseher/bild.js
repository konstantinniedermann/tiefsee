// Zeichnet ein laufendes Level am Fernseher.

import { hauptsache, meter } from '../spiel/ansicht.js';
import { halbwinkel, kegelform, laterne as laternenort, leistung, reichweite } from '../spiel/boot.js';
import { inhaber, JOBS, muedeStufe, ortVon, platzOffen, stationVon, WUNDEN } from '../spiel/crew.js';
import { klemme, richtungswort } from '../spiel/hilfen.js';
import { KETTEN } from '../spiel/kette.js';
import { ziel } from '../spiel/lagen.js';
import { istPflege } from '../spiel/pflege.js';
import { karteVon, kurs } from '../spiel/spiel.js';
import { MASS, W as WERTE } from '../spiel/werte.js';
import { brache } from '../spiel/wohl.js';
import { bildnis } from '../zeichnen/figur.js';
import { scheren, strudel } from '../zeichnen/gross.js';
import { BLICK, krake, langerArm } from '../zeichnen/krake.js';
import { an, eck, F, fuell, kegel, kreis, leinwand, schild, schriftart, strich, text, viel } from '../zeichnen/stift.js';
import { BLASENBILD, symbol } from '../zeichnen/symbole.js';
import { haus, Welt } from '../zeichnen/welt.js';
import { augen, ding, qualle, riese, wesen } from '../zeichnen/wesen.js';
import { tiefenleiste } from './geschichte.js';

const K = F.schwarz;
const SCHILD = 'M0 -24Q20 -22 22 -14Q22 10 0 27Q-22 10 -22 -14Q-20 -22 0 -24Z';

/** Figuren für die Krake aufbereiten */
export function crewBild(G, t) {
  return Object.values(G.figuren).map((f) => {
    const dir = f.lauf ? Math.sign((f.lauf.punkte.at(-1)[0] ?? 0) - f.x) || 1 : (BLICK[f.platz] ?? 1);
    const st = stationVon(f.platz);
    const arbeitet = !f.lauf && !f.schlaf && (st === 'maschine' || f.job);
    return {
      hut: f.hut,
      stuecke: f.stuecke,
      x: f.x,
      y: f.y,
      s: 1,
      blick: dir,
      muede: muedeStufe(f),
      schlaf: f.schlaf || !f.da,
      geht: f.lauf ? t : 0,
      arm: arbeitet ? 0.1 + Math.sin(t * 7 + f.hut) * 0.35 : 0.12,
    };
  });
}

/** Pflege und Nähte, um die sich noch niemand kümmert: Zeichen und Ort */
const wartende = (G) =>
  JOBS.filter((p) => (WUNDEN.includes(p) || istPflege(p)) && platzOffen(G, p) && !inhaber(G, p)).map(
    (p) => /** @type {[string, number, number]} */ ([p.replace(/\d$/, ''), ...ortVon(G, p)]),
  );

/** Folgekette am Rand, ohne Text: Rot ist eingetroffen, dunkel droht noch, Türkis ist überstanden */
function kettenzeile(g, k, t) {
  const y = 272;
  strich(g, `M62 ${y}H206`, 10, K);
  KETTEN[k.art].bild.forEach((name, i) => {
    const x = 62 + i * 72;
    const da = i <= k.stufe;
    const jetzt = i === k.stufe && !k.ende;
    kreis(g, x, y, 33 + (jetzt ? Math.sin(t * 5) * 2 : 0), K);
    kreis(g, x, y, 26, k.ende ? F.greif : da ? F.gefahr : F.tiefe[2]);
    symbol(g, k.ende ? 'gut' : name, x, y, 1.05, k.ende || da ? K : '#7c7ad0');
  });
}

export class LevelBild {
  constructor() {
    this.zug = [0, 0];
    /** @type {CanvasGradient|null} */
    this.schein = null;
    this.effekte = [];
    this.blasen = Array.from({ length: 46 }, () => ({
      x: Math.random() * 1920,
      y: Math.random() * 1080,
      r: 1.5 + Math.random() * 3,
      v: 8 + Math.random() * 16,
    }));
    this.teile = 1;
    /** Wie weit die Anzeigen schon im Bild sind */
    this.da = 1;
    /** Wie fest die Scheren zu sind */
    this.griff = 0;
    /** @type {{c: HTMLCanvasElement, g: CanvasRenderingContext2D}|null} */
    this.ebene = null;
    this.herz = 0;
    this.meldung = { s: 0, text: '', art: '' };
  }
  setze(nr) {
    const karte = karteVon(nr);
    if (this.welt?.karte === karte) return;
    this.welt = new Welt(karte);
    this.karte = karte;
    // Boden unter Leuchtfeuern und Häfen
    const boden = (x, y) => {
      let b = y;
      while (karte.frei(x, b) > 0 && b < y + 2000) b += 12;
      return b + 14;
    };
    this.feuer = karte.D.feuer.map((k) => ({ k, x: karte.knoten[k][0], y: boden(...karte.knoten[k].slice(0, 2)) }));
    const [ax, ay] = karte.knoten[karte.D.weg[0]];
    const [zx, zy] = karte.knoten[karte.D.weg.at(-1)];
    this.haefen = [[ax, ay], ...(nr < 4 ? [[zx, zy]] : [])].map(([x, y]) => {
      const h = [-420, -260, 250, 390, 520].map((d, i) => ({
        x: x + d,
        b: boden(x + d, y),
        w: 90 + (i % 3) * 14,
        h: 150 + ((i * 67) % 130),
      }));
      // Im Hafen brennt Licht, darum sieht man den Grund. Am Hang steht jedes Haus auf einem Absatz, sonst schwebt eine Ecke.
      const grund = Array.from({ length: 111 }, (_, i) => {
        const q = x - 500 + i * 10;
        const unter = h.filter((s) => Math.abs(q - s.x) < s.w / 2 + 26).map((s) => s.b - 4);
        return [q, Math.min(boden(q, y) - 10, ...unter)];
      });
      return { x, y, h, grund };
    });
    this.welt.bereite(ax, ay, 1, 1, true);
  }
  ereignis(e) {
    const E = (o) => this.effekte.push({ t: 0, ...o });
    if (e.typ === 'ping') E({ art: 'ping', x: e.x, y: e.y, d: 1.7 });
    if (e.typ === 'stoss') E({ art: 'stoss', w: e.w, d: 0.9 });
    if (e.typ === 'treffer' || e.typ === 'bums' || e.typ === 'panzer')
      E({ art: 'treffer', x: e.x, y: e.y, d: 0.6, farbe: e.typ === 'treffer' ? F.gefahr : F.creme });
    if (e.typ === 'fund' || e.typ === 'ranke') E({ art: 'fund', x: e.x, y: e.y, d: 0.9 });
    if (e.typ === 'tintenwolke') E({ art: 'tinte', x: e.x, y: e.y, d: 2.4 });
    if (e.typ === 'brocken') E({ art: 'splitter', x: e.x, y: e.y, d: 1.3 });
    if (e.typ === 'angriff') E({ art: 'warn', x: e.x, y: e.y, d: 2 });
    if (e.typ === 'leuchtfeuer') E({ art: 'feuer', k: e.k, d: 2.5 });
    if (e.typ === 'heiss') E({ art: 'dampf', d: 1.6 });
  }

  /** @param {CanvasRenderingContext2D} g @param {number} rest Sekunden seit dem letzten Rechenschritt */
  zeichne(g, G, t, dt, rest = 0) {
    const b = G.boot;
    const welt = this.welt;
    const f = welt.farben;
    const still = G.pausiert || G.aufstieg;
    const vor = still ? 0 : rest;
    const bx = b.x + (b.vx + b.sx) * vor;
    const by = b.y + (b.vy + b.sy) * vor + Math.sin(t * 1.4) * 5;
    const k = Math.min(1, dt / 0.3);
    this.zug[0] += (b.vx / 105 - this.zug[0]) * k;
    this.zug[1] += (b.vy / 105 - this.zug[1]) * k;
    const kx = Math.round(bx - 960 + this.zug[0] * 40);
    const ky = Math.round(b.y + (b.vy + b.sy) * vor - 560 + this.zug[1] * 24);
    const sx = bx - kx;
    const sy = by - ky;
    welt.bereite(bx, by, b.vx, b.vy);
    const ort = (o) => [o.x + (still ? 0 : (o.vx ?? 0) * rest) - kx, o.y + (still ? 0 : (o.vy ?? 0) * rest) - ky];
    const drin = (x, y, r) => x > -r && x < 1920 + r && y > -r && y < 1080 + r;
    const W = G.wesen.map((w) => ({ w, p: ort(w) })).filter(({ p }) => drin(p[0], p[1], 760));
    const D = G.funde.map((q) => ({ q, p: ort(q) })).filter(({ p }) => drin(p[0], p[1], 220));

    // Dunkle Welt
    g.drawImage(welt.grund.bild, 0, 0);
    welt.zeichneFern(g, kx, ky, false);
    for (const { w, p } of W) if (w.typ === 'riese') riese(g, p[0], p[1], w.wach, t, f.fels, G.gold);
    welt.zeichneFels(g, kx, ky, false);
    if (G.strudel) strudel(g, G.strudel.x - kx, G.strudel.y - ky, G.strudel.n, t);
    for (const { q, p } of D) if (q.art !== 'brocken') ding(g, q, p[0], p[1], t, false);
    for (const { w, p } of W) if (w.typ !== 'qualle' && w.typ !== 'riese' && !w.eigen) wesen(g, w, p[0], p[1], false, f.fels, t);
    g.drawImage(welt.grund.loch, 0, 0);
    // Was den Weg versperrt, steht vor dem Dunkel
    for (const { q, p } of D) if (q.art === 'brocken') ding(g, q, p[0], p[1], t, false);
    for (const { w, p } of W) if (w.eigen) wesen(g, w, p[0], p[1], false, w.typ === 'schwarm' ? F.tiefe[0] : F.kante, t);
    if (G.schatten) {
      // Etwas Riesiges zieht hinter der Krake vorbei
      const w = { typ: 'gross', blick: 1, zust: 'frei', saat: 3, t };
      an(g, -1300 + G.schatten.x * 4500, 430 + Math.sin(t * 0.6) * 30, 2.6, 0, () => {
        wesen(g, w, 0, 0, false, '#0b0a26', t);
        augen(g, w, 0, 0, t);
      });
    }
    this.leuchtendes(g, G, W, kx, ky, t);

    // Lichtkegel: helle Fassung der Welt auf eigener Ebene, zur Seite und nach vorn weich ausgeblendet
    const li = laternenort(G);
    const lx = li.x + bx - b.x - kx;
    const ly = li.y + by - b.y - ky;
    const kraft = leistung(G, 'licht');
    this.kegelwelt(g, G, { W, D, kx, ky, lx, ly, t });
    for (const { w, p } of W) {
      if (w.typ === 'qualle') qualle(g, p[0], p[1], 0.62 + (w.saat % 4) * 0.09, t, w.saat);
      else augen(g, w, p[0], p[1], t);
    }
    if (G.gold > 0) this.gold(g, G, W, t);
    if (G.flucht) this.front(g, G, kx, ky, t);
    this.plankton(g, b, dt);

    // Krake
    const schein = (this.schein ??= (() => {
      const q = g.createRadialGradient(0, 0, 200, 0, 0, 620);
      q.addColorStop(0, 'rgba(255,138,58,.26)');
      q.addColorStop(1, 'rgba(255,138,58,0)');
      return q;
    })());
    an(g, sx, sy, [MASS, MASS * 0.85], 0, () => {
      g.fillStyle = schein;
      g.fillRect(-620, -620, 1240, 1240);
    });
    const z = G.zielen;
    G.arme.forEach((a, i) => {
      if (a.phase === 'ruhe') return;
      const u = a.phase === 'strecken' ? klemme(a.t / 0.8, 0.15, 1) : a.phase === 'holen' ? klemme(1 - a.t / 0.9, 0.15, 1) : 1;
      const x0 = sx + (i ? -70 : 50);
      langerArm(g, x0, sy + 170, a.x - kx, a.y - ky, u, a.phase === 'strecken' ? 0 : 1);
      if (a.phase === 'holen' && a.id)
        ding(g, { art: 'perle' }, x0 + (a.x - kx - x0) * u, sy + 170 + (a.y - ky - sy - 170) * u, t, true);
    });
    this.herz += dt * (1.1 + G.strom.druck * 1.6 + (G.gefahr ? 0.7 : 0));
    const schlag = this.herz % 1;
    an(g, sx, sy, MASS, Math.sin(t * 1.1) * 0.012 + this.zug[0] * 0.02, () =>
      krake(g, {
        t,
        gross: G.gross,
        ausbau: G.ausbau,
        zug: [klemme(this.zug[0], -1, 1), klemme(this.zug[1], -1, 1)],
        blick: [klemme(this.zug[0] * 1.4, -1, 1), klemme(this.zug[1] * 1.4, -1, 1)],
        lampe: [(lx - sx) / MASS, (ly - sy) / MASS],
        hell: kraft > 0.15 ? 1 : 0,
        puls: 1 + 0.09 * Math.max(0, Math.sin(schlag * Math.PI * 4)) * (schlag < 0.5 ? 1 : 0),
        druck: G.strom.druck,
        crew: crewBild(G, t),
        wasser: G.wasser,
        lecks: G.lecks,
        huelle: G.huelle,
        armFrei: G.arme.map((a) => a.phase === 'ruhe'),
        markiert: G.auftrag?.offen ? Object.keys(G.auftrag.offen) : G.auftrag?.st ? [G.auftrag.st] : [],
        mass: MASS,
        laden: G.stoss.laden,
        wunden: G.wunden.map((w, i) => (G.lecks[i] ? null : w)),
        viecher: G.pflege.viecher,
        flecken: G.jobs.deck ? 0.4 + brache(G, 'deck') * 0.6 : 0,
        bewuchs: G.jobs.algen ? 0.3 + brache(G, 'algen') * 0.7 : 0,
        offen: wartende(G),
      }),
    );
    // Die Scheren greifen von vorn um die Krake
    for (const { w, p } of W) {
      if (w.typ !== 'krebs') continue;
      const soll = w.zust === 'flucht' || (p[1] > sy + 480 && !G.auftrag) ? 0 : w.auf ? 0.45 : 1;
      this.griff += (soll - this.griff) * Math.min(1, dt * 5);
      scheren(g, p[0], p[1], sx, sy, this.griff, t);
    }
    // Zielkreuz, solange jemand am Arm steht
    if (!G.szene && Object.values(G.figuren).some((q) => q.platz?.startsWith('arm') && !q.lauf)) {
      const px = sx + Math.cos(z.w) * Math.min(z.d, 760);
      const py = sy + Math.sin(z.w) * Math.min(z.d, 760);
      g.beginPath();
      g.arc(px, py, 26, 0, 7);
      g.moveTo(px - 38, py);
      g.lineTo(px - 14, py);
      g.moveTo(px + 38, py);
      g.lineTo(px + 14, py);
      g.strokeStyle = K;
      g.lineWidth = 11;
      g.stroke();
      g.strokeStyle = G.stoss.laden > 0 ? F.gold : F.greif;
      g.lineWidth = 5;
      g.stroke();
    }
    this.wirkungen(g, G, kx, ky, sx, sy, dt);
    welt.zeichneVorn(g, kx, t);
    if (G.auftrag?.ring) {
      const [rx, ry] = [G.auftrag.ring.x - kx, G.auftrag.ring.y - ky];
      for (const [r, a] of [
        [330, 1],
        [300 + Math.sin(t * 3) * 14, 0.5],
      ]) {
        g.globalAlpha = a;
        g.beginPath();
        g.arc(rx, ry, r, 0, 7);
        g.strokeStyle = F.schlaf;
        g.lineWidth = 9;
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    // Im Buch ist das Level nur ein Bild. Danach schieben sich die Anzeigen von aussen herein.
    this.da = G.szene ? 0 : Math.min(1, this.da + dt / 1.2);
    if (G.szene) return;
    const { haupt, blase } = hauptsache(G);
    if (!G.halt) this.ansagen(g, G, blase, sx, sy, t);
    const weg = (1 - this.da) ** 3;
    if (!weg) return this.anzeige(g, G, haupt, t, dt);
    an(g, 960, 540, 1 + weg * 0.35, 0, () => an(g, -960, -540, 1, 0, () => this.anzeige(g, G, haupt, t, dt)));
  }

  kegelwelt(ziel, G, { W, D, kx, ky, lx, ly, t }) {
    const welt = this.welt;
    const w0 = G.licht.w;
    const { x, y, halb, lang: weit } = kegelform(w0, halbwinkel(G), reichweite(G));
    const li = laternenort(G);
    const x0 = lx + x + G.boot.x - li.x;
    const y0 = ly + y + G.boot.y - li.y;
    const e = (this.ebene ??= leinwand(1920, 1080));
    const g = e.g;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, 1920, 1080);
    g.save();
    kegel(g, x0, y0, w0, halb, weit);
    g.clip();
    g.fillStyle = F.licht[3];
    g.fillRect(0, 0, 1920, 1080);
    [0.84, 0.58, 0.34].forEach((r, i) => {
      kegel(g, lx, ly, w0, 1.4, weit * r);
      g.fillStyle = F.licht[2 - i];
      g.fill();
    });
    welt.zeichneFern(g, kx, ky, true);
    for (const { w, p } of W) if (w.typ === 'riese') riese(g, p[0], p[1], Math.max(0.12, w.wach), t, K, G.gold);
    welt.zeichneFels(g, kx, ky, true);
    for (const { q, p } of D) ding(g, q, p[0], p[1], t, true);
    for (const { w, p } of W) if (w.typ !== 'qualle' && w.typ !== 'riese') wesen(g, w, p[0], p[1], true, K, t);
    if (G.algen > 0.3) {
      g.fillStyle = `rgba(70,96,40,${G.algen * 0.35})`;
      g.fillRect(0, 0, 1920, 1080);
    }
    g.restore();
    // Auslauf: innen voll, im äusseren Fünftel weich, dazu ein kurzer Auslauf nach vorn
    g.globalCompositeOperation = 'destination-in';
    const anteil = halb / Math.PI;
    const rand = anteil * WERTE.licht.rand;
    const seite = g.createConicGradient(w0 - Math.PI, x0, y0);
    const stufen = /** @type {[number, number][]} */ ([
      [0.5 - anteil / 2, 0],
      [0.5 - anteil / 2 + rand / 4, 0.4],
      [0.5 - anteil / 2 + rand / 2, 1],
      [0.5 + anteil / 2 - rand / 2, 1],
      [0.5 + anteil / 2 - rand / 4, 0.4],
      [0.5 + anteil / 2, 0],
    ]);
    for (const [s, a] of stufen) seite.addColorStop(s, `rgba(0,0,0,${a})`);
    g.fillStyle = seite;
    g.fillRect(0, 0, 1920, 1080);
    const vorn = g.createRadialGradient(x0, y0, weit * 0.86, x0, y0, weit);
    vorn.addColorStop(0, '#000');
    vorn.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = vorn;
    g.fillRect(0, 0, 1920, 1080);
    ziel.drawImage(e.c, 0, 0, 1920, 1080);
  }
  leuchtendes(g, G, W, kx, ky, t) {
    for (const h of this.haefen) {
      if (Math.abs(h.x - kx - 960) > 1900 || Math.abs(h.y - ky - 540) > 1300) continue;
      g.save();
      const q = g.createRadialGradient(h.x - kx, h.y - ky + 200, 60, h.x - kx, h.y - ky + 200, 760);
      q.addColorStop(0, 'rgba(255,169,78,.5)');
      q.addColorStop(1, 'rgba(255,169,78,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 1920, 1080);
      const P = h.grund.map(([x, y]) => [x - kx, y - ky]);
      fuell(
        g,
        new Path2D(
          viel([
            [P[0][0] - 620, P[0][1] + 900],
            [P[0][0] - 90, P[0][1] + 50],
            ...P,
            [P.at(-1)[0] + 90, P.at(-1)[1] + 50],
            [P.at(-1)[0] + 620, P.at(-1)[1] + 900],
          ]),
        ),
        K,
      );
      for (const s of h.h) haus(g, s.x - kx, s.b - ky, s.w, s.h, Math.max(1, Math.floor(s.h / 90)), K);
      g.restore();
    }
    for (const q of this.feuer) {
      const x = q.x - kx;
      const y = q.y - ky;
      if (x < -300 || x > 2220 || y < -300 || y > 1700) continue;
      const an1 = G.feuer.includes(q.k);
      const r = an1 ? 150 + Math.sin(t * 2) * 10 : 54;
      for (const [m, a] of [
        [1, 0.16],
        [0.66, 0.2],
      ]) {
        g.globalAlpha = a;
        kreis(g, x, y - 262, r * m, F.gold);
      }
      g.globalAlpha = 1;
      fuell(g, `M${x - 34} ${y}L${x - 18} ${y - 210}H${x + 18}L${x + 34} ${y}Z`, K);
      strich(g, `M${x - 40} ${y - 212}H${x + 40}`, 12, K);
      fuell(g, viel(eck(x, y - 262, 44, 8, Math.PI / 8)), K);
      fuell(g, viel(eck(x, y - 262, 31, 8, Math.PI / 8)), an1 ? F.gold : '#5a4a7a');
      if (an1) fuell(g, viel(eck(x, y - 262, 17, 8, Math.PI / 8)), '#fff8d8');
      fuell(g, `M${x - 48} ${y - 300}L${x} ${y - 372}L${x + 48} ${y - 300}Z`, K);
    }
  }
  gold(g, G, W, t) {
    const r = W.find(({ w }) => w.typ === 'riese');
    if (!r) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const w = (i / 14) * Math.PI * 2 + t * 0.05;
      g.globalAlpha = G.gold * 0.16;
      kegel(g, r.p[0], r.p[1], w, 0.11, 2200);
      g.fillStyle = '#ffb653';
      g.fill();
    }
    g.restore();
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = G.gold * 0.8;
    g.fillStyle = '#e8842c';
    g.fillRect(0, 0, 1920, 1080);
    g.restore();
  }
  /** Was von hinten kommt: reissender Kelp oder kippendes Wrack */
  front(g, G, kx, ky, t) {
    const p = this.karte.wegPunkt(Math.max(0, G.flucht.front - 520));
    const x = p.x - kx;
    const y = p.y - ky;
    if (x < -1100 || x > 3000 || y < -1100 || y > 2200) return;
    fuell(g, new Path2D(viel(eck(x, y, 640 + Math.sin(t * 5) * 14, 22, t * 0.4, 0.84))), '#07061a');
    for (let i = 0; i < 9; i++) {
      const w = i * 0.7 + t * (0.3 + (i % 3) * 0.12);
      an(g, x + Math.cos(w) * 560, y + Math.sin(w) * 560, 1, w * 2.2, () =>
        G.flucht.art === 'kelp'
          ? strich(g, 'M-150 0Q-50 -60 40 0T190 -20M-40 -26q20 -50 60 -40M60 6q20 40 60 34', 20, '#07061a')
          : fuell(g, 'M-170 -16L150 -26L190 0L140 22L-160 18Z', '#07061a'),
      );
    }
  }
  plankton(g, b, dt) {
    g.fillStyle = 'rgba(190,215,255,.3)';
    const n = Math.round(this.blasen.length * this.teile);
    for (let i = 0; i < n; i++) {
      const p = this.blasen[i];
      p.x -= (b.vx * 0.75 + b.sx) * dt;
      p.y -= (b.vy * 0.75 + p.v) * dt;
      if (p.x < -10) p.x += 1940;
      if (p.x > 1930) p.x -= 1940;
      if (p.y < -10) p.y += 1100;
      if (p.y > 1090) p.y -= 1100;
      g.fillRect(p.x, p.y, p.r, p.r);
    }
  }
  wirkungen(g, G, kx, ky, sx, sy, dt) {
    this.effekte = this.effekte.filter((e) => (e.t += dt) < e.d);
    for (const e of this.effekte) {
      const u = e.t / e.d;
      if (e.art === 'ping') {
        for (let i = 0; i < 3; i++) {
          const r = u * 1500 - i * 90;
          if (r < 60) continue;
          g.globalAlpha = (1 - u) * (0.7 - i * 0.2);
          g.beginPath();
          g.arc(sx, sy, r, 0, 7);
          g.strokeStyle = F.schlaf;
          g.lineWidth = 6;
          g.stroke();
        }
      } else if (e.art === 'stoss') {
        for (let i = 0; i < 5; i++) {
          const r = 200 + u * 1100 - i * 75;
          if (r < 160) continue;
          g.globalAlpha = (1 - u) * (1 - i * 0.16);
          g.beginPath();
          g.arc(sx, sy, r, e.w - 0.5, e.w + 0.5);
          g.strokeStyle = F.gold;
          g.lineWidth = 13;
          g.lineCap = 'round';
          g.stroke();
        }
      } else if (e.art === 'treffer') {
        const x = (e.x ?? sx + kx) - kx;
        const y = (e.y ?? sy + ky) - ky;
        g.globalAlpha = 1 - u;
        fuell(g, new Path2D(viel(eck(x, y, 50 + u * 120, 9, u, 0.5))), K);
        fuell(g, new Path2D(viel(eck(x, y, 32 + u * 90, 9, u, 0.5))), e.farbe);
      } else if (e.art === 'fund') {
        g.globalAlpha = 1 - u;
        for (let i = 0; i < 8; i++)
          kreis(g, e.x - kx + Math.cos(i * 0.78) * u * 130, e.y - ky + Math.sin(i * 0.78) * u * 130, 9 * (1 - u) + 2, F.greif);
      } else if (e.art === 'splitter') {
        for (let i = 0; i < 11; i++) {
          const w = i * 0.57 + 0.3;
          const r = 60 + u * (190 + (i % 4) * 70);
          g.globalAlpha = 1 - u * u;
          fuell(
            g,
            new Path2D(
              viel(
                eck(e.x - kx + Math.cos(w) * r, e.y - ky + Math.sin(w) * r + u * u * 260, 34 - (i % 3) * 8, 5, w + u * 4, 0.8),
              ),
            ),
            i % 3 ? K : F.greif,
          );
        }
      } else if (e.art === 'tinte') {
        // Wolke zwischen Krake und Angreifer
        const [x, y] = [e.x - kx, e.y - ky];
        const [mx, my] = [sx + (x - sx) * 0.55, sy + (y - sy) * 0.55];
        g.globalAlpha = Math.min(1, u * 8) * (1 - u * u);
        for (let i = 0; i < 12; i++) {
          const w = i * 2.4;
          const r = (30 + i * 13) * (0.4 + u * 1.1);
          kreis(g, mx + Math.cos(w) * r, my + Math.sin(w) * r * 0.8, 74 - i * 2 + u * 50, i % 4 ? '#150f33' : '#2a1f5c');
        }
      } else if (e.art === 'warn') {
        // Vorankündigung: Zeichen am Bildrand oder beim Wesen
        const x = klemme(e.x - kx, 110, 1810);
        const y = klemme(e.y - ky - 210, 210, 940);
        g.globalAlpha = Math.sin(e.t * 9) > -0.3 ? 1 : 0.35;
        fuell(g, viel(eck(x, y, 62, 3)), K);
        fuell(g, viel(eck(x, y, 46, 3)), F.gefahr);
        strich(g, `M${x} ${y - 20}V${y + 3}M${x} ${y + 15}v1`, 9, K);
      } else if (e.art === 'feuer') {
        const q = this.feuer.find((v) => v.k === e.k);
        if (q) {
          g.globalAlpha = (1 - u) * 0.6;
          g.beginPath();
          g.arc(q.x - kx, q.y - ky - 262, 60 + u * 700, 0, 7);
          g.strokeStyle = F.gold;
          g.lineWidth = 10;
          g.stroke();
        }
      } else if (e.art === 'dampf') {
        g.globalAlpha = (1 - u) * 0.6;
        for (let i = 0; i < 6; i++) kreis(g, sx - 140 + i * 14 - 40 * u, sy + 40 - u * 130 - i * 8, 12 + u * 26, F.creme);
      }
      g.globalAlpha = 1;
    }
  }
  /** Eine Sprechblase neben der Krake, mit Bildnis und Symbol */
  ansagen(g, G, blase, sx, sy, t) {
    if (blase) {
      const b = blase;
      const f = G.figuren[b.id];
      const s = f.x < 0 ? -1 : 1;
      const w = b.w ?? 0;
      const wort =
        b.w === null
          ? b.text
          : b.s === 'frei'
            ? `${richtungswort(w)} ist frei`
            : b.s === 'ziel'
              ? `Wir müssen nach ${richtungswort(w)
                  .toLowerCase()
                  .replace(/(rechts|links) (.*)/, '$2 $1')}`
              : b.s === 'fund'
                ? `${richtungswort(w)} liegt etwas`
                : 'Dorthin!';
      g.font = schriftart(50);
      const breit = Math.min(620, g.measureText(wort).width) + 178;
      const x = klemme(s < 0 ? sx - 330 - breit : sx + 330, 20, 1900 - breit);
      const y = sy - 250;
      g.globalAlpha = klemme((b.bis - G.zeit) * 3, 0, 1);
      strich(g, `M${s < 0 ? x + breit - 20 : x + 20} ${y + 40}L${sx + f.x * MASS} ${sy + (f.y - 110) * MASS}`, 5, F.creme);
      fuell(g, schild(x, y, breit, 82), F.creme);
      bildnis(g, f.hut, x + 44, y + 41, 28, f.stuecke);
      symbol(g, BLASENBILD[b.s], x + 106, y + 41, 1.35, K, b.w ?? 0);
      text(g, wort, x + 140, y + 58, 50, { farbe: K, mitte: 'left', breit: 620 });
      g.globalAlpha = 1;
    }
    const r = G.ruf;
    if (r && G.zeit - r.t < 3 && r.typ !== 'ziel' && (r.von === null || r.typ === 'dahin' || r.von === blase?.id)) {
      const d = 430 + Math.sin(t * 7) * 14;
      an(g, sx + Math.cos(r.w) * d, sy + Math.sin(r.w) * d, 3.4, r.w, () => {
        strich(g, 'M-14 -5H2V-13L16 0L2 13V5H-14Z', 5, K);
        fuell(g, 'M-14 -5H2V-13L16 0L2 13V5H-14Z', r.typ === 'fund' ? F.greif : F.gold);
      });
    }
  }

  /** Klein und immer da: wohin es geht */
  wohin(g, G, t) {
    if (G.halt || G.aufstieg || G.flucht || G.auftrag?.was === 'probieren') return;
    const z = ziel(G, this.karte);
    const ring = G.auftrag?.was === 'steuer' && !G.auftrag.danach ? 1 + Math.sin(t * 5) * 0.12 : 1;
    text(g, z.name, 1790, 190, 50, { rand: 12, mitte: 'right', farbe: F.gold });
    kreis(g, 1838, 174, 34, K);
    an(g, 1838, 174, 1.7 * ring, kurs(G, this.karte, z), () => fuell(g, 'M-14 -5H2V-13L16 0L2 13V5H-14Z', F.gold));
  }

  anzeige(g, G, haupt, t, dt) {
    this.wohin(g, G, t);
    const voll = G.huelle * 5;
    // Was noch nie gezählt hat, steht nicht im Weg
    const neu = G.level === 1 && G.einfuehrung;
    if (!neu || G.huelle < 0.999 || G.statistik.schaden > 0 || G.feuer.length > 1)
      for (let i = 0; i < 5; i++)
        an(g, 80 + i * 62, 82, 1.22, 0, () => {
          const rest = klemme(voll - i, 0, 1);
          strich(g, SCHILD, 9, K);
          fuell(g, SCHILD, F.tiefe[3]);
          if (rest > 0.02) {
            g.save();
            g.beginPath();
            g.rect(-30, 27 - 51 * rest, 60, 52);
            g.clip();
            fuell(g, SCHILD, voll < 1.5 && Math.sin(t * 8) > 0 ? F.creme : F.leben);
            g.restore();
          }
        });
    if (!neu || G.material > 0) {
      fuell(g, viel(eck(78, 172, 27, 4)), K);
      fuell(g, viel(eck(78, 172, 17, 4)), F.greif);
      text(g, String(Math.floor(G.material + 0.02)), 116, 190, 56, { rand: 13, mitte: 'left' });
    }
    if (G.kette) kettenzeile(g, G.kette, t);
    text(g, `${meter(G)} m`, 1870, 108, 74, { rand: 16, mitte: 'right' });
    if (!neu || G.feuer.length) tiefenleiste(g, meter(G), t, G.gold > 0);
    const a = G.aufstieg;
    // Überschrift: nur, wenn sie gerade die Hauptsache ist
    const m = a ? { text: haupt?.text, art: 'gefahr' } : haupt?.art === 'meldung' ? G.meldung : null;
    const M = this.meldung;
    if (m && m.text !== M.text && M.s < 0.05) Object.assign(M, { text: m.text, art: m.art });
    M.s = klemme(M.s + (m && m.text === M.text ? dt * 7 : -dt * 7), 0, 1);
    if (M.s > 0.02)
      an(g, 960, 124, M.s, 0, () =>
        text(g, M.text, 0, 0, 104, {
          rand: 18,
          breit: 1130,
          farbe: M.art === 'gefahr' ? F.creme : M.art === 'gut' ? '#a5f0e2' : F.creme,
        }),
      );
    if (a) {
      fuell(g, schild(460, 880, 1000, 110), K);
      fuell(g, schild(480, 900, Math.max(10, 960 * Math.min(1, a.zuege / a.noetig)), 70, 3), F.leben);
      text(g, String(Math.ceil(a.t)), 960, 800, 170, { rand: 22 });
    } else if (['auftrag', 'begegnung', 'anstoss'].includes(haupt?.art)) {
      const q =
        haupt.art === 'auftrag' ? G.auftrag : haupt.art === 'anstoss' ? G.anstoss : { ...G.begegnung, st: G.begegnung.sym };
      g.font = schriftart(56);
      const erste = Math.min(1300, g.measureText(q.text).width);
      g.font = schriftart(48);
      const b = Math.max(erste, q.wozu ? Math.min(1300, g.measureText(q.wozu).width) : 0) + 150;
      const h = q.wozu ? 152 : 88;
      const y = 1050 - h;
      fuell(g, schild(960 - b / 2, y, b, h), K);
      strich(g, schild(960 - b / 2, y, b, h), 4, F.gold);
      if (q.wozu) text(g, q.wozu, 960 - b / 2 + 108, y + 124, 48, { farbe: F.gold, mitte: 'left', breit: 1300 });
      if (q.was === 'ziel') ding(g, { art: 'boje' }, 960 - b / 2 - 80, y + 40, t, true);
      symbol(g, q.st ?? (q.schritt ? 'fund' : 'tausch'), 960 - b / 2 + 58, y + 44, 1.7, F.gold);
      text(g, q.text, 960 - b / 2 + 108, y + 63, 56, { farbe: F.creme, mitte: 'left', breit: 1300 });
      if (q.fortschritt !== undefined) {
        const unter = y + h - (q.wozu ? 14 : 8);
        fuell(g, schild(960 - b / 2 + 30, unter, b - 60, 12, 1), F.tiefe[1]);
        if (q.fortschritt > 0) fuell(g, schild(960 - b / 2 + 30, unter, (b - 60) * q.fortschritt, 12, 1), F.greif);
      }
    }
  }
}
