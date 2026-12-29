// Fahrt, Kraft, Licht, Ping, Tentakel und Schallstoss.
import { arbeitende, besetzt, darf, erlaubt, wirkung } from './crew.js';
import { klemme, melde, rund, winkelDiff } from './hilfen.js';
import { amWerk, traegt } from './stuecke.js';
import { W } from './werte.js';
import { erhitzung, gesaugt, griffweite, sichtweite, stille, tempo, wendigkeit, wuchern } from './wohl.js';

export const hat = (G, a) => G.ausbau.includes(a);
export const leistung = (G, z) => G.strom.kabel[z] * G.strom.druck;
/** Halber Winkel des Lichts samt Auslauf: 0 ist tief und schmal, 1 breit und kurz */
export const halbwinkel = (G) =>
  W.licht.tief * (W.licht.breit / W.licht.tief) ** (G.licht.breite ?? W.licht.start) * (hat(G, 'licht') ? W.licht.laterne[0] : 1);
export const reichweite = (G) =>
  (W.licht.grund + W.licht.jeStrom * Math.min(3, leistung(G, 'licht'))) *
  // Was breiter leuchtet, reicht weniger weit
  Math.sqrt(W.licht.flaeche / (halbwinkel(G) / (hat(G, 'licht') ? W.licht.laterne[0] : 1))) *
  (hat(G, 'licht') ? W.licht.laterne[1] : 1) *
  (1 - W.licht.truebe * G.algen) *
  sichtweite(G) *
  (amWerk(G, 'licht', 'brille') ? 1.2 : 1) *
  (0.5 + 0.5 * wirkung(G, 'licht'));
/** Ort der Laterne, von der Mitte der Krake aus */
const ander = (w) => ({ x: Math.cos(w) * W.licht.abstand[0], y: Math.sin(w) * W.licht.abstand[1] - 50 });
export function laterne(G) {
  const { x, y } = ander(G.licht.w);
  return { x: G.boot.x + x, y: G.boot.y + y };
}
/** Umriss des Kegels für Handy und Fernseher: Spitze von der Mitte der Krake aus, halber Winkel, Länge. Die Fläche bleibt bei jeder Breite gleich. */
export function kegelform(w, halb, weit) {
  const { x, y } = ander(w);
  return { x: x - Math.cos(w) * 30, y: y - Math.sin(w) * 30, halb, lang: weit * 1.06 };
}
export function beleuchtet(G, x, y, rand = 0) {
  const l = laterne(G);
  // Der Kegel beginnt etwas hinter der Laterne, damit Nahes nicht durchfällt.
  const dx = x - l.x + Math.cos(G.licht.w) * 120;
  const dy = y - l.y + Math.sin(G.licht.w) * 120;
  const d = Math.hypot(dx, dy);
  return (
    d < reichweite(G) + 120 + rand &&
    Math.abs(winkelDiff(Math.atan2(dy, dx), G.licht.w)) < halbwinkel(G) * (1 - W.licht.rand / 2) + rand / Math.max(200, d)
  );
}
export const entfernung = (G, x, y) => Math.hypot(x - G.boot.x, y - G.boot.y);
/** Was der Arm erkennt: nahe Dinge und alles im Licht */
export const erkennbar = (G, o) => o.hell || entfernung(G, o.x, o.y) < W.arm.naheSicht || beleuchtet(G, o.x, o.y, 60);

export function schaden(G, menge, grund, mehr = {}) {
  if (G.aufstieg || G.phase !== 'level' || G.schutz > G.zeit) return false;
  if (hat(G, 'panzer') && grund === 'wesen' && !G.panzerWeg) {
    G.panzerWeg = true;
    melde(G, 'panzer', mehr);
    return false;
  }
  G.huelle = Math.max(0, G.huelle - menge * (G.hilfe ? 0.6 : 1));
  G.statistik.schaden += menge;
  melde(G, 'treffer', { grund, ...mehr });
  return true;
}

