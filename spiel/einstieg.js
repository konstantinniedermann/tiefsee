// Der sanfte Einstieg in Level 1: erst das Ziel, dann probieren alle ihre Station, dann eine Station nach der anderen.
import { entfernung, ping } from './boot.js';
import { anwesend, darf, inhaber, stationVon } from './crew.js';
import { klang, melde } from './hilfen.js';
import { W } from './werte.js';

export const STATIONSNAME = { steuer: 'ans Steuer', licht: 'ans Licht', maschine: 'ans Herz', arm: 'ans Tentakel' };
/** bot: was der Fernseher sagt, wenn ein Computer-Mitspieler dran ist. mensch: Aufforderung mit Namen. */
export const SCHRITTE = [
  {
    was: 'strom',
    st: 'maschine',
    griffe: ['herz'],
    bot: 'pumpt das Herz',
    mensch: 'Pump das Herz im Takt!',
    wozu: 'Das gibt der Krake Kraft',
    fertig: 'Das Herz schlägt!',
    dann: 'Mit Kraft schwimmt und leuchtet sie',
  },
  {
    was: 'ping',
    st: 'licht',
    griffe: ['ping'],
    bot: 'ruft ins Dunkel',
    mensch: 'Ruf ins Dunkel!',
    wozu: 'Das Echo zeigt, wo Wände sind',
    fertig: 'Das Echo ist zurück!',
    dann: 'Nur das Licht sieht es. Sagt dem Steuer, wo frei ist',
  },
  {
    was: 'steuer',
    st: 'steuer',
    griffe: ['kurs', 'fahrt'],
    bot: 'steuert hinaus',
    mensch: 'Fahr los!',
    wozu: 'Der Pfeil oben rechts zeigt zum Leuchtfeuer',
    fertig: 'Wir fahren!',
    dann: 'Beim Leuchtfeuer sind wir sicher',
    offen: 'Am Steuer könnt ihr jederzeit losfahren',
  },
  {
    was: 'greifen',
    st: 'arm',
    griffe: ['ziel', 'greif'],
    bot: 'greift nach dem Fund',
    mensch: 'Greif das Türkise!',
    wozu: 'Türkises ist Material für die Krake',
    fertig: 'Gefunden!',
    dann: 'Damit wächst sie im Hafen',
    offen: 'Unterwegs liegt noch mehr Türkises',
  },
];

/** Wer den Handgriff gerade tun darf. Menschen gehen vor. Bei geteilten Plätzen zählen beide Hälften. */
const macher = (G, griffe) => {
  const p = anwesend(G).filter((f) => griffe.some((q) => darf(G, f, q)));
  return p.find((f) => !f.bot) ?? p[0];
};
export const freierPunkt = (G, karte, d) => {
  const vor = karte.wegPunkt(G.s + 500);
  const w0 = Math.atan2(vor.y - G.boot.y, vor.x - G.boot.x);
  let best = null;
  for (let i = 0; i < 12; i++) {
    const w = w0 + (i % 2 ? 1 : -1) * i * 0.25;
    const p = { x: G.boot.x + Math.cos(w) * d, y: G.boot.y + Math.sin(w) * d };
    const f = Math.min(120, karte.frei(p.x, p.y)) - i * 4;
    if (!best || f > best.f) best = { ...p, f };
  }
  return { x: Math.round(best.x), y: Math.round(best.y) };
};

