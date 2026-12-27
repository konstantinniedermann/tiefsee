// Reine Spiellogik der Testrunde: keine Darstellung, kein Netzwerk.
// Einheiten: Meter und Sekunden, y zeigt nach unten, Winkel in Grad (0 = rechts, 90 = unten).
export const STATIONS = ['engine', 'steer', 'light', 'arm'];
export const T = {
  tiredAt: 45, sleepAt: 90, afterWake: 68, minEff: 0.6, freeAfter: 15, askFor: 10,
  windup: 0.7, goal: 290, height: 40, halfW: 4, halfH: 2.5, cone: 18, sonarRange: 45, sonarShow: 6, sonarCooldown: 4,
};
const PLUGS = ['drive', 'light', 'arm'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const angleDiff = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
const bearing = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

const wrap = (a) => ((a % 360) + 540) % 360 - 180;
// Schwerer Motor: läuft sofort an, bremst weich ab. So wirkt die Verzögerung der Übertragung wie Gewicht.
export const slew = (from, to, dt) => wrap(from + clamp(wrap(to - from) * Math.min(1, 5 * dt), -130 * dt, 130 * dt));

export function createSim({ seed = 1 } = {}) {
  let r = seed * 7919 + 17;
  const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  const gate = (x) => { const top = 4 + rnd() * 20; return { x0: x, x1: x + 6, gaps: [[top, top + 11]] }; };
  const open = rnd() < 0.5 ? 0 : 1;
  const branch = [[2, 16], [24, 38]];
  return {
    phase: 'lobby', time: 0, players: {}, joined: 0,
    boat: { x: 10, y: 20, vx: 0, vy: 0, tx: 0, ty: 0 },
    hull: 100, leaks: 0, pumped: 0, power: 0.25, plugs: ['drive', 'light'], light: 0, lightTo: 0, aim: 0, aimTo: 0, load: null, hits: 0,
    beacon: 10, danger: false, resets: 0, shots: 0, sonar: null, pingReady: 0, bumpReady: 0, treasure: { x: 128, y: 32, taken: false },
    segs: [gate(50), gate(95), { x0: 140, x1: 165, gaps: branch }, { x0: 165, x1: 171, gaps: [branch[open]] }, gate(225)],
    creatures: [
      { id: 'c1', x: 118, y: 9, state: 'asleep', noise: 0 },
      { id: 'c2', x: 200, y: 20, state: 'asleep', noise: 0, big: true, hp: 3 },
      { id: 'c3', x: 255, y: 30, state: 'asleep', noise: 0 },
    ],
    events: [],
  };
}

export const start = (s) => { s.phase = 'play'; };
const list = (s) => Object.values(s.players);
const crewSize = (s) => list(s).filter((p) => p.connected).length;
const at = (s, st) => list(s).filter((p) => p.station === st);
const seats = (s) => (crewSize(s) >= 5 ? 2 : 1);
const isFree = (s, st) => st === 'pump' || at(s, st).length < seats(s);
const active = (p) => p.connected && !p.asleep && p.walk <= 0 && p.station;
const effOf = (p) => {
  const f = p.tired[p.station] ?? 0;
  return 1 - (1 - T.minEff) * clamp((f - T.tiredAt) / (T.sleepAt - T.tiredAt), 0, 1);
};
const bestEff = (s, st) => Math.max(0, ...at(s, st).filter(active).map(effOf));

function move(s, p, st) {
  p.station = st;
  p.walk = crewSize(s) <= 3 ? 1 : 2;
  p.asleep = false;
  p.ask = null;
}

export function join(s, id) {
  let p = s.players[id];
  if (!p) p = s.players[id] = { id, n: s.joined++, tired: {}, station: null, walk: 0, asleep: false, wakes: 0, ask: null, idle: 0 };
  p.connected = true;
  p.gone = 0;
  if (!p.station) move(s, p, STATIONS.find((st) => isFree(s, st)) ?? 'pump');
}

export function leave(s, id) {
  const p = s.players[id];
  if (!p) return;
  p.connected = false;
  p.gone = 0;
  if (s.phase === 'lobby') p.station = null;
}

function go(s, p, st) {
  if (st === p.station || !(st === 'pump' || STATIONS.includes(st))) return;
  if (isFree(s, st)) return move(s, p, st);
  const others = at(s, st);
  const sleeper = others.find((o) => o.asleep);
  if (sleeper) { const from = p.station; move(s, p, st); return move(s, sleeper, from); }
  const other = others.find((o) => o.connected && !o.ask);
  if (other) other.ask = { id: p.id, left: T.askFor };
}

function wake(p) {
  if (!p?.asleep) return;
  p.asleep = false;
  p.wakes = 0;
  p.tired[p.station] = T.afterWake;
}

export function input(s, id, d) {
  const p = s.players[id];
  if (!p || !d || typeof d !== 'object') return;
  if (d.wake === true) { if (p.asleep && ++p.wakes >= 5) wake(p); return; }
  if (p.asleep) return;
  if (typeof d.wake === 'string') return wake(s.players[d.wake]);
  if (d.swap && p.ask) {
    const o = s.players[p.ask.id];
    const [a, b] = [p.station, o?.station];
    if (o?.connected && b) { move(s, p, b); move(s, o, a); }
    p.ask = null;
    return;
  }
  if (typeof d.go === 'string') return go(s, p, d.go);
  if (!active(p) || s.phase !== 'play') return;
  const e = effOf(p);
  if (p.station === 'steer') {
    if (num(d.x)) s.boat.tx = clamp(d.x, -1, 1);
    if (num(d.y)) s.boat.ty = clamp(d.y, -1, 1);
  } else if (p.station === 'light') {
    if (num(d.angle)) s.lightTo = wrap(d.angle);
    if (d.ping && s.time >= s.pingReady) ping(s);
  } else if (p.station === 'engine') {
    if (num(d.crank)) s.power = clamp(s.power + clamp(d.crank, 0, 6) * 0.05 * e, 0, 1);
    if (Array.isArray(d.plugs)) s.plugs = [...new Set(d.plugs.filter((x) => PLUGS.includes(x)))].slice(0, 2);
  } else if (p.station === 'arm') {
    if (num(d.aim) && !s.load) s.aimTo = wrap(d.aim);
    if ((d.lock === 'fire' || d.lock === 'grab') && !s.load && armReady(s)) s.load = { kind: d.lock, part: 0, left: T.windup };
    if (d.unlock && s.load?.part < 1) s.load = null;
    if (num(d.charge) && s.load && s.load.part < 1) {
      s.load.part = Math.min(1, s.load.part + clamp(d.charge, 0, 6) * 0.15 * e);
      if (s.load.part >= 1) s.events.push('charged');
    }
  } else if (p.station === 'pump' && num(d.pump)) pump(s, clamp(d.pump, 0, 6));
}

function ping(s) {
  const { x, y } = s.boat;
  const near = (o) => Math.abs(o.x - x) < T.sonarRange;
  s.pingReady = s.time + T.sonarCooldown;
  s.sonar = {
    t: s.time, x, y,
    segs: s.segs.filter((g) => g.x1 > x - T.sonarRange && g.x0 < x + T.sonarRange),
    things: [
      ...s.creatures.filter((c) => c.state !== 'fled' && near(c)).map((c) => ({ k: c.state, x: c.x, y: c.y })),
      ...(!s.treasure.taken && near(s.treasure) ? [{ k: 'treasure', x: s.treasure.x, y: s.treasure.y }] : []),
    ],
  };
  s.events.push('ping');
}

export const lightRange = (s) => (s.plugs.includes('light') ? 14 + 20 * s.power : 12);
export const isLit = (s, o) => dist(s.boat, o) <= lightRange(s) && angleDiff(bearing(s.boat, o), s.light) <= T.cone;
const armReady = (s) => s.plugs.includes('arm') && s.power >= 0.2;
const aimed = (s, o, e) => angleDiff(bearing(s.boat, o), s.aim) <= 14 * e;

// Greifarm in Schritten: festlegen, aufladen, Vorankündigung am Fernseher, Wirkung.
function strike(s) {
  const { kind } = s.load, e = bestEff(s, 'arm') || T.minEff;
  s.load = null;
  s.shots++;
  s.power = Math.max(0, s.power - 0.1);
  s.events.push('fire');
  if (kind === 'grab') {
    const t = s.treasure;
    if (!t.taken && dist(s.boat, t) < 18 && isLit(s, t) && aimed(s, t, e)) { t.taken = true; s.events.push('treasure'); }
    return;
  }
  const hit = s.creatures.find((c) => c.state === 'awake' && isLit(s, c) && aimed(s, c, e));
  if (hit) { s.hits++; hit.hp = (hit.hp ?? 1) - 1; if (hit.hp <= 0) hit.state = 'fled'; s.events.push('hit'); }
}

function pump(s, n) {
  if (!s.leaks) { s.hull = Math.min(100, s.hull + n * 0.2); return; }
  s.pumped += n;
  if (s.pumped >= 10) { s.pumped = 0; s.leaks--; s.events.push('fixed'); }
}

function damage(s, n) {
  s.hull = Math.max(0, s.hull - n);
  s.leaks = Math.min(3, s.leaks + 1);
  s.events.push('hurt');
}

const fits = (s, x, y) => y - T.halfH >= 2 && y + T.halfH <= T.height - 2 && x >= T.halfW && s.segs.every((g) =>
  x + T.halfW <= g.x0 || x - T.halfW >= g.x1 || g.gaps.some(([a, b]) => y - T.halfH >= a && y + T.halfH <= b));

function moveBoat(s, dt) {
  const b = s.boat;
  const pilot = bestEff(s, 'steer');
  const tx = pilot ? b.tx * pilot : clamp(b.tx, -0.4, 0.4);
  const ty = pilot ? b.ty * pilot : 0;
  const max = (0.85 + (s.plugs.includes('drive') ? 1.1 * s.power : 0)) * (1 - 0.12 * s.leaks);
  const k = 1 - Math.exp(-dt / 1.2);
  b.vx += (tx * max - b.vx) * k;
  b.vy += (ty * max - b.vy) * k;
  const bump = (v) => {
    if (Math.abs(v) > 0.9 && s.time >= s.bumpReady) { damage(s, 6); s.bumpReady = s.time + 3; }
  };
  if (fits(s, b.x + b.vx * dt, b.y)) b.x += b.vx * dt; else { bump(b.vx); b.vx = 0; }
  if (fits(s, b.x, b.y + b.vy * dt)) b.y += b.vy * dt; else { bump(b.vy); b.vy = 0; }
  for (const x of [101, 175, 235]) if (b.x >= x && s.beacon < x) { s.beacon = x; s.events.push('beacon'); }
}

function moveCreatures(s, dt) {
  const loud = s.plugs.includes('drive') ? s.power * Math.abs(s.boat.tx) : 0;
  for (const c of s.creatures) {
    const d = dist(c, s.boat);
    if (c.state === 'asleep') {
      if (isLit(s, c)) c.noise = (c.noise ?? 0) + dt;
      if (d < 18) c.noise = (c.noise ?? 0) + dt * loud;
      if (c.noise > 3 || (c.big && s.boat.x > c.x - 22)) { c.state = 'awake'; s.events.push('awake'); }
    } else if (c.state === 'awake') {
      // Kreist träge in festem Abstand und stösst alle 9 s zu.
      c.t = (c.t ?? 0) + dt;
      c.dir ??= bearing(s.boat, c);
      const cycle = c.t % 9;
      const want = cycle > 7.5 ? 4 : 18;
      const near = d + clamp(want - d, -12 * dt, 12 * dt);
      const a = (c.dir + 6 * Math.sin(c.t)) * Math.PI / 180;
      c.x = s.boat.x + Math.cos(a) * near;
      c.y = s.boat.y + Math.sin(a) * near;
      if (cycle > 7.5 && near < 5 && c.rammed !== Math.floor(c.t / 9)) { c.rammed = Math.floor(c.t / 9); damage(s, 10); }
    }
  }
  s.danger = s.creatures.some((c) => c.state === 'awake');
}

function movePeople(s, dt) {
  const rate = crewSize(s) <= 3 ? 0.5 : 1;
  for (const p of list(s)) {
    if (!p.connected) {
      p.gone += dt;
      if (p.gone >= T.freeAfter) { p.station = null; p.asleep = false; p.ask = null; }
      continue;
    }
    p.walk = Math.max(0, p.walk - dt);
    if (p.ask && (p.ask.left -= dt) <= 0) p.ask = null;
    for (const st of STATIONS) {
      if (st !== p.station) p.tired[st] = Math.max(0, (p.tired[st] ?? 0) - 2 * dt);
      else if (!s.danger && !p.asleep) p.tired[st] = Math.min(T.sleepAt, (p.tired[st] ?? 0) + dt * rate);
    }
    if (!s.danger && STATIONS.includes(p.station) && p.tired[p.station] >= T.sleepAt && !p.asleep) { p.asleep = true; p.wakes = 0; }
  }
}

export function step(s, dt) {
  if (s.phase !== 'play' || !crewSize(s)) return;
  s.time += dt;
  movePeople(s, dt);
  s.power = Math.max(0.25, s.power - 0.035 * dt);
  moveCreatures(s, dt);
  moveBoat(s, dt);
  s.light = slew(s.light, s.lightTo, dt);
  s.aim = slew(s.aim, s.aimTo, dt);
  if (s.load?.part >= 1 && (s.load.left -= dt) <= 0) strike(s);
  s.hull = Math.max(0, s.hull - s.leaks * 0.25 * dt);
  if (s.hull <= 0) reset(s);
  if (s.boat.x >= T.goal) { s.phase = 'done'; s.events.push('done'); }
}

function reset(s) {
  const y = [20, ...Array.from({ length: 35 }, (_, i) => i + 3)].find((v) => fits(s, s.beacon, v)) ?? 20;
  Object.assign(s.boat, { x: s.beacon, y, vx: 0, vy: 0, tx: 0, ty: 0 });
  s.creatures.forEach((c) => { if (c.state === 'awake') c.state = 'fled'; });
  Object.assign(s, { hull: 60, leaks: 0, pumped: 0, resets: s.resets + 1, danger: false });
  s.events.push('reset');
}

const r1 = (v) => Math.round(v * 10) / 10;

export function viewFor(s, id) {
  const p = s.players[id];
  if (!p) return null;
  const v = {
    id, n: p.n, phase: s.phase, station: p.station, walk: Math.ceil(p.walk * 10) / 10, asleep: p.asleep, wakes: p.wakes,
    eff: Math.round(effOf(p) * 100) / 100, danger: s.danger, hull: Math.round(s.hull), leaks: s.leaks, seats: seats(s),
    ask: p.ask ? { id: p.ask.id, n: s.players[p.ask.id]?.n } : null,
    crew: list(s).filter((o) => o.station).map((o) => ({ id: o.id, n: o.n, st: o.station, z: o.asleep, on: o.connected })),
    me: null,
  };
  if (!active(p)) return v;
  const b = s.boat;
  if (p.station === 'steer') v.me = { x: b.tx, y: b.ty, dist: Math.round(b.x), depth: r1(b.y), speed: r1(Math.hypot(b.vx, b.vy)), goal: T.goal };
  if (p.station === 'light') {
    const age = s.sonar ? s.time - s.sonar.t : Infinity;
    v.me = { angle: Math.round(s.light), to: Math.round(s.lightTo), wait: r1(Math.max(0, s.pingReady - s.time)), sonar: age < T.sonarShow ? { ...s.sonar, age: r1(age) } : null };
  }
  if (p.station === 'engine') v.me = { power: Math.round(s.power * 100) / 100, plugs: s.plugs };
  if (p.station === 'arm') {
    const targets = [
      ...s.creatures.filter((c) => c.state === 'awake' && isLit(s, c)).map((c) => ({ k: 'awake', a: Math.round(bearing(b, c)), d: r1(dist(b, c)) })),
      ...(!s.treasure.taken && isLit(s, s.treasure) ? [{ k: 'treasure', a: Math.round(bearing(b, s.treasure)), d: r1(dist(b, s.treasure)) }] : []),
    ];
    v.me = { aim: Math.round(s.aim), to: Math.round(s.aimTo), load: s.load && { kind: s.load.kind, part: Math.round(s.load.part * 100) / 100 }, ready: armReady(s), targets };
  }
  if (p.station === 'pump') v.me = { pumped: s.pumped };
  return v;
}
