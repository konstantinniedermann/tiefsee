import { createSession } from './session.mjs';
import { T, STATIONS, createSim, lightRange, slew } from './sim.mjs';
import { beatOffset, summary } from './measure.mjs';
import { connect, figure, ICONS, rad } from './crew.mjs';

const $ = (id) => document.getElementById(id);
const canvas = $('c'), g = canvas.getContext('2d');
let link, clockOn = false, sound = null, shot = -Infinity, hitAt = -Infinity, banner = null, linked = false;
const ses = createSession({ send: (m) => link.send(m), seed: 1 + Math.floor(Math.random() * 1000) });
link = connect('role=host', {
  // Nach einer Lücke meldet der Server alle Verbundenen neu, der Rest gilt als weg.
  onOpen: () => { linked = true; Object.keys(ses.sim.players).forEach((id) => ses.onMessage({ t: 'leave', id })); },
  onDown: () => { linked = false; },
  onMessage: (m) => {
    // Ist das testende Handy weg, gibt der Fernseher das Testbild wieder frei.
    if (m.t === 'leave' && testing?.id === m.id) testing = null;
    if (m.t === 'replaced') { link.stop(); linked = false; banner = ['Fernseher läuft in einem anderen Fenster', Infinity]; } else if (m.t === 'in' && m.d?.test) handleTest(m.id, m.d); else ses.onMessage(m); },
});

function beep(freq, len, type = 'sine') {
  if (!sound) return;
  const o = sound.createOscillator(), v = sound.createGain();
  o.type = type; o.frequency.value = freq;
  v.gain.setValueAtTime(0.15, sound.currentTime);
  v.gain.exponentialRampToValueAtTime(0.001, sound.currentTime + len);
  o.connect(v).connect(sound.destination); o.start(); o.stop(sound.currentTime + len);
}

const report = (grund) => link.send({ t: 'log', d: { was: 'runde', grund, ...ses.metrics.result(ses.sim) } });
const ACTIONS = {
  start() { if (testing) return; ses.hold = false; if (ses.sim.phase === 'lobby') ses.start(); else if (ses.sim.phase === 'done') ses.restart(); },
  again() { testing = null; ses.hold = false; if (ses.sim.phase === 'play') report('neustart'); ses.restart(); },
  full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); },
  end() { if (ses.sim.phase === 'play') report('beendet'); link.send({ t: 'log', d: { was: 'beendet' } }); testing = null; linked = false; link.stop(); hum(0); $('ended').hidden = false; },
  resume() { $('ended').hidden = true; link.open(); },
  clock() { clockOn = !clockOn; $('clock').hidden = !clockOn; },
};
const KEYS = { ' ': 'start', r: 'again', f: 'full', q: 'end', u: 'clock' };
addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey) return;
  sound ??= new AudioContext();
  const action = KEYS[e.key.toLowerCase()];
  if (action && $('ended').hidden) { e.preventDefault(); ACTIONS[action](); }
});
document.querySelectorAll('[data-do]').forEach((b) => { b.onclick = () => { sound ??= new AudioContext(); b.blur(); ACTIONS[b.dataset.do](); }; });
// Zwischenstand sichern, falls das Fenster einfach geschlossen wird.
setInterval(() => { if (ses.sim.phase === 'play' && !ses.hold && Object.values(ses.sim.players).some((p) => p.connected)) report('zwischenstand'); }, 20000);

// Leises Brummen, solange ein Motor schwenkt: macht das Nachlaufen hörbar.
let motor = null;
function hum(level) {
  if (!sound) return;
  if (!motor) { const o = sound.createOscillator(); motor = sound.createGain(); motor.gain.value = 0; o.type = 'triangle'; o.frequency.value = 95; o.connect(motor).connect(sound.destination); o.start(); }
  motor.gain.setTargetAtTime(level, sound.currentTime, 0.05);
}

