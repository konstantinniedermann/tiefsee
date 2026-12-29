// Zeichenfläche des Handys: feste Breite 390, Höhe je nach Gerät. Knöpfe melden ihre Trefferfläche beim Zeichnen an.
import { an, F, fuell, schild, strich, text } from '../zeichnen/stift.js';
import { symbol } from '../zeichnen/symbole.js';
import { ausschlag, wackle } from './hilfe.js';

/** Seitenkante erhabener Knöpfe */
const KANTE = { [F.gold]: '#b06a2a', [F.creme]: '#b9a684' };

export const B = 390;
export class Blatt {
  constructor(leinwand) {
    this.c = leinwand;
    this.g = /** @type {CanvasRenderingContext2D} */ (leinwand.getContext('2d', { alpha: false }));
    this.h = 700;
    /** @type {any[]} */
    this.flaechen = [];
    this.finger = new Map();
    this.passe();
    addEventListener('resize', () => this.passe());
    const ort = (e) => {
      const r = this.c.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * B, ((e.clientY - r.top) / r.height) * this.h];
    };
    leinwand.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const [x, y] = ort(e);
      this.beiTipp?.();
      const f = this.flaechen.findLast((q) => x >= q.x && x <= q.x + q.b && y >= q.y && y <= q.y + q.h);
      if (!f) return;
      try {
        leinwand.setPointerCapture(e.pointerId);
      } catch {
        // Zeiger schon wieder weg
      }
      this.finger.set(e.pointerId, { f, x, y, x0: x, y0: y, weit: 0 });
      f.ab?.(x, y);
    });
    leinwand.addEventListener('pointermove', (e) => {
      const q = this.finger.get(e.pointerId);
      if (!q) return;
      const [x, y] = ort(e);
      q.f.zieh?.(x, y, x - q.x, y - q.y);
      q.x = x;
      q.y = y;
      q.weit = Math.max(q.weit, Math.hypot(x - q.x0, y - q.y0));
    });
    const auf = (e) => {
      const q = this.finger.get(e.pointerId);
      if (!q) return;
      this.finger.delete(e.pointerId);
      const drin = q.x >= q.f.x - 12 && q.x <= q.f.x + q.f.b + 12 && q.y >= q.f.y - 12 && q.y <= q.f.y + q.f.h + 12;
      // Unterbricht das Gerät die Berührung, zählt das weder als Handgriff noch als Fehlversuch
      if (e.type !== 'pointerup') return q.f.abbruch?.();
      q.f.auf?.(q.x, q.y, q);
      if (drin) q.f.tipp?.();
    };
    leinwand.addEventListener('pointerup', auf);
    leinwand.addEventListener('pointercancel', auf);
    leinwand.addEventListener('contextmenu', (e) => e.preventDefault());
    this.beiTipp = null;
  }
  /** Der Platz ist weg: Was die Finger noch halten, gilt nicht mehr */
  loslassen() {
    const alle = [...this.finger.values()];
    this.finger.clear();
    for (const q of alle) q.f.abbruch?.();
  }
  passe() {
    const W = innerWidth;
    const H = innerHeight;
    const b = Math.min(W, H * 0.68);
    const dpr = Math.min(3, devicePixelRatio || 1);
    this.h = Math.max(520, (H / b) * B);
    this.c.style.width = `${b}px`;
    this.c.style.height = `${H}px`;
    this.c.width = Math.round(b * dpr);
    this.c.height = Math.round(H * dpr);
    this.mass = this.c.width / B;
    this.massY = this.c.height / this.h;
  }
  beginne() {
    this.flaechen = [];
    this.g.setTransform(this.mass, 0, 0, this.massY, 0, 0);
  }
  flaeche(x, y, b, h, tu) {
    this.flaechen.push({ x, y, b, h, ...tu });
  }
  /** Der Finger, der dieses Element gerade hält */
  zug(id) {
    return [...this.finger.values()].find((q) => q.f.id === id);
  }
  gedrueckt(id) {
    return [...this.finger.values()].some((q) => q.f.id === id);
  }
  /** Erhabene Taste: heisst antippen. Sie sinkt beim Drücken ein und wackelt, wenn sie gerade nicht geht. */
  taste(id, x0, y, b, h, aktiv, tu, inhalt, farbe = F.gold, fuellung = 0) {
    const g = this.g;
    const x = x0 + ausschlag(id);
    const tief = !aktiv || this.gedrueckt(id) ? 5 : 0;
    fuell(g, new Path2D(schild(x, y, b, h, 8)), F.schwarz);
    if (!tief) fuell(g, new Path2D(schild(x + 7, y + 12, b - 14, h - 18, 5)), KANTE[farbe] ?? '#7a5a8a');
    const flaeche = new Path2D(schild(x + 7, y + 5 + tief, b - 14, h - 17, 5));
    fuell(g, flaeche, aktiv ? farbe : F.tiefe[2]);
    if (fuellung > 0) {
      g.save();
      g.beginPath();
      g.rect(x + 7, y, (b - 14) * fuellung, h);
      g.clip();
      fuell(g, flaeche, F.leben);
      g.restore();
    }
    an(g, x - x0, 0, 1, 0, () => inhalt(y + tief));
    if (aktiv) this.flaeche(x0, y, b, h, { id, ...tu });
    else this.flaeche(x0, y, b, h, { id: `${id}-aus`, ab: () => wackle(id) });
  }
  /** Taste mit Symbol, Wort oder beidem */
  knopf(id, x, y, b, h, { sym = null, wort = '', an: aktiv = true, farbe = F.gold, tu = {}, fuellung = 0, px = 34 }) {
    const g = this.g;
    const f = aktiv ? F.schwarz : '#5b5bb0';
    const inhalt = (yy) => {
      const m = yy + h / 2 - 3;
      if (sym && wort) {
        g.font = `800 ${px}px Tief`;
        const w = Math.min(b - 84, g.measureText(wort).width);
        symbol(g, sym, x + b / 2 - w / 2 - 14, m, 1.15, f);
        text(g, wort, x + b / 2 + 16, m + px * 0.32, px, { farbe: f, breit: b - 84 });
      } else if (sym) symbol(g, sym, x + b / 2, m, 1.5, f);
      else text(g, wort, x + b / 2, m + px * 0.32, px, { farbe: f, breit: b - 30 });
    };
    this.taste(id, x, y, b, h, aktiv, tu, inhalt, farbe, fuellung);
  }
  /** Hand, die eine Bewegung vormacht */
  hand(x, y, s = 1) {
    an(this.g, x, y, s, -0.3, () => {
      const d = 'M-7 0Q-9 -10 0 -10Q9 -10 7 0V22L14 20Q24 22 24 34Q24 62 6 64H-6Q-18 60 -24 44L-30 32Q-28 24 -20 28L-7 38Z';
      strich(this.g, d, 8, F.schwarz);
      fuell(this.g, d, F.creme);
    });
  }
}
