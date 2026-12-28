// Sechs Ausbauten und der Crew-Code, der Level, Ausbauten und Material enthält.
export const AUSBAUTEN = {
  licht: { name: 'Weiter Lichtkegel', text: 'Doppelt so breit, weckt aber leichter' },
  arm: { name: 'Zweiter Greifarm', text: 'Zwei Dinge gleichzeitig halten' },
  still: { name: 'Stille Schwimmarme', text: 'Volle Fahrt ohne Lärm' },
  panzer: { name: 'Panzerhülle', text: 'Ein Rammstoss je Abschnitt prallt ab' },
  batterie: { name: 'Leuchtzellen', text: 'Kraft auf Vorrat' },
  matten: { name: 'Hängematten', text: 'Ihr werdet langsamer müde' },
};
export const AUSBAU_IDS = Object.keys(AUSBAUTEN);
const ZEICHEN = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const pruef = (n) => {
  let h = 7;
  for (let i = 0; i < 15; i += 5) h = (h * 13 + ((n >> i) & 31)) & 31;
  return h;
};
/** @param {{level:number, ausbau:string[], material:number, zweiter:boolean}} r */
export function crewCode({ level, ausbau, material, zweiter }) {
  const n =
    (level - 1) |
    (AUSBAU_IDS.reduce((a, k, i) => a | (ausbau.includes(k) ? 1 << i : 0), 0) << 2) |
    (Math.min(15, Math.floor(material)) << 8) |
    ((zweiter ? 1 : 0) << 12);
  return [pruef(n), n & 31, (n >> 5) & 31, (n >> 10) & 31].map((v) => ZEICHEN[v]).join('');
}
export function liesCode(text) {
  const w = String(text)
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .split('')
    .map((c) => ZEICHEN.indexOf(c));
  if (w.length !== 4 || w.includes(-1)) return null;
  const n = w[1] | (w[2] << 5) | (w[3] << 10);
  if (pruef(n) !== w[0] || n >> 13) return null;
  const ausbau = AUSBAU_IDS.filter((_, i) => (n >> (2 + i)) & 1);
  return { level: (n & 3) + 1, ausbau, material: (n >> 8) & 15, zweiter: !!((n >> 12) & 1) };
}
