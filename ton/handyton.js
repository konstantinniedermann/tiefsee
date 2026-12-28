// Kurze, leise Klänge am Handy.
import { datei, KLAENGE, PEGEL } from './klaenge.js';

const NAMEN = ['tipp', 'gut', 'schlecht', 'kurbel', 'dran', 'dran-steuer', 'dran-licht', 'dran-maschine', 'dran-arm', 'tausch'];
export class Handyton {
  constructor() {
    /** @type {AudioContext|null} */
    this.c = null;
    /** @type {Map<string, AudioBuffer>} */
    this.puffer = new Map();
  }
  start() {
    if (this.c) {
      // iPhones halten den Ton nach dem Sperren an
      if (this.c.state !== 'running') this.c.resume().catch(() => {});
      return;
    }
    // Sonst schluckt der Stummschalter am iPhone den Ruf. Andere Browser kennen das nicht.
    const sitzung = /** @type {any} */ (navigator).audioSession;
    if (sitzung) sitzung.type = 'playback';
    const c = new AudioContext();
    this.c = c;
    this.lade(c);
  }
  async lade(c) {
    let eigene = [];
    try {
      eigene = await (await fetch('/klaenge')).json();
    } catch {
      // Nur Platzhalter
    }
    for (const n of NAMEN) {
      try {
        const r = await fetch(datei(`handy-${n}`, eigene));
        if (r.ok) this.puffer.set(n, await c.decodeAudioData(await r.arrayBuffer()));
      } catch {
        // Bleibt stumm
      }
    }
  }
  spiele(n) {
    const p = this.puffer.get(n);
    if (!this.c || !p || this.c.state !== 'running') return;
    const q = this.c.createBufferSource();
    q.buffer = p;
    const g = this.c.createGain();
    g.gain.value = PEGEL[KLAENGE[`handy-${n}`].pegel] * 0.7;
    q.connect(g).connect(this.c.destination);
    q.start();
  }
}
