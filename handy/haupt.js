// Handyseite: beitreten, Verbindung halten, Ansicht der Station zeichnen.
import { GRIFFE } from '../spiel/crew.js';
import { STUECKE } from '../spiel/stuecke.js';
import { Handyton } from '../ton/handyton.js';
import { bildnis, figur } from '../zeichnen/figur.js';
import { an, band, F, fuell, kreis, leinwand, schild, setzeSchrift, strich, text } from '../zeichnen/stift.js';
import { AUSBAUBILD, NAMEN, symbol } from '../zeichnen/symbole.js';
import { B as BAUSTAND, bauen } from './bauen.js';
import { B, Blatt } from './blatt.js';
import { bebe, beginntNeu, beiLeichter, eingabe, kannBeben, notfall, spuere, vergissFehler, zoegert } from './hilfe.js';
import { aufgabe, gedrosselt, INSTRUMENT, L, pumpe, TITEL, uebernimm, vergiss } from './instrumente.js';
import { P as PFLEGESTAND, vergissPflege } from './pflege.js';

/** @type {any} */
const $ = (id) => document.getElementById(id);
const K = F.schwarz;
const bl = new Blatt($('blatt'));
const g = bl.g;
const ton = new Handyton();
/** @type {any} Ansicht, wie der Fernseher sie schickt */
let v = {};
let ws = null;
let verbunden = false;
let fernseher = true;
let ersetzt = false;
let puls = Date.now();
let hilfe = false;
let zustand = 'verbinden';
const merk = (k, w) => {
  try {
    if (w === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, w);
  } catch {
    // Privater Modus ohne Speicher
  }
  return w ?? null;
};
const kennung =
  merk('kennung') ??
  merk('kennung', Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));
let raum = (new URLSearchParams(location.search).get('r') ?? merk('raum') ?? '').toUpperCase();
let hut = Number(merk('hut') ?? -1);
const bekannt = (merk('gelernt') ?? '').split(',').filter(Boolean);

const sende = (m) => {
  if (ws?.readyState === 1) ws.send(JSON.stringify(m));
};

/* ---------- Verbindung ---------- */
let versuch = 0;
function verbinde() {
  clearTimeout(versuch);
  if (ersetzt || (ws && ws.readyState < 2)) return;
  if (!raum) return zeigeBeitritt();
  const s = new WebSocket(
    `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?raum=${encodeURIComponent(raum)}&kennung=${kennung}`,
  );
  ws = s;
  const zuLang = setTimeout(() => s.readyState === 0 && s.close(), 2500);
  s.onopen = () => {
    clearTimeout(zuLang);
    verbunden = true;
    puls = Date.now();
    merk('raum', raum);
    vergiss();
  };
  s.onmessage = (e) => {
    puls = Date.now();
    const m = JSON.parse(e.data);
    if (m.t === 'fernseher') fernseher = m.an;
    if (m.t === 'ersetzt') ersetzt = true;
    if (m.t === 'v') empfange(m.d);
  };
  s.onclose = (e) => {
    clearTimeout(zuLang);
    if (ws !== s) return;
    verbunden = false;
    ws = null;
    if (e.code === 4001) {
      raum = '';
      merk('raum', '');
      return zeigeBeitritt('Raumcode stimmt nicht');
    }
    versuch = window.setTimeout(verbinde, 400);
  };
}
/** Nach dem Entsperren sofort neu verbinden, statt auf die alte Leitung zu warten */
function aufwachen() {
  if (document.hidden) return;
  if (!ws || Date.now() - puls > 4000) {
    const alt = ws;
    ws = null;
    alt?.close();
    verbinde();
  }
  wachhalten();
}
document.addEventListener('visibilitychange', aufwachen);
addEventListener('pageshow', aufwachen);
addEventListener('online', aufwachen);
setInterval(() => {
  if (verbunden && Date.now() - puls > 9000) aufwachen();
}, 1500);

