import { connect, figure, ICONS, NAMES, rad } from './crew.mjs';
import { setupDiag } from './diag.mjs';
import { setupGuide } from './guide.mjs';
import { slew } from './sim.mjs';

const $ = (id) => document.getElementById(id);
let token = localStorage.getItem('token');
if (!token) {
  token = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
  localStorage.setItem('token', token);
}
let view = null, hostOn = false, replaced = false, down = true, touching = false;
// Eigene Werte zeigen sofort, was die Finger tun; der Gastgeber bestätigt später.
const mine = { x: 0, y: 0, angle: 0, angleNow: 0, aim: 0, aimNow: 0, turn: 0, pump: 0 };
let pending = {}, sentAt = 0;

let diag = null, guide = null;
const link = connect(`role=phone&token=${token}`, {
  onOpen: () => { down = false; replaced = false; diag?.flush(); render(); },
  onTry: () => diag?.attempt(),
  onDown: () => { down = true; render(); },
  onMessage(m) {
    if (m.t === 'view' && m.d.test) return guide?.fromHost(m.d);
    if (m.t === 'view') { if (view?.station !== m.d.station || !!view?.me?.load !== !!m.d.me?.load) { touching = false; pending = {}; } view = m.d; sync(); diag?.back(); guide?.survey(view.phase); render(); }
    if (m.t === 'host') { hostOn = m.on; render(); }
    if (m.t === 'pong') diag?.pong(m.n);
    if (m.t === 'replaced') { replaced = true; link.stop(); render(); }
  },
});
const act = (d) => link.send({ t: 'in', d });
diag = setupDiag(link);
guide = setupGuide({ link, diag });
$('yes').onclick = () => act({ swap: true });

// Nach Entsperren oder neuem Netz immer frisch verbinden: Eine alte Leitung sieht oft heil aus und ist tot.
const resume = () => { if (!replaced) { diag.resumed(); link.open(); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) resume(); });
addEventListener('online', resume);
addEventListener('pageshow', (e) => { if (e.persisted) resume(); });

function sync() {
  const me = view.me;
  // Die Anzeige läuft mit demselben Motor wie am Fernseher und wird nur bei grosser Abweichung nachgestellt.
  const off = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  if (me && view.station === 'light' && off(me.angle, mine.angleNow) > 40) mine.angleNow = me.angle;
  if (me && view.station === 'arm' && off(me.aim, mine.aimNow) > 40) mine.aimNow = me.aim;
  if (!me || touching || Object.keys(pending).length) return;
  if (view.station === 'steer') { mine.x = me.x; mine.y = me.y; }
  if (view.station === 'light') mine.angle = me.to;
  if (view.station === 'arm') mine.aim = me.to;
}

// Gesammelt senden: Kurbeln und Pumpen höchstens 2-mal, Richtungen höchstens 4-mal pro Sekunde und nur bei Änderung.
const WORK = ['crank', 'pump', 'charge'];
function queue(d) {
  for (const [k, v] of Object.entries(d)) pending[k] = WORK.includes(k) ? (pending[k] ?? 0) + v : v;
}
function flush(now = performance.now()) {
  const work = WORK.some((k) => pending[k] !== undefined);
  if (!Object.keys(pending).length || now - sentAt < (work ? 500 : 250)) return;
  const whole = WORK.every((k) => k === 'pump' || pending[k] === undefined || pending[k] >= 0.5);
  if (whole && act(pending)) { pending = {}; sentAt = now; }
}
setInterval(flush, 50);

const pad = $('pad'), g = pad.getContext('2d');
let lastA = 0, lastY = 0, finger = null;
function point(e) {
  const r = pad.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
  return { x, y, a: Math.atan2(y, x) * 180 / Math.PI, r: Math.min(r.width, r.height) / 2 };
}
pad.addEventListener('pointerdown', (e) => { if (touching && finger !== e.pointerId) return; finger = e.pointerId; pad.setPointerCapture(e.pointerId); touching = true; const p = point(e); lastA = p.a; lastY = p.y; drag(p, true); });
pad.addEventListener('pointermove', (e) => { if (touching && e.pointerId === finger) drag(point(e), false); });
for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, (e) => { if (e.pointerId === finger) touching = false; });

