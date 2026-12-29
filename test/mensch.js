// Spielt am Handy wie ein Mensch: nur über das, was auf der Seite steht, mit echten Zeigereignissen.
const TAU = Math.PI * 2;
const lies = (seite) =>
  seite.evaluate(() => {
    const H = /** @type {any} */ (window).handy;
    const v = H.ansicht();
    const r = H.blatt.c.getBoundingClientRect();
    return {
      v,
      h: H.blatt.h,
      r: [r.left, r.top, r.width, r.height],
      f: H.blatt.flaechen.map(({ id, x, y, b, h }) => ({ id, x, y, b, h })),
    };
  });
export class Mensch {
  constructor(seite) {
    this.s = seite;
    this.n = 0;
    this.tat = {};
  }
  ort(x, y) {
    const [l, t, b, h] = this.z.r;
    return /** @type {[number, number]} */ ([l + (x / 390) * b, t + (y / this.z.h) * h]);
  }
  flaeche(id) {
    return this.z.f.find((q) => q.id === id);
  }
  async tippe(id, halten = 0) {
    const f = this.flaeche(id);
    if (!f) return false;
    await this.s.mouse.move(...this.ort(f.x + f.b / 2, f.y + f.h / 2));
    await this.s.mouse.down();
    if (halten) await this.s.waitForTimeout(halten);
    await this.s.mouse.up();
    this.tat[id] = (this.tat[id] ?? 0) + 1;
    return true;
  }
  async zieh(punkte) {
    await this.s.mouse.move(...this.ort(...punkte[0]));
    await this.s.mouse.down();
    for (const p of punkte.slice(1)) await this.s.mouse.move(...this.ort(...p));
    await this.s.mouse.up();
  }
  mitte(id) {
    const f = this.flaeche(id);
    return f && [f.x + f.b / 2, f.y + f.h / 2, Math.min(f.b, f.h) / 2];
  }
  async schritt() {
    this.z = await lies(this.s);
    this.n++;
    const { v } = this.z;
    if (v.anfrage) return this.tippe('ja');
    if (v.phase === 'szene') return this.tippe('weiter');
    if (v.stueck) return this.tippe(v.stueck.wahl[this.n % 3]);
    if (v.hafen?.bau) return this.bau(v.hafen.bau);
    if (v.phase === 'hafen')
      return v.hafen.zustand === 'wahl' ? !v.hafen.stimme && this.tippe(v.hafen.wahl[this.n % 3]) : this.tippe('bereit');
    if (v.aufstieg) {
      const [x, y, r] = this.mitte('pumpe') ?? [195, 300, 100];
      const p = [];
      for (let i = 0; i < 9; i++) p.push([x, y + (i % 2 ? r : -r) * 0.7]);
      return this.zieh(p);
    }
    if (v.schlaf) return this.tippe('wach');
    if (v.laeuft) return;
    if (v.job && !v.job.fertig) return this.job(v.job);
    if (v.i) return this[v.i.st](v.i);
    const frei = ['steuer1', 'maschine1', 'licht1', 'arm1'].find((p) => !v.plan?.stationen[p.slice(0, -1)]?.p[0]);
    if (frei) return this.tippe(frei);
  }
  /** Einbauen im Hafen, je Handgriff eine Bewegung */
  async bau(b) {
    if (!this.flaeche('bau')) return;
    const z = await this.s.evaluate(() => /** @type {any} */ (window).handy.bau().ziel);
    if (!z) return;
    this.tat[`bau-${b.art}`] = (this.tat[`bau-${b.art}`] ?? 0) + 1;
    if (b.art === 'ziehen') return this.zieh([z.von, [(z.von[0] + z.nach[0]) / 2, (z.von[1] + z.nach[1]) / 2], z.nach]);
    if (b.art === 'halten') return this.tippe('bau', 1700);
    if (b.art === 'tippen') return this.zieh([z.orte[0]]);
    const [x, y] = z.mitte;
    if (b.art === 'takt') {
      await this.s.waitForFunction(() => performance.now() % 1000 < 60 || performance.now() % 1000 > 940);
      return this.tippe('bau');
    }
    if (b.art === 'drehen')
      return this.zieh(Array.from({ length: 20 }, (_, k) => [x + Math.cos(k * 0.36) * z.r, y + Math.sin(k * 0.36) * z.r]));
    const p = [];
    for (let k = -3; k <= 3; k++) for (let q = -3; q <= 3; q++) p.push([x + (q * z.r) / 3.4, y + (k * z.r) / 3.4]);
    return this.zieh(p);
  }
  async steuer(i) {
    const rad = this.mitte('rad');
    const d = Math.atan2(Math.sin(i.ziel - i.kurs), Math.cos(i.ziel - i.kurs));
    if (rad && Math.abs(d) > 0.25)
      await this.zieh(
        Array.from({ length: 7 }, (_, k) => [
          rad[0] + 2 + Math.cos(i.kurs + (d * k) / 6) * 90,
          rad[1] + Math.sin(i.kurs + (d * k) / 6) * 90,
        ]),
      );
    const t = this.flaeche('fahrt');
    if (t && i.fahrt < 1)
      await this.zieh([
        [t.x + t.b / 2, t.y + t.h - 40],
        [t.x + t.b / 2, t.y + 30],
      ]);
  }
  async licht(i) {
    if (i.bereit && this.n % 8 === 0) await this.tippe('ping');
    const k = this.mitte('kegel');
    const wach = i.ping?.punkte?.find((p) => p[2] === 'wach' || p[2] === 'richtig');
    const w = wach ? Math.atan2(wach[1], wach[0]) : Math.sin(this.n / 6) * 0.8;
    if (k)
      await this.zieh([
        [k[0], k[1] - 90],
        [k[0] + Math.cos(w) * 100, k[1] + Math.sin(w) * 100],
      ]);
  }
  async maschine(i) {
    // Etwa einmal pro Spielsekunde, der Zeitraffer läuft sechsfach
    if (i.heiss || i.druck > 0.9 || Date.now() - (this.schlag ?? 0) < 200) return;
    this.schlag = Date.now();
    await this.tippe('herz');
  }
  async arm(i) {
    const z = this.mitte('ziel');
    const wach = i.dinge.find((d) => d.art === 'wach' || d.art === 'brocken');
    const ding =
      wach ??
      i.dinge
        .filter((d) => d.art !== 'schlaf' && Math.hypot(d.x, d.y) < 760)
        .sort((a, b) => (b.richtig ? 1 : 0) - (a.richtig ? 1 : 0))[0];
    if (!z || !ding) return;
    const m = (z[2] - 16) / 1150;
    await this.zieh([
      [z[0] + 60, z[1]],
      [z[0] + ding.x * m, z[1] + ding.y * m],
    ]);
    if (wach && i.munition) await this.tippe('stoss', 600);
    else if (i.frei) await this.tippe('greif');
  }
  async job(j) {
    if (j.typ === 'leck') return this.tippe('leck', 900);
    if (j.typ === 'laden') {
      const f = this.flaeche('huelse');
      return (
        f &&
        this.zieh([
          [195, f.y + 50],
          [195, f.y + f.h * 0.5],
          [195, f.y + f.h - 5],
        ])
      );
    }
    if (j.typ === 'kueche') {
      const z = this.mitte(`z${j.rezept[j.n]}`);
      return (
        z &&
        this.zieh([
          [z[0], z[1]],
          [195, z[1] + 100],
          [195, this.z.h - 258],
        ])
      );
    }
    if (j.typ === 'fenster') {
      const f = this.flaeche('wisch');
      if (!f) return;
      const p = [];
      for (let y = f.y + 10; y < f.y + f.h; y += 26) p.push([50, y], [120, y], [195, y], [270, y], [340, y]);
      return this.zieh(p);
    }
    if (j.tat !== undefined) {
      this.tat[j.typ] = (this.tat[j.typ] ?? 0) + 1;
      if (j.typ === 'tinte') return this.tippe('tinte', 1500);
      const weg = await this.s.evaluate(() => /** @type {any} */ (window).handy.pflege());
      return weg.length && this.zieh(weg);
    }
    const f = this.mitte('funk');
    if (!f) return;
    const dreh = await this.s.evaluate(() => /** @type {any} */ (window).handy.dreh());
    let d = -(j.ziel[j.n] / 8) * TAU - dreh;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    return this.zieh(Array.from({ length: 9 }, (_, k) => [f[0] + Math.cos((d * k) / 8) * 80, f[1] + Math.sin((d * k) / 8) * 80]));
  }
}
