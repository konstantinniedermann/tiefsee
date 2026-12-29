// Zulieferaufgaben, Lecks und freiwillige Extrajobs.

import { beleuchtet, entfernung } from './boot.js';
import { anwesend, besetzt, erlaubt, figuren, inhaber, STATIONEN, sitzt } from './crew.js';
import { klang, klemme, melde, richtungswort, winkelDiff, zufall, zwischen } from './hilfen.js';
import { istPflege, pflegeGriff, verletzt } from './pflege.js';
import { traegt } from './stuecke.js';
import { W } from './werte.js';
import { kettenstufe } from './wohl.js';

/** tief: Die Wunde entzündet sich schneller */
export function leckAuf(G, tief = false) {
  const hoechstens = G.stufe <= 3 ? 1 : G.stufe <= 7 ? 2 : 3;
  const frei = [0, 1, 2].filter((i) => !G.lecks[i]);
  if (3 - frei.length >= hoechstens) return false;
  // Zuerst dort, wo keine alte Wunde ist
  const heil = frei.filter((q) => !G.wunden[q]);
  const wo = heil.length ? heil : frei;
  const i = wo[Math.floor(zufall(G) * wo.length)];
  G.lecks[i] = { dicht: 0, seit: G.zeit, tief };
  G.wunden[i] = null;
  melde(G, 'leck', { i });
  return true;
}
const ZUTATEN = 5;
const rezept = (G) => Array.from({ length: 3 }, () => Math.floor(zufall(G) * ZUTATEN));
export const muedeste = (G) =>
  anwesend(G)
    .map((f) => ({ f, m: Math.max(...STATIONEN.map((s) => f.muede[s])) }))
    .sort((a, b) => b.m - a.m)[0];

/** Welche Zulieferaufgaben gibt es gerade? */
export function schrittJobs(G, karte, dt) {
  const n = G.stufe;
  const ruhig = !G.gefahr;
  const gross = n >= 6;
  for (const l of G.lecks) {
    if (!l) continue;
    if (l.dicht < 1) {
      G.wasser = Math.min(1, G.wasser + W.leck.wasser * dt);
      if (G.huelle > 0.12) G.huelle -= W.leck.schaden * dt;
    }
  }
  if (!G.lecks.some(Boolean)) G.wasser = Math.max(0, G.wasser - dt * 0.05);
  const J = G.jobs;
  const an = (p, bed) => {
    const wer = inhaber(G, p);
    if (bed && !J[p] && erlaubt(G, 'jobs')) J[p] = { t: G.zeit };
    else if (!bed && J[p] && !(wer && !wer.job?.fertig && wer.platz === p)) delete J[p];
  };
  an('laden', G.stoss.munition < W.stoss.munition && (gross || ruhig));
  an('kueche', (muedeste(G)?.m ?? 0) > 80 && G.zeit > G.pause.kueche && (gross || ruhig));
  // Solange die Folgekette läuft, bleibt die Linse eine Aufgabe, sonst liesse sie sich nicht stoppen
  an('fenster', kettenstufe(G, 'trueb') >= 0 || (G.algen > (gross ? 0.25 : 0.4) && (gross || ruhig)));
  an('funk', G.zeit > G.pause.funk && (gross || ruhig) && !G.lehre);
  for (const f of figuren(G)) {
    const j = f.job;
    if (!j || f.lauf || !f.platz) continue;
    // Gibt es an diesem Platz wieder etwas zu tun, beginnt die Aufgabe von vorn. Ist sie weg, ist man fertig.
    const offen =
      j.typ === 'leck'
        ? !!G.lecks[f.platz.at(-1)]
        : j.typ === 'naht'
          ? !!G.wunden[f.platz.at(-1)] && !G.lecks[f.platz.at(-1)]
          : !!J[f.platz];
    if (j.fertig) {
      j.ruhe = (j.ruhe ?? 0) + dt;
      if (offen && j.ruhe > 1.5) f.job = { typ: j.typ, n: 0 };
      continue;
    }
    if (!offen && (j.typ === 'leck' || istPflege(j.typ))) {
      j.fertig = true;
      continue;
    }
    j.wem ??= j.typ === 'kueche' ? (muedeste(G)?.f.name ?? null) : null;
    if (j.typ === 'kueche' && !j.rezept) Object.assign(j, { rezept: rezept(G), n: 0 });
    if (j.typ === 'funk' && !j.ziel) {
      // Nie zweimal dasselbe Zeichen hintereinander, sonst stünde es schon oben
      let z = 0;
      Object.assign(j, { ziel: rezept(G).map((v) => (z = (z + 1 + v) % 8)), n: 0, zeiger: 0, da: 0 });
    }
    if (j.typ === 'leck') {
      const i = Number(f.platz.at(-1));
      const l = G.lecks[i];
      if (l && !j.drueckt) l.dicht = Math.max(0, l.dicht - dt / W.leck.zurueck);
      else if (l) {
        l.dicht += (dt / W.leck.halten) * (f.leicht?.leck ? W.leicht.tempo : 1) * (traegt(f, 'naehzeug') ? 1.7 : 1);
        if (l.dicht >= 1) {
          G.lecks[i] = null;
          verletzt(G, i, l.tief);
          j.fertig = true;
          j.drueckt = false;
          G.statistik.jobs++;
          klang(f, 'gut');
          melde(G, 'leckdicht', { i });
        }
      }
    }
  }
  schrittExtras(G, karte, dt);
}