function drag(p, first) {
  if (!view?.me) return;
  const st = view.station;
  if (st === 'steer') {
    const c = (v) => { const k = Math.max(-1, Math.min(1, v / (p.r * 0.75))); return Math.abs(k) < 0.15 ? 0 : Math.round(k * 20) / 20; };
    mine.x = c(p.x); mine.y = c(p.y); queue({ x: mine.x, y: mine.y });
  }
  if (st === 'light') { mine.angle = Math.round(p.a); queue({ angle: mine.angle }); }
  if (st === 'arm' && !view.me.load) { mine.aim = Math.round(p.a); queue({ aim: mine.aim }); }
  if ((st === 'engine' || (st === 'arm' && view.me.load)) && !first) {
    const turn = ((p.a - lastA + 540) % 360) - 180; lastA = p.a;
    mine.turn += turn; queue({ [st === 'engine' ? 'crank' : 'charge']: Math.abs(turn) / 180 });
  }
  if (st === 'pump' && !first) {
    const way = Math.abs(p.y - lastY) / (p.r * 1.2); lastY = p.y;
    mine.pump = Math.max(-1, Math.min(1, p.y / p.r)); queue({ pump: way });
  }
}

let painted = 0;
function paint(t) {
  requestAnimationFrame(paint);
  const dt = Math.min(0.1, (t - painted) / 1000); painted = t;
  mine.angleNow = slew(mine.angleNow, mine.angle, dt); mine.aimNow = slew(mine.aimNow, mine.aim, dt);
  const w = pad.clientWidth * devicePixelRatio, h = pad.clientHeight * devicePixelRatio;
  if (!w || !h) return;
  if (pad.width !== w || pad.height !== h) { pad.width = w; pad.height = h; }
  g.clearRect(0, 0, w, h);
  if (!view?.me) return;
  const r = Math.min(w, h) / 2 * 0.92, me = view.me;
  g.save(); g.translate(w / 2, h / 2); g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const ring = (rr, color, lw = r * 0.02) => { g.strokeStyle = color; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.stroke(); };
  const text = (t, x, y, size) => { g.font = `${size}px sans-serif`; g.fillText(t, x, y); };
  const wedge = (a, half, len, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, len, rad(a - half), rad(a + half)); g.closePath(); g.fill(); };
  const hand = (a) => { g.strokeStyle = '#ffb454'; g.lineWidth = r * 0.025; g.beginPath(); g.moveTo(Math.cos(rad(a)) * r * 0.12, Math.sin(rad(a)) * r * 0.12); g.lineTo(Math.cos(rad(a)) * r, Math.sin(rad(a)) * r); g.stroke(); };
  const crank = () => { g.save(); g.rotate(rad(mine.turn)); g.strokeStyle = '#b8c7d9'; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(0, 0); g.lineTo(r * 0.6, 0); g.stroke(); g.fillStyle = '#ffb454'; g.beginPath(); g.arc(r * 0.6, 0, r * 0.18, 0, 7); g.fill(); g.restore(); };
  const gauge = (part, color) => { g.strokeStyle = '#17324f'; g.lineWidth = r * 0.12; g.beginPath(); g.arc(0, 0, r * 0.9, 0, 7); g.stroke(); if (part > 0) { g.strokeStyle = color; g.beginPath(); g.arc(0, 0, r * 0.9, -Math.PI / 2, -Math.PI / 2 + part * Math.PI * 2); g.stroke(); } };
  const boat = () => { g.fillStyle = '#ffd9a0'; g.beginPath(); g.ellipse(0, 0, r * 0.09, r * 0.056, 0, 0, 7); g.fill(); };
  g.fillStyle = '#e8f3ff';
  if (view.station === 'steer') {
    ring(r * 0.75, '#3a6796');
    for (const [t, x, y] of [['◀', -1, 0], ['▶', 1, 0], ['▲', 0, -1], ['▼', 0, 1]]) text(t, x * r * 0.88, y * r * 0.88, r * 0.14);
    g.strokeStyle = '#ffb454'; g.lineWidth = r * 0.06; g.beginPath(); g.moveTo(0, 0); g.lineTo(mine.x * r * 0.75, mine.y * r * 0.75); g.stroke();
    g.fillStyle = '#ffb454'; g.beginPath(); g.arc(mine.x * r * 0.75, mine.y * r * 0.75, r * 0.17, 0, 7); g.fill();
    g.fillStyle = '#e8f3ff'; text(`⚓ ${Math.max(0, me.goal - me.dist)} m   ↕ ${Math.round(me.depth)} m`, 0, -h / 2 + r * 0.1, r * 0.11);
  }
  if (view.station === 'light') {
    const k = r / 45;
    wedge(mine.angleNow, 18, r, '#6a5a2a'); hand(mine.angle);
    const s = me.sonar;
    if (s) {
      g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
      g.globalAlpha = Math.max(0.25, 1 - s.age / 7);
      g.strokeStyle = '#7fe0c3'; g.fillStyle = '#1d5a58'; g.lineWidth = r * 0.015;
      const box = (x0, y0, x1, y1) => { const q = [(x0 - s.x) * k, (y0 - s.y) * k, (x1 - x0) * k, (y1 - y0) * k]; g.fillRect(...q); g.strokeRect(...q); };
      box(s.x - 60, -40, s.x + 60, 2); box(s.x - 60, 38, s.x + 60, 80);
      for (const q of s.segs) { let y = 2; for (const [a, z] of q.gaps) { if (a > y) box(q.x0, y, q.x1, a); y = z; } if (y < 38) box(q.x0, y, q.x1, 38); }
      g.globalAlpha = 1;
      for (const o of s.things) text({ asleep: '💤', awake: '⚠️', treasure: '📦' }[o.k], (o.x - s.x) * k, (o.y - s.y) * k, r * 0.14);
      g.restore();
    }
    ring(r, '#3a6796'); boat();
  }
  if (view.station === 'arm' && me.load) {
    gauge(me.load.part, '#8fe3ff');
    if (me.load.part < 1) crank(); else text('📺', 0, 0, r * 0.5);
  } else if (view.station === 'arm') {
    const k = r / 36;
    wedge(mine.aimNow, 14, r, me.ready ? '#2d6a92' : '#26384d'); hand(mine.aim); ring(r, '#3a6796'); boat();
    for (const o of me.targets) text(o.k === 'awake' ? '⚠️' : '📦', Math.cos(rad(o.a)) * o.d * k, Math.sin(rad(o.a)) * o.d * k, r * 0.2);
    g.fillStyle = '#e8f3ff';
    if (!me.ready) text('⚡ fehlt', 0, r * 0.4, r * 0.15);
    else if (!me.targets.length) text('🔦 ?', 0, r * 0.4, r * 0.15);
  }
  if (view.station === 'engine') { gauge(me.power, '#ffe66d'); crank(); }
  if (view.station === 'pump') {
    g.fillStyle = '#17324f'; g.fillRect(-r * 0.3, -r, r * 0.6, r * 2);
    g.fillStyle = '#4da3d9'; const f = view.leaks ? 1 - me.pumped / 10 : 0; g.fillRect(-r * 0.3, r - f * r * 2, r * 0.6, f * r * 2);
    g.fillStyle = '#ffb454'; g.fillRect(-r * 0.6, mine.pump * r * 0.8 - r * 0.09, r * 1.2, r * 0.18);
    g.fillStyle = '#e8f3ff'; text('↕', r * 0.8, 0, r * 0.3); text(view.leaks ? `💧 × ${view.leaks}` : '🛡️ +', -r * 0.02, -r * 0.82, r * 0.16);
  }
  g.restore();
}
requestAnimationFrame(paint);

