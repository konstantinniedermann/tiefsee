// Ton am Fernseher: Musik blendet nach Lage über, Schleifen folgen dem Boot, Ereignisse lösen einzelne Klänge aus.
import { entfernung } from '../spiel/boot.js';
import { szenenteil } from '../spiel/geschichte.js';
import { datei, KLAENGE, PEGEL, stimmdatei, UEBERHANG, VORSPANN } from './klaenge.js';

/** Welches Ereignis welchen Klang auslöst */
const EREIGNIS = {
  ping: 'ping',
  laden: 'schallstoss-laden',
  stoss: 'schallstoss',
  strecken: 'arm-strecken',
  greifen: 'arm-greifen',
  daneben: 'arm-daneben',
  kabel: 'strom-stecken',
  leckdicht: 'leck-dicht',
  gaehnen: 'gaehnen',
  treffer: 'krake-treffer',
  bums: 'krake-treffer',
  panzer: 'krake-treffer',
  erwacht: 'wesen-erwacht',
  angriff: 'wesen-angriff',
  flucht: 'wesen-flucht',
  weicht: 'wesen-flucht',
  grossruf: 'wesen-gross',
  grossfrei: 'wesen-gross-frei',
  warnung: 'warnung',
  aufstieg: 'warnung',
  leck: 'warnung',
  leuchtfeuer: 'leuchtfeuer',
  fund: 'fund',
  ranke: 'fund',
  geschafft: 'auftrag-geschafft',
  gescheitert: 'gescheitert',
  ausbau: 'ausbau-waechst',
  gebaut: 'auftrag-geschafft',
  figur: 'figur-kommt',
  levelstart: 'kulisse',
  ankunft: 'krake-ruf',
  antwort: 'krake-ruf',
  funk: 'ping-echo',
  griff: 'krake-treffer',
  krampf: 'krake-treffer',
  kette: 'warnung',
  ketteaus: 'auftrag-geschafft',
  schwarm: 'wesen-angriff',
  viecher: 'arm-daneben',
  infekt: 'warnung',
  gepflegt: 'leck-dicht',
  tintenwolke: 'wesen-flucht',
};
const UMGEBUNG = ['umgebung-tiefe', 'umgebung-kelp', 'umgebung-wrack', 'umgebung-graben'];

