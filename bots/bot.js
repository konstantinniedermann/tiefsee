// Computer-Mitspieler: sehen nur die Ansicht ihrer Station und das Fernsehbild, senden dieselben Handlungen wie ein Handy.
import { ansicht, fernsehbild } from '../spiel/ansicht.js';
import { klemme, winkelDiff } from '../spiel/hilfen.js';
import { figuren, handle } from '../spiel/spiel.js';
import { W } from '../spiel/werte.js';

const TAKT = 0.25;

export class Bot {
  constructor(id, saat = 1) {
    this.id = id;
    this.saat = saat * 7919 + 13;
    this.frueher = {};
    this.gesagt = -9;
    this.gewechselt = -9;
    this.seit = {};
  }
  zufall() {
    this.saat = (this.saat * 1103515245 + 12345) & 0x7fffffff;
    return this.saat / 0x7fffffff;
  }
  /** Reaktionszeit: wahr, wenn die Bedingung schon eine Weile gilt */
  lange(name, wahr, dauer, zeit) {
    if (!wahr) {
      delete this.seit[name];
      return false;
    }
    this.seit[name] ??= zeit + dauer * (0.7 + 0.6 * this.zufall());
    return zeit >= this.seit[name];
  }
  /** @returns {any[]} Handlungen */
  denke(v, tv) {
    const t = tv.zeit;
    const aus = [];
    this.aus = aus;
    if (v.phase === 'szene') return aus;
    if (v.stueck) {
      const nr = v.ich.stuecke.length;
      if (this.lange(`stueck${nr}`, true, 2 + nr, t)) aus.push({ a: 'stueck', k: v.stueck.wahl[Math.floor(this.zufall() * 3)] });
      if (v.phase === 'hafen') return aus;
    }
    if (v.phase === 'hafen') {
      if (v.hafen.zustand === 'wahl' && !v.hafen.stimme && this.lange(`wahl${v.hafen.runde}`, true, 5, t))
        aus.push({ a: 'stimme', k: v.hafen.wahl[Math.floor(this.zufall() * v.hafen.wahl.length)] });
      // Einbauen: ungefähr ein Handgriff in anderthalb Sekunden, nach dem eigenen Teil helfen sie aus
      const b = v.hafen.bau;
      if (b && (b.mein < b.je || b.helfen) && t - (this.gebaut ?? -9) > 1 + this.zufall()) {
        this.gebaut = t;
        aus.push({ a: 'bau', nr: b.nr, n: b.mein + 1 });
      }
      if (v.hafen.zustand === 'bereit' && !v.hafen.bereit) aus.push({ a: 'bereit' });
      return aus;
    }
    if (v.aufstieg) {
      if (this.zufall() < 0.45) aus.push({ a: 'pumpen', n: 1 });
      return aus;
    }
    if (v.anfrage && this.lange('anfrage', true, 1.2, t)) {
      delete this.seit.anfrage;
      aus.push({ a: 'tausch', ja: !v.gefahr || v.muede >= 2 });
      this.gewechselt = t;
    }
    if (v.schlaf) {
      if (this.zufall() < 0.25) aus.push({ a: 'wecken' });
      return aus;
    }
    if (v.laeuft) return aus;
    if (tv.auftrag?.schritt) return this.einstieg(v, tv, t);
    this.waehlePlatz(v, tv, t);
    if (v.phase !== 'level') return aus;
    this.flink = !!v.ich?.stuecke.includes('guertel');
    if (v.job) this.job(v.job, t);
    else if (v.i) this[v.i.st](v.i, v, tv, t);
    return aus;
  }
  sage(s, t, w) {
    if (t - this.gesagt < 5) return;
    this.gesagt = t;
    this.aus.push({ a: 'sag', s, ...(w === undefined ? {} : { w }) });
  }

