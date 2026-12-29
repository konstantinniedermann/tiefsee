// Alle abstimmbaren Zahlen des Spiels an einem Ort. Längen in Bildpunkten bei 1080p, Zeiten in Sekunden.
export const SCHRITT = 1 / 30;
export const BILD = { b: 1920, h: 1080 };
export const MASS = 0.8; // Massstab der Krake am Fernseher

export const W = {
  crew: { max: 10, wegGross: 2, wegKlein: 1, freiNach: 15, zusammenNach: 10, name: 10 },
  // Zwei Kreise bilden die Krake für Zusammenstösse nach: Mantel und Ansatz der Arme. Gilt für beide Grössen.
  boot: {
    kreise: [
      [0, -75, 285],
      [0, 190, 170],
    ],
    traegheit: 1.1,
    grundtempo: 40,
    tempoJeStrom: 27,
    unbesetzt: 0.5,
    wasserBremse: 0.35,
    stossAb: 62,
    stossSchaden: 0.035,
    stossPause: 2.5,
  },
  strom: {
    kabel: 4,
    grund: 0.32,
    verlust: 0.014,
    verlustJeKabel: 0.0055,
    kuehlen: 0.075,
    heiss: 5,
  },
  // Herz: Kraft je Druck im Takt und daneben. Schneller als hektik heizt auf, bis es rast
  herz: { takt: 1, gut: 0.12, matt: 0.05, warm: 0.045, hektik: 0.5, rasen: 0.25 },
  // tief und breit: halber Winkel an den Enden des Reglers. Die beleuchtete Fläche bleibt gleich, laterne vergrössert beides.
  licht: {
    tief: 0.22,
    breit: 0.85,
    start: 0.6,
    flaeche: 0.3,
    laterne: [1.3, 1.2],
    rand: 0.2,
    grund: 560,
    jeStrom: 270,
    feder: 16,
    daempfung: 6.5,
    abstand: [430, 400],
    truebe: 0.3,
  },
  ping: { pause: 3, sicht: 14, weite: 3400, strahlen: 96 },
  arm: { reichweite: 760, treffer: 130, strecken: 0.8, holen: 0.9, pause: 0.6, naheSicht: 430 },
  stoss: { laden: 1.6, weite: 1250, halb: 0.55, munition: 3, nachladen: 22 },
  wesen: {
    abstand: 900,
    lauern: 7,
    anzeige: 2,
    vorstoss: 0.75,
    zurueck: 2.4,
    schaden: 0.11,
    versuche: 3,
    zaeh: 2,
    licht: 0.35,
    wecken: 0.13,
    wachLaerm: 0.2,
    beruhigen: 0.05,
  },
  // Pflege: erste Aufgabe, Abstand zu zweit, kürzester Abstand, dazu Wunden, die sich entzünden
  pflege: { erste: 12, takt: 35, kuerzest: 8, infekt: 40, tief: 30, brut: 16, viecher: 10 },
  // Grossereignisse und ihre Folgeketten: Schaden je Schlag, Sekunden je Stufe, Abstand, in dem der Schwarm wiederkommt
  gross: { schaden: 0.07 },
  kette: { stufe: 30, schwarm: 35 },
  // Regie: so lange ruhig zu zweit, so viel Ruhe nach jeder Gefahr
  regie: { ruhe: 25, danach: 12 },
  leck: { wasser: 0.011, schaden: 0.0016, halten: 3, zurueck: 5 },
  leicht: { tempo: 2, treffer: 1.6 },
  muede: { ab: 120, schlaf: 240, nachWecken: 180, tiefste: 0.6, erholung: 2, klein: 0.5, matten: 0.6, mattenErholung: 1.6 },
  aufstieg: { dauer: 20, zuegeJePerson: 16, huelle: 0.4 },
  feuer: { heilen: 0.2, radius: 700 },
  material: { zweiter: 5, flicken: 0.12, perle: 0.34 },
  extra: { von: 8, bis: 15, dauer: 40 },
  vorwarnung: 2,
  // Hilfen bei Liegengebliebenem: nach so vielen Sekunden, so lange, mit so viel Abstand
  anstoss: { nach: 10, dauer: 9, pause: 20 },
  // Sanfter Einstieg: ziel zeigen, probieren nach dem ersten Griff, lesen vor dem Weitergehen, hilfe, dann von selbst weiter
  einstieg: { ziel: 5.5, probieren: 3, lesen: 4, botWartet: 2.5, hilfe: 15, weiter: 45, danach: 2.6, fund: 540 },
};

/** Grösse der Crew → [Doppelplätze, Zulieferer] */
export const AUFTEILUNG = { 5: [1, 0], 6: [1, 1], 7: [2, 1], 8: [3, 1], 9: [3, 2], 10: [4, 2] };
