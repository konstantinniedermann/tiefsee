// Auswertung der Messungen, ohne Darstellung und Netzwerk.
export const beatOffset = (t, start, period) => { const o = (((t - start) % period) + period) % period; return o > period / 2 ? o - period : o; };

export function summary(values, skip = 0) {
  const v = values.slice(skip).sort((a, b) => a - b);
  if (!v.length) return null;
  const at = (p) => Math.round(v[Math.min(v.length - 1, Math.floor(v.length * p))]);
  return { mitte: at(0.5), unten: at(0.1), oben: at(0.95), anzahl: v.length };
}

export function createMetrics() {
  const people = {}, frames = [];
  let danger = 0;
  const of = (id) => (people[id] ??= { stationen: {}, eingaben: 0, laengsteStille: 0, geschlafen: 0, still: 0 });
  return {
    input(id, d) { if (!d || typeof d !== 'object') return; const p = of(id); p.eingaben++; p.still = 0; },
    frame: (ms) => { if (frames.length < 60000) frames.push(ms); },
    tick(dt, s) {
      if (s.phase !== 'play') return;
      if (s.danger) danger += dt;
      for (const q of Object.values(s.players)) {
        if (!q.connected || !q.station) continue;
        const p = of(q.id);
        p.stationen[q.station] = (p.stationen[q.station] ?? 0) + dt;
        if (q.asleep) p.geschlafen += dt;
        p.still += dt;
        p.laengsteStille = Math.max(p.laengsteStille, p.still);
      }
    },
    result(s) {
      const round = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'still').map(([k, v]) => [k, typeof v === 'object' ? round(v) : Math.round(v)]));
      return {
        dauer: Math.round(s.time), ende: s.phase, weg: Math.round(s.boat.x), huelle: Math.round(s.hull), zurueckgesetzt: s.resets,
        schuesse: s.shots, treffer: s.hits, fundstueck: s.treasure.taken, gefahrSekunden: Math.round(danger),
        bildabstandMs: summary(frames), personen: Object.fromEntries(Object.entries(people).map(([id, p]) => [id, round(p)])),
      };
    },
  };
}