// Geführter Test: Taktring und Lichtvergleich, gesteuert vom Handy.
const PERIOD = 1200;
let testing = null;
const beats = {};
function handleTest(id, d) {
  if (testing && testing.id !== id) return;
  if (d.test === 'start') ses.hold = true;
  if (d.test === 'schluss') { ses.hold = false; testing = null; }
  if (d.test === 'takt') testing = { id, kind: 'takt', where: String(d.wo).slice(0, 20), from: performance.now(), taps: [] };
  if (d.test === 'tipp' && testing?.kind === 'takt') testing.taps.push(beatOffset(performance.now(), testing.from, PERIOD));
  if (d.test === 'taktende' && testing?.kind === 'takt') {
    const r = beats[testing.where] = summary(testing.taps, 4);
    link.send({ t: 'log', d: { was: 'takt', wo: testing.where, ...r } });
    if (testing.where === 'Fernseher' && r && beats.Laptop) {
      const takt = { differenz: r.mitte - beats.Laptop.mitte };
      link.send({ t: 'log', d: { was: 'bildverzoegerung', ...takt } });
      link.send({ t: 'out', to: { [id]: { test: true, takt } } });
    }
    testing = null;
  }
  if (d.test === 'licht') {
    const demo = createSim({ seed: 1 });
    demo.boat.x = 100; demo.treasure.taken = true;
    Object.assign(demo, { segs: [], power: 0.6, creatures: [[14, -9], [18, 6], [-15, -8], [-17, 7], [2, 14], [1, -14]].map(([x, y], i) => ({ id: i, x: demo.boat.x + x, y: demo.boat.y + y, state: 'asleep' })) });
    testing = { id, kind: 'licht', slow: d.art !== 'direkt', demo };
  }
  if (d.test === 'winkel' && testing?.kind === 'licht' && Number.isFinite(d.a)) testing.demo.lightTo = d.a;
  if (d.test === 'ende') testing = null;
}
function drawBeat(now) {
  const W = canvas.width = innerWidth, H = canvas.height = innerHeight, k = ((now - testing.from) % PERIOD) / PERIOD, r = H * 0.07;
  g.fillStyle = k < 0.08 && now - testing.from > PERIOD / 2 ? '#2f7f95' : '#0b1f38'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffe66d'; g.beginPath(); g.arc(W / 2, H / 2, r, 0, 7); g.fill();
  g.strokeStyle = '#e8f3ff'; g.lineWidth = H * 0.012; g.beginPath(); g.arc(W / 2, H / 2, r + (1 - k) * H * 0.38, 0, 7); g.stroke();
}

const EVENTS = {
  awake: () => { banner = ['⚠️ Etwas ist aufgewacht!', 3]; beep(110, 1, 'sawtooth'); },
  hurt: () => beep(70, 0.4, 'square'), hit: () => { hitAt = performance.now(); beep(660, 0.3); },
  fire: () => { shot = performance.now(); beep(320, 0.25); }, ping: () => beep(1200, 0.7),
  fixed: () => beep(520, 0.3), beacon: () => { banner = ['Leuchtfeuer erreicht', 3]; beep(780, 0.8); },
  treasure: () => { banner = ['Fundstück an Bord!', 3]; beep(880, 0.8); },
  reset: () => { banner = ['Zurück zum Leuchtfeuer', 3]; beep(90, 1); }, done: () => (beep(990, 1.5), report('geschafft')), charged: () => beep(180, 0.7, 'sawtooth'),
};

const NEAR = 8, ROOM = { light: [2.4, -0.6], steer: [0.8, -0.6], arm: [-0.8, -0.6], engine: [-2.4, -0.6], pump: [0, 1.1] };
const spots = new Map();
let camY = 20;

