// node render.mjs [toon papier lino]  →  bilder/<stil>-<tv|handy>.png
import { writeFileSync, readdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
import { homedir } from 'node:os';
const here = import.meta.dirname, cache = homedir() + '/Library/Caches/ms-playwright/';
const dir = readdirSync(cache).filter(d => d.startsWith('chromium_headless_shell')).sort().at(-1);
const sub = readdirSync(cache + dir).find(d => d.startsWith('chrome'));
const bin = `${cache}${dir}/${sub}/` + readdirSync(`${cache}${dir}/${sub}`).find(x => /^(chrome-)?headless[-_]shell$/.test(x));
await Promise.all(process.argv.slice(2).map(async s => {
  const m = await import(`./${s}.mjs`);
  await Promise.all([['tv', 1920, 1080, 1], ['handy', 390, 844, 3]].filter(q => m[q[0]]).map(async ([name, w, h, scale]) => {
    const html = `${here}/${s}-${name}.html`; writeFileSync(html, m[name]());
    await run(bin, ['--hide-scrollbars', '--allow-file-access-from-files', `--window-size=${w},${h}`, `--force-device-scale-factor=${scale}`, '--virtual-time-budget=2000', `--screenshot=${here}/bilder/${s}-${name}.png`, 'file://' + html]);
  }))
  console.log(s);
}));
