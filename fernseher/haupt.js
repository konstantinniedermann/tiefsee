// Fernsehseite: führt den einzigen Spielstand, zeichnet und verbindet die Handys.
import { BotCrew } from '../bots/bot.js';
import { AUSBAUTEN, liesCode } from '../spiel/ausbau.js';
import { szenenteil } from '../spiel/geschichte.js';
import { leckAuf } from '../spiel/jobs.js';
import { LEVELS } from '../spiel/levels/alle.js';
import {
  karteVon,
  neueRunde,
  neuesSpiel,
  oeffneHafen,
  STANDVERSION,
  schritt,
  setzeBots,
  setzeLevel,
  sichere,
  starte,
  zumFeuer,
} from '../spiel/spiel.js';
import { SCHRITT } from '../spiel/werte.js';
import { rufeRammer } from '../spiel/wesen.js';
import { Ton } from '../ton/ton.js';
import { F, fuell, schild, setzeSchrift, text } from '../zeichnen/stift.js';
import { LevelBild } from './bild.js';
import { buch, buchZu, untertitel } from './buch.js';
import { kapitel } from './geschichte.js';
import { Leitung } from './leitung.js';
import { hafen, qrBild, schluss, warteraum } from './szenen.js';

/** @type {any} */
const $ = (id) => document.getElementById(id);
const leinwand = /** @type {HTMLCanvasElement} */ ($('bild'));
const g = /** @type {CanvasRenderingContext2D} */ (leinwand.getContext('2d', { alpha: false }));
const MERK = 'tiefsee-stand';
const saat = () => (Math.random() * 2 ** 31) | 0;

let G = neuesSpiel({ saat: saat(), geschichte: true });
let bots = new BotCrew(saat());
let gemerkt = liesStand();
let info = null;
let qr = null;
let ws = null;
let getrennt = false;
let ersetzt = false;
let menuOffen = false;
let bildzeit = false;
let raffer = 1;
const bild = new LevelBild();
const ton = new Ton();
const leitung = new Leitung({ spiel: G, sende: (m) => ws?.readyState === 1 && ws.send(JSON.stringify(m)) });

/* ---------- Speichern ---------- */
function liesStand() {
  try {
    const s = JSON.parse(localStorage.getItem(MERK) ?? 'null');
    return s?.v === STANDVERSION && Date.now() - s.wann < 12 * 3600e3 ? s : null;
  } catch {
    return null;
  }
}
function merke() {
  if (G.phase !== 'level' && G.phase !== 'hafen') return;
  try {
    localStorage.setItem(MERK, JSON.stringify({ ...G, wann: Date.now(), ereignisse: [], blasen: {} }));
  } catch {
    // Ohne Speicher bleibt der Crew-Code
  }
}
function setzeSpiel(neu) {
  const da = [...leitung.da];
  G = neu;
  leitung.spiel = G;
  leitung.bekannt.clear();
  leitung.da.clear();
  for (const id of da) leitung.empfange({ t: 'da', id });
  letztes = G.ereignisNr;
  bots = new BotCrew(saat());
  if (G.phase === 'level') bild.setze(G.level);
}
/** Beim letzten Leuchtfeuer weiter */
function setzeFort() {
  const s = gemerkt;
  gemerkt = null;
  if (!s) return;
  delete s.wann;
  delete s.gemerkt;
  delete s.weiter;
  s.angehalten = false;
  if (s.phase === 'level') zumFeuer(s);
  for (const f of Object.values(s.figuren)) if (!f.bot) f.da = false;
  setzeSpiel(s);
}
function neueReise(reise = null) {
  localStorage.removeItem(MERK);
  gemerkt = null;
  setzeSpiel(neueRunde(G, { saat: saat(), reise }));
}

