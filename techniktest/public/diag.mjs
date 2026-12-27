// Messungen auf dem Handy: Verzögerung, Wachbleiben, Rückkehr.
const $ = (id) => document.getElementById(id);
const time = (d = new Date()) => d.toLocaleTimeString('de-CH');

export function setupDiag(link) {
  let log = JSON.parse(localStorage.getItem('log') ?? '[]');
  const note = (t) => { log = [`${time()}  ${t}`, ...log].slice(0, 60); localStorage.setItem('log', JSON.stringify(log)); $('log').textContent = log.join('\n'); };
  $('log').textContent = log.join('\n');
  $('clear').onclick = () => { log = []; localStorage.removeItem('log'); $('log').textContent = ''; };
  $('info').onclick = () => { $('diag').hidden = false; };
  $('close').onclick = () => { $('diag').hidden = true; };

  let lostAt = null, seen = Date.now(), awakeFrom = null, awakeKind = '';
  let n = 0, want = 0, sent = 0, values = [];
  const next = () => { sent = performance.now(); if (!link.send({ t: 'ping', n: ++n })) { want = 0; $('latOut').textContent = 'Keine Verbindung, bitte nochmals.'; } };
  $('lat').onclick = () => { values = []; want = 30; $('latOut').textContent = 'misst …'; next(); };

  setInterval(() => {
    const gap = Date.now() - seen; seen = Date.now();
    if (gap > 4000) {
      note(`Seite stand ${Math.round(gap / 1000)} s still`);
      if (awakeFrom) { const min = (seen - gap - awakeFrom) / 60000; note(`Wachtest ${awakeKind}: nach ${min.toFixed(1)} min unterbrochen`); $('awake').textContent = `unterbrochen nach ${min.toFixed(1)} min`; awakeFrom = null; }
    } else if (awakeFrom) $('awake').textContent = `${awakeKind}: wach seit ${((seen - awakeFrom) / 60000).toFixed(1)} min`;
  }, 1000);
  document.addEventListener('visibilitychange', () => note(document.hidden ? 'Seite verdeckt oder gesperrt' : 'Seite wieder sichtbar'));

  const begin = (kind) => { awakeKind = kind; awakeFrom = Date.now(); note(`Wachtest ${kind} gestartet`); };
  let video = null;
  $('awakeA').onclick = () => { video?.remove(); video = null; begin('ohne Hilfe'); };
  $('awakeB').onclick = async () => {
    try { video ??= await loop(); await video.play(); begin('mit Video'); } catch (e) { note(`Videoschleife geht nicht: ${e.message}`); $('awake').textContent = 'Videoschleife geht auf diesem Handy nicht'; }
  };

  return {
    lost() { lostAt ??= performance.now(); },
    back() {
      if (lostAt === null) return;
      const s = ((performance.now() - lostAt) / 1000).toFixed(1); lostAt = null;
      $('back').textContent = `${s} s`; note(`wieder verbunden nach ${s} s`);
    },
    pong(k) {
      if (k !== n || !want) return;
      values.push(performance.now() - sent);
      if (values.length < want) return setTimeout(next, 150 + Math.random() * 100);
      want = 0;
      values.sort((a, b) => a - b);
      const at = (p) => Math.round(values[Math.min(values.length - 1, Math.floor(values.length * p))]);
      $('latOut').textContent = `meist ${at(0.5)} ms, fast immer unter ${at(0.95)} ms`;
      note(`Verzögerung: ${at(0.5)} / ${at(0.95)} ms`);
    },
  };
}

// Nimmt zwei Sekunden einer kleinen Zeichenfläche auf und spielt sie als stumme Schleife.
async function loop() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  const paint = setInterval(() => { g.fillStyle = `hsl(${Date.now() / 10 % 360} 50% 30%)`; g.fillRect(0, 0, 32, 32); }, 100);
  const rec = new MediaRecorder(c.captureStream(10)), parts = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  const done = new Promise((r) => { rec.onstop = r; });
  rec.start(); setTimeout(() => rec.stop(), 2000); await done; clearInterval(paint);
  const v = document.createElement('video');
  Object.assign(v, { muted: true, loop: true, playsInline: true, src: URL.createObjectURL(new Blob(parts, { type: rec.mimeType })) });
  v.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px;opacity:.01';
  document.body.append(v);
  return v;
}