/** Handgriff an einer Zulieferaufgabe */
export function jobGriff(G, karte, f, m) {
  const j = f.job;
  if (!j || !sitzt(f) || j.fertig) return;
  const fertig = () => {
    j.fertig = true;
    G.statistik.jobs++;
    klang(f, 'gut');
  };
  if (istPflege(j.typ)) return pflegeGriff(G, f, m);
  if (j.typ === 'leck') {
    if (m.s === 'druck') j.drueckt = !!m.an;
  } else if (j.typ === 'laden') {
    if (m.s !== 'ein') return;
    G.stoss.munition = Math.min(W.stoss.munition, G.stoss.munition + 1);
    melde(G, 'geladen');
    if (G.stoss.munition >= W.stoss.munition) fertig();
    else klang(f, 'gut');
  } else if (j.typ === 'kueche') {
    if (m.s !== 'zutat' || !j.rezept) return;
    if (m.i === j.rezept[j.n]) {
      j.n++;
      klang(f, 'tipp');
      if (j.n >= 3) {
        const z = muedeste(G);
        if (z) for (const s of STATIONEN) z.f.muede[s] *= 0.4;
        if (z?.f.schlaf) z.f.schlaf = false;
        G.pause.kueche = G.zeit + (G.stufe >= 6 ? 25 : 60);
        melde(G, 'suppe', { hut: z?.f.hut });
        fertig();
      }
    } else klang(f, 'schlecht');
  } else if (j.typ === 'fenster') {
    if (m.s !== 'wisch') return;
    // Das Handy meldet den Anteil der Flecken, die noch da sind. Mit dem letzten ist die Linse klar.
    const vorher = j.rest ?? 1;
    if (typeof m.rest !== 'number' || !(m.rest >= 0 && m.rest < vorher)) return;
    j.rest = m.rest;
    G.algen *= m.rest / vorher;
    if (!m.rest) {
      melde(G, 'klar');
      fertig();
    }
  } else if (j.typ === 'funk') {
    if (m.s !== 'dreh' || !j.ziel) return;
    if (((Math.round(m.i) % 8) + 8) % 8 === j.ziel[j.n]) {
      j.n++;
      klang(f, 'tipp');
      if (j.n >= 3) {
        G.pause.funk = G.zeit + (G.stufe >= 6 ? 40 : 90);
        funkspruch(G);
        fertig();
      }
    } else klang(f, 'schlecht');
  }
}
function funkspruch(G) {
  const z = G.funde.filter((q) => q.art === 'material').sort((a, b) => entfernung(G, a.x, a.y) - entfernung(G, b.x, b.y))[0];
  if (z && entfernung(G, z.x, z.y) < 5000) {
    const w = Math.atan2(z.y - G.boot.y, z.x - G.boot.x);
    G.ruf = { typ: 'fund', w, t: G.zeit, von: null };
    G.meldung = { text: `Gehört: Fund ${richtungswort(w).toLowerCase()}`, bis: G.zeit + 5, art: 'gut' };
  } else {
    G.huelle = Math.min(1, G.huelle + 0.05);
    G.meldung = { text: 'Gehört: Der Weg ist ruhig', bis: G.zeit + 4, art: 'gut' };
  }
  melde(G, 'funk');
}

