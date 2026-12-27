// Alle Tiere schwimmen dieselbe Runde: rechts, unten, links, oben → Bilder für tierclip.py
import { writeFileSync } from 'node:fs'; import { probe, schein } from './flotte.mjs'; import { rect } from './lib.mjs';
const N = 168, w = t => { const u = (t % 1 + 1) % 1 * 4, i = Math.floor(u), f = Math.max(0, (u - i - .55) / .45), e = f * f * (3 - 2 * f); return (i + e) * Math.PI / 2; }, F = [];
const pos = [0, 0], weg = []; for (let i = 0; i < N; i++) { const a = w(i / N); pos[0] += Math.cos(a); pos[1] += Math.sin(a); weg.push([...pos]); } const mitte = [0, 1].map(k => (Math.max(...weg.map(p => p[k])) + Math.min(...weg.map(p => p[k]))) / 2);
for (let i = 0; i < N; i++) { const a = w(i / N), b = w((i - 7) / N) , m = [Math.cos(a), Math.sin(a)], s = [Math.cos(b) * .9, Math.sin(b) * .9], t = i / 24;
  F.push(schein + rect(0, 0, 1920, 760, 0, 'fill="#292a70"') + ['krake', 'vampir', 'angler', 'manta'].map((q, j) => `<svg x="${j * 480}" width="477" height="760">${rect(0, 0, 480, 760, 0, 'fill="#292a70"')}<ellipse cx="240" cy="-40" rx="420" ry="330" fill="#38388a"/>${probe(q, 239 + (weg[i][0] - mitte[0]) * 2.4, 380 + (weg[i][1] - mitte[1]) * 2.4, .285, m, s, t)}</svg>`).join('')); }
writeFileSync(process.argv[2], JSON.stringify(F));
