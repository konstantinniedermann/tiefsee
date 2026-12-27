import { createSession } from './session.mjs';
import { T, STATIONS, lightRange } from './sim.mjs';
import { connect, figure, ICONS, rad } from './crew.mjs';

const $ = (id) => document.getElementById(id);
const canvas = $('c'), g = canvas.getContext('2d');
let link, clockOn = false, sound = null, shot = -Infinity, hitAt = -Infinity, banner = null, linked = false;
const ses = createSession({ send: (m) => link.send(m), seed: 1 + Math.floor(Math.random() * 1000) });
link = connect('role=host', {
  // Nach einer Lücke meldet der Server alle Verbundenen neu, der Rest gilt als weg.
  onOpen: () => { linked = true; Object.keys(ses.sim.players).forEach((id) => ses.onMessage({ t: 'leave', id })); },
  onDown: () => { linked = false; },
  onMessage: (m) => { if (m.t === 'replaced') { link.stop(); linked = false; banner = ['Fernseher läuft in einem anderen Fenster', Infinity]; } else ses.onMessage(m); },
});

function beep(freq, len, type = 'sine') {
  if (!sound) return;
  const o = sound.createOscillator(), v = sound.createGain();
  o.type = type; o.frequency.value = freq;
  v.gain.setValueAtTime(0.15, sound.currentTime);
  v.gain.exponentialRampToValueAtTime(0.001, sound.currentTime + len);
  o.connect(v).connect(sound.destination); o.start(); o.stop(sound.currentTime + len);
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  sound ??= new AudioContext();
  if (e.code === 'Space' && ses.sim.phase === 'lobby') ses.start();
  else if (e.code === 'Space' && ses.sim.phase === 'done') ses.restart();
  const key = e.key.toLowerCase();
  if (key === 'r') ses.restart();
  if (key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  if (key === 'u') { clockOn = !clockOn; $('clock').hidden = !clockOn; }
  if (e.code === 'Space') e.preventDefault();
});

const EVENTS = {
  awake: () => { banner = ['⚠️ Etwas ist aufgewacht!', 3]; beep(110, 1, 'sawtooth'); },
  hurt: () => beep(70, 0.4, 'square'), hit: () => { hitAt = performance.now(); beep(660, 0.3); },
  fire: () => { shot = performance.now(); beep(320, 0.25); }, ping: () => beep(1200, 0.7),
  fixed: () => beep(520, 0.3), beacon: () => { banner = ['Leuchtfeuer erreicht', 3]; beep(780, 0.8); },
  treasure: () => { banner = ['Fundstück an Bord!', 3]; beep(880, 0.8); },
  reset: () => { banner = ['Zurück zum Leuchtfeuer', 3]; beep(90, 1); }, done: () => beep(990, 1.5),
};

const NEAR = 8, ROOM = { light: [2.4, -0.6], steer: [0.8, -0.6], arm: [-0.8, -0.6], engine: [-2.4, -0.6], pump: [0, 1.1] };
const spots = new Map();
let camY = 20;

function draw(dt) {
  const s = ses.sim, b = s.boat, W = canvas.width = innerWidth * devicePixelRatio, H = canvas.height = innerHeight * devicePixelRatio;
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
  g.restore();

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
  if (linked) ses.tick(now);
  else banner ??= ['Verbindung verloren, das Spiel wartet', 0.5];
  ses.sim.events.splice(0).forEach((e) => EVENTS[e]?.());
  if (clockOn) $('clock').textContent = Math.floor(performance.now()) % 100000;
  else draw(dt);
  const { phase, players, time, resets } = ses.sim;
  $('lobby').hidden = phase === 'play';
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
