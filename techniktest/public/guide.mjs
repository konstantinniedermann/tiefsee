// Geführter Test am Handy: Schritt für Schritt, Ergebnisse gehen von selbst ins Protokoll.
import { slew } from './sim.mjs';
import { rad } from './crew.mjs';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function setupGuide({ link, diag }) {
  let running = false, onHost = () => {};
  const test = (d) => link.send({ t: 'in', d });
  const show = (icon, text, step = '') => { $('gIcon').textContent = icon; $('gText').textContent = text; $('gStep').textContent = step; $('gButtons').replaceChildren(); $('gPad').hidden = true; };
  const choose = (options) => new Promise((done) => {
    $('gButtons').replaceChildren(...options.map(([label, value]) => {
      const b = document.createElement('button');
      b.textContent = label; b.onclick = () => { $('gButtons').replaceChildren(); done(value); };
      return b;
    }));
  });

  async function beat(where, step) {
    show(where === 'Laptop' ? '💻' : '📺', `Schau nur auf den ${where}. Der Ring schrumpft: Tippe genau dann, wenn er die Mitte trifft.`, step);
    await choose([['Los', 1]]);
    test({ test: 'takt', wo: where });
    show('🎯', `Nur auf den ${where} schauen, 16-mal im Takt tippen.`, step);
    const pad = $('gPad'); pad.hidden = false;
    const g = pad.getContext('2d'); pad.width = pad.clientWidth; pad.height = pad.clientHeight;
    let n = 0;
    const paint = () => { g.fillStyle = '#1c3d63'; g.fillRect(0, 0, pad.width, pad.height); g.fillStyle = '#e8f3ff'; g.font = '48px sans-serif'; g.textAlign = 'center'; g.fillText(`${n} / 16`, pad.width / 2, pad.height / 2 + 16); };
    paint();
    await new Promise((done) => { pad.onpointermove = null; pad.onpointerdown = () => { if (n >= 16) return; test({ test: 'tipp' }); n++; paint(); if (n === 16) done(); }; });
    await wait(300);
    test({ test: 'taktende' });
  }

  async function lamp(kind, name, step) {
    show('🔦', `Variante ${name}: Leuchte am Fernseher die Fische ab, 20 Sekunden lang.`, step);
    await choose([['Los', 1]]);
    test({ test: 'licht', art: kind });
    show('🔦', `Variante ${name}: Kegel ziehen, auf den Fernseher schauen.`, step);
    const pad = $('gPad'); pad.hidden = false;
    const g = pad.getContext('2d');
    let to = 0, now = 0, sent = 0, open = false, on = true, last = performance.now();
    const paint = (t) => {
      if (!on) return;
      requestAnimationFrame(paint);
      const w = pad.width = pad.clientWidth, h = pad.height = pad.clientHeight, r = Math.min(w, h) / 2 * 0.9;
      // Am Handy sieht der Motor bei beiden Varianten so aus wie am Fernseher.
      now = slew(now, to, Math.min(0.1, (t - last) / 1000)); last = t;
      if (open && t - sent >= (kind === 'dicht' ? 80 : 250)) { open = false; sent = t; test({ test: 'winkel', a: to }); }
      g.translate(w / 2, h / 2);
      g.strokeStyle = '#3a6796'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
      g.fillStyle = '#6a5a2a'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, rad(now - 18), rad(now + 18)); g.fill();
      g.strokeStyle = '#ffb454'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(rad(to)) * r, Math.sin(rad(to)) * r); g.stroke();
      g.setTransform(1, 0, 0, 1, 0, 0);
    };
    requestAnimationFrame(paint);
    const turn = (e) => { const b = pad.getBoundingClientRect(); to = Math.round(Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI); open = true; };
    pad.onpointerdown = turn;
    pad.onpointermove = (e) => { if (e.pressure > 0 || e.pointerType === 'touch') turn(e); };
    await wait(20000);
    on = false; pad.onpointerdown = pad.onpointermove = null;
    show('🔦', `Variante ${name}: Hast du eine Verzögerung gemerkt?`, step);
    return choose([['🙂 Nein', 'nein'], ['😐 Etwas', 'etwas'], ['🙁 Ja, sie stört', 'stoert']]);
  }

  async function run() {
    if (running) return;
    running = true;
    $('diag').hidden = true; $('guide').hidden = false;
    try {
      test({ test: 'start' });
      show('📺', 'Wie ist der Laptop mit dem Fernseher verbunden?', 'Vorbereitung');
      const image = await choose([['HDMI', 'HDMI'], ['AirPlay', 'AirPlay'], ['Gar nicht, nur Laptop', 'nur Laptop']]);
      diag.report({ was: 'test-start', bild: image, handy: `${screen.width}x${screen.height}` });

      show('⏱️', 'Messe die Leitung, etwa 10 Sekunden. Nichts tippen.', 'Schritt 1 von 4');
      const ms = await diag.latency();
      diag.report({ was: 'leitung', bild: image, ...ms });
      // Gegenprobe: Schläft das Funkmodul zwischen seltenen Nachrichten ein, fallen hier die Ausreisser weg.
      diag.report({ was: 'leitung-dicht', bild: image, ...await diag.latency(30) });

      if (image !== 'nur Laptop') {
        let result = null;
        onHost = (d) => { if (d.takt) result = d.takt; };
        await beat('Laptop', 'Schritt 2 von 4');
        await beat('Fernseher', 'Schritt 2 von 4');
        for (let i = 0; i < 20 && !result; i++) await wait(100);
        show('📺', result ? `Der Fernseher hinkt dem Laptop rund ${result.differenz} ms nach.` : 'Dieser Wert fehlt, das macht nichts.', 'Schritt 2 von 4');
        await choose([['Weiter', 1]]);
      }

      const order = crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? ['traege', 'dicht'] : ['dicht', 'traege'];
      const a = await lamp(order[0], 'A', 'Schritt 3 von 4');
      const b = await lamp(order[1], 'B', 'Schritt 3 von 4');
      show('🔦', 'Welche Variante fühlt sich besser an?', 'Schritt 3 von 4');
      const best = await choose([['A', 0], ['B', 1], ['Gleich', 2]]);
      diag.report({ was: 'lichtvergleich', bild: image, [order[0]]: a, [order[1]]: b, besser: order[best] ?? 'gleich', reihenfolge: order.join(',') });
      test({ test: 'ende' });

      const back = [];
      for (let i = 1; i <= 3; i++) {
        show('🔒', `Sperre das Handy, zähle auf fünf, entsperre es wieder. (${i} von 3)`, 'Schritt 4 von 4');
        const s = await Promise.race([diag.nextReturn(), choose([['Überspringen', null]])]);
        if (s === null) break;
        back.push(s);
      }
      diag.report({ was: 'rueckkehr', bild: image, sekunden: back });
      diag.report({ was: 'test-ende', bild: image });
      show('✅', 'Fertig, alles ist gespeichert. Mit AirPlay kannst du den Test wiederholen. Freiwillig: unter ⓘ prüfen, ob das Handy 10 Minuten wach bleibt.');
      await choose([['Zum Spiel', 1]]);
    } finally { test({ test: 'schluss' }); running = false; onHost = () => {}; $('guide').hidden = true; }
  }
  $('guideGo').onclick = run;
  $('gQuit').onclick = () => { diag.report({ was: 'test-abgebrochen' }); test({ test: 'schluss' }); setTimeout(() => location.reload(), 300); };

  // Kurze Fragen nach jeder Runde
  let asked = false;
  async function survey(phase) {
    if (phase !== 'done') { asked = false; return; }
    if (asked || running) return;
    asked = running = true;
    $('guide').hidden = false;
    try {
      const answers = {};
      show('⚓', 'Geschafft! Möchtest du noch eine Runde?', 'Frage 1 von 4'); answers.nochmals = await choose([['👍 Ja', 'ja'], ['👎 Nein', 'nein']]);
      show('💤', 'Hattest du Zeiten ohne sinnvolle Aufgabe?', 'Frage 2 von 4'); answers.leerlauf = await choose([['Nie', 'nie'], ['Manchmal', 'manchmal'], ['Oft', 'oft']]);
      show('🔦', 'Hast du am Fernseher eine Verzögerung gemerkt?', 'Frage 3 von 4'); answers.verzoegerung = await choose([['🙂 Nein', 'nein'], ['😐 Etwas', 'etwas'], ['🙁 Ja, sie stört', 'stoert']]);
      show('🥱', 'Müde werden und wechseln: Wie war das?', 'Frage 4 von 4'); answers.muedigkeit = await choose([['Lustig', 'lustig'], ['Egal', 'egal'], ['Lästig', 'laestig']]);
      diag.report({ was: 'umfrage', ...answers });
    } finally { running = false; $('guide').hidden = true; }
  }
  return { survey, fromHost: (d) => onHost(d) };
}