/** Nummer des letzten Anlasses, der dieses Handy erreicht hat */
let gebebt = 0;
function empfange(d) {
  if (d.alles) {
    v = {};
    gebebt = 0;
  }
  if (d.voll) {
    zustand = 'voll';
    return;
  }
  const alt = {
    platz: v.platz,
    st: v.i?.st,
    klang: v.klang?.n,
    lauft: v.laeuft,
    job: v.job?.typ,
    aufgabe: v.job,
    schlaf: !!v.schlaf,
    aufstieg: !!v.aufstieg,
    bau: v.hafen?.bau?.nr,
    ich: v.ich?.id,
  };
  for (const k in d) if (k !== 'alles') v[k] = d[k];
  if (v.neu) {
    // Kennt der Fernseher uns schon vom letzten Mal, geht es ohne Eingabe weiter
    if (merk('name') !== null && merk('an') === raum) return sende({ a: 'hallo', name: merk('name'), hut });
    return zeigeBeitritt();
  }
  if (!v.ich) return;
  zustand = 'spiel';
  $('beitritt').hidden = true;
  document.body.classList.toggle('klar', !!v.klar);
  setzeSchrift(!!v.klar);
  if (v.i && (alt.st !== v.i.st || alt.lauft)) uebernimm(v.i);
  if (v.platz !== alt.platz) vergissFehler();
  if (v.platz !== alt.platz || !!v.schlaf !== alt.schlaf || !!v.aufstieg !== alt.aufstieg || v.hafen?.bau?.nr !== alt.bau)
    bl.loslassen();
  // Eine neue Aufgabe beginnt ohne Hilfe
  if (beginntNeu(alt.aufgabe, v.job) || (alt.lauft && !v.laeuft) || v.hafen?.bau?.nr !== alt.bau) eingabe();
  if (v.job?.typ !== alt.job) {
    Object.assign(L, { wasch: null, dreh: 0 });
    vergissPflege();
  }
  if (v.klang && v.klang.n !== alt.klang && alt.klang !== undefined) ton.spiele(v.klang.typ);
  // Zu Beginn der Lektion steht das Rad wieder gerade
  if (d.dran === 'steuer' && v.i) uebernimm(v.i);
  // Zuerst der ernste Anlass, sonst verschluckt ihn der Ruf
  if (v.beben && v.beben.n > gebebt) {
    gebebt = v.beben.n;
    if (alt.ich) bebe(v.beben.art);
  }
  if (d.dran) rufe();
}

/* ---------- Du bist dran: Bildschirm, Ton und, wo es geht, Vibration ---------- */
const ruf = { t: -99, nochmals: false };
let beruehrt = 0;
addEventListener('pointerdown', () => (beruehrt = eingabe()), true);
for (const art of ['pointerup', 'pointercancel']) addEventListener(art, () => eingabe(), true);
function rufe(nochmals = false) {
  ruf.t = performance.now();
  ruf.nochmals = nochmals;
  const st = v.platz?.slice(0, -1);
  ton.spiele(['steuer', 'licht', 'maschine', 'arm'].includes(st) ? `dran-${st}` : 'dran');
  bebe('dran');
}
/** Goldener Rand, solange man gebraucht wird, und ein Aufleuchten beim Ruf */
function leuchte(H, jetzt) {
  if (!v.dran) return;
  const s = (jetzt - ruf.t) / 1000;
  if (s > 8 && !ruf.nochmals && beruehrt < ruf.t) rufe(true);
  g.save();
  if (s < 1.4) {
    g.globalAlpha = 0.6 * Math.sin((s / 1.4) * Math.PI * 2) ** 2;
    g.fillStyle = F.gold;
    g.fillRect(0, 0, B, H);
  }
  g.globalAlpha = 1;
  g.strokeStyle = F.gold;
  g.lineWidth = 9;
  g.strokeRect(0, 0, B, H);
  g.restore();
}

beiLeichter((k) => sende({ a: 'leicht', k }));

/* ---------- Beitritt ---------- */
function zeigeBeitritt(grund = '') {
  zustand = 'beitritt';
  $('beitritt').hidden = false;
  $('raum').hidden = !!raum;
  if (grund) {
    $('raum').value = '';
    $('raum').placeholder = grund;
  }
  if (!$('name').value) $('name').value = merk('name') ?? '';
  const weg = v.huete ?? [];
  if (hut < 0 || weg.includes(hut)) hut = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((h) => !weg.includes(h)) ?? 0;
  const kiste = $('huete');
  kiste.replaceChildren();
  for (let h = 0; h < 10; h++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `Hut ${h + 1}`);
    b.disabled = weg.includes(h);
    b.className = h === hut ? 'an' : '';
    const q = leinwand(120, 166);
    figur(q.g, h, { x: 60, y: 156, s: 1.05, arm: 1.5 });
    b.append(q.c);
    b.onclick = () => {
      hut = h;
      ton.start();
      for (const [i, c] of [...kiste.children].entries()) c.className = i === h ? 'an' : '';
    };
    kiste.append(b);
  }
}
$('beitritt').onsubmit = (e) => {
  e.preventDefault();
  ton.start();
  wachhalten();
  if (!raum) {
    raum = $('raum').value.trim().toUpperCase();
    if (raum.length !== 4) {
      raum = '';
      return $('raum').focus();
    }
  }
  merk('name', $('name').value.trim());
  merk('hut', String(hut));
  merk('an', raum);
  /** @type {HTMLElement} */ (document.activeElement)?.blur();
  if (verbunden) sende({ a: 'hallo', name: $('name').value.trim(), hut });
  else verbinde();
};

