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
  async steuer(i) {
    const rad = this.mitte('rad');
    if (rad) {
      const soll = Math.max(-1, Math.min(1, Math.cos(i.ziel) * 1.3)) * 2;
      const d = soll - i.ruder * 2;
      const r = rad[2] - 30;
      if (Math.abs(d) > 0.3)
        await this.zieh(
          Array.from({ length: 7 }, (_, k) => [
            rad[0] + Math.cos(-1.6 + (d * k) / 6) * r,
            rad[1] + Math.sin(-1.6 + (d * k) / 6) * r,
          ]),
        );
    }
    const t = this.flaeche('schieber');
    if (t)
      await this.zieh([
        [t.x + t.b / 2, t.y + t.h / 2],
        [t.x + t.b / 2, t.y + t.h * (0.5 + 0.38 * Math.sin(i.ziel))],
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
    if (i.extra?.offen) for (let k = 0; k < i.extra.offen.length; k++) if (i.extra.offen[k]) await this.tippe(`v${k}`);
    const k = this.mitte('kurbel');
    if (k && !i.heiss && i.druck < 0.9)
      await this.zieh(
        Array.from({ length: 17 }, (_, q) => [k[0] + Math.cos((q / 8) * TAU) * 70, k[1] + Math.sin((q / 8) * TAU) * 70]),
      );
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
    if (wach && i.munition) await this.tippe('stoss', 330);
    else if (i.frei) await this.tippe('greif');
  }
  async job(j) {
    if (j.typ === 'leck') {
      if (j.dicht < 1) return this.tippe('leck', 700);
      const [x, y, r] = this.mitte('pumpe') ?? [195, 300, 100];
      return this.zieh(Array.from({ length: 9 }, (_, i) => [x, y + (i % 2 ? r : -r) * 0.7]));
    }
    if (j.typ === 'laden') {
      if (j.n) return this.tippe('riegel');
      const f = this.flaeche('huelse');
      return (
        f &&
        this.zieh([
          [195, f.y + 40],
          [195, f.y + f.h * 0.75],
        ])
      );
    }
    if (j.typ === 'kueche') return this.tippe(`z${j.rezept[j.n]}`);
    if (j.typ === 'fenster') {
      const f = this.flaeche('wisch');
      if (!f) return;
      const p = [];
      for (let y = f.y + 10; y < f.y + f.h; y += 26) p.push([50, y], [120, y], [195, y], [270, y], [340, y]);
      return this.zieh(p);
    }
    const f = this.mitte('funk');
    if (!f) return;
    const dreh = await this.s.evaluate(() => /** @type {any} */ (window).handy.dreh());
    let d = -(j.ziel[j.n] / 8) * TAU - dreh;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    return this.zieh(Array.from({ length: 9 }, (_, k) => [f[0] + Math.cos((d * k) / 8) * 80, f[1] + Math.sin((d * k) / 8) * 80]));
  }
}
