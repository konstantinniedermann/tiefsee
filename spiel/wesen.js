// Wesen: schlafen, lauern, kündigen an, stossen vor, fliehen. Es stirbt nie eines.
import { beleuchtet, schaden } from './boot.js';
import { klemme, melde, zufall, zwischen } from './hilfen.js';
import { leckAuf } from './jobs.js';
import { tinteLos } from './pflege.js';
import { W } from './werte.js';

export function neuesWesen(G, typ, x, y, mehr = {}) {
  const w = {
    id: `w${++G.laufNr}`,
    typ,
    x,
    y,
    vx: 0,
    vy: 0,
    zust: 'wach',
    t: 0,
    wecken: 0,
    versuche: 0,
    seite: zufall(G) < 0.5 ? -1 : 1,
    blick: -1,
    saat: Math.floor(zufall(G) * 1000),
    ...mehr,
  };
  G.wesen.push(w);
  return w;
}
export const feindlich = (w) =>
  ['wach', 'anzeige', 'vorstoss', 'zurueck'].includes(w.zust) && (w.typ === 'rammer' || w.typ === 'schlaefer');

/** Taucht ausserhalb des Bilds im freien Wasser auf */
export function rufeRammer(G, karte, anzahl, neugierig = false, kurz = false) {
  for (let i = 0; i < anzahl; i++) {
    let best = null;
    for (let k = 0; k < 24; k++) {
      const w = zwischen(G, 0, Math.PI * 2);
      const d = zwischen(G, 1150, 1500);
      const x = G.boot.x + Math.cos(w) * d * 1.1;
      const y = G.boot.y + Math.sin(w) * d * 0.8;
      const f =
        karte.frei(x, y) + (i && G.wesen.at(-1) && Math.hypot(G.wesen.at(-1).x - x, G.wesen.at(-1).y - y) < 900 ? -300 : 0);
      if (!best || f > best.f) best = { x, y, f };
    }
    neuesWesen(G, 'rammer', best.x, best.y, { neugierig, kurz, t: -2 - i * 3 });
  }
  melde(G, 'warnung', { art: 'wesen' });
}

const schwimm = (w, zx, zy, tempo, dt, k = 1.6) => {
  const dx = zx - w.x;
  const dy = zy - w.y;
  const d = Math.hypot(dx, dy) || 1;
  const v = Math.min(tempo, d * 1.5);
  w.vx += ((dx / d) * v - w.vx) * Math.min(1, dt * k);
  w.vy += ((dy / d) * v - w.vy) * Math.min(1, dt * k);
};

