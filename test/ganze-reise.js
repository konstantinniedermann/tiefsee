// Von Hand: die ganze Reise am Stück mit einem Menschen am Handybrowser und drei Computer-Mitspielern, im Zeitraffer.
// node test/ganze-reise.js [chromium|webkit]
import { Mensch } from './mensch.js';
import { buehne, warte } from './schauen.js';

const b = await buehne({ art: process.argv[2] ?? 'chromium' });
const [h] = b.handys;
await h.fill('#name', 'Test');
await h.click('#mit');
for (let i = 0; i < 3; i++) await b.tv.click('[data-b="1"]');
const T = (f) => b.tv.evaluate(f);
await warte(500);
await T(() => /** @type {any} */ (window).tiefsee.raffer(10));
await b.tv.click('#los');
const m = new Mensch(h);
const start = Date.now();
let alt = '';
let neuGeladen = false;
let phase = '';
while (phase !== 'schluss' && Date.now() - start < 420000) {
  await m.schritt().catch((e) => b.fehler.push(`Mensch: ${e.message.split('\n')[0]}`));
  await warte(20);
  const G = await T(() => {
    const q = /** @type {any} */ (window).tiefsee.spiel();
    return { phase: q.phase, level: q.level, zeit: Math.round(q.levelZeit), s: q.s, ausbau: q.ausbau, aufstieg: !!q.aufstieg };
  });
  phase = G.phase;
  const k = `${G.phase} ${G.level}${G.aufstieg ? ' Notaufstieg' : ''}`;
  if (k !== alt) console.log(`${Math.round((Date.now() - start) / 1000)} s: ${k}, Ausbauten ${G.ausbau.join(' ') || 'keine'}`);
  alt = k;
  // Mitten in Level 2 lädt der Fernseher neu, das Handy bleibt offen
  if (!neuGeladen && G.level === 2 && G.s > 14000) {
    neuGeladen = true;
    await b.tv.reload();
    await b.tv.click('#weiter');
    await T(() => /** @type {any} */ (window).tiefsee.raffer(10));
    console.log('   Fernseher neu geladen und fortgesetzt');
  }
}
await warte(800);
console.log(phase === 'schluss' ? 'Reise geschafft' : 'NICHT geschafft', JSON.stringify(m.tat), 'Fehler:', b.fehler);
await b.ende();
process.exit(phase === 'schluss' && !b.fehler.length ? 0 : 1);