/* ---------- Wach bleiben: ein winziges, unhörbares Video nach dem ersten Tippen ---------- */
const film = /** @type {HTMLVideoElement} */ ($('wach'));
// Safari hält den Bildschirm nicht wach, wenn «loop» gesetzt ist. Darum springt es selbst zurück.
film.ontimeupdate = () => {
  if (film.currentTime > Math.max(1, film.duration - 1.5)) film.currentTime = 0;
};
film.onended = () => {
  film.currentTime = 0;
  film.play().catch(() => {});
};
let darfWach = false;
function wachhalten() {
  if (!darfWach && !navigator.userActivation?.hasBeenActive) return;
  darfWach = true;
  if (film.paused) film.play().catch(() => {});
}
bl.beiTipp = () => {
  ton.start();
  wachhalten();
};

/* ---------- Zeichnen ---------- */
const o = {
  oben: 0,
  unten: 0,
  t: 0,
  dt: 0,
  sende,
  ort: [0, 0],
  pingN: 0,
  pingT: 0,
  klang: (k) => ton.spiele(k),
  gelernt,
  lage: () => v,
};
function gelernt(k, wahr) {
  if (!wahr || bekannt.includes(k)) return;
  bekannt.push(k);
  merk('gelernt', bekannt.join(','));
  sende({ a: 'gelernt', k });
}
let vorher = performance.now();
function runde(jetzt) {
  requestAnimationFrame(runde);
  if (zustand === 'beitritt') return;
  const dt = Math.max(0, Math.min(0.1, (jetzt - vorher) / 1000));
  vorher = jetzt;
  o.t = jetzt / 1000;
  o.dt = dt;
  bl.beginne();
  grund();
  const H = bl.h;
  if (ersetzt) return meldung('Schon offen', 'Das Spiel läuft in einem anderen Tab.');
  if (zustand === 'voll') return meldung('Volle Krake', 'Zehn Personen sind an Bord.');
  if (!v.ich) return meldung('Tiefsee', verbunden && !fernseher ? 'Der Fernseher fehlt noch' : 'Verbinde …');
  kopf();
  if (v.phase === 'szene') szene(H);
  else if (v.stueck && v.phase !== 'pause') stueck(H);
  else if (v.phase === 'hafen') hafen(H);
  else if (v.phase === 'schluss') meldung('Geschafft!', 'Dank euch leuchtet das Meer wieder', 200);
  else if (v.phase === 'pause') meldung('Pause', 'Gleich geht es weiter.', 200);
  else {
    spiel(H, jetzt);
    plan(H);
    tauschzeile(H);
  }
  if (v.phase === 'level') leuchte(H, jetzt);
  if (v.anfrage) anfrage(H);
  if (hilfe) hilfekarte(H);
  if (!verbunden || !fernseher) {
    fuell(g, band(20, H / 2 - 24, 350, 48), K);
    text(g, verbunden ? 'Der Fernseher ist weg …' : 'Verbinde neu …', 195, H / 2 + 9, 27, { farbe: F.gold });
  }
}
function grund() {
  g.fillStyle = F.tiefe[3];
  g.fillRect(0, 0, B, bl.h);
  [430, 330, 230].forEach((r, i) => kreis(g, 195, bl.h * 0.42, r, F.tiefe[2 - i]));
}
function meldung(titel, satz, y = bl.h / 2 - 40) {
  text(g, titel, 195, y, 58, { breit: 350 });
  text(g, satz, 195, y + 46, 26, { farbe: F.gold, breit: 350 });
}
function kopf() {
  bildnis(g, v.ich.hut, 40, 42, 25, v.ich.stuecke);
  const st = v.platz && NAMEN[v.platz.slice(0, -1)];
  text(g, v.ich.name, 80, 40, 32, { mitte: 'left', breit: 150 });
  text(
    g,
    v.job ? TITEL[v.job.typ] : v.phase === 'hafen' ? 'Im Hafen' : (st ?? (v.platz ? 'An Bord' : 'Kein Platz')),
    80,
    64,
    20,
    {
      mitte: 'left',
      farbe: F.gold,
      breit: 160,
    },
  );
  // Wach oder müde: offene Schlitze
  fuell(g, schild(244, 20, 92, 42, 4), K);
  fuell(g, v.muede >= 2 ? 'M252 42Q266 50 280 42Q266 47 252 42Z' : 'M252 41Q266 26 280 41Q266 56 252 41Z', F.creme);
  if (v.muede < 2) kreis(g, 266, 41, 5, K);
  for (let i = 0; i < 3; i++) fuell(g, `M${294 + i * 14} 30q6 11 0 22q-6 -11 0 -22Z`, i < 3 - v.muede ? F.gold : F.tiefe[1]);
  kreis(g, 364, 41, 20, K);
  kreis(g, 364, 41, 15, F.creme);
  text(g, '?', 364, 50, 27, { farbe: K });
  bl.flaeche(338, 14, 52, 54, { id: 'hilfe', tipp: () => (hilfe = !hilfe) });
  const h = v.hinweis;
  if (!h?.text) return;
  fuell(g, band(16, 78, 358, 42), K);
  text(g, h.text, 195, 108, 25, {
    breit: 326,
    farbe:
      h.art === 'gefahr'
        ? '#ff8a7d'
        : h.art === 'dran'
          ? F.gold
          : h.art === 'gut'
            ? '#a5f0e2'
            : h.art === 'extra'
              ? F.schlaf
              : F.creme,
  });
}
function spiel(H, jetzt) {
  o.oben = 132;
  o.unten = H - 258;
  gedrosselt(sende, jetzt);
  if (v.aufstieg) {
    const cy = (o.oben + H - 180) / 2;
    text(g, String(v.aufstieg.t), 60, cy, 70, { farbe: F.creme });
    pumpe(
      bl,
      o,
      220,
      cy,
      Math.min(150, (H - 190 - o.oben) / 2),
      () => {
        sende({ a: 'pumpen', n: 1 });
        ton.spiele('kurbel');
      },
      v.aufstieg.n,
    );
    if (v.aufstieg.n < 0.3)
      vormachen([
        {
          k: 'auf',
          an: true,
          immer: true,
          satz: 'Rauf und runter!',
          marke: [195, o.oben + 18],
          weg: (u) => [270, cy + Math.sin(u * 12) * 70],
        },
      ]);
    return;
  }
  if (v.schlaf) {
    kreis(g, 195, (o.oben + o.unten) / 2, 104, K);
    kreis(g, 195, (o.oben + o.unten) / 2, 92 + Math.sin(o.t * 4) * 4, F.gold);
    an(g, 195, (o.oben + o.unten) / 2 + 74, 1.25, 0, () => figur(g, v.ich.hut, { stuecke: v.ich.stuecke, schlaf: true }));
    bl.flaeche(40, o.oben, 310, o.unten - o.oben, { id: 'wach', ab: () => sende({ a: 'wecken' }) });
    return;
  }
  o.einfach = v.einfach;
  if (v.i) vormachen(INSTRUMENT[v.i.st](bl, v.i, o));
  else if (v.job) vormachen(aufgabe(bl, v.job, o));
  else {
    const y = (o.oben + o.unten) / 2 + 84;
    figur(g, v.ich.hut, { stuecke: v.ich.stuecke, x: 195, y, s: 1.45, geht: v.laeuft ? o.t : 0, arm: 0.5 });
    if (v.phase === 'warten')
      bl.knopf('los', 85, o.unten + 2, 220, 74, {
        wort: v.weiter ? 'Weiter!' : 'Los!',
        px: 44,
        tu: { tipp: () => sende({ a: 'los' }) },
      });
  }
}
/** Im Einstieg zeigt die Hand nur den einen Handgriff, um den es gerade geht */
const IM_EINSTIEG = {
  strom: ['herz'],
  ping: ['ping'],
  steuer: ['kurs', 'fahrt'],
  greifen: ['ziel', 'greif'],
};
/** Beim ersten Besuch macht eine Hand die Bewegung vor. Sie geht weg, sobald es einmal gelungen ist. */
function vormachen(liste) {
  if ((v.job || v.hafen) && !zoegert()) return;
  // Klappt etwas mehrmals nicht, geht das vor
  const not = notfall();
  const hilf = not && liste.find((q) => q.an && q.k === not.zeig);
  if (!hilf && v.hinweis?.text === 'Schau zum Fernseher') return;
  // Im Einstieg zeigt die Hand nur, wer dran ist. Zögert jemand, zeigt sie es auch, wenn es schon einmal gelang.
  const nur = v.dran === 'probieren' ? [liste.find((q) => q.an)?.k] : IM_EINSTIEG[v.dran];
  const h =
    hilf ||
    liste.find(
      (q) =>
        q.an &&
        (!nur || nur.includes(q.k)) &&
        (q.immer || v.hilf || !bekannt.includes(q.k) || (v.dran === 'steuer' && q.noetig)) &&
        !(v.dran === 'steuer' && !q.noetig),
    );
  if (!h || bl.finger.size) return;
  const [x, y] = h.weg((o.t / 2.2) % 1);
  bl.hand(x, y, 1);
  // Direkt am Element: was der Finger tun soll. Das Band oben sagt weiter, wozu.
  if (hilf || h.zettel || v.job || nur || v.aufstieg || v.hafen) return zettel(hilf ? not.wort : h.satz, h.marke);
  if (v.hinweis?.art === 'gefahr') return;
  fuell(g, band(16, 78, 358, 42), F.creme);
  text(g, h.satz, 195, 108, 25, { farbe: K, breit: 320 });
}
function zettel(satz, [mx, my]) {
  g.font = '800 25px Tief';
  const b = Math.min(340, g.measureText(satz).width + 36);
  const x = Math.max(10, Math.min(B - 10 - b, mx - b / 2));
  fuell(g, new Path2D(schild(x - 5, my - 25, b + 10, 50, 7)), K);
  fuell(g, new Path2D(schild(x, my - 20, b, 40, 5)), F.creme);
  text(g, satz, x + b / 2, my + 9, 25, { farbe: K, breit: b - 24 });
}

