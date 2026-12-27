// Zerlegt jedes Fernsehbild in Ebenen (SVG) samt Lichtkegel → ebenen/<stil>.json, dazu Schriften als Data-URL
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { crew } from './lib.mjs';
import { gzipSync } from 'node:zlib';
mkdirSync('ebenen', { recursive: true });
const box = { welt: [0, 0, 1920, 1080], dreh: [1012, -402, 1200, 1800] };
for (const s of ['toon', 'lino', 'linobunt', 'maerchen', 'schattenboot', 'karte', 'organisch', 'glas', 'stick']) {
  const mod = await import(`./${s}.mjs`), html = mod.tv(); crew.forEach((c, i) => { c.y += i % 2 ? -7 : 0; c.x += i === 2 ? 5 : 0; }); const b2 = mod.tv().match(/<!--L:boot-->(.*?)<!--L:vorn-->/s)[1]; crew.forEach((c, i) => { c.y -= i % 2 ? -7 : 0; c.x -= i === 2 ? 5 : 0; });
  const css = html.match(/@font-face\{.*?\}/s)[0].replace(/url\("(.*?)"\)/, (_, f) => `url("data:font/ttf;base64,${readFileSync(f).toString('base64')}")`);
  const body = html.match(/<svg[^>]*>(.*)<\/svg>/s)[1], [open, ...rest] = body.split(/(?=<!--L:\w+-->)/), out = {};
  for (const p of rest) { const [, n] = p.match(/<!--L:(\w+)-->/); if (n !== 'x') out[n] = (out[n] || '') + p.replace(/<!--L:\w+-->/, ''); }
  out.boot2 = b2; out.hud = out.hud.replace(/<\/g>$/, '');
  const clips = [...body.matchAll(/<clipPath id="(?:lk|kk|k1|k2)"><path d="([^"]+)"/g)].map(m => m[1]);
  const E = {}; for (const [n, c] of Object.entries(out)) { const [x, y, w, h] = n === 'strahl' || n === 'kegel' ? box.dreh : box.welt, k = /^(dunkel|hell|nah|wesen|auge)/.test(n) ? 1.06 : 1; E[n] = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="${x} ${y} ${w} ${h}">${n === 'hud' ? `<style>${css}</style>` : ''}${open}${c}</g></svg>`; }
  if (/L:x/.test(JSON.stringify(E))) throw s;
  const roh = Object.entries(E).map(([n, v]) => n === 'hud' ? v.replace(/<style>.*?<\/style>/s, '') : v).join('');
  writeFileSync(`ebenen/${s}.json`, JSON.stringify({ clips, E, svgKB: Math.round(roh.length / 1024), gzKB: Math.round(gzipSync(roh).length / 1024), formen: (roh.match(/<(path|circle|rect|ellipse|text|image)/g) || []).length }));
  console.log(s, Object.keys(E).join(' '), clips.length);
}
