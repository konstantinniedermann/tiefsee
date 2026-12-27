// Gemeinsame Zeichen für Fernseher und Handy. Form und Farbe unterscheiden jede Figur doppelt.
export const FIGURES = [
  ['●', '#ffb454'], ['▲', '#7fe0c3'], ['■', '#ff8fa3'], ['★', '#ffe66d'], ['◆', '#8ab8ff'],
  ['♥\uFE0E', '#ff7b6b'], ['✚', '#b9f27c'], ['☾', '#d6b3ff'], ['⬢', '#5fd4f5'], ['▼', '#f5b8e0'],
];
export const figure = (n) => FIGURES[n % FIGURES.length];
export const ICONS = { engine: '⚙️', steer: '🧭', light: '🔦', arm: '🦾', pump: '💧' };
export const NAMES = { engine: 'Maschine', steer: 'Steuer', light: 'Licht', arm: 'Greifarm', pump: 'Pumpe' };
export const rad = (a) => a * Math.PI / 180;

// Verbindung, die sich selbst wiederherstellt.
export function connect(query, { onMessage, onOpen = () => {}, onDown = () => {} }) {
  let ws, stopped = false, last = Date.now(), wait;
  const c = {
    send: (m) => { if (ws?.readyState === 1) { ws.send(JSON.stringify(m)); return true; } return false; },
    stop() { stopped = true; clearTimeout(wait); ws?.close(); },
    fresh: () => ws?.readyState === 1 && Date.now() - last < 5000,
    open() {
      stopped = false;
      clearTimeout(wait);
      const old = ws;
      last = Date.now();
      const me = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?${query}`);
      if (old) { old.onclose = old.onmessage = old.onopen = null; old.close(); }
      ws.onopen = onOpen;
      ws.onmessage = (e) => { last = Date.now(); onMessage(JSON.parse(e.data)); };
      ws.onclose = () => { if (me !== ws || stopped) return; onDown(); clearTimeout(wait); wait = setTimeout(c.open, 700); };
    },
  };
  // Der Server meldet sich alle 2 s. Bleibt er 5 s still, ist die Leitung tot.
  setInterval(() => { if (!stopped && Date.now() - last > 5000) { onDown(); c.open(); } }, 1000);
  c.open();
  return c;
}