function draw(dt, s = ses.sim) {
  const b = s.boat, W = canvas.width = innerWidth * devicePixelRatio, H = canvas.height = innerHeight * devicePixelRatio;
  const u = W / 54, half = H / u / 2;
  camY += (Math.max(half - 1, Math.min(T.height - half + 1, b.y)) - camY) * Math.min(1, dt * 3);
  if (half * 2 >= T.height + 2) camY = T.height / 2;
  const X = (x) => W / 2 + (x - b.x - 6) * u, Y = (y) => H / 2 + (y - camY) * u;
  g.fillStyle = '#0b1f38'; g.fillRect(0, 0, W, H);

  const rocks = (fill, stroke) => {
    const box = (x0, y0, x1, y1) => {
      if (X(x1) < 0 || X(x0) > W) return;
      if (fill) { g.fillStyle = fill; g.fillRect(X(x0), Y(y0), (x1 - x0) * u, (y1 - y0) * u); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = u * 0.2; g.strokeRect(X(x0), Y(y0), (x1 - x0) * u, (y1 - y0) * u); }
    };
    box(-40, -20, 340, 2); box(-40, 38, 340, 60); box(-40, 0, 0, 40);
    for (const q of s.segs) { let y = 0; for (const [a, z] of q.gaps) { box(q.x0, y, q.x1, a); y = z; } box(q.x0, y, q.x1, 40); }
  };
  const creature = (c, lit) => {
    const r = (c.big ? 3 : 1.8) * u, x = X(c.x), y = Y(c.y);
    if (lit) {
      g.fillStyle = '#c4587e'; g.strokeStyle = '#ffd0de'; g.lineWidth = u * 0.2;
      // Runder Tiefseefisch mit wedelnder Schwanzflosse und Stachelkamm
      const wag = Math.sin(performance.now() / 250) * r * 0.25;
      g.beginPath(); g.moveTo(x + r * 0.8, y); g.lineTo(x + r * 1.7, y - r * 0.6 + wag); g.lineTo(x + r * 1.7, y + r * 0.6 + wag); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - r * 0.6, y - r * 0.55); g.lineTo(x - r * 0.2, y - r * 1.25); g.lineTo(x + r * 0.1, y - r * 0.7); g.lineTo(x + r * 0.45, y - r * 1.1); g.lineTo(x + r * 0.7, y - r * 0.4); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(x, y, r * 1.1, r * 0.8, 0, 0, 7);
      g.closePath(); g.fill(); g.stroke();
    }
    g.strokeStyle = g.fillStyle = c.state === 'awake' ? '#ffcf5c' : '#5d86b5';
    for (const k of [-1, 1]) {
      g.beginPath();
      if (c.state === 'awake') { g.arc(x + k * r * 0.35, y - r * 0.2, r * 0.17, 0, 7); g.fill(); } else { g.lineWidth = u * 0.18; g.arc(x + k * r * 0.35, y - r * 0.25, r * 0.17, 0.2, 2.9); g.stroke(); }
    }
  };
  const alive = s.creatures.filter((c) => c.state !== 'fled');
  const lit = (color, rock) => {
    g.fillStyle = color; g.fillRect(0, 0, W, H);
    rocks(rock, '#ffe0a3');
    if (!s.treasure.taken) { g.fillStyle = '#ffe66d'; g.strokeStyle = '#7a5a10'; g.lineWidth = u * 0.2; g.fillRect(X(s.treasure.x - 1.2), Y(s.treasure.y - 0.9), 2.4 * u, 1.8 * u); g.strokeRect(X(s.treasure.x - 1.2), Y(s.treasure.y - 0.9), 2.4 * u, 1.8 * u); }
    alive.forEach((c) => creature(c, true));
  };

  g.save(); g.beginPath(); g.arc(X(b.x), Y(b.y), NEAR * u, 0, 7); g.clip(); rocks('#122c4c', '#2d5580'); g.restore();
  alive.forEach((c) => creature(c, false));
  const range = lightRange(s) * u;
  for (const [part, color, rock] of [[1, '#1f5673', '#6d5a4a'], [0.6, '#2f7f95', '#9a7a55']]) {
    g.save(); g.beginPath(); g.moveTo(X(b.x), Y(b.y));
    g.arc(X(b.x), Y(b.y), range * part, rad(s.light - T.cone), rad(s.light + T.cone)); g.closePath(); g.clip();
    lit(color, rock); g.restore();
  }
  g.strokeStyle = '#7fe0c3'; g.lineWidth = u * 0.3; g.setLineDash([u, u]);
  if (X(T.goal) < W) { g.beginPath(); g.moveTo(X(T.goal), Y(2)); g.lineTo(X(T.goal), Y(38)); g.stroke(); }
  g.setLineDash([]);
  // Echte Zeit statt Spielzeit: Diese beginnt bei jeder Runde von vorn.
  const k = (performance.now() - shot) / 600;
  if (k < 1) {
    g.strokeStyle = '#bfe9ff'; g.lineWidth = u * (0.7 - k * 0.5);
    g.beginPath(); g.arc(X(b.x), Y(b.y), (4 + k * 18) * u, rad(s.aim - 14), rad(s.aim + 14)); g.stroke();
  }

  // Boot im Querschnitt
  const shake = performance.now() - hitAt < 200 ? Math.sin(performance.now() / 15) * u * 0.15 : 0;
  g.save(); g.translate(X(b.x) + shake, Y(b.y));
  g.rotate(rad(s.aim)); g.fillStyle = '#7d8ea3'; g.fillRect(0, -0.25 * u, 5 * u, 0.5 * u); g.rotate(-rad(s.aim));
  g.fillStyle = '#ffd9a0'; g.strokeStyle = '#e8903a'; g.lineWidth = u * 0.35;
  g.beginPath(); g.ellipse(0, 0, 4 * u, 2.5 * u, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#b06a2a'; g.lineWidth = u * 0.12;
  g.beginPath(); g.moveTo(-3.9 * u, 0.4 * u); g.lineTo(3.9 * u, 0.4 * u);
  for (const x of [-1.6, 0, 1.6]) { g.moveTo(x * u, 0.4 * u); g.lineTo(x * u, -2.3 * u); } g.stroke();
  if (s.leaks) { g.fillStyle = '#4da3d9'; g.fillRect(-2.6 * u, (2 - s.leaks * 0.35) * u, 5.2 * u, s.leaks * 0.3 * u); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `${0.7 * u}px sans-serif`;
  for (const st of STATIONS) g.fillText(ICONS[st], ROOM[st][0] * u, -1.55 * u);
  const crew = Object.values(s.players);
  for (const p of crew) {
    const mates = crew.filter((o) => o.station === p.station), i = mates.indexOf(p);
    const [rx, ry] = ROOM[p.station] ?? [0, 1.1];
    const want = [rx + (i - (mates.length - 1) / 2) * 0.75, ry];
    const at = spots.get(p.id) ?? want;
    const k = Math.min(1, dt * 2.2);
    spots.set(p.id, [at[0] + (want[0] - at[0]) * k, at[1] + (want[1] - at[1]) * k]);
    const [sym, col] = figure(p.n), [x, y] = spots.get(p.id);
    g.globalAlpha = p.connected ? 1 : 0.35;
    g.fillStyle = '#16304f'; g.beginPath(); g.arc(x * u, y * u, 0.62 * u, 0, 7); g.fill();
    g.fillStyle = col; g.font = `${0.95 * u}px sans-serif`; g.fillText(sym, x * u, y * u);
    if (p.asleep) { g.font = `${0.7 * u}px sans-serif`; g.fillText('💤', (x + 0.4) * u, (y - 0.7) * u); }
    g.globalAlpha = 1;
  }
  if (s.load) {
    // Aufladen und Vorankündigung an der Spitze des Arms
    const p = s.load.part, wild = p >= 1 ? 1 + Math.sin(performance.now() / 40) * 0.25 : 1;
    g.rotate(rad(s.aim)); g.fillStyle = '#8fe3ff'; g.beginPath(); g.arc(5.2 * u, 0, (0.25 + p * 0.75) * wild * u, 0, 7); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = u * 0.15; g.stroke(); g.rotate(-rad(s.aim));
  }
  g.restore();
  if (s !== ses.sim) return;

  // Anzeigen: Hülle, Weg, Crew
  const bar = (x, w, part, color, icon) => {
    g.fillStyle = '#17324f'; g.fillRect(x, H * 0.035, w, H * 0.022); g.fillStyle = color; g.fillRect(x, H * 0.035, w * part, H * 0.022);
    g.font = `${H * 0.035}px sans-serif`; g.fillText(icon, x - H * 0.03, H * 0.046);
  };
  bar(W * 0.05, W * 0.25, s.hull / 100, s.hull < 35 ? '#ff7b6b' : '#7fe0c3', '🛡️');
  bar(W * 0.45, W * 0.5, Math.min(1, b.x / T.goal), '#ffe66d', '⚓');
  if (banner) {
    g.font = `700 ${H * 0.06}px sans-serif`; g.fillStyle = '#fff'; g.fillText(banner[0], W / 2, H * 0.14);
    if ((banner[1] -= dt) <= 0) banner = null;
  }
}

let before = 0;
function frame(now) {
  const dt = Math.min(0.25, (now - before) / 1000); before = now;
  if (linked) {
    ses.tick(now);
    if (ses.hold && ses.sim.phase === 'play') banner ??= ['Das Spiel wartet auf den geführten Test', 0.5];
  }
  else banner ??= ['Verbindung verloren, das Spiel wartet', 0.5];
  ses.sim.events.splice(0).forEach((e) => EVENTS[e]?.());
  const turning = (s) => Math.abs(((s.lightTo - s.light + 540) % 360) - 180) + Math.abs(((s.aimTo - s.aim + 540) % 360) - 180);
  hum(ses.sim.phase === 'play' ? Math.min(0.05, turning(ses.sim) / 600) : 0);
  if (testing?.kind === 'takt') drawBeat(performance.now());
  else if (testing) {
    const d = testing.demo;
    d.light = testing.slow ? slew(d.light, d.lightTo, dt) : d.lightTo;
    draw(dt, d);
  } else if (clockOn) $('clock').textContent = Math.floor(performance.now()) % 100000;
  else draw(dt);
  const { phase, players, time, resets } = ses.sim;
  $('lobby').hidden = phase === 'play' || !!testing;
  $('corner').hidden = phase !== 'play';
  if (phase !== 'play') {
    $('title').textContent = phase === 'done' ? `Geschafft in ${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}${resets ? `, ${resets}× zurück` : ''}` : 'Alle an Bord';
    const crew = Object.values(players).filter((p) => p.connected).map((p) => figure(p.n)[0]).join('');
    if ($('who').textContent !== crew) $('who').textContent = crew;
  }
  ses.drawn();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

async function info() {
  try {
    const i = await (await fetch('/info')).json();
    $('url').textContent = i.url;
    $('stats').textContent = `${i.connections - 1} Handys · ${i.perMinute} Nachrichten in der letzten Minute`;
  } catch { $('stats').textContent = 'Server nicht erreichbar'; }
}
info(); setInterval(info, 3000);