export function schrittBoot(G, karte, dt) {
  const b = G.boot;
  const s = G.strom;
  // Strom
  const last = Object.values(s.kabel).reduce((a, v) => a + v, 0);
  const batterie = hat(G, 'batterie');
  s.druck = Math.max(
    batterie ? 0.6 : W.strom.grund,
    s.druck - (W.strom.verlust + W.strom.verlustJeKabel * last) * (batterie ? 0.5 : 1) * dt - gesaugt(G) * dt,
  );
  s.hitze = Math.max(0, s.hitze - W.strom.kuehlen * dt);
  s.pumpt = Math.max(0, s.pumpt - dt);
  // Fahrt
  const da = besetzt(G, 'steuer');
  const schub = G.schub ?? 1;
  b.vmax =
    (W.boot.grundtempo + W.boot.tempoJeStrom * Math.min(3, leistung(G, 'antrieb'))) *
    wirkung(G, 'steuer') *
    (1 - W.boot.wasserBremse * G.wasser) *
    tempo(G) *
    schub;
  const zx = Math.cos(b.kurs) * b.fahrt;
  const zy = Math.sin(b.kurs) * b.fahrt;
  const l = b.fahrt;
  let v = b.vmax * (da ? 1 : W.boot.unbesetzt);
  // Unbesetzt hält das Boot vor Wänden an.
  if (!da && l > 0.05 && karte.frei(b.x + (zx / l) * 430, b.y + (zy / l) * 430) < 60) v = 0;
  if (G.aufstieg || G.halt || G.liegt) v = 0;
  const k = Math.min(1, dt / (W.boot.traegheit * wendigkeit(G) * (amWerk(G, 'steuer', 'kapitaen') ? 0.6 : 1)));
  b.vx += (zx * v - b.vx) * k;
  b.vy += (zy * v - b.vy) * k;
  const [tx, ty] = G.liegt ? [0, 0] : karte.stroemung(b.x, b.y);
  const sx = tx + (G.sog?.x ?? 0);
  const sy = ty + (G.sog?.y ?? 0);
  b.sx = sx;
  b.sy = sy;
  b.x += (b.vx + sx) * dt;
  b.y += (b.vy + sy) * dt;
  for (const [ox, oy, r] of W.boot.kreise) {
    const f = karte.frei(b.x + ox, b.y + oy);
    if (f >= r) continue;
    const [nx, ny] = karte.lot(b.x + ox, b.y + oy);
    b.x += nx * Math.min(12, r - f);
    b.y += ny * Math.min(12, r - f);
    const auf = -(b.vx * nx + b.vy * ny);
    if (auf <= 0) continue;
    b.vx += nx * auf * 1.05;
    b.vy += ny * auf * 1.05;
    if (auf > W.boot.stossAb && G.zeit - b.stossZeit > W.boot.stossPause) {
      b.stossZeit = G.zeit;
      if (!G.lehre && erlaubt(G, 'muede'))
        schaden(G, W.boot.stossSchaden, 'wand', { x: b.x + ox - nx * r, y: b.y + oy - ny * r });
      else melde(G, 'bums', {});
    }
  }
  // Lärm
  const fahrt = Math.hypot(b.vx, b.vy) / 125;
  const laut = (hat(G, 'still') ? 0.12 : 1) * (fahrt * 0.75 + (s.pumpt > 0 ? 0.12 : 0)) * stille(G);
  G.laermStoss = Math.max(0, G.laermStoss - dt * 0.5);
  G.laerm += (klemme(laut + G.laermStoss, 0, 1) - G.laerm) * Math.min(1, dt * 2);
  // Trüb wird es erst, wenn man auch putzen kann
  if (erlaubt(G, 'jobs')) G.algen = Math.min(1, G.algen + (dt / 190) * wuchern(G));
  // Licht: schwerer Schwenk mit leichtem Nachfedern
  const li = G.licht;
  li.v += (winkelDiff(li.ziel, li.w) * W.licht.feder * wirkung(G, 'licht') - li.v * W.licht.daempfung) * dt;
  li.w = Math.atan2(Math.sin(li.w + li.v * dt), Math.cos(li.w + li.v * dt));
}

