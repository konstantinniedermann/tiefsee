// Messungen auf dem Handy: Verzögerung, Wachbleiben, Rückkehr.
import { returnClock } from './clock.mjs';

const $ = (id) => document.getElementById(id);
const time = (d = new Date()) => d.toLocaleTimeString('de-CH');

export function setupDiag(link) {
  let log = JSON.parse(localStorage.getItem('log') ?? '[]');
  // Was gerade nicht hinausgeht, folgt nach der nächsten Verbindung.
  const outbox = [];
  const flush = () => { while (outbox.length && link.send({ t: 'log', d: outbox[0] })) outbox.shift(); };
  const report = (d) => { outbox.push(d); flush(); };
  if (log.length && !localStorage.getItem('logSent')) report({ was: 'fruehere-notizen', zeilen: log });
  localStorage.setItem('logSent', '1');
  const note = (t) => { report({ was: 'notiz', text: t }); log = [`${time()}  ${t}`, ...log].slice(0, 60); localStorage.setItem('log', JSON.stringify(log)); $('log').textContent = log.join('\n'); };
  $('log').textContent = log.join('\n');
  $('clear').onclick = () => { log = []; localStorage.removeItem('log'); $('log').textContent = ''; };
  $('info').onclick = () => { $('diag').hidden = false; };
  $('close').onclick = () => { $('diag').hidden = true; };

  const clock = returnClock();
  let seen = Date.now(), awakeFrom = null, awakeKind = '', first = true;
  let n = 0, want = 0, sent = 0, values = [], late, measured = () => {}, returned = () => {};
  const next = () => { clearTimeout(late); late = setTimeout(next, 3000); sent = performance.now(); if (!link.send({ t: 'ping', n: ++n })) { clearTimeout(late); late = setTimeout(next, 500); $('latOut').textContent = 'Warte auf Verbindung …'; } };
  let pause = 150;
  const latency = (gap = 150) => new Promise((done) => {
    pause = gap;
    measured = done; values = []; want = 30; $('latOut').textContent = 'misst …'; next();
  });
  $('lat').onclick = () => latency();

  const broken = (at) => {
    if (!awakeFrom) return;
    const min = ((at - awakeFrom) / 60000).toFixed(1);
    note(`Wachtest ${awakeKind}: nach ${min} min unterbrochen`);
    $('awake').textContent = `${awakeKind}: unterbrochen nach ${min} min`;
    awakeFrom = null;
  };
  setInterval(() => {
    const gap = Date.now() - seen; seen = Date.now();
    if (gap > 4000) {
      note(`Seite stand ${Math.round(gap / 1000)} s still`);
      broken(seen - gap);
    } else if (awakeFrom) $('awake').textContent = `${awakeKind}: wach seit ${((seen - awakeFrom) / 60000).toFixed(1)} min`;
  }, 1000);
  document.addEventListener('visibilitychange', () => {
    note(document.hidden ? 'Seite verdeckt oder gesperrt' : 'Seite wieder sichtbar');
    if (document.hidden) broken(Date.now());
  });

  const begin = (kind) => { awakeKind = kind; awakeFrom = Date.now(); note(`Wachtest ${kind} gestartet`); };
  let video = null;
  $('awakeA').onclick = () => { video?.pause(); begin('ohne Hilfe'); };
  // Zwei Schritte: Safari erlaubt Ton nur unmittelbar nach einem Tipp, die Aufnahme dauert aber einige Sekunden.
  $('awakeB').onclick = async () => {
    try {
      if (video) { await video.play(); return begin('mit Video'); }
      $('awakeB').disabled = true;
      $('awakeB').textContent = 'wird vorbereitet, 8 Sekunden …';
      video = await film();
      $('film').append(video);
      $('awakeB').textContent = 'Wachtest mit Video starten';
    } catch (e) { note(`Video geht nicht: ${e.message}`); $('awake').textContent = 'Video geht auf diesem Handy nicht'; $('awakeB').textContent = 'Video vorbereiten'; }
    $('awakeB').disabled = false;
  };

  return {
    report, flush, latency,
    nextReturn: () => new Promise((done) => { returned = done; }),
    resumed: () => clock.resumed(performance.now()),
    attempt: () => clock.attempt(performance.now()),
    back() {
      const ms = clock.back(performance.now());
      if (first || ms === null) { first = false; return; }
      const sec = (ms / 1000).toFixed(1);
      $('back').textContent = `${sec} s`; note(`wieder verbunden nach ${sec} s`);
      returned(Number(sec));
    },
    pong(k) {
      if (k !== n || !want) return;
      clearTimeout(late);
      values.push(performance.now() - sent);
      if (values.length < want) return setTimeout(next, pause + Math.random() * pause / 2);
      want = 0;
      values.sort((a, b) => a - b);
      const at = (p) => Math.round(values[Math.min(values.length - 1, Math.floor(values.length * p))]);
      $('latOut').textContent = `meist ${at(0.5)} ms, fast immer unter ${at(0.95)} ms`;
      note(`Verzögerung: ${at(0.5)} / ${at(0.95)} ms`);
      measured({ mitte: at(0.5), oben: at(0.95), hoechstens: Math.round(values.at(-1)) });
    },
  };
}

// Nimmt acht Sekunden Bild mit unhörbarer Tonspur auf. Browser halten den Bildschirm nur für sichtbare Videos
// mit Ton wach und Safari nicht für solche mit gesetztem loop. Deshalb springt es selbst an den Anfang zurück.
async function film() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180;
  const g = c.getContext('2d');
  const paint = setInterval(() => { g.fillStyle = `hsl(${Date.now() / 40 % 360} 40% 25%)`; g.fillRect(0, 0, 320, 180); }, 100);
  const audio = new AudioContext(), tone = audio.createOscillator(), quiet = audio.createGain(), out = audio.createMediaStreamDestination();
  await audio.resume();
  quiet.gain.value = 0.0001; tone.connect(quiet).connect(out); tone.start();
  const rec = new MediaRecorder(new MediaStream([...c.captureStream(10).getVideoTracks(), ...out.stream.getAudioTracks()])), parts = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  const done = new Promise((r) => { rec.onstop = r; });
  rec.start(); setTimeout(() => rec.stop(), 8000); await done;
  clearInterval(paint); tone.stop(); audio.close();
  const v = document.createElement('video');
  Object.assign(v, { playsInline: true, src: URL.createObjectURL(new Blob(parts, { type: rec.mimeType })) });
  v.style.cssText = 'display:block;width:100%;height:32vh;object-fit:cover;border-radius:16px';
  v.ontimeupdate = () => { if (v.currentTime > 6) v.currentTime = 0; };
  v.onended = () => { v.currentTime = 0; v.play(); };
  return v;
}