  /** Im Einstieg handelt nur, wer dran ist, und erst, wenn man es am Fernseher lesen konnte */
  einstieg(v, tv, t) {
    const a = tv.auftrag;
    if (!a.st || a.danach || t - a.seit < W.einstieg.botWartet) return this.aus;
    if (a.frei) this.waehlePlatz(v, tv, t);
    // An geteilten Plätzen tut jeder seine Hälfte
    const geteilt =
      v.i?.st === a.st &&
      ((a.st === 'arm' && v.i.darfZiel !== v.i.darfGreif) || (a.st === 'steuer' && v.i.darfKurs !== v.i.darfFahrt));
    if (!a.frei && v.i && (a.wer === this.id || geteilt || (v.i.st === a.st && a.hilf))) this[v.i.st](v.i, v, tv, t);
    return this.aus;
  }
  waehlePlatz(v, tv, t) {
    const klein = tv.stufe <= 3;
    if (t - this.gewechselt < (klein ? 3.5 : 6) || this.zufall() < 0.6) return;
    const st = v.platz && !v.job ? v.platz.slice(0, -1) : null;
    if (st) this.frueher[st] = v.muede >= 1 ? t : this.frueher[st];
    const a = tv.auftrag?.st;
    const wach = tv.wach.length > 0;
    // Ist der Arm mitten im Griff, bleibt die Person dort.
    if (v.i?.st === 'arm' && (v.i.haelt || v.i.laden > 0 || v.i.arm !== 'ruhe')) return;
    const brauch = {
      steuer: tv.flucht ? 9 : 5,
      licht: 4 + (tv.auftrag && a !== 'licht' && !tv.lehre ? 1 : 0),
      maschine: 3 + (tv.herz === 0 ? 3.5 : 0) + (tv.flucht ? 2 : 0),
      arm: 2 + (wach ? 6 : ['befreien', 'bergen', 'holen', 'greifen', 'riegel'].includes(tv.auftrag?.was) ? 5.5 : 0),
      leck: klein && wach ? 3 : 6.5,
      laden: 1.8,
      fenster: 1.7,
      kueche: 1.6,
      funk: 1.4,
      naht: 3.6,
      viecher: 2.6,
      oel: 1.9,
      deck: 1.9,
      algen: 2,
      adern: 1.9,
      naepfe: 1.8,
      tinte: 1.8,
    };
    // Eine laufende Folgekette geht vor
    const folge = { kelp: 'algen', infekt: 'naht', trueb: 'fenster' }[tv.kette];
    if (folge) brauch[folge] += 2.4;
    if (a) brauch[a] += tv.lehre ? 3.5 : 5;
    for (const s in tv.auftrag?.offen ?? {}) if (s !== a) brauch[s] += 4;
    // Kleine Crews arbeiten nacheinander: Wer sein Licht gesetzt hat, darf weiter.
    const wert = (p, eigen) => {
      const s = p.replace(/\d$/, '');
      let w = brauch[s] ?? 0;
      if (s in v.plan.stationen) {
        if (p.endsWith('2')) w = w * 0.4 + 0.9;
        if (t - (this.frueher[s] ?? -999) < 60 && !eigen) w -= 2;
        if (eigen && v.muede >= 2 && !tv.gefahr) w -= 3.2;
        if (eigen && klein && v.i && this.fertigHier(v.i, tv, t)) w -= 3.5;
      }
      // In grossen Crews putzen die Zulieferer, die Stationen bleiben besetzt
      if (eigen) w += v.job ? (v.job.fertig ? -9 : 6) : klein ? 1.6 : 2.8;
      return w;
    };
    const frei = [];
    for (const [s, q] of Object.entries(v.plan.stationen))
      q.p.forEach((wer, i) => (!wer || wer.schlaf) && frei.push(s + (i + 1)));
    for (const [p, wer] of Object.entries(v.plan.jobs)) if (!wer) frei.push(p);
    const jetzt = v.platz ? wert(v.platz, true) : -5;
    const best = frei.map((p) => ({ p, w: wert(p, false) + this.zufall() * 0.6 })).sort((x, y) => y.w - x.w)[0];
    if (best && best.w > jetzt + 0.3) {
      this.aus.push({ a: 'platz', p: best.p });
      this.gewechselt = t;
      if (best.p.startsWith('leck')) this.sage('leck', t);
      else if (best.p === 'laden') this.sage('laden', t);
      else if (best.p === 'kueche') this.sage('kueche', t);
      return;
    }
    // Müde und nichts frei: um Tausch bitten
    if ((v.muede >= 2 || (tv.auftrag?.was === 'tausch' && this.zufall() < 0.3)) && !tv.gefahr && st) {
      this.sage('muede', t);
      const andere = Object.entries(v.plan.stationen).filter(
        ([s, q]) => s !== st && q.p[0] && t - (this.frueher[s] ?? -999) > 60,
      );
      const w = andere[Math.floor(this.zufall() * andere.length)];
      if (w) {
        this.aus.push({ a: 'platz', p: `${w[0]}1` });
        this.gewechselt = t;
      }
    }
  }
  fertigHier(i, tv, t) {
    if (i.st === 'maschine') return i.druck > 0.9;
    if (i.st === 'licht')
      return (
        i.ping &&
        i.alter > 1 &&
        Math.abs(winkelDiff(i.w, i.ziel)) < 0.1 &&
        (tv.auftrag?.st !== 'licht' || tv.auftrag.was === 'befreien') &&
        this.gezielt > t - 3
      );
    if (i.st === 'steuer')
      return (
        tv.auftrag &&
        ['befreien', 'bergen', 'holen', 'riegel', 'stille'].includes(tv.auftrag.was) &&
        i.fern < (tv.auftrag.was === 'riegel' ? 9 : 5)
      );
    return false;
  }

