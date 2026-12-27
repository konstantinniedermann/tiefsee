// Gemeinsame Szene und Zeichenhelfer der Stilproben. Wegwerfcode, kein Grundstein für das Spiel.
export const rnd = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), (s ^ s >>> 14) >>> 0) / 2 ** 32);
const f = n => +n.toFixed(1);
export const poly = (p, closed = true) => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + (closed ? 'Z' : '');
// Weiche Kurve durch die Punkte (Catmull-Rom)
export const curve = (p, closed = true, k = 6) => {
  const n = p.length, g = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / k)} ${f(b[1] + (c[1] - a[1]) / k)} ${f(c[0] - (e[0] - b[0]) / k)} ${f(c[1] - (e[1] - b[1]) / k)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
};
export const path = (d, a = '') => `<path d="${d}" ${a}/>`;
export const g = (x, y, s, inner = '') => `<g transform="translate(${x} ${y}) ${typeof s === 'string' ? s : `scale(${s})`}">${inner}</g>`;
export const circ = (x, y, r, a = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${a}/>`;
export const rect = (x, y, w, h, r = 0, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`;
export const text = (x, y, s, size, a = '') => `<text x="${x}" y="${y}" font-size="${size}" ${a}>${s}</text>`;
export const wedge = (x, y, a, h, len) => { // Lichtkegel
  const p = t => `${f(x + Math.cos(t) * len)} ${f(y + Math.sin(t) * len)}`;
  return `M${x} ${y}L${p(a - h)}A${len} ${len} 0 0 1 ${p(a + h)}Z`;
};
export const ngon = (x, y, r, n, rot = -Math.PI / 2, inner = 0) => Array.from({ length: inner ? n * 2 : n }, (_, i) => {
  const t = rot + i * Math.PI * 2 / (inner ? n * 2 : n), R = inner && i % 2 ? r * inner : r; return [x + Math.cos(t) * R, y + Math.sin(t) * R];
});
// Kraut: gewellter Stiel, Blätter abwechselnd
export const kelp = (x, base, h, sway, phase, leaf) => {
  const at = t => [x + Math.sin(phase + t * 4.2) * sway * t, base - h * t], n = Math.round(h / 58), leaves = [];
  for (let i = 1; i <= n; i++) { const t = i / (n + .3), [a, b] = at(t); leaves.push(leaf(a, b, i % 2 ? 1 : -1, 1 - t * .45, i)); }
  return { stem: Array.from({ length: 13 }, (_, i) => at(i / 12)), leaves };
};

/* ---------- Szene: Level 2 «Kelpwald», Minute 4 bis 5, vier Personen ---------- */
export const BOAT = [640, 575], LAMP = [1112, 498], ANGLE = -.19, CREAT = [1600, 425];
export const floor = [[-40, 1130], [-40, 985], [150, 950], [330, 985], [520, 1015], [760, 1000], [980, 1022], [1180, 985], [1380, 930], [1560, 945], [1760, 890], [1960, 860], [1960, 1130]];
export const ceil = [[900, -40], [1010, 40], [1190, 62], [1340, 30], [1500, 78], [1690, 70], [1820, 150], [1960, 190], [1960, -40]];
export const kelpFar = [[60, 700], [210, 860], [395, 640], [900, 720], [1080, 560], [1290, 800], [1465, 620], [1700, 760], [1850, 640]];
export const kelpMid = [[120, 560], [1235, 470], [1330, 640], [1770, 560], [1880, 700]];
export const kelpNear = [[-10, 1010], [70, 700], [1800, 520], [1905, 900]];
export const crew = [
  { name: 'Mika', col: 0, station: 'licht', x: 12, y: -8 }, { name: 'Jo', col: 1, station: 'steuer', x: 180, y: -8 },
  { name: 'Sam', col: 2, station: 'maschine', x: -168, y: 128 }, { name: 'Kim', col: 3, station: 'arm', x: 128, y: 128 }];
// Sonarbild am Handy, Mitte = Boot, Radius 1
export const sonar = {
  walls: [[[-.98, .62], [-.6, .55], [-.25, .63], [.12, .58], [.45, .44], [.7, .5], [.9, .36]], [[.05, -.98], [.2, -.72], [.46, -.66], [.62, -.5], [.93, -.3]], [[-.95, -.2], [-.72, -.42], [-.5, -.5], [-.42, -.88]]],
  awake: [.53, -.09], asleep: [[-.55, .3], [.2, .36]], find: [-.3, -.42]
};
export const page = (w, h, font, body, css = '') => `<!doctype html><meta charset="utf-8"><style>${font}*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}svg{display:block}${css}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
export const face = (name, file, weight = 400) => `@font-face{font-family:"${name}";src:url("fonts/${file}");font-weight:${weight}}`;