/* ---------- Verbindung ---------- */
let besetzt = 0;
let puls = Date.now();
function verbinde(neu = false) {
  ws = new WebSocket(
    `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?rolle=fernseher${neu ? '&neu=1' : ''}`,
  );
  const dieser = ws;
  puls = Date.now();
  ws.onopen = () => {
    leitung.da.clear();
    leitung.bekannt.clear();
    fetch('/info')
      .then((r) => r.json())
      .then((d) => {
        info = d;
        qr = qrBild(d);
      });
  };
  ws.onmessage = (e) => {
    puls = Date.now();
    const m = JSON.parse(e.data);
    if (m.t === 'besetzt') {
      besetzt++;
      return;
    }
    getrennt = false;
    besetzt = 0;
    if (m.t === 'ersetzt') ersetzt = true;
    else leitung.empfange(m);
  };
  ws.onclose = () => {
    if (ws !== dieser) return;
    getrennt = true;
    for (const id of [...leitung.da]) leitung.empfange({ t: 'weg', id });
    if (!ersetzt) setTimeout(verbinde, 1000);
  };
}
// Schlief der Laptop, merkt der Browser den Abbruch oft nicht selbst
setInterval(() => {
  if (ersetzt || !ws || ws.readyState !== 1 || Date.now() - puls < 9000) return;
  const alt = ws;
  ws = null;
  alt.close();
  getrennt = true;
  for (const id of [...leitung.da]) leitung.empfange({ t: 'weg', id });
  verbinde();
}, 1500);

/* ---------- Takt ---------- */
let vorher = performance.now();
let rest = 0;
let letztes = 0;
let zeit = 0;
let langsam = 0;
const dauer = [];
function runde(jetzt) {
  requestAnimationFrame(runde);
  const dt = Math.max(0, Math.min(0.25, (jetzt - vorher) / 1000));
  vorher = jetzt;
  if (ersetzt || besetzt > 2) return hinweis('Läuft auf einem anderen Bildschirm. Klick holt es hierher');
  G.gemerkt = !!gemerkt && G.phase === 'warten';
  if (G.weiter) setzeFort();
  rest += dt * raffer;
  if (!G.pausiert) zeit += dt;
  G.stimme = ton.stimme;
  while (rest >= SCHRITT) {
    if (!G.pausiert) bots.takt(G);
    schritt(G);
    rest -= SCHRITT;
  }
  for (const e of G.ereignisse) {
    if (e.n <= letztes) continue;
    letztes = e.n;
    if (e.typ === 'levelstart') bild.setze(G.level);
    bild.ereignis(e);
    ton.ereignis(e);
    if (['gesichert', 'ausbau', 'stueck'].includes(e.typ)) merke();
    if (e.typ === 'ankunft') G.level >= LEVELS.length ? localStorage.removeItem(MERK) : merke();
  }
  leitung.takt(jetzt);
  ton.lage(G, dt);
  ton.halte(G.pausiert);
  ton.erzaehle(G.phase === 'level' && G.szene && G.level === 1 ? szenenteil(G).k : null);
  if (!G.szene) buchZu();
  const t0 = performance.now();
  zeichne(dt);
  if (bildzeit) {
    dauer.push(performance.now() - t0);
    if (dauer.length > 60) dauer.shift();
    text(
      g,
      `${(dauer.reduce((a, b) => a + b, 0) / dauer.length).toFixed(1)} ms, ${Math.round(1 / Math.max(dt, 0.001))} Bilder/s`,
      1880,
      180,
      44,
      { rand: 10, mitte: 'right' },
    );
  }
  sparen(dt);
  leiste();
}
/** Untertitel: von Hand mit U, sonst nur, wenn keine Stimme da ist */
let mitlesen = null;
function zeichne(dt) {
  spielbild(dt);
  if (G.pausiert) {
    g.fillStyle = 'rgba(11,9,32,.72)';
    g.fillRect(0, 0, 1920, 1080);
    text(g, 'Pause', 960, 300, 150, { rand: 20 });
    text(g, G.angehalten ? 'Leertaste: weiter' : 'Handy entsperren oder neu scannen', 960, 390, 60);
    if (qr) g.drawImage(qr, 780, 440, 360, 360);
  }
  if (getrennt && G.phase !== 'warten') text(g, 'Verbindung unterbrochen …', 960, 1050, 50, { rand: 12 });
}
function spielbild(dt) {
  if (G.phase === 'warten') warteraum(g, G, zeit, info, qr, gemerkt);
  else if (G.phase === 'level' && G.szene && G.level > 1) kapitel(g, G, zeit);
  else if (G.phase === 'level') {
    if (!bild.welt) bild.setze(G.level);
    const level = (ziel) => bild.zeichne(ziel, G, zeit, G.pausiert ? 0 : dt, G.pausiert ? 0 : rest);
    if (!G.szene) return level(g);
    buch(g, G, zeit, level);
    if (mitlesen ?? !ton.stimmeDa) untertitel(g, G);
  } else if (G.phase === 'hafen') hafen(g, G, zeit);
  else schluss(g, G, zeit);
}
function hinweis(s) {
  g.fillStyle = F.tiefe[3];
  g.fillRect(0, 0, 1920, 1080);
  fuell(g, schild(360, 460, 1200, 160), F.schwarz);
  text(g, s, 960, 560, 60, { breit: 1120 });
}
/** Unter 50 Bildern pro Sekunde zuerst weniger Teilchen, dann weniger Auflösung */
let stufe = 0;
function sparen(dt) {
  langsam += ((dt > 1 / 50 ? 1 : 0) - langsam) * 0.01;
  if (langsam > 0.6 && document.visibilityState === 'visible' && stufe < 2) {
    stufe++;
    langsam = 0;
    if (stufe === 1) bild.teile = 0.3;
    else {
      leinwand.width = 1440;
      leinwand.height = 810;
      g.setTransform(0.75, 0, 0, 0.75, 0, 0);
    }
  }
}