  steuer(i, v, tv, t) {
    let w = i.ziel;
    let k = 1;
    const gross = tv.auftrag?.offen;
    const ruf = tv.ruf;
    const auftrag = tv.auftrag;
    const arbeit = auftrag && ['befreien', 'bergen', 'holen', 'riegel'].includes(auftrag.was);
    if (gross) k = gross.steuer === 'weg' ? 1 : 0;
    else if (auftrag?.ring) {
      const d = Math.hypot(auftrag.ring.x, auftrag.ring.y);
      w = Math.atan2(auftrag.ring.y, auftrag.ring.x);
      k = klemme(d / 400, 0, 1);
    } else if (arbeit && i.fern < 9) k = i.fern <= (auftrag.was === 'riegel' ? 8 : 3) ? 0 : 0.6;
    else if (auftrag?.was === 'stille') k = 0;
    else if (auftrag?.was === 'finale-licht' || auftrag?.was === 'finale-arm') k = 0;
    else if (auftrag?.was === 'greifen') k = 0.15;
    else if (ruf && ruf.typ !== 'fund' && ruf.alt < 11) w = ruf.w;
    else if (ruf && ruf.typ === 'fund' && ruf.alt < 9 && !tv.gefahr) w = ruf.w;
    if (i.extra?.typ === 'reiten' && Math.abs(winkelDiff(i.extra.w, w)) < 0.8 && k === 1) w = i.extra.w;
    let x = Math.cos(w) * k;
    let y = Math.sin(w) * k;
    // Strömung ausgleichen
    if (k < 1 && i.tempo > 0) {
      x -= (i.strom[0] * 8) / (i.tempo * 250);
      y -= (i.strom[1] * 8) / (i.tempo * 250);
    }
    tv.nah.forEach((c, n) => {
      const eng = klemme(1 - (c - 300) / 160, 0, 1);
      x -= Math.cos((n * Math.PI) / 4) * eng * 0.55;
      y -= Math.sin((n * Math.PI) / 4) * eng * 0.55;
    });
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    const fahrt = Math.min(1, Math.hypot(x, y));
    const kurs = Math.atan2(y, x);
    if (i.darfKurs && fahrt > 0.05 && Math.abs(winkelDiff(kurs, i.kurs)) > 0.06) this.aus.push({ a: 'kurs', w: kurs });
    if (i.darfFahrt && Math.abs(fahrt - i.fahrt) > 0.06) this.aus.push({ a: 'fahrt', v: fahrt });
    if (i.darfKurs && tv.auftrag?.was !== 'stille' && t - (this.zielGesagt ?? -99) > 22) {
      this.zielGesagt = t;
      this.sage('ziel', t, i.ziel);
    }
  }