export class Ton {
  constructor() {
    /** @type {AudioContext|null} */
    this.c = null;
    /** @type {Map<string, AudioBuffer>} */
    this.puffer = new Map();
    /** @type {Map<string, {q: AudioBufferSourceNode, g: GainNode, soll: number}>} */
    this.schleifen = new Map();
    this.zuletzt = {};
    this.herz = 0;
    this.still = false;
    this.gespielt = {};
    /** Länge jeder gesprochenen Seite in Sekunden */
    this.stimme = {};
    this.stimmeDa = false;
    this.seite = null;
    /** @type {{q: AudioBufferSourceNode, g: GainNode, von: number, ganz: number}|null} */
    this.musik = null;
    this.haelt = false;
  }
  /** Browser erlauben Ton erst nach einem Tippen oder Klick */
  start() {
    if (this.c) {
      if (this.c.state !== 'running' && !this.haelt) this.c.resume().catch(() => {});
      return;
    }
    const c = new AudioContext();
    this.c = c;
    this.aus = c.createGain();
    this.aus.connect(c.destination);
    // Dauerklänge laufen getrennt, damit sie Hinweisen ausweichen können
    this.bett = c.createGain();
    this.bett.connect(this.aus);
    this.lade(c);
  }
  /** Der Erzähler kommt zuerst dran, das Buch beginnt gleich nach dem Start */
  async ladeStimme(c) {
    try {
      const seiten = await (await fetch('/stimmen')).json();
      await Promise.all(
        seiten.map(async (k) => {
          const p = await c.decodeAudioData(await (await fetch(stimmdatei(k))).arrayBuffer());
          this.puffer.set(`erzaehler-${k}`, p);
          this.stimme[k] = p.duration;
        }),
      );
      this.stimmeDa = seiten.length > 0;
      const r = await fetch(VORSPANN);
      if (r.ok) this.puffer.set('vorspann', await c.decodeAudioData(await r.arrayBuffer()));
    } catch {
      // Ohne Stimme erscheinen Untertitel
    }
  }
  /** Liest eine Seite vor. Wechselt sie oder ist der Film vorbei, verstummt der Erzähler. */
  erzaehle(k) {
    if (k === this.seite) return;
    this.seite = k;
    if (this.c && this.spricht) {
      const { q, g } = this.spricht;
      g.gain.setTargetAtTime(0, this.c.currentTime, 0.08);
      q.stop(this.c.currentTime + 0.5);
      this.spricht = null;
    }
    const p = this.puffer.get(`erzaehler-${k}`);
    if (!this.c || !this.aus || !p) return;
    const q = this.c.createBufferSource();
    q.buffer = p;
    const g = this.c.createGain();
    g.gain.value = 0.9;
    q.connect(g).connect(this.aus);
    // Erst umblättern, dann lesen
    q.start(this.c.currentTime + 0.7);
    this.spricht = { q, g };
    this.gespielt[`erzaehler-${k}`] = (this.gespielt[`erzaehler-${k}`] ?? 0) + 1;
  }
  /** Die Musik zum Buch ist auf seine Seiten komponiert und läuft mit seiner Zeit. Wird es übersprungen, blendet sie aus. */
  begleite(G) {
    if (!this.c || !this.aus) return;
    const jetzt = this.c.currentTime;
    const s = G.phase === 'level' && G.level === 1 ? G.szene : null;
    const m = this.musik;
    const p = this.puffer.get('vorspann');
    if (s) {
      if (!p || (m && Math.abs(jetzt - m.von - s.t) < 0.6)) return;
      this.blendeAus(0.15);
      const q = this.c.createBufferSource();
      q.buffer = p;
      const g = this.c.createGain();
      g.gain.setValueAtTime(0, jetzt);
      g.gain.linearRampToValueAtTime(1, jetzt + 0.15);
      q.connect(g).connect(this.aus);
      q.start(jetzt, s.t);
      this.musik = { q, g, von: jetzt - s.t, ganz: szenenteil(G).ganz };
      this.gespielt.vorspann = (this.gespielt.vorspann ?? 0) + 1;
    } else if (m) {
      // Ist das Buch zu Ende, klingt sie von selbst aus
      if (jetzt - m.von < m.ganz - 1 || G.phase !== 'level') this.blendeAus(0.5);
      this.musik = null;
    }
  }
  blendeAus(dauer) {
    if (!this.c || !this.musik) return;
    const { q, g } = this.musik;
    g.gain.cancelScheduledValues(this.c.currentTime);
    g.gain.setTargetAtTime(0, this.c.currentTime, dauer);
    q.stop(this.c.currentTime + dauer * 6);
    this.musik = null;
  }
  /** Pause hält alles an, auch mitten im Satz */
  halte(an) {
    if (!this.c || an === this.haelt) return;
    this.haelt = an;
    (an ? this.c.suspend() : this.c.resume()).catch(() => {});
  }
  async lade(c) {
    await this.ladeStimme(c);
    let eigene = [];
    try {
      eigene = await (await fetch('/klaenge')).json();
    } catch {
      // Dann eben nur Platzhalter
    }
    const namen = Object.keys(KLAENGE).filter((n) => !n.startsWith('handy-'));
    // Kurze Klänge zuerst, Musik zum Schluss
    namen.sort((a, b) => KLAENGE[a].sekunden - KLAENGE[b].sekunden);
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let n = namen.shift(); n; n = namen.shift()) {
          for (const e of eigene.includes(n) ? [eigene, []] : [[]]) {
            try {
              const r = await fetch(datei(n, e));
              if (!r.ok) continue;
              this.puffer.set(n, await c.decodeAudioData(await r.arrayBuffer()));
              break;
            } catch {
              // Fehlt eine Datei oder ist sie kaputt, bleibt dieser Klang stumm
            }
          }
        }
      }),
    );
  }
  stumm(an) {
    this.still = an;
    if (this.c && this.aus) this.aus.gain.setTargetAtTime(an ? 0 : 1, this.c.currentTime, 0.05);
  }
  spiele(name, laut = 1, tempo = 1) {
    const p = this.puffer.get(name);
    if (!this.c || !p || !this.aus || this.c.state !== 'running') return;
    const jetzt = this.c.currentTime;
    if (jetzt - (this.zuletzt[name] ?? -9) < 0.12) return;
    this.zuletzt[name] = jetzt;
    this.gespielt[name] = (this.gespielt[name] ?? 0) + 1;
    const q = this.c.createBufferSource();
    q.buffer = p;
    q.playbackRate.value = tempo;
    const g = this.c.createGain();
    g.gain.value = PEGEL[KLAENGE[name].pegel] * laut;
    q.connect(g).connect(this.aus);
    q.start();
    // Musik weicht wichtigen Hinweisen kurz aus
    if (KLAENGE[name].pegel === 'deutlich' && this.bett) {
      this.bett.gain.cancelScheduledValues(jetzt);
      this.bett.gain.setTargetAtTime(0.45, jetzt, 0.06);
      this.bett.gain.setTargetAtTime(1, jetzt + 1.2, 0.5);
    }
  }
  /** Dauerklang auf eine Lautstärke führen, 0 beendet ihn */
  dauer(name, laut, blende = 0.4) {
    const p = this.puffer.get(name);
    if (!this.c || !p || !this.bett) return;
    let s = this.schleifen.get(name);
    if (!s) {
      if (laut <= 0.01) return;
      const q = this.c.createBufferSource();
      q.buffer = p;
      if (KLAENGE[name].schleife) {
        q.loop = true;
        q.loopStart = UEBERHANG / 2;
        q.loopEnd = p.duration - UEBERHANG * 1.5;
      }
      const g = this.c.createGain();
      g.gain.value = 0;
      q.connect(g).connect(this.bett);
      // Die drei Musiken des Tauchgangs laufen im selben Takt
      q.start(0, /^musik-(ruhig|spannung|gefahr)$/.test(name) ? this.c.currentTime % (KLAENGE[name].sekunden - 1) : 0);
      s = { q, g, soll: -1 };
      this.schleifen.set(name, s);
      this.gespielt[name] = (this.gespielt[name] ?? 0) + 1;
    }
    if (Math.abs(s.soll - laut) < 0.02) return;
    s.soll = laut;
    s.g.gain.setTargetAtTime(laut * PEGEL[KLAENGE[name].pegel], this.c.currentTime, blende);
    if (laut <= 0.01) {
      s.q.stop(this.c.currentTime + blende * 6);
      this.schleifen.delete(name);
    }
  }
  ereignis(e) {
    if (e.typ === 'grossruf' && e.x === undefined) return this.spiele('wesen-gross', 0.6, 1.1);
    const name = EREIGNIS[e.typ];
    if (name)
      this.spiele(
        name,
        e.typ === 'bums' ? 0.5 : e.typ === 'kabel' ? 0.2 : e.typ === 'panzer' ? 0.7 : 1,
        e.typ === 'panzer' ? 1.3 : 1,
      );
  }
  lage(G, dt) {
    if (!this.c) return;
    this.begleite(G);
    this.uhr = (this.uhr ?? 0) + dt;
    const tauch = G.phase === 'level' && !G.pausiert && !G.szene;
    // Herzschlag folgt der Leistung der Maschine
    if (tauch) {
      this.herz += dt * (0.7 + G.strom.druck * 0.9 + (G.gefahr ? 0.4 : 0));
      if (this.herz >= 1) {
        this.herz %= 1;
        this.spiele('krake-herz', 0.55 + G.strom.druck * 0.6);
      }
    }
    if (this.uhr < 0.2) return;
    this.uhr = 0;
    const schlaf = tauch
      ? (G.wesen
          .filter((w) => w.zust === 'schlaf' && w.typ !== 'riese')
          .map((w) => entfernung(G, w.x, w.y))
          .sort((a, b) => a - b)[0] ?? 9999)
      : 9999;
    // Das Buch bringt seine eigene Musik mit
    const buch = G.phase === 'level' && !!G.szene && !!this.musik;
    let musik = buch ? '' : 'musik-titel';
    if (G.phase === 'hafen') musik = 'musik-hafen';
    else if (G.phase === 'schluss') musik = 'musik-schluss';
    else if (G.phase === 'level' && !G.szene) {
      if (G.aufstieg) musik = 'musik-notaufstieg';
      else if (G.auftrag?.was?.startsWith('finale') || G.auftrag?.was === 'gross' || G.halt) musik = 'musik-finale';
      else if (G.schatten) musik = 'musik-spannung';
      else if (G.gefahr) musik = 'musik-gefahr';
      else musik = schlaf < 1300 ? 'musik-spannung' : 'musik-ruhig';
    }
    for (const n of Object.keys(KLAENGE)) if (n.startsWith('musik-')) this.dauer(n, n === musik ? 1 : 0, n === musik ? 0.7 : 1);
    const ort = buch ? null : tauch ? UMGEBUNG[G.level - 1] : G.phase === 'level' ? null : 'umgebung-hafen';
    for (const n of [...UMGEBUNG, 'umgebung-hafen']) this.dauer(n, n === ort ? 1 : 0, 1);
    this.dauer('umgebung-bauch', tauch ? 0.8 : 0, 1);
    const v = tauch ? Math.hypot(G.boot.vx, G.boot.vy) : 0;
    this.dauer('krake-schwimmen', v > 15 ? Math.min(0.8, v / 160) : 0);
    this.dauer('laterne-schwenk', tauch && Math.abs(G.licht.v) > 0.25 ? 0.6 : 0, 0.12);
    this.dauer('leck', tauch && G.lecks.some((l) => l && l.dicht < 1) ? 0.7 : 0, 0.2);
    const F = tauch ? Object.values(G.figuren) : [];
    this.dauer('schritte', F.some((f) => f.lauf) ? 0.8 : 0, 0.08);
    this.dauer('schnarchen', F.some((f) => f.schlaf) ? 1 : 0);
    this.dauer('wesen-schlaf', schlaf < 1100 ? 1 - schlaf / 1300 : 0);
  }
}
