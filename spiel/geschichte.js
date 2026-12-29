// Der rote Faden: Die Schemen aus Zwielicht holen eine weit entfernte Boje voll Glut und kommen nicht mehr heim. Siedlung um Siedlung erfahren
// sie, warum aus der Tiefe immer weniger Funken steigen, und gehen dem auf den Grund.
import { entfernung } from './boot.js';
import { anwesend } from './crew.js';
import { klemme, melde } from './hilfen.js';

/**
 * Vor jedem Level läuft ein Film. Der erste ist das Buch: k ist die Seite, text liest der Erzähler, d gilt ohne Aufnahme.
 * wie: bleibt auf dem Blatt dieser Seite, es wird nicht umgeblättert.
 * Die Kapitel 2 bis 4 sind noch grob und werden später zu Buchseiten.
 */
export const KAPITEL = [
  {
    titel: 'Die ferne Boje',
    teile: [
      { k: 'titel', d: 4 },
      {
        k: 'ort',
        d: 23,
        text: 'Es war einmal, tief unten im Meer, ein Hang, der war so gross, dass niemand je sein Ende gesehen hatte. Man nannte ihn die Neige. Aus ihrer Tiefe stiegen seit jeher leuchtende Funken auf, und niemand wusste, woher sie kamen. Ganz oben am Rand aber lag eine kleine Stadt mit spitzen Dächern. Sie hiess Zwielicht.',
      },
      {
        k: 'funken',
        wie: 'ort',
        d: 16,
        text: 'Dort fing man die Funken ein, draussen am Riff, in grossen Bojen. War eine Boje voll, kam ihre Glut in die Laterne hoch über der Stadt. Die bündelte das Licht und bewahrte es auf, für alle Strassen und alle Stuben.',
      },
      {
        k: 'volk',
        d: 11.5,
        text: 'In Zwielicht lebte das Volk der Schemen. Schemen sind lebendige Schatten. Und weil es ohne Licht keinen Schatten gibt, hüteten sie jeden Funken wie einen Schatz.',
      },
      {
        k: 'ambra',
        d: 26.5,
        text: 'Doch die Bojen lagen weit draussen im Dunkeln, und allein kam niemand hin. Dafür gab es Ambra. Sie war eine uralte Krake, und in ihrem Bauch brannte ein warmes Licht. Die Schemen stiegen ein, gaben ihrem alten Herzen den Takt und leuchteten ihr den Weg. Und Ambra schwamm hinaus und holte mit ihren langen Armen die Bojen ein. Nur gemeinsam brachten sie das Licht nach Hause.',
      },
      {
        k: 'schwund',
        d: 20,
        text: 'Lange ging das gut. Doch in letzter Zeit stiegen immer weniger Funken auf. Manche Boje blieb leer. Die Leuchtfische zogen fort, und am Riff verloren die Korallen ihre Farbe. Etwas hatte sich verändert, tief unten im Meer. Und in Zwielicht begann man, sich Sorgen zu machen.',
      },
      {
        k: 'boje',
        d: 14.5,
        text: 'Weil die Bojen nahe am Riff immer öfter leer blieben, musste man nun auch die weit entfernten einholen. Eine von ihnen trieb tief hinter dem Riff in der Strömung, so weit draussen, wie schon lange niemand mehr gewesen war.',
      },
      {
        k: 'crew',
        d: 8,
        text: 'Da traten ein paar Mutige vor und stiegen in Ambras Bauch. Und dort gab es für alle etwas zu tun.',
      },
      {
        k: 'herz',
        wie: 'crew',
        d: 9.5,
        st: 'maschine',
        text: 'Am Herzen gibt man ihr den Takt, ruhig und gleichmässig. Das schenkt ihr Kraft, und diese Kraft verteilt man.',
      },
      {
        k: 'steuer',
        wie: 'crew',
        d: 5,
        st: 'steuer',
        text: 'Am Steuer zeigt man ihren Armen, wohin die Reise geht.',
      },
      {
        k: 'licht',
        wie: 'crew',
        d: 8,
        st: 'licht',
        text: 'Am Licht lenkt man die Lampe und nutzt das Sonar, um sich im Dunkeln zurechtzufinden.',
      },
      {
        k: 'arm',
        wie: 'crew',
        d: 11,
        st: 'arm',
        text: 'Ambra überlässt den Schemen die Steuerung eines ihrer Tentakel. Damit greift man, was draussen im Wasser treibt, und holt es an Bord.',
      },
      {
        k: 'schall',
        wie: 'crew',
        d: 14,
        st: 'arm',
        text: 'Doch nicht alles im Meer ist freundlich. Manches hat Hunger, und manches versperrt den Weg. Dagegen hilft der Schall: Ein kräftiger Stoss vertreibt Angreifer und sprengt Felsen aus dem Weg.',
      },
      {
        k: 'aufbruch',
        d: 13,
        text: 'In Ambras Bauch begann jemand, den Takt zu schlagen. Einmal. Zweimal. Da öffnete die alte Krake die Augen, liess den Hafen los, und schwamm hinaus ins Dunkel.',
      },
    ],
  },
  {
    titel: 'Der Wegweiser',
    teile: [
      { k: 'oben', d: 8.5, text: ['Ihr habt die Boje!', 'Doch ein Felssturz versperrt den Heimweg'] },
      { k: 'unten', d: 11, text: ['Dieses Wesen kennt einen anderen Weg.', 'Es hängt im Kelp fest. Befreit es!'] },
    ],
  },
  {
    titel: 'Das Horn',
    teile: [
      { k: 'oben', d: 8.5, text: ['Ihr habt es befreit!', 'Doch die Strömung reisst euch hinab'] },
      { k: 'unten', d: 11, text: ['Einst rief ein Horn die Strömung.', 'Es liegt im Wrack. Bergt es!'] },
    ],
  },
  {
    titel: 'Der Schlafende',
    teile: [
      { k: 'oben', d: 8.5, ruf: true, text: ['Das Horn ist an Bord!', 'Sein Klang reicht bis zum Grund'] },
      { k: 'unten', d: 11, text: ['Von hier kamen die Funken. Hier schläft', 'ihr Ursprung. Weckt ihn, alle zusammen!'] },
    ],
  },
];
/** So tief schläft das Wesen, in Metern */
export const GANZ_UNTEN = 1550;