  licht(i, v, tv, t) {
    const gross = tv.auftrag?.offen;
    if (gross) {
      if (!i.darfKegel || !tv.auftrag.ort || !this.lange('gross', true, 0.8, t)) return;
      const weg = gross.licht === 'schmal' ? Math.PI : 0;
      const breite = gross.licht === 'schmal' ? 0.1 : gross.licht === 'breit' ? 0.95 : 0.35;
      this.gezielt = t;
      if (Math.abs(breite - i.breite) > 0.05) this.aus.push({ a: 'breite', v: breite });
      if (Math.abs(winkelDiff(tv.auftrag.ort.w + weg, i.ziel)) > 0.07) this.aus.push({ a: 'licht', w: tv.auftrag.ort.w + weg });
      return;
    }
    delete this.seit.gross;
    for (const b of Object.values(tv.blasen)) if (b.s === 'ziel') this.zielrichtung = { w: b.w, t };
    const was = tv.auftrag?.was;
    if (i.darfPing && i.bereit && was !== 'stille') {
      const alt = i.ping ? i.alter : 99;
      if (
        (was === 'finale-ping' && this.lange('fping', true, 1.5, t)) ||
        alt >= 8 ||
        (was === 'ping' && this.lange('ping', true, 2, t))
      ) {
        this.aus.push({ a: 'ping' });
        this.seit = {};
      }
    }
    if (i.ping && i.ping.n !== this.pingN && i.alter >= 1) {
      this.pingN = i.ping.n;
      const w = this.freieRichtung(i.ping.strahlen);
      this.gesagt = -9;
      if (i.darfPing && (!tv.auftrag || tv.lehre)) this.sage('frei', t, w);
    }
    if (!i.darfKegel) return;
    const rel = (p) => {
      const x = i.ping.x + p[0] - i.ort[0];
      const y = i.ping.y + p[1] - i.ort[1];
      return { w: Math.atan2(y, x), d: Math.hypot(x, y), art: p[2] };
    };
    const punkte = i.ping ? i.ping.punkte.map(rel) : [];
    const naechst = (arten, max) => punkte.filter((p) => arten.includes(p.art) && p.d < max).sort((a, b) => a.d - b.d)[0];
    let ziel = null;
    if (tv.riese && tv.auftrag) ziel = tv.riese.w;
    else if (tv.auftrag?.ort && !tv.wach.length) ziel = tv.auftrag.ort.w;
    else if (tv.wach.length) {
      if (this.lange('wach', true, 0.8, t)) ziel = [...tv.wach].sort((a, b) => a.d - b.d)[0].w;
    } else {
      delete this.seit.wach;
      const f = naechst(['richtig'], 1300) ?? naechst(['fund'], 1000);
      if (f) ziel = f.w;
      else if (i.extra) ziel = i.extra.w;
      else ziel = Math.atan2(tv.v[1], tv.v[0]);
      // Schlafendes nicht anleuchten
      const s = tv.schlaf.find((q) => Math.abs(winkelDiff(q.w, ziel)) < i.halb + 0.35);
      if (s && !f) ziel = s.w + (winkelDiff(ziel, s.w) >= 0 ? 1 : -1) * (i.halb + 0.5);
      if (s && t - (this.leise ?? -99) > 15) {
        this.leise = t;
        this.sage('schlaf', t);
      }
    }
    // Schmal und tief für Ferne, breit für alles rundum, schmal auch neben Schlafenden
    const breite = tv.schlaf.length ? 0.15 : tv.wach.length ? 0.35 : 0.6;
    if (Math.abs(breite - i.breite) > 0.1) this.aus.push({ a: 'breite', v: breite });
    if (ziel === null) return;
    this.gezielt = t;
    if (Math.abs(winkelDiff(ziel, i.ziel)) > 0.07) this.aus.push({ a: 'licht', w: ziel + (this.zufall() - 0.5) * 0.08 });
  }
  /** Wohin passt das Boot am weitesten? Bevorzugt die Richtung, die das Steuer genannt hat, sonst nicht zurück. */
  freieRichtung(strahlen) {
    const n = strahlen.length;
    const q = (i) => (i / n) * Math.PI * 2;
    let best = { w: 0, p: -9 };
    const wunsch = this.zielrichtung?.w;
    for (let i = 0; i < n; i += 2) {
      let weit = 1500;
      for (let j = 0; j < n; j++) {
        const a = winkelDiff(q(j), q(i));
        if (Math.abs(a) > 1.4) continue;
        const d = strahlen[j] * 10;
        if (Math.abs(Math.sin(a) * d) < 330) weit = Math.min(weit, Math.cos(a) * d - 250);
      }
      let p = weit / 1500;
      if (wunsch !== undefined) p += Math.cos(q(i) - wunsch) * 0.75;
      if (this.kurs !== undefined) p += Math.cos(q(i) - this.kurs) * (wunsch === undefined ? 0.5 : 0.18);
      if (p > best.p) best = { w: q(i), p };
    }
    this.kurs = best.w;
    return best.w;
  }