/* ---------- Bedienung am Laptop ---------- */
let leisteStand = '';
function leiste() {
  const n = Object.values(G.figuren).filter((f) => f.bot).length;
  const alle = Object.keys(G.figuren).length;
  const zustand = [G.phase, n, alle, !!gemerkt, G.pausiert].join();
  if (zustand === leisteStand) return;
  leisteStand = zustand;
  $('leiste').hidden = !(G.phase === 'warten' || G.phase === 'schluss');
  $('botzahl').textContent = n;
  $('los').hidden = G.phase !== 'warten';
  $('los').disabled = alle < 1;
  $('los').style.opacity = alle < 1 ? 0.4 : 1;
  $('weiter').hidden = !gemerkt || G.phase !== 'warten';
  $('weiter').textContent = gemerkt
    ? `Weiter: ${LEVELS[Math.min(3, gemerkt.level - (gemerkt.phase === 'hafen' ? 0 : 1))].name}`
    : '';
  $('bots').hidden = G.phase !== 'warten';
  $('code').hidden = G.phase !== 'warten';
  $('neu').hidden = G.phase !== 'schluss';
}
const anzahlBots = () => Object.values(G.figuren).filter((f) => f.bot).length;
document.addEventListener('click', (e) => {
  ton.start();
  if (ersetzt || besetzt > 2) {
    // Den Stand des anderen Bildschirms kennt dieser nicht: Es geht beim letzten hier gesicherten weiter
    ersetzt = false;
    besetzt = 0;
    return verbinde(true);
  }
  const b = /** @type {HTMLElement} */ (e.target).closest('button');
  if (b?.dataset.b) setzeBots(G, anzahlBots() + Number(b.dataset.b));
});
$('los').onclick = () => {
  if (G.phase === 'warten' && Object.keys(G.figuren).length) starte(G);
};
$('weiter').onclick = setzeFort;
$('neu').onclick = () => neueReise();
$('code').oninput = () => {
  const r = liesCode($('code').value);
  if (!r) return;
  neueReise(r);
  $('code').value = '';
  $('code').blur();
};
$('menuknopf').onclick = () => menu(!menuOffen);
document.addEventListener('keydown', (e) => {
  ton.start();
  if (e.target === $('code')) return;
  if (e.key === ' ' && G.phase !== 'warten' && !e.repeat) {
    // Sonst löst die Leertaste zusätzlich den zuletzt geklickten Knopf aus
    e.preventDefault();
    G.angehalten = !G.angehalten;
  }
  if (e.key === 'u' || e.key === 'U') mitlesen = !(mitlesen ?? !ton.stimmeDa);
  if (e.key === 't' || e.key === 'T') menu(!menuOffen);
  if (e.key === '+') setzeBots(G, anzahlBots() + 1);
  if (e.key === '-') setzeBots(G, anzahlBots() - 1);
  if (e.key === 'Enter' && G.phase === 'warten' && Object.keys(G.figuren).length) starte(G);
  if (e.key === 'f') document.documentElement.requestFullscreen?.();
});

