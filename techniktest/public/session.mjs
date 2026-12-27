// Verbindet Spiellogik und Nachrichten. Läuft auf der Fernsehseite.
import { createSim, start, join, leave, input, step, viewFor } from './sim.mjs';
import { createMetrics } from './measure.mjs';

export function createSession({ send, seed = 1 }) {
  let last = null, sentAt = -Infinity, pongs = [];
  let known = new Map();
  const ses = {
    sim: createSim({ seed }),
    seed,
    hold: false,
    metrics: createMetrics(),
    start: () => start(ses.sim),
    restart() {
      const ids = Object.values(ses.sim.players).filter((p) => p.connected).map((p) => p.id);
      ses.sim = createSim({ seed: ++ses.seed });
      ids.forEach((id) => join(ses.sim, id));
      known = new Map();
      ses.metrics = createMetrics();
    },
    onMessage(m) {
      if (m.t === 'join') { join(ses.sim, m.id); known.delete(m.id); }
      if (m.t === 'leave') leave(ses.sim, m.id);
      if (m.t === 'in') { ses.metrics.input(m.id, m.d); input(ses.sim, m.id, m.d); }
      if (m.t === 'ping') pongs.push({ t: 'pong', id: m.id, n: m.n });
    },
    tick(now) {
      if (last !== null && !ses.hold) {
        const dt = Math.min(0.25, (now - last) / 1000);
        step(ses.sim, dt);
        ses.metrics.tick(dt, ses.sim);
        if (ses.sim.phase === 'play') ses.metrics.frame(now - last);
      }
      last = now;
      if (now - sentAt < 200) return;
      const to = {};
      for (const p of Object.values(ses.sim.players)) {
        if (!p.connected) continue;
        const v = viewFor(ses.sim, p.id);
        const text = JSON.stringify(v);
        if (known.get(p.id) !== text) { known.set(p.id, text); to[p.id] = v; }
      }
      if (Object.keys(to).length) { send({ t: 'out', to }); sentAt = now; }
    },
    drawn() { pongs.forEach(send); pongs = []; },
  };
  return ses;
}