  maschine(i, v, tv, t) {
    this.pumpt = i.druck < 0.72 || (this.pumpt && i.druck < 0.97);
    if (tv.auftrag?.was === 'finale-maschine' || tv.auftrag?.was === 'strom') this.pumpt = this.lange('strom', true, 1.5, t);
    if (tv.auftrag?.was === 'stille' && this.lange('leise', true, 2, t)) return;
    if (tv.auftrag?.was !== 'stille') delete this.seit.leise;
    if (i.darfHerz && this.pumpt && !i.heiss && t - (this.schlag ?? -9) >= W.herz.takt) {
      this.schlag = t;
      this.aus.push({ a: 'herz', gut: this.zufall() < (v.ich.stuecke.includes('uhr') ? 0.97 : 0.85) });
    }
    if (!i.darfKabel || t - (this.gesteckt ?? -9) < 1.2) return;
    const was = tv.auftrag?.was;
    const gross = tv.auftrag?.offen;
    let soll = { antrieb: 2, licht: 1, arm: 1 };
    if (gross) soll = gross.maschine === 'drossel' ? { antrieb: 3, licht: 0, arm: 1 } : { antrieb: 1, licht: 1, arm: 2 };
    else if (tv.flucht) soll = { antrieb: 3, licht: 1, arm: 0 };
    else if (tv.wach.length) soll = { antrieb: 1, licht: 1, arm: 2 };
    else if (['befreien', 'bergen', 'holen', 'greifen', 'riegel'].includes(was)) soll = { antrieb: 1, licht: 2, arm: 1 };
    else if (tv.schlaf.length) soll = { antrieb: 1, licht: 1, arm: 2 };
    else if (!tv.auftrag) soll = { antrieb: 3, licht: 1, arm: 0 };
    const z = Object.keys(soll).find((k) => i.kabel[k] < soll[k]);
    if (z) {
      this.gesteckt = t;
      this.aus.push({ a: 'kabel', z });
      if (z === 'arm' && tv.wach.length) this.sage('danke', t);
    }
  }