function beginne(G, L, karte) {
  const s = SCHRITTE[L.nr];
  L.seit = G.zeit;
  L.danach = 0;
  L.offen = false;
  L.ping = G.ping?.n ?? 0;
  L.x = G.boot.x;
  L.y = G.boot.y;
  if (s.was === 'strom') G.strom.druck = Math.min(G.strom.druck, 0.35);
  // Das Rad steht vom Probieren noch schräg. Losfahren soll, wer jetzt dreht.
  if (s.was === 'steuer') Object.assign(G.boot, { kurs: -Math.PI / 2, fahrt: 0 });
  if (s.was === 'greifen') {
    L.id = `a${++G.laufNr}`;
    G.funde.push({ id: L.id, art: 'material', hell: true, ...freierPunkt(G, karte, W.einstieg.fund) });
  }
}
function geschafft(G, L, was) {
  if (was === 'strom') return G.strom.druck > 0.65;
  if (was === 'ping') return (G.ping?.n ?? 0) > L.ping;
  if (was === 'steuer') return Math.hypot(G.boot.x - L.x, G.boot.y - L.y) > 380;
  return G.genommen.includes(L.id);
}
function auftrag(G, s, L) {
  const wer = macher(G, s.griffe);
  const da = wer ?? inhaber(G, `${s.st}1`) ?? inhaber(G, `${s.st}2`);
  const alt = G.zeit - L.seit;
  let text = `Wer geht ${STATIONSNAME[s.st]}?`;
  if (wer) text = wer.bot ? `${wer.name} ${s.bot}` : `${wer.name}: ${s.mensch}`;
  else if (da) text = `${da.name} geht ${STATIONSNAME[s.st]}`;
  return {
    st: s.st,
    was: s.was,
    text: L.danach ? (L.offen ? 'Weiter geht es' : s.fertig) : text,
    wozu: L.danach ? (L.offen ? s.offen : s.dann) : s.wozu,
    seit: L.seit,
    wer: L.danach ? null : (wer?.id ?? null),
    frei: !da && !L.danach,
    hilf: !L.danach && alt > W.einstieg.hilfe,
    danach: !!L.danach,
    schritt: true,
  };
}

export const EINSTIEG = {
  start(_G, L) {
    L.nr = -2;
    L.seit = null;
  },
  schritt(G, L, D, karte) {
    G.lehre = true;
    L.seit ??= G.zeit;
    const t = G.zeit - L.seit;
    if (L.nr < 2) G.liegt = true;
    if (L.nr === -2) {
      G.auftrag = { st: null, was: 'ziel', text: D.text, wozu: D.wozu, seit: L.seit, schritt: true };
      if (t < W.einstieg.ziel) return false;
      L.nr = anwesend(G).some((f) => !f.bot && stationVon(f.platz)) ? -1 : 0;
      L.seit = G.zeit;
      if (L.nr === 0) beginne(G, L, karte);
      return false;
    }
    if (L.nr === -1) {
      G.auftrag = {
        st: null,
        was: 'probieren',
        text: 'Probiert eure Station aus',
        wozu: 'Euer Handy zeigt, wie es geht',
        seit: L.seit,
        hilf: t > W.einstieg.hilfe,
        schritt: true,
      };
      const alle = anwesend(G)
        .filter((f) => !f.bot && stationVon(f.platz))
        .every((f) => G.zeit - (f.probiert ?? G.zeit) > W.einstieg.probieren);
      if ((!alle || t < 4) && t < W.einstieg.weiter) return false;
      L.nr = 0;
      beginne(G, L, karte);
      return false;
    }
    const s = SCHRITTE[L.nr];
    // Die Kraft soll beim Lernen der anderen Stationen nicht ausgehen
    if (L.nr > 0) G.strom.druck = Math.max(G.strom.druck, 0.6);
    if (s.was === 'greifen') {
      G.schub = 0.25;
      const f = G.funde.find((q) => q.id === L.id);
      if (f && !G.arme.some((a) => a.phase !== 'ruhe') && entfernung(G, f.x, f.y) > 700)
        Object.assign(f, freierPunkt(G, karte, W.einstieg.fund));
    }
    if (!L.danach) {
      const ok = t >= W.einstieg.lesen && geschafft(G, L, s.was);
      if (ok || t > W.einstieg.weiter) {
        L.danach = G.zeit;
        if (ok) melde(G, 'gelernt', { was: s.was });
        // Von selbst weiter, damit niemand hängen bleibt
        else if (s.was === 'strom') G.strom.druck = 0.8;
        else if (s.was === 'ping') ping(G, karte);
        else L.offen = true;
        const f = G.figuren[G.auftrag?.wer];
        if (ok && f) klang(f, 'gut');
      }
    } else if (G.zeit - L.danach > W.einstieg.danach) {
      if (++L.nr >= SCHRITTE.length) {
        G.auftrag = null;
        return true;
      }
      beginne(G, L, karte);
    }
    G.auftrag = auftrag(G, SCHRITTE[L.nr], L);
    return false;
  },
};