/** Ruhe nach jeder gesprochenen Seite, darin blättert sie um */
export const ATEM = 1.5;
/** t: Sekunden seit Beginn, wer: Reihenfolge, in der die Crew vorgestellt wird, Menschen zuerst */
export const neueSzene = (G) => ({
  t: 0,
  // Länge der gesprochenen Seiten in Sekunden. Steht für den ganzen Film fest, sonst spränge er
  stimme: { ...G.stimme },
  wer: anwesend(G)
    .toSorted((a, b) => Number(a.bot) - Number(b.bot))
    .map((f) => f.id),
});
/** Der laufende Abschnitt: von wann er zählt, wie lange er dauert, und die Dauer des ganzen Films */
export function szenenteil(G) {
  const s = G.szene;
  let ganz = 0;
  let jetzt = null;
  for (const q of KAPITEL[G.level - 1].teile) {
    const d = s.stimme[q.k] ? s.stimme[q.k] + ATEM : q.d;
    if (s.t >= ganz) jetzt = { ...q, d, von: ganz };
    ganz += d;
  }
  return { ...jetzt, ganz };
}
/** Das Level wartet, bis der Film um ist oder alle Menschen ihn überspringen wollen */
export function schrittSzene(G, dt) {
  const vorher = G.szene.t ? szenenteil(G).k : null;
  G.szene.t += dt;
  const q = szenenteil(G);
  if (q.k !== vorher && q.ruf) melde(G, 'grossruf');
  const menschen = anwesend(G).filter((f) => !f.bot);
  const alle = menschen.length > 0 && menschen.every((f) => f.gelesen);
  // Im letzten Bild des Buchs löst sich die Krake schon vom Hafen, das Spiel übernimmt ihre Fahrt
  if (q.k === 'aufbruch') {
    // Auf den Buchseiten sind alle schon an ihrem Platz
    for (const f of anwesend(G))
      if (f.lauf) {
        [f.x, f.y] = f.lauf.punkte.at(-1);
        f.lauf = null;
      }
    const u = (G.szene.t - q.von) / q.d;
    G.boot.vx = 26 * klemme((u - 0.55) * 3, 0, 1);
    G.boot.x += G.boot.vx * dt;
  }
  if (!alle && G.szene.t < q.ganz) return;
  for (const f of anwesend(G)) f.gelesen = false;
  G.szene = null;
}

/** Was man zum ersten Mal trifft, erklärt der Fernseher einmal pro Reise, in einem ruhigen Moment */
const BEGEGNUNGEN = {
  tiefe: {
    sym: 'frei',
    text: 'Rechts seht ihr, wie tief ihr seid',
    wozu: 'Von ganz unten steigen die Funken auf',
    wann: (G) => G.feuer.length > 0,
  },
  qualle: {
    sym: 'licht',
    text: 'Quallen tragen ein wenig Licht',
    wozu: 'Sie sind harmlos',
    wann: (G) => G.wesen.some((w) => w.typ === 'qualle' && entfernung(G, w.x, w.y) < 620),
  },
  schlaf: {
    sym: 'schlaf',
    text: 'Hier schläft jemand',
    wozu: 'Viel Licht und Lärm wecken ihn. Dann greift er aus Angst an',
    wann: (G) => G.wesen.some((w) => w.zust === 'schlaf' && w.typ !== 'riese' && entfernung(G, w.x, w.y) < 800),
  },
  stroemung: {
    sym: 'frei',
    text: 'Die Strömung schiebt euch weg',
    wozu: 'Das Steuer hält dagegen',
    wann: (G) => Math.hypot(G.boot.sx, G.boot.sy) > 12,
  },
};
const DAUER = 7;
const PAUSE = 15;
/** Wer kürzer zu sehen war, kommt später nochmals */
const GELESEN = 4.5;
export function schrittBegegnung(G) {
  const b = G.begegnung;
  if (b && (G.zeit > b.bis || G.gefahr || G.auftrag)) {
    if (G.zeit - b.von < GELESEN) G.gesehen[b.k] = false;
    G.begegnung = null;
    G.begegnungBis = G.zeit;
  }
  if (G.begegnung || G.gefahr || G.auftrag || G.meldung || G.lehre || G.zeit - (G.begegnungBis ?? -99) < PAUSE) return;
  for (const [k, { sym, text, wozu, wann }] of Object.entries(BEGEGNUNGEN)) {
    if (G.gesehen[k] || !wann(G)) continue;
    G.gesehen[k] = true;
    G.begegnung = { k, sym, text, wozu, von: G.zeit, bis: G.zeit + DAUER };
    return;
  }
}