/** Ein Druck aufs Herz. Im Takt gibt er viel Kraft, daneben wenig, zu hastig heizt er nur auf. */
export function druecke(G, gut) {
  const s = G.strom;
  if (s.heissBis > G.zeit) return false;
  const hastig = G.zeit - (s.schlag ?? -9) < W.herz.hektik;
  s.schlag = G.zeit;
  s.druck = Math.min(1, s.druck + (gut && !hastig ? W.herz.gut : W.herz.matt) * wirkung(G, 'maschine'));
  s.hitze += (hastig ? W.herz.rasen : W.herz.warm) * erhitzung(G);
  s.pumpt = 0.6;
  if (s.hitze >= 1) {
    s.hitze = 0.7;
    s.heissBis = G.zeit + W.strom.heiss;
    melde(G, 'heiss');
  }
  return true;
}
/** Steckt ein Kabel um: nimmt es dort weg, wo am meisten steckt */
export function stecke(G, z) {
  const k = G.strom.kabel;
  if (!Object.hasOwn(k, z) || k[z] >= 3) return false;
  const summe = Object.values(k).reduce((a, v) => a + v, 0);
  if (summe >= W.strom.kabel) {
    const von = Object.keys(k)
      .filter((q) => q !== z)
      .sort((a, b) => k[b] - k[a])[0];
    if (!k[von]) return false;
    k[von]--;
  }
  k[z]++;
  melde(G, 'kabel', { z });
  return true;
}

/** Hebel auf eine Stellung ziehen. Fehlt freie Kraft, sinkt der höchste andere Hebel mit. */
export function stelle(G, z, n) {
  const k = G.strom.kabel;
  if (!Object.hasOwn(k, z) || !Number.isInteger(n) || n < 0 || n > 3 || n === k[z]) return false;
  if (n < k[z]) {
    k[z] = n;
    melde(G, 'kabel', { z });
    return true;
  }
  while (k[z] < n && stecke(G, z));
  return k[z] === n;
}

export function ping(G, karte) {
  if (G.ping && G.zeit - G.ping.t < W.ping.pause) return false;
  const { x, y } = G.boot;
  const strahlen = Array.from({ length: W.ping.strahlen }, (_, i) =>
    Math.round(karte.strahl(x, y - 20, (i / W.ping.strahlen) * Math.PI * 2, W.ping.weite) / 10),
  );
  const nah = (o) => Math.hypot(o.x - x, o.y - y) < W.ping.weite * 0.8;
  const punkte = [
    ...G.wesen
      .filter((w) => nah(w) && w.zust !== 'weg')
      .map((w) => [w.x, w.y, w.zust === 'schlaf' ? 'schlaf' : w.typ === 'qualle' ? 'qualle' : 'wach']),
    ...G.funde.filter((f) => nah(f) && !f.geheim).map((f) => [f.x, f.y, f.richtig ? 'richtig' : 'fund']),
  ].map(([a, b, t]) => [Math.round(Number(a) - x), Math.round(Number(b) - y), t]);
  G.ping = { n: (G.ping?.n ?? 0) + 1, t: G.zeit, x: Math.round(x), y: Math.round(y), strahlen, punkte };
  G.laermStoss = Math.max(G.laermStoss, 0.25);
  melde(G, 'ping', { x, y, echo: punkte.length > 0 });
  return true;
}

