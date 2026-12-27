// Spielt ein Level ohne Bild und schneller als Echtzeit mit Computer-Mitspielern durch.
import { BotCrew } from '../bots/bot.js';
import { karteVon, neuesSpiel, schritt, setzeBots, setzeLevel, starte } from '../spiel/spiel.js';

/** @param {{nr?: number, n?: number, saat?: number, ausbau?: string[], wechselnd?: boolean, protokoll?: boolean, max?: number}} o */
export function spiele({ nr = 1, n = 4, saat = 1, ausbau = [], wechselnd = false, protokoll = false, max = 1500 }) {
  const G = neuesSpiel({ saat, reise: { level: nr, ausbau: [...ausbau], material: 0, zweiter: false } });
  G.einfuehrung = nr === 1;
  setzeLevel(G, nr);
  setzeBots(G, Math.min(9, n));
  if (n === 10) {
    G.figuren.b9 = { ...structuredClone(G.figuren.b0), id: 'b9', hut: 9, name: 'Zehn', platz: null, lauf: null };
  }
  const crew = new BotCrew(saat);
  starte(G, nr);
  const e = { nr, n, saat, geschafft: false, zeit: 0, aufstiege: 0, zurueck: 0, stationen: {}, ereignisse: {}, G };
  let letzte = 0;
  let gemeldet = 0;
  const karte = karteVon(nr);
  while (G.phase === 'level' && G.zeit < max) {
    if (wechselnd) {
      if (G.levelZeit > 120 && G.levelZeit < 121) setzeBots(G, Math.max(2, n - 2));
      if (G.levelZeit > 260 && G.levelZeit < 261) setzeBots(G, Math.min(9, n + 1));
    }
    crew.takt(G);
    schritt(G);
    for (const q of G.ereignisse)
      if (q.n > letzte) {
        letzte = q.n;
        e.ereignisse[q.typ] = (e.ereignisse[q.typ] ?? 0) + 1;
        if (
          protokoll &&
          [
            'leuchtfeuer',
            'geschafft',
            'gescheitert',
            'aufstieg',
            'gelernt',
            'warnung',
            'erwacht',
            'ankunft',
            'antwort',
            'ruhe',
            'treffer',
          ].includes(q.typ)
        )
          console.log(
            `${G.levelZeit.toFixed(0).padStart(4)} s  ${q.typ} ${q.was ?? q.grund ?? q.k ?? q.art ?? ''}  s=${Math.round(G.s)}/${Math.round(karte.laenge)} hülle=${G.huelle.toFixed(2)}`,
          );
      }
    if (protokoll && G.levelZeit > gemeldet) {
      gemeldet += 30;
      console.log(
        `${G.levelZeit.toFixed(0).padStart(4)} s  … s=${Math.round(G.s)} x=${Math.round(G.boot.x)} y=${Math.round(G.boot.y)} v=${Math.round(Math.hypot(G.boot.vx, G.boot.vy))} druck=${G.strom.druck.toFixed(2)} ${G.auftrag?.was ?? ''} ${Object.values(
          G.figuren,
        )
          .map((f) => f.platz ?? '-')
          .join(' ')}`,
      );
    }
  }
  e.geschafft = G.phase !== 'level';
  e.zeit = Math.round(G.levelZeit);
  e.aufstiege = e.ereignisse.aufstieg ?? 0;
  e.zurueck = e.ereignisse.gescheitert ?? 0;
  return e;
}
if (process.argv[1]?.endsWith('lauf.js')) {
  const [nr = 1, n = 4, saat = 1] = process.argv.slice(2).map(Number);
  if (nr === 0) {
    // Übersicht über alle Levels und Crewgrössen
    for (const l of [1, 2, 3, 4])
      for (const k of [2, 4, 10])
        for (const s of [1, 2, 3]) {
          const e = spiele({ nr: l, n: k, saat: s });
          const z = e.ereignisse;
          console.log(
            `Level ${l}, ${String(k).padStart(2)} Personen, Saat ${s}: ${e.geschafft ? 'geschafft' : 'NICHT   '} ${e.zeit} s, Aufstiege ${e.aufstiege}, zurück ${e.zurueck}, Treffer ${z.treffer ?? 0}, Lecks ${z.leck ?? 0}, erwacht ${z.erwacht ?? 0}, Funde ${z.fund ?? 0}, Extras ${z.extra ?? 0}, Hülle ${e.G.huelle.toFixed(2)}`,
          );
        }
    process.exit();
  }
  const t0 = performance.now();
  const e = spiele({ nr, n, saat, protokoll: true });
  console.log(
    e.geschafft ? 'geschafft' : 'NICHT geschafft',
    e.zeit,
    's',
    e.ereignisse,
    `${Math.round(performance.now() - t0)} ms`,
  );
}