  arm(i, v, tv, t) {
    const was = tv.auftrag?.was;
    const wach = [...tv.wach].sort((a, b) => a.d - b.d)[0];
    if (tv.auftrag?.offen) return tv.auftrag.offen.arm ? this.stoss(i, tv.auftrag.ort.w, t, 1.3) : undefined;
    if (was === 'finale-arm' && tv.riese) return this.stoss(i, tv.riese.w, t, 1.5);
    if (wach) return this.stoss(i, wach.w, t, 1.8);
    if (was === 'riegel' && tv.auftrag.ort) return this.stoss(i, tv.auftrag.ort.w, t, 1.6);
    if (was === 'stille') return;
    delete this.seit.stoss;
    if (i.haelt || !i.frei || i.arm !== 'ruhe') return;
    if (i.laden > 0) this.aus.push({ a: 'stoss', an: false });
    const z = i.dinge
      .filter(
        (d) => !['wach', 'schlaf', 'brocken'].includes(d.art) && (d.art !== 'ranke' || d.richtig) && Math.hypot(d.x, d.y) < 780,
      )
      .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0];
    if (!z) {
      delete this.seit.greif;
      return;
    }
    const w = Math.atan2(z.y, z.x);
    const d = Math.hypot(z.x, z.y);
    if (i.darfZiel) this.aus.push({ a: 'ziel', w: w + (this.zufall() - 0.5) * 0.06, d });
    const passt = Math.abs(winkelDiff(i.w, w)) < 0.2 && Math.abs(i.d - d) < 130;
    if (i.darfGreif && this.lange('greif', passt, 0.9, t)) {
      delete this.seit.greif;
      this.aus.push({ a: 'greif' });
    }
  }
  stoss(i, w, t, dauer) {
    if (i.darfZiel && Math.abs(winkelDiff(i.w, w)) > 0.05)
      this.aus.push({ a: 'ziel', w: w + (this.zufall() - 0.5) * 0.12, d: 600 });
    // Voll Luft: loslassen
    if (i.darfGreif && i.laden >= 1) return void this.aus.push({ a: 'stoss', an: false });
    if (i.darfGreif && i.munition > 0 && this.lange('stoss', Math.abs(winkelDiff(i.w, w)) < 0.4, dauer, t)) {
      if (!i.laden) this.sage('stoss', t);
      this.aus.push({ a: 'stoss', an: true });
    }
  }

  job(j, t) {
    if (j.fertig) return;
    const r = this.zufall();
    if (j.typ === 'leck') {
      this.aus.push({ a: 'job', s: 'druck', an: true });
    } else if (j.typ === 'laden' && r < 0.35) this.aus.push({ a: 'job', s: 'ein' });
    else if (j.typ === 'kueche' && r < 0.3 && j.rezept.length)
      this.aus.push({ a: 'job', s: 'zutat', i: this.zufall() < 0.1 ? 0 : j.rezept[j.n] });
    else if (j.typ === 'fenster') this.aus.push({ a: 'job', s: 'wisch', rest: Math.max(0, j.rest - (this.flink ? 0.12 : 0.07)) });
    else if (j.tat !== undefined && r < (j.typ === 'tinte' ? 0.12 : 0.28)) this.aus.push({ a: 'job', s: 'tat', i: j.n });
    else if (j.typ === 'funk' && r < 0.22 && j.ziel.length) this.aus.push({ a: 'job', s: 'dreh', i: j.ziel[j.n] });
  }
}

/** Führt alle Computer-Mitspieler eines Spiels */
export class BotCrew {
  constructor(saat = 1) {
    this.saat = saat;
    this.bots = new Map();
    this.naechst = 0;
  }
  takt(G) {
    if (G.zeit < this.naechst && this.naechst - G.zeit < 1) return;
    this.naechst = G.zeit + TAKT;
    const bots = figuren(G).filter((f) => f.bot);
    if (!bots.length) return;
    const tv = fernsehbild(G);
    for (const f of bots) {
      let b = this.bots.get(f.id);
      if (!b) this.bots.set(f.id, (b = new Bot(f.id, this.saat * 31 + this.bots.size + 1)));
      const v = ansicht(G, f.id);
      if (v) for (const a of b.denke(v, tv)) handle(G, f.id, a);
    }
  }
}
