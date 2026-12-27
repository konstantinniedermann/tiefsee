// Zeichenhelfer für Canvas 2D. Feste Pfade werden einmal gelesen und wiederverwendet.
export const F = {
  schwarz: '#0b0920',
  kante: '#34337a',
  tiefe: ['#4a4aa0', '#38388a', '#292a70', '#1d1d57'],
  licht: ['#ffe9a8', '#ffd277', '#ffb653', '#f79443'],
  bauch: ['#ffe3a0', '#ffc45c', '#ff9d3f', '#dd6a34', '#a83a2c'],
  creme: '#fff0c4',
  gold: '#ffc45c',
  greif: '#58d6c0',
  rot: '#e0483f',
  gefahr: '#ff5d4d',
  leben: '#ff6f7d',
  schlaf: '#8fd9ff',
  mantel: ['#ffd75e', '#58d6c0', '#ff6f7d', '#b48cff', '#f4f0e2', '#7fd0ff', '#a6e05a', '#ff9bd6', '#c98a52', '#8d93a8'],
};
/** @typedef {CanvasRenderingContext2D} G2 */
const merk = new Map();
export function pfad(d) {
  let p = merk.get(d);
  if (!p) merk.set(d, (p = new Path2D(d)));
  return p;
}
/** @param {G2} g @param {string|Path2D} d @param {string|CanvasGradient} f */
export function fuell(g, d, f) {
  g.fillStyle = f;
  g.fill(typeof d === 'string' ? pfad(d) : d);
}
/** @param {G2} g @param {string|Path2D} d @param {number} w @param {string} f */
export function strich(g, d, w, f) {
  g.strokeStyle = f;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke(typeof d === 'string' ? pfad(d) : d);
}
export function kreis(g, x, y, r, f) {
  g.fillStyle = f;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
/** Zeichnet mit verschobenem, gedrehtem oder skaliertem Blatt */
export function an(g, x, y, s, w, tu) {
  g.save();
  g.translate(x, y);
  if (w) g.rotate(w);
  if (s !== 1) typeof s === 'number' ? g.scale(s, s) : g.scale(s[0], s[1]);
  tu();
  g.restore();
}
export const eck = (x, y, r, n, dreh = -Math.PI / 2, innen = 0) =>
  Array.from({ length: innen ? n * 2 : n }, (_, i) => {
    const t = dreh + (i * Math.PI * 2) / (innen ? n * 2 : n);
    const R = innen && i % 2 ? r * innen : r;
    return [x + Math.cos(t) * R, y + Math.sin(t) * R];
  });
const f1 = (n) => Math.round(n * 10) / 10;
export const viel = (p, zu = true) => `M${p.map((q) => `${f1(q[0])} ${f1(q[1])}`).join('L')}${zu ? 'Z' : ''}`;
/** Weiche Kurve durch Punkte */
export function kurve(p, zu = true, k = 6) {
  const n = p.length;
  const q = (i) => (zu ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += `C${f1(b[0] + (c[0] - a[0]) / k)} ${f1(b[1] + (c[1] - a[1]) / k)} ${f1(c[0] - (e[0] - b[0]) / k)} ${f1(c[1] - (e[1] - b[1]) / k)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d + (zu ? 'Z' : '');
}
export const spirale = (x, y, r, dir = 1, a0 = 0, runden = 1.6) =>
  kurve(
    Array.from({ length: 16 }, (_, i) => {
      const t = i / 15;
      const a = a0 + dir * t * runden * Math.PI * 2;
      const R = r * (1 - t * 0.88);
      return [x + Math.cos(a) * R, y + Math.sin(a) * R];
    }),
    false,
  );
let familie = 'Tief';
/** Umschalten auf die klare Schrift */
export const setzeSchrift = (klar) => {
  familie = klar ? 'Klar' : 'Tief';
};
export const schriftart = (px) => `800 ${px}px ${familie}, Georgia, serif`;
/** Schrift, wahlweise mit schwarzem Rand. Passt sich der Breite an. */
export function text(g, s, x, y, px, { farbe = F.creme, rand = 0, mitte = 'center', breit = 0, randfarbe = F.schwarz } = {}) {
  g.font = schriftart(px);
  if (breit) {
    const w = g.measureText(s).width;
    if (w > breit) g.font = schriftart(Math.floor((px * breit) / w));
  }
  g.textAlign = /** @type {CanvasTextAlign} */ (mitte);
  if (rand) {
    g.strokeStyle = randfarbe;
    g.lineWidth = rand;
    g.lineJoin = 'round';
    g.strokeText(s, x, y);
  }
  g.fillStyle = farbe;
  g.fillText(s, x, y);
}
export function leinwand(b, h) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(b);
  c.height = Math.ceil(h);
  return { c, g: /** @type {G2} */ (c.getContext('2d')) };
}
export const kegel = (g, x, y, w, halb, r) => {
  g.beginPath();
  g.moveTo(x, y);
  g.arc(x, y, r, w - halb, w + halb);
  g.closePath();
};
export const rnd = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Schwarzes Schild mit leicht gewölbten Kanten wie ein Papierstreifen */
export const schild = (x, y, b, h, w = 6) =>
  `M${x} ${y}Q${x + b / 2} ${y - w} ${x + b} ${y}Q${x + b + w / 2} ${y + h / 2} ${x + b} ${y + h}Q${x + b / 2} ${y + h + w} ${x} ${y + h}Q${x - w / 2} ${y + h / 2} ${x} ${y}Z`;
export const band = (x, y, b, h) =>
  `M${x} ${y + 3}Q${x + b / 2} ${y - 5} ${x + b} ${y + 3}L${x + b - 10} ${y + h / 2}L${x + b} ${y + h + 3}Q${x + b / 2} ${y + h + 11} ${x} ${y + h + 3}L${x + 10} ${y + h / 2}Z`;