export function schrittWesen(G, karte, dt) {
  const b = G.boot;
  const jagd = G.wesen.filter(feindlich);
  for (const w of G.wesen) {
    w.t += dt;
    const dx = b.x - w.x;
    const dy = b.y - 40 - w.y;
    const d = Math.hypot(dx, dy) || 1;
    const hell = beleuchtet(G, w.x, w.y, 90);
    w.hell = hell;
    if (w.typ === 'qualle') {
      w.x += Math.sin(G.zeit * 0.3 + w.saat) * 8 * dt;
      w.y += Math.cos(G.zeit * 0.22 + w.saat) * 14 * dt;
      continue;
    }
    if (w.typ === 'gross' || w.typ === 'riese' || w.eigen) continue; // gehören ihrer Lage
    if (w.zust === 'schlaf') {
      const nah = klemme(1 - (d - 500) / 900, 0, 1);
      const reiz = (hell ? W.wesen.wecken : 0) + G.laerm * nah * W.wesen.wachLaerm;
      w.wecken = klemme(w.wecken + (reiz > 0.045 ? reiz : -W.wesen.beruhigen) * dt, 0, 1);
      if (w.wecken > 0.5 && !w.gewarnt) {
        w.gewarnt = true;
        melde(G, 'unruhig', { x: w.x, y: w.y });
      }
      if (w.wecken < 0.2) w.gewarnt = false;
      if (w.wecken >= 1 && !G.gefahr && !G.aufstieg) {
        w.zust = 'wach';
        w.t = 0;
        melde(G, 'erwacht', { x: w.x, y: w.y });
        G.statistik.geweckt++;
      }
      continue;
    }
    if (w.zust === 'flucht') {
      w.vx += (Math.cos(w.fluchtW) * 520 - w.vx) * dt * 2;
      w.vy += (Math.sin(w.fluchtW) * 420 - w.vy) * dt * 2;
      if (w.t > 4 || d > 2200) w.zust = 'weg';
    } else if (w.zust === 'wach') {
      // Lauert neben dem Boot, dort wo Wasser ist
      const a = Math.atan2(-dy, -dx) + w.seite * 0.12 * Math.sin(w.t * 0.6);
      schwimm(w, b.x + Math.cos(a) * W.wesen.abstand, b.y - 40 + Math.sin(a) * W.wesen.abstand * 0.62, 330, dt);
      // Im Licht zögert es: Zeit für den Schallstoss
      if (hell) w.t -= dt * (1 - W.wesen.licht);
      const dran = !jagd.some((q) => q !== w && (q.zust === 'anzeige' || q.zust === 'vorstoss'));
      if (w.t > W.wesen.lauern && dran && !G.aufstieg && d < 1350) {
        if (!w.neugierig && tinteLos(G, w)) {
          Object.assign(w, { zust: 'flucht', t: 0, fluchtW: Math.atan2(-dy, -dx) });
          G.meldung = { text: 'Tinte! Es sieht euch nicht mehr', bis: G.zeit + 3, art: 'gut' };
          G.statistik.vertrieben++;
          continue;
        }
        w.zust = 'anzeige';
        w.t = 0;
        melde(G, 'angriff', { x: w.x, y: w.y, w: Math.atan2(-dy, -dx) });
      }
    } else if (w.zust === 'anzeige') {
      w.vx *= 1 - dt * 3;
      w.vy *= 1 - dt * 3;
      if (w.t > W.wesen.anzeige + (G.stufe <= 3 ? 1 : 0)) {
        w.zust = 'vorstoss';
        w.t = 0;
      }
    } else if (w.zust === 'vorstoss') {
      w.vx += ((dx / d) * 1150 - w.vx) * dt * 7;
      w.vy += ((dy / d) * 1150 - w.vy) * dt * 7;
      if (d < 330) {
        w.zust = 'zurueck';
        w.t = 0;
        w.versuche++;
        const px = b.x - (dx / d) * 280;
        const py = b.y - (dy / d) * 280;
        if (!w.neugierig) {
          if (schaden(G, W.wesen.schaden, 'wesen', { x: px, y: py })) leckAuf(G);
        } else melde(G, 'bums', { x: px, y: py });
        b.vx += (dx / d) * 160;
        b.vy += (dy / d) * 110;
        w.vx = (-dx / d) * 500;
        w.vy = (-dy / d) * 380;
      } else if (w.t > 2.2) {
        w.zust = 'zurueck';
        w.t = 0;
        w.versuche++;
      }
    } else if (w.zust === 'zurueck') {
      schwimm(w, w.x - (dx / d) * 500, w.y - (dy / d) * 300, 300, dt);
      if (w.t > W.wesen.zurueck) {
        // Nach einigen Versuchen verliert es das Interesse. So bleibt niemand hängen.
        w.zust = w.versuche >= (w.kurz ? 2 : W.wesen.versuche) && (!w.neugierig || w.kurz) ? 'flucht' : 'wach';
        w.fluchtW = Math.atan2(-dy, -dx);
        w.t = 0;
      }
    }
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    if (w.zust !== 'vorstoss') {
      const f = karte.frei(w.x, w.y);
      if (f < 130) {
        const [nx, ny] = karte.lot(w.x, w.y);
        w.x += nx * Math.min(8, 130 - f);
        w.y += ny * Math.min(8, 130 - f);
      }
    }
    if (Math.abs(dx) > 60) w.blick = Math.sign(w.zust === 'flucht' ? w.vx : dx);
  }
  G.wesen = G.wesen.filter((w) => w.zust !== 'weg');
}