/* ---------- Extrajobs an den Stationen ---------- */
function schrittExtras(G, karte, dt) {
  if (!erlaubt(G, 'jobs')) return;
  for (const st of STATIONEN) {
    const e = G.extra[st];
    if (G.gefahr || G.lehre || G.auftragLaeuft) {
      if (e && e.typ !== 'perle') G.extra[st] = null;
      continue;
    }
    // Am Herz gibt es stattdessen die Adern zu entwirren
    if (st === 'maschine' || !besetzt(G, st)) continue;
    if (!e) {
      G.extraIn[st] -= dt;
      if (G.extraIn[st] <= 0) G.extra[st] = neuesExtra(G, karte, st);
      continue;
    }
    e.t += dt;
    let ok = false;
    if (e.typ === 'reiten') {
      const b = G.boot;
      const passt = b.fahrt > 0.3 && Math.abs(winkelDiff(b.kurs, e.w)) < 0.5;
      e.n = klemme(e.n + (passt ? dt / 3 : -dt / 4), 0, 1);
      ok = e.n >= 1;
      if (ok) G.strom.druck = Math.min(1, G.strom.druck + 0.35);
    } else if (e.typ === 'logbuch') {
      const w = G.wesen.find((q) => q.id === e.id);
      if (!w) G.extra[st] = null;
      else {
        e.n = klemme(e.n + (beleuchtet(G, w.x, w.y, 40) ? dt / 1.6 : -dt / 4), 0, 1);
        ok = e.n >= 1;
        if (ok) {
          w.bekannt = true;
          G.statistik.logbuch++;
        }
      }
    } else if (e.typ === 'perle') ok = G.genommen.includes(e.id);
    if (ok) {
      G.statistik.extras++;
      melde(G, 'extra', { st });
      for (const f of figuren(G)) if (f.platz?.startsWith(st) && !f.lauf) klang(f, 'gut');
    }
    if (ok || (e && e.t > W.extra.dauer)) {
      if (e.typ === 'perle' && !ok) G.funde = G.funde.filter((q) => q.id !== e.id);
      G.extra[st] = null;
      G.extraIn[st] = zwischen(G, W.extra.von, W.extra.bis);
    }
  }
}
function neuesExtra(G, karte, st) {
  const b = G.boot;
  const punkt = (von, bis) => {
    let best = { x: b.x, y: b.y, f: -1e9 };
    for (let k = 0; k < 12; k++) {
      const w = zwischen(G, -0.9, 0.9) + Math.atan2(b.vy, b.vx || 1);
      const d = zwischen(G, von, bis);
      const p = { x: b.x + Math.cos(w) * d, y: b.y + Math.sin(w) * d * 0.7 };
      const f = Math.min(200, karte.frei(p.x, p.y));
      if (f > best.f) best = { ...p, f };
    }
    return best;
  };
  if (st === 'steuer') return { typ: 'reiten', t: 0, n: 0, w: b.kurs + zwischen(G, -0.7, 0.7) };
  if (st === 'licht') {
    let w = G.wesen.find((q) => q.typ === 'qualle' && !q.bekannt && entfernung(G, q.x, q.y) < 1100);
    if (!w) {
      const p = punkt(600, 850);
      w = {
        id: `w${++G.laufNr}`,
        typ: 'qualle',
        x: p.x,
        y: p.y,
        vx: 0,
        vy: 0,
        zust: 'ruhig',
        t: 0,
        saat: Math.floor(zufall(G) * 1000),
      };
      G.wesen.push(w);
    }
    return { typ: 'logbuch', t: 0, n: 0, id: w.id };
  }
  const p = punkt(420, 640);
  const id = `p${++G.laufNr}`;
  G.funde.push({ id, art: 'perle', x: p.x, y: p.y });
  return { typ: 'perle', t: 0, id };
}
