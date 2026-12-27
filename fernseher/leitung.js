// Verbindet Spielstand und Nachrichten. Läuft auf der Fernsehseite und in den Prüfungen, darum ohne Browser-Funktionen.
import { ansicht } from '../spiel/ansicht.js';
import { beitreten, figuren, gehen, handle } from '../spiel/spiel.js';

export const TAKT = 100; // höchstens 10 gebündelte Pakete pro Sekunde

export class Leitung {
  /** @param {{spiel: any, sende: (m: any) => void}} o */
  constructor({ spiel, sende }) {
    this.spiel = spiel;
    this.sende = sende;
    this.bekannt = new Map();
    this.da = new Set();
    this.gesendet = -Infinity;
  }
  empfange(m) {
    const G = this.spiel;
    if (m.t === 'da') {
      this.da.add(m.id);
      this.bekannt.delete(m.id);
      if (G.figuren[m.id]) beitreten(G, m.id);
    } else if (m.t === 'weg') {
      this.da.delete(m.id);
      gehen(G, m.id);
    } else if (m.t === 'von' && this.da.has(m.id)) {
      if (m.d.a === 'hallo') {
        const neu = !G.figuren[m.id];
        const f = beitreten(G, m.id, { name: m.d.name, hut: m.d.hut });
        if (!f) this.sende({ t: 'an', an: { [m.id]: { voll: true } } });
        else if (!neu && typeof m.d.name === 'string' && G.phase === 'warten') f.name = f.name || m.d.name.slice(0, 10);
      } else handle(G, m.id, m.d);
    }
  }
  /** Nur Änderungen, je oberstem Schlüssel der Ansicht */
  takt(jetzt) {
    if (jetzt - this.gesendet < TAKT) return;
    const an = {};
    let etwas = false;
    for (const id of this.da) {
      const v = ansicht(this.spiel, id) ?? { neu: true, huete: figuren(this.spiel).map((f) => f.hut) };
      let alt = this.bekannt.get(id);
      const d = {};
      if (!alt) {
        this.bekannt.set(id, (alt = {}));
        d.alles = true;
      }
      let n = 0;
      for (const k in v) {
        const text = JSON.stringify(v[k]);
        if (alt[k] === text) continue;
        alt[k] = text;
        d[k] = v[k];
        n++;
      }
      for (const k in alt)
        if (!(k in v)) {
          delete alt[k];
          d[k] = null;
          n++;
        }
      if (n) {
        an[id] = d;
        etwas = true;
      }
    }
    if (etwas) {
      this.sende({ t: 'an', an });
      this.gesendet = jetzt;
    }
  }
}