/* ---------- Testmenü ---------- */
function springe(nr, feuer) {
  G.einfuehrung = nr === 1 && !feuer;
  setzeLevel(G, nr);
  if (feuer) {
    const karte = karteVon(nr);
    const [x, y] = karte.knoten[feuer];
    Object.assign(G.boot, { x, y });
    G.s = karte.stelle(feuer);
    G.feuer = karte.D.feuer.slice(0, karte.D.feuer.indexOf(feuer) + 1);
    for (const L of G.lagen) if (karte.stelle(karte.D.lagen[L.i].bei) <= G.s) L.z = 'fertig';
  }
  G.phase = 'warten';
  starte(G, nr);
}
function menu(offen) {
  menuOffen = offen;
  const m = $('menu');
  m.hidden = !offen;
  if (!offen) return;
  m.replaceChildren();
  const teil = (titel, knoepfe) => {
    const h = document.createElement('h2');
    h.textContent = titel;
    const d = document.createElement('div');
    for (const [name, tu, an] of knoepfe) {
      const b = document.createElement('button');
      b.textContent = name;
      if (an) b.className = 'an';
      b.onclick = () => {
        tu();
        menu(true);
      };
      d.append(b);
    }
    m.append(h, d);
  };
  teil(
    'Computer-Mitspieler',
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [String(n), () => setzeBots(G, n), anzahlBots() === n]),
  );
  LEVELS.forEach((L) => {
    teil(`${L.nr} ${L.name}`, [
      ['Anfang', () => springe(L.nr, null)],
      ...L.feuer.map((k, i) => [`Feuer ${i + 1}`, () => springe(L.nr, k)]),
    ]);
  });
  teil(
    'Ausbauten',
    Object.entries(AUSBAUTEN).map(([k, a]) => [
      a.name,
      () => (G.ausbau = G.ausbau.includes(k) ? G.ausbau.filter((q) => q !== k) : [...G.ausbau, k]),
      G.ausbau.includes(k),
    ]),
  );
  teil('Auslösen', [
    ['Wesen', () => G.phase === 'level' && rufeRammer(G, karteVon(G.level), 1)],
    ['Leck', () => G.phase === 'level' && leckAuf(G)],
    ['Hülle fast weg', () => (G.huelle = 0.05)],
    ['Alle müde', () => Object.values(G.figuren).forEach((f) => Object.keys(f.muede).forEach((s) => (f.muede[s] = 130)))],
    ['Hafen', () => G.phase === 'level' && oeffneHafen(G)],
    ['Schlussbild', () => (G.phase = 'schluss')],
    ['Grosse Krake', () => (G.gross = !G.gross), G.gross],
  ]);
  teil('Anzeige', [
    ['Zeitraffer', () => (raffer = raffer > 1 ? 1 : 4), raffer > 1],
    ['Bildzeit', () => (bildzeit = !bildzeit), bildzeit],
    ['Klare Schrift', () => schriftart(!G.klar), G.klar],
    ['Ton aus', () => ton.stumm(!ton.still), ton.still],
    ['Vollbild', () => document.documentElement.requestFullscreen?.()],
  ]);
  teil('Spiel', [
    ['Neue Reise', () => neueReise()],
    ['Schliessen', () => setTimeout(() => menu(false))],
  ]);
}
function schriftart(klar) {
  G.klar = klar;
  setzeSchrift(klar);
  document.body.classList.toggle('klar', klar);
}

/** Für Prüfungen im Browser: Zeit je Bild, gemessen über 40 Bilder */
/** @type {any} */ (window).tiefsee = {
  spiel: () => G,
  springe,
  merke,
  sichere: () => sichere(G),
  setzeBots: (n) => setzeBots(G, n),
  oeffneHafen: () => oeffneHafen(G),
  zeichne: () => zeichne(0),
  ton,
  raffer: (n) => (raffer = n),
  tempo(n = 40) {
    g.getImageData(0, 0, 1, 1);
    const a = performance.now();
    for (let i = 0; i < n; i++) {
      zeit += 1 / 60;
      zeichne(1 / 60);
    }
    g.getImageData(0, 0, 1, 1);
    return +((performance.now() - a) / n).toFixed(2);
  },
};
document.fonts.load('800 40px Tief').then(() => {
  verbinde();
  requestAnimationFrame(runde);
});