export const armweite = (G) => W.arm.reichweite * griffweite(G);
export const freierArm = (G) => G.arme.find((a, i) => a.phase === 'ruhe' && (i === 0 || hat(G, 'arm')));
export function greife(G, f = null) {
  const a = freierArm(G);
  if (!a || G.zielen.pause > G.zeit) return false;
  const d = Math.min(G.zielen.d, armweite(G));
  Object.assign(a, {
    phase: 'strecken',
    t: 0,
    x: G.boot.x + Math.cos(G.zielen.w) * d,
    y: G.boot.y + Math.sin(G.zielen.w) * d,
    id: null,
    wer: f?.id ?? null,
  });
  melde(G, 'strecken');
  return true;
}
function schrittArm(G, a, dt) {
  if (a.phase === 'ruhe') return;
  a.t += dt * wirkung(G, 'arm') * (0.8 + 0.2 * Math.min(2, leistung(G, 'arm')));
  const f = a.id && G.funde.find((q) => q.id === a.id);
  if (a.phase === 'strecken' && a.t >= W.arm.strecken) {
    const wer = G.figuren[a.wer];
    const nah = W.arm.treffer * (wer?.leicht?.greif ? W.leicht.treffer : 1) * (traegt(wer, 'handschuhe') ? 1.35 : 1);
    const z = G.funde
      .filter((q) => !q.fest && Math.hypot(q.x - a.x, q.y - a.y) < nah && !G.arme.some((o) => o.id === q.id))
      .sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
    if (!z) {
      a.phase = 'ruhe';
      if (wer) wer.daneben = (wer.daneben ?? 0) + 1;
      G.zielen.pause = G.zeit + W.arm.pause;
      melde(G, 'daneben');
      return;
    }
    a.id = z.id;
    a.t = 0;
    a.phase = z.haltbar ? 'halten' : 'holen';
    melde(G, 'greifen', { art: z.art });
  } else if (a.phase === 'holen') {
    if (!f) a.phase = 'ruhe';
    else if (a.t >= W.arm.holen) {
      a.phase = 'ruhe';
      a.id = null;
      G.funde = G.funde.filter((q) => q !== f);
      nimm(G, f);
    }
  } else if (a.phase === 'halten') {
    if (!f || entfernung(G, f.x, f.y) > armweite(G) + 260) loslassen(G, a, !!f);
    else {
      a.x = f.x;
      a.y = f.y;
    }
  }
}
export function loslassen(G, a, abgerutscht = false) {
  a.phase = 'ruhe';
  a.id = null;
  if (abgerutscht) melde(G, 'daneben');
}
function nimm(G, f) {
  if (f.art === 'material') G.material += 1;
  else if (f.art === 'perle') G.material = rund(G.material + W.material.perle, 2);
  G.statistik.funde++;
  G.genommen.push(f.id);
  melde(G, 'fund', { art: f.art, x: f.x, y: f.y });
}

export function schrittArme(G, dt) {
  G.arme.forEach((a) => schrittArm(G, a, dt));
  const s = G.stoss;
  if (s.munition < W.stoss.munition) {
    s.nach += dt;
    if (s.nach >= W.stoss.nachladen) {
      s.nach = 0;
      s.munition++;
    }
  }
  // Wer den Platz verliert oder einschläft, lässt die Luft ohne Stoss ab
  if (s.ladend && !(G.figuren[s.wer] && darf(G, G.figuren[s.wer], 'greif'))) s.ladend = false;
  if (s.ladend && s.munition > 0) {
    if (!s.laden) melde(G, 'laden');
    const leicht = arbeitende(G, 'arm').some((f) => f.leicht?.stoss) ? W.leicht.tempo : 1;
    const luft = wirkung(G, 'arm') * (0.6 + 0.4 * Math.min(1.2, leistung(G, 'arm')));
    s.laden = Math.min(1, s.laden + (dt / W.stoss.laden) * leicht * luft);
  } else {
    if (s.los && s.laden >= 0.95 && s.munition > 0) {
      s.laden = 0;
      s.munition--;
      s.zuletzt = G.zeit;
      G.laermStoss = Math.max(G.laermStoss, 0.5);
      G.statistik.stoesse++;
      const w = G.zielen.w;
      const halb = W.stoss.halb * (amWerk(G, 'arm', 'handschuhe') ? 1.35 : 1);
      melde(G, 'stoss', { w });
      for (const q of G.wesen) {
        const dx = q.x - G.boot.x;
        const dy = q.y - G.boot.y;
        if (Math.hypot(dx, dy) > W.stoss.weite || Math.abs(winkelDiff(Math.atan2(dy, dx), w)) > halb) continue;
        if (q.eigen) q.getroffen = (q.getroffen ?? 0) + 1;
        else if (['wach', 'anzeige', 'vorstoss', 'zurueck'].includes(q.zust)) {
          // Ein zähes Wesen weicht erst nur zurück und kommt nochmals
          q.getroffen = (q.getroffen ?? 0) + 1;
          q.t = 0;
          if (q.getroffen < (q.neugierig || G.hilfe ? 1 : W.wesen.zaeh)) {
            q.zust = 'zurueck';
            q.vx = (dx / Math.hypot(dx, dy)) * 480;
            q.vy = (dy / Math.hypot(dx, dy)) * 380;
            melde(G, 'weicht', { x: q.x, y: q.y });
            continue;
          }
          q.zust = 'flucht';
          q.fluchtW = Math.atan2(dy, dx);
          G.statistik.vertrieben++;
          melde(G, 'flucht', { x: q.x, y: q.y });
        }
      }
    }
    s.los = false;
    s.laden = Math.max(0, s.laden - dt * 1.2);
  }
}