const REIHE = ['maschine', 'arm', 'licht', 'steuer'];
/** Besetzte Plätze brauchen einen zweiten Tipp innert zwei Sekunden, damit niemand aus Versehen stört */
const wahl = { id: '', bis: 0, bot: false };
function tippPlatz(id, wer) {
  if (id === v.platz) return;
  if (v.gebeten === id) return sende({ a: 'zurueck' });
  if (wer && !wer.schlaf && !wer.weg && !(wahl.id === id && o.t < wahl.bis)) {
    Object.assign(wahl, { id, bis: o.t + 2, bot: wer.bot });
    return spuere(30);
  }
  wahl.bis = 0;
  sende({ a: 'platz', p: id });
}
/** Über dem Plan: Rückfrage beim ersten Tipp oder die offene Anfrage mit Rückzug */
function tauschzeile(H) {
  const y = H - 214;
  if (v.gebeten && !v.anfrage) {
    fuell(g, new Path2D(schild(24, y, 342, 46, 6)), K);
    text(g, 'Anfrage läuft …', 40, y + 32, 23, { mitte: 'left', breit: 150 });
    fuell(g, new Path2D(schild(200, y + 6, 158, 34, 4)), F.creme);
    text(g, 'Zurückziehen', 279, y + 31, 23, { farbe: K, breit: 146 });
    bl.flaeche(192, y - 6, 180, 54, { id: 'zurueck', tipp: () => sende({ a: 'zurueck' }) });
  } else if (o.t < wahl.bis) {
    fuell(g, new Path2D(schild(24, y, 342, 46, 6)), F.greif);
    text(g, wahl.bot ? 'Nochmals tippen zum Übernehmen' : 'Nochmals tippen zum Tauschen', 195, y + 32, 23, {
      farbe: K,
      breit: 322,
    });
  }
}
/** Wer hier arbeitet: Anfangsbuchstabe in der Farbe der Figur */
function kuerzel(wer, x, y, r) {
  kreis(g, x, y, r, K);
  text(g, wer.kurz, x, y + r * 0.5, r * 1.5, { farbe: F.mantel[wer.hut], breit: r * 1.7 });
}
function plan(H) {
  const p = v.plan;
  if (!p) return;
  const y0 = H - 172;
  fuell(
    g,
    new Path2D(
      `M195 ${y0 - 8}Q172 ${y0 + 14} 110 ${y0 + 20}Q8 ${y0 + 28} 4 ${y0 + 88}Q6 ${y0 + 150} 60 ${y0 + 166}H330Q384 ${y0 + 150} 386 ${y0 + 88}Q382 ${y0 + 28} 280 ${y0 + 20}Q218 ${y0 + 14} 195 ${y0 - 8}Z`,
    ),
    K,
  );
  const jobs = Object.entries(p.jobs);
  const bogen = (x, b, h) =>
    `M${x} ${y0 + 162}V${y0 + 162 - h + 18}Q${x + 4} ${y0 + 162 - h + 4} ${x + b / 2} ${y0 + 162 - h}Q${x + b - 4} ${y0 + 162 - h + 4} ${x + b} ${y0 + 162 - h + 18}V${y0 + 162}Z`;
  const hoch = jobs.length ? 92 : 124;
  REIHE.forEach((st, i) => {
    const q = p.stationen[st];
    const b = 78;
    const x = 27 + i * 86;
    const n = q.p.length;
    q.p.forEach((wer, k) => {
      const id = st + (k + 1);
      const bb = b / n - (n > 1 ? 2 : 0);
      const xx = x + k * (b / n + 1);
      const ich = v.platz === id;
      const ruf = q.dran && !wer;
      fuell(
        g,
        new Path2D(bogen(xx, bb, hoch)),
        ich ? F.creme : wer ? '#c2682c' : ruf ? (Math.sin(o.t * 6) > 0 ? F.creme : F.gold) : F.gold,
      );
      if (wer)
        figur(g, wer.hut, {
          stuecke: wer.stuecke,
          x: xx + bb / 2,
          y: y0 + 138,
          s: hoch > 100 ? 0.66 : 0.46,
          schlaf: wer.schlaf || wer.weg,
          arm: 1.5,
        });
      if (wer) kuerzel(wer, xx + bb / 2, y0 + 125, n > 1 ? 14 : 17);
      if (q.dran && !ich) strich(g, new Path2D(bogen(xx, bb, hoch)), 4, F.creme);
      if (wahl.id === id && o.t < wahl.bis) strich(g, new Path2D(bogen(xx, bb, hoch)), 6, F.greif);
      if (v.gebeten === id) {
        kreis(g, xx + bb / 2, y0 + 162 - hoch + 8, 17, K);
        symbol(g, 'tausch', xx + bb / 2, y0 + 162 - hoch + 8, 0.8, Math.sin(o.t * 5) > 0 ? F.greif : F.creme);
      }
      bl.flaeche(xx - 2, y0 + 162 - hoch, bb + 4, hoch + 10, { id, tipp: () => tippPlatz(id, wer) });
      if (n > 1)
        symbol(
          g,
          {
            herz: 'herz',
            kabel: 'stoss',
            kurs: 'steuer',
            fahrt: 'frei',
            kegel: 'licht',
            ping: 'ping',
            ziel: 'fund',
            greif: 'arm',
          }[GRIFFE[st][k][0]],
          xx + bb / 2,
          y0 + 150,
          0.42,
          K,
          GRIFFE[st][k][0] === 'fahrt' ? -Math.PI / 2 : 0,
        );
    });
    if (n === 1) symbol(g, st, x + b / 2, y0 + 150, 0.5, K);
  });
  // Viele Aufgaben rücken zusammen, damit alle in die Reihe passen
  const eng = Math.min(1, 7 / jobs.length);
  jobs.forEach(([j, wer], i) => {
    const x = 195 + (i - (jobs.length - 1) / 2) * 52 * eng;
    const y = y0 + 40;
    const ich = v.platz === j;
    const not = j.startsWith('leck');
    kreis(g, x, y, 27 * eng, K);
    kreis(g, x, y, 23 * eng, not && Math.sin(o.t * 6) > 0 ? F.gefahr : ich ? F.creme : wer ? '#c2682c' : F.gold);
    symbol(g, j.replace(/\d/, ''), x, y, 0.95 * eng, K);
    if (wer) kuerzel(wer, x + 17 * eng, y + 17 * eng, 12);
    if (!wer) bl.flaeche(x - 26 * eng, y - 26, 52 * eng, 50, { id: j, tipp: () => sende({ a: 'platz', p: j }) });
  });
}
function anfrage(H) {
  const y = H / 2 - 90;
  g.fillStyle = 'rgba(11,9,32,.6)';
  g.fillRect(0, 0, B, H);
  bl.flaechen = [];
  fuell(g, schild(24, y, 342, 190, 10), K);
  bildnis(g, v.anfrage.hut, 74, y + 54, 27);
  symbol(g, 'tausch', 130, y + 54, 1.4, F.gold);
  text(g, `${v.anfrage.name} will tauschen`, 160, y + 62, 27, { mitte: 'left', breit: 195 });
  bl.knopf('ja', 40, y + 104, 150, 68, { wort: 'Ja!', tu: { tipp: () => sende({ a: 'tausch', ja: true }) } });
  bl.knopf('nein', 200, y + 104, 150, 68, {
    wort: 'Später',
    farbe: F.creme,
    px: 28,
    tu: { tipp: () => sende({ a: 'tausch', ja: false }) },
  });
}
/** Die Geschichte läuft am Fernseher. Überspringen geht nur gemeinsam. */
function szene(H) {
  const { gelesen: da, fehlen, st, jetzt } = v.szene;
  // Der Erzähler erklärt gerade einen Platz: Wer dort arbeitet, sieht es auch hier
  if (jetzt && jetzt === st) {
    kreis(g, 195, H / 2 - 180, 62 + Math.sin(o.t * 5) * 5, F.gold);
    symbol(g, st, 195, H / 2 - 180, 2.4, F.schwarz);
    meldung('Das bist du!', `Dein Platz: ${NAMEN[st]}`, H / 2 - 70);
  } else meldung('Schau hoch!', 'Die Geschichte läuft am Fernseher', H / 2 - 70);
  bl.knopf('weiter', 75, H / 2 + 30, 240, 86, {
    wort: da ? 'Warte …' : 'Weiter',
    px: 42,
    an: !da,
    tu: { tipp: () => sende({ a: 'weiter' }) },
  });
  if (da && fehlen) text(g, fehlen === 1 ? 'Eine Person schaut noch' : `${fehlen} schauen noch`, 195, H / 2 + 156, 27);
}
/** Drei Karten zur Wahl: Bild links, rechts Name und Wirkung */
function karten(H, { wahl, namen, texte }, titel, meine, a, male) {
  text(g, titel, 195, 122, 32, { breit: 350 });
  const hoch = Math.min(168, (H - 150) / 3 - 10);
  wahl.forEach((k, i) => {
    const y = 140 + i * (hoch + 10);
    fuell(g, schild(18, y, 354, hoch, 8), K);
    fuell(g, schild(26, y + 8, 338, hoch - 16, 6), meine === k ? F.creme : F.gold);
    an(g, 92, y + hoch / 2, 0.88, 0, () => male(k));
    text(g, namen[i], 160, y + hoch / 2 - 4, 27, { mitte: 'left', farbe: K, breit: 194 });
    text(g, texte[i], 160, y + hoch / 2 + 22, 18, { mitte: 'left', farbe: '#4a2a1a', breit: 194 });
    bl.flaeche(18, y, 354, hoch, { id: k, tipp: () => sende({ a, k }) });
  });
}
/** Ein Stück nur für dich. Die eigene Figur zeigt, wie es aussieht. */
function stueck(H) {
  const { rest } = v.stueck;
  karten(H, v.stueck, rest === null ? 'Wähl ein Stück für dich' : `Wähl ein Stück für dich (${rest})`, null, 'stueck', (k) => {
    kreis(g, 0, 0, 62, '#8a4a26');
    figur(g, v.ich.hut, { y: 58, s: 0.92, stuecke: [k], arm: 0.3, rand: F.creme });
  });
}
function hafen(H) {
  const h = v.hafen;
  if (h.zustand === 'bauen') return vormachen(bauen(bl, h.bau, o));
  // Nach dem Bau, oder wenn der Fernseher neu geladen hat, gilt der alte Zähler nicht mehr
  BAUSTAND.key = '';
  if (h.zustand === 'wahl') {
    return karten(H, h, h.runde === 2 ? 'Noch etwas dank Material!' : 'Stimmt ab: Was baut ihr ein?', h.stimme, 'stimme', (a) =>
      AUSBAUBILD[a](g),
    );
  }
  if (h.zustand === 'stueck') {
    const k = v.ich.stuecke.at(-1);
    an(g, 195, H / 2 + 20, 2.1, 0, () => figur(g, v.ich.hut, { stuecke: v.ich.stuecke, arm: -0.8 }));
    text(g, STUECKE[k]?.name ?? '', 195, H / 2 + 84, 42, { breit: 340 });
    text(g, STUECKE[k]?.text ?? '', 195, H / 2 + 122, 24, { breit: 350, farbe: F.gold });
    return;
  }
  if (h.zustand === 'bereit') {
    an(g, 195, 230, 1.6, 0, () => AUSBAUBILD[h.sieger]?.(g));
    text(g, h.namen[h.wahl.indexOf(h.sieger)] ?? '', 195, 340, 36, { breit: 340 });
    text(g, `Crew-Code ${h.code}`, 195, 384, 26, { farbe: F.gold });
    bl.knopf('bereit', 75, H - 190, 240, 86, {
      wort: h.bereit ? 'Warte …' : 'Weiter!',
      px: 42,
      an: !h.bereit,
      tu: { tipp: () => sende({ a: 'bereit' }) },
    });
    return;
  }
  meldung('Schaut hoch!', h.zustand === 'los' ? 'Was wurde gewählt?' : 'Es ist eingebaut', H / 2 - 30);
}