// Knöpfe nur neu bauen, wenn sich ihr Inhalt ändert, sonst gehen Tipps verloren.
const shown = new Map();
function buttons(box, items) {
  const key = JSON.stringify(items.map(({ html, cls }) => [html, cls]));
  const el = $(box);
  if (shown.get(box) !== key) {
    shown.set(box, key);
    el.replaceChildren(...items.map((it, i) => { const b = document.createElement('button'); b.innerHTML = it.html; b.className = it.cls ?? ''; b.onclick = () => el.items[i].run(); return b; }));
  }
  el.items = items;
}

function overlay(html, run) {
  const o = $('over');
  o.hidden = !html;
  if (html && o.dataset.html !== html) { o.dataset.html = html; o.innerHTML = html; }
  // Beim Aufsetzen des Fingers, weil der Text sich beim Wachtippen laufend ändert.
  o.onpointerdown = run ?? null;
}

function render() {
  const v = view;
  if (replaced) return overlay('<b>📱</b>Das Spiel läuft in einem anderen Fenster.<button>Hier weiterspielen</button>', () => link.open());
  if (down) return overlay('<b>📡</b>Verbinde …');
  if (!hostOn) return overlay('<b>📺</b>Warte auf den Fernseher …');
  if (!v) return overlay('<b>📡</b>Verbinde …');
  const [sym, col] = figure(v.n);
  $('me').textContent = sym; $('me').style.color = col;
  $('name').textContent = v.station ? NAMES[v.station] : '';
  $('hull').textContent = `🛡️ ${v.hull}`;
  $('eff').style.width = `${v.eff * 100}%`;
  $('eff').style.background = v.eff < 1 ? '#ffb454' : '#7fe0c3';
  $('app').classList.toggle('danger', v.danger);
  $('ask').hidden = !v.ask;
  if (v.ask) $('askText').textContent = `${figure(v.ask.n)[0]} möchte tauschen`;
  buttons('wakes', v.asleep ? [] : v.crew.filter((c) => c.z && c.on).map((c) => ({ html: `${figure(c.n)[0]} 💤 wecken`, run: () => act({ wake: c.id }) })));
  buttons('plan', ['engine', 'arm', 'steer', 'light', 'pump'].map((st) => ({
    html: `${ICONS[st]}<span>${v.crew.filter((c) => c.st === st).map((c) => figure(c.n)[0]).join('') || '·'}</span>`,
    cls: st === v.station ? 'mine' : '', run: () => { if (st !== view.station) act({ go: st }); },
  })));
  const me = v.me, list = [];
  if (me && v.station === 'light') list.push({ html: '📡<small>Ping</small>', cls: me.wait > 0 ? 'off' : '', run: () => act({ ping: true }) });
  if (me && v.station === 'arm' && me.load) list.push({ html: '✕<small>Lösen</small>', cls: me.load.part < 1 ? '' : 'off', run: () => act({ unlock: true }) });
  else if (me && v.station === 'arm') list.push({ html: '💥<small>Schallstoss laden</small>', cls: me.ready ? '' : 'off', run: () => shoot({ lock: 'fire' }) }, { html: '✊<small>Greifen laden</small>', cls: me.ready ? '' : 'off', run: () => shoot({ lock: 'grab' }) });
  if (me && v.station === 'engine') for (const [k, icon, name] of [['drive', '🌀', 'Antrieb'], ['light', '🔦', 'Licht'], ['arm', '🦾', 'Arm']]) {
    list.push({ html: `${icon}<small>${name}</small>`, cls: me.plugs.includes(k) ? 'on' : '', run: () => { const p = view.me?.plugs; if (p && !p.includes(k)) act({ plugs: [...p.slice(-1), k] }); } });
  }
  buttons('buttons', list);
  if (v.phase === 'lobby') return overlay(`<b style="color:${col}">${sym}</b>Das bist du.<br>Gleich geht es los.`);
  if (v.phase === 'done') return overlay('<b>⚓</b>Geschafft!');
  if (v.asleep) return overlay(`<b>💤</b>Eingenickt!<br>Tippe dich wach: ${5 - v.wakes}`, () => act({ wake: true }));
  if (v.walk > 0) return overlay(`<b>${ICONS[v.station]}</b>unterwegs …`);
  overlay(null);
}
// Die eben eingestellte Richtung muss vor dem Schuss beim Gastgeber sein.
const shoot = (d) => { if (pending.aim !== undefined) { act({ aim: pending.aim }); delete pending.aim; } act(d); };
render();
