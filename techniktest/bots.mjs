// Simulierte Mitspielende. Jeder Bot kennt nur die Ansicht seiner Station; «talk» ist das Gespräch der Crew.
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';

const RANGE = 45;
const others = (v, st) => v.crew.filter((c) => c.st === st && c.id !== v.id && c.on && !c.z);

// Sucht im Sonarbild eine Folge von Durchgängen, die nicht in einer Sackgasse endet.
function passage(segs, y) {
  const walk = (i, gap) => {
    if (i >= segs.length) return [];
    const joined = i > 0 && segs[i].x0 === segs[i - 1].x1;
    for (const g of [...segs[i].gaps].sort((a, b) => Math.abs((a[0] + a[1]) / 2 - y) - Math.abs((b[0] + b[1]) / 2 - y))) {
      if (joined && gap && (g[0] >= gap[1] || g[1] <= gap[0])) continue;
      const rest = walk(i + 1, g);
      if (rest) return [g, ...rest];
    }
    return null;
  };
  return walk(0, null);
}

function steer(v, talk) {
  const { dist, depth } = v.me;
  const s = talk.sonar;
  if (!s || dist + 16 > s.x + RANGE) { talk.wantPing = true; return { x: 0, y: 0 }; }
  const segs = s.segs.filter((g) => g.x1 > dist - 4).sort((a, b) => a.x0 - b.x0);
  const next = segs[0];
  if (!next || next.x0 > dist + 40) return { x: 1, y: 0 };
  if (next.gaps.length > 1 && next.x0 > dist && s.x + RANGE < next.x1 + 6) {
    talk.wantPing = true;
    if (next.x0 - dist < 8) return { x: 0, y: 0 };
  }
  const way = passage(segs, talk.lane ?? depth);
  const gap = way?.[0] ?? next.gaps[0];
  const y = (gap[0] + gap[1]) / 2;
  talk.lane = y;
  const off = y - depth;
  const toGo = next.x0 - dist - 4;
  return { x: Math.abs(off) > 1.5 && toGo > -4 && toGo < 5 ? 0 : 1, y: Math.max(-1, Math.min(1, off / 3)) };
}

function light(v, t, talk) {
  if (v.me.sonar) {
    talk.sonar = v.me.sonar;
    const foe = v.me.sonar.things.find((o) => o.k === 'awake');
    talk.foe = foe ? { a: Math.atan2(foe.y - v.me.sonar.y, foe.x - v.me.sonar.x) * 180 / Math.PI, t } : null;
  }
  const want = v.danger && talk.foe ? Math.round(talk.foe.a) : 0;
  talk.lit = v.danger && talk.foe && Math.abs(want - v.me.to) < 2 ? t : talk.lit;
  if (v.me.wait <= 0 && (talk.wantPing || v.danger || !v.me.sonar)) { talk.wantPing = false; talk.pinged = t; return { ping: true }; }
  return want === v.me.to ? null : { angle: want };
}

function engine(v, t, talk) {
  talk.engine = t;
  talk.power = v.me.power;
  const plugs = v.danger ? ['light', 'arm'] : ['drive', 'light'];
  talk.armed = v.danger && v.me.plugs.includes('arm');
  if (plugs.some((p) => !v.me.plugs.includes(p))) return { plugs };
  return v.me.power < 0.8 ? { crank: 2 } : null;
}

function arm(v) {
  if (v.me.load) return v.me.load.part < 1 ? { charge: 3 } : null;
  const foe = v.me.targets.find((o) => o.k === 'awake');
  if (!foe || !v.me.ready) return null;
  return Math.abs(foe.a - v.me.to) > 4 ? { aim: foe.a } : { lock: 'fire' };
}

// Was braucht die Crew gerade am dringendsten?
function needs(v, t, talk) {
  if (v.danger) {
    const l = [];
    if (t - (talk.lit ?? -99) > 12) l.push('light');
    if (!talk.armed || t - (talk.engine ?? -99) > 15) l.push('engine');
    return [...l, 'arm'];
  }
  const l = [];
  if (talk.wantPing || t - (talk.pinged ?? -99) > 12) l.push('light');
  if (v.leaks) l.push('pump');
  return [...l, 'engine'];
}

export function botInput(v, t, talk) {
  if (!v || v.phase !== 'play' || !v.station) return null;
  if (v.asleep) return { wake: true };
  if (v.ask) return { swap: true };
  if (v.walk > 0) return null;
  const small = v.crew.filter((c) => c.on).length < 4;
  if (!v.danger) {
    const z = v.crew.find((c) => c.z && c.on);
    if (z) return { wake: z.id };
    if (v.eff < 0.9 && !small) {
      const order = ['engine', 'steer', 'light', 'arm'];
      return { go: order[(order.indexOf(v.station) + 1) % 4] };
    }
  }
  if (small) {
    if (v.station !== 'steer' && !v.crew.some((c) => c.st === 'steer' && c.on)) return { go: 'steer' };
    if (v.station !== 'steer') {
      const want = needs(v, t, talk).find((st) => !others(v, st).length);
      if (want && want !== v.station) return { go: want };
    }
  } else if (v.station === 'arm' && !v.danger && v.leaks && !others(v, 'pump').length) return { go: 'pump' };
  else if (v.station === 'pump' && !v.leaks) {
    const free = ['light', 'steer', 'engine', 'arm'].find((st) => !v.crew.some((c) => c.st === st));
    if (free) return { go: free };
  }
  if (v.station === 'steer') {
    const d = steer(v, talk);
    return Math.abs(d.x - v.me.x) + Math.abs(d.y - v.me.y) > 0.15 ? d : null;
  }
  if (v.station === 'light') return light(v, t, talk);
  if (v.station === 'engine') return engine(v, t, talk);
  if (v.station === 'arm') return arm(v);
  return v.leaks || v.hull < 90 ? { pump: 2 } : null;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const n = Number(arg('n', 3));
  const url = arg('url', 'ws://127.0.0.1:8080/ws');
  const talk = {};
  let drops = 0;
  for (let i = 0; i < n; i++) {
    let view = null;
    const run = () => {
      const ws = new WebSocket(`${url}?role=phone&token=bot${i}`);
      ws.on('message', (b) => { const m = JSON.parse(b); if (m.t === 'view') view = m.d; });
      const timer = setInterval(() => {
        const d = botInput(view, Date.now() / 1000, talk);
        if (d && ws.readyState === 1) ws.send(JSON.stringify({ t: 'in', d }));
      }, 500);
      ws.on('error', () => {});
      ws.on('close', () => { clearInterval(timer); drops++; setTimeout(run, 1000); });
    };
    setTimeout(run, i * 100);
  }
  console.log(`${n} simulierte Mitspielende verbunden mit ${url}. Beenden mit Ctrl+C.`);
  setInterval(() => console.log(`Abbrüche bisher: ${drops}`), 60000);
}