const HILFE = {
  steuer: ['Griff auf den Pfeil, Hebel hoch', 'Siehst Ziel und Strömung', 'Frag das Licht, wo frei ist'],
  licht: ['Ruf zeigt Wände, Regler: breit oder weit', 'Siehst, was im Dunkeln ist', 'Sag dem Steuer, wo frei ist'],
  maschine: ['Drück im Takt, Hebel verteilen Kraft', 'Siehst Kraft und Lärm', 'Frag, wer Kraft braucht'],
  arm: ['Greif Türkises, Schall vertreibt', 'Siehst die Munition', 'Du brauchst Licht auf dem Ziel'],
  sonst: ['Tippe unten auf einen Platz', 'Runde Knöpfe sind kleine Aufgaben', 'Müde? Wechsle den Platz'],
};
function hilfekarte(H) {
  const st = v.i?.st ?? 'sonst';
  g.fillStyle = 'rgba(11,9,32,.75)';
  g.fillRect(0, 0, B, H);
  bl.flaechen = [];
  const y = Math.max(60, H / 2 - 230);
  fuell(g, schild(20, y, 350, 430, 10), F.creme);
  symbol(g, st === 'sonst' ? 'frei' : st, 60, y + 46, 1.6, K);
  text(g, NAMEN[st] ?? 'An Bord', 98, y + 57, 36, { mitte: 'left', farbe: K, breit: 250 });
  [
    ['Du', 'greif'],
    ['Nur du', 'fund'],
    ['Ihr', 'tausch'],
  ].forEach(([wort, sym], i) => {
    const yy = y + 108 + i * 76;
    kreis(g, 58, yy, 23, K);
    symbol(g, sym, 58, yy, 0.9, F.gold);
    text(g, wort, 94, yy - 8, 20, { mitte: 'left', farbe: '#8a4a26' });
    text(g, HILFE[st][i], 94, yy + 17, 23, { mitte: 'left', farbe: K, breit: 262 });
  });
  text(g, 'Tippen zum Schliessen', 195, y + 414, 19, { farbe: '#8a4a26' });
  bl.flaeche(0, 0, B, H, { id: 'zu', tipp: () => (hilfe = false) });
  if (kannBeben()) {
    bl.knopf('beben', 60, y + 306, 270, 58, { wort: 'Vibration testen', px: 26, tu: { tipp: () => bebe('test') } });
    text(g, 'Nichts gespürt? Schau in den Einstellungen des Handys', 195, y + 384, 17, { farbe: '#4a2a1a', breit: 320 });
  } else text(g, 'Dieser Browser kann nicht vibrieren', 195, y + 344, 20, { farbe: '#4a2a1a', breit: 320 });
}

/** @type {any} */ (window).handy = {
  ansicht: () => v,
  blatt: bl,
  sende,
  dreh: () => L.dreh,
  bau: () => BAUSTAND,
  pflege: () => PFLEGESTAND.weg,
};
document.fonts.load('800 40px Tief').finally(() => {
  verbinde();
  requestAnimationFrame(runde);
});
