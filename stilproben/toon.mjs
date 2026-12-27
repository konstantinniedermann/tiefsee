import { rnd, poly, curve, path, g, circ, rect, text, wedge, ngon, kelp, BOAT, LAMP, ANGLE, CREAT, floor, ceil, kelpFar, kelpMid, kelpNear, crew, sonar, page, face } from './lib.mjs';
const INK = '#0a1530', F = face('T', 'LilitaOne-Regular.ttf'), o = (w = 6, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const COL = [['#ffd23f', '#e09a1f'], ['#3fd6bd', '#1f9c97'], ['#ff86b0', '#d4527f'], ['#b9a2ff', '#8168d6']];
const pal = [ // dunkel, Halblicht, Vollicht
  { w: ['#15396a', '#102f59', '#0c2448'], far: '#1c4a79', mid: '#113158', rock: '#0f2a4e', rock2: '#153761', ink: '#0a1f3e', body: '#12305a', body2: '#0f2a50', plate: '#173b69', fin: '#143560', belly: '#173b69', leaf: '#113158', spot: '#173b69', tooth: '#2a5688' },
  { w: ['#1f7f95', '#1b728c', '#176381'], far: '#2c93a0', mid: '#1d6f6d', rock: '#3a4f7c', rock2: '#4b659a', ink: '#0c2344', body: '#8a4a8f', body2: '#6b3879', plate: '#c98a7a', fin: '#b2577f', belly: '#b77a9d', leaf: '#2b8a6d', spot: '#a765a4', tooth: '#d8d6c0' },
  { w: ['#46bcb4', '#3fb0ae', '#38a3a7'], far: '#66cdbd', mid: '#2e9c74', rock: '#6c71a8', rock2: '#8d90c6', ink: INK, body: '#c75fb0', body2: '#9a4396', plate: '#ffc58f', fin: '#ff7f8e', belly: '#ffb3cf', leaf: '#4fc07a', spot: '#e58acb', tooth: '#fff6dc' }];
const leaf = (x, y, d, s) => curve([[x, y], [x + d * 26 * s, y - 24 * s], [x + d * 74 * s, y - 30 * s], [x + d * 50 * s, y - 2 * s], [x + d * 20 * s, y + 8 * s]]);
const plant = (x, b, h, sw, ph, fill, ink, w, k = 1) => { const r = kelp(x, b, h, sw, ph, (a, c, d, s) => leaf(a, c, d, s * k)), st = curve(r.stem, false), L = r.leaves.join('');
  return (w ? path(L, `fill="${ink}" ${o(w * 2, ink)}`) + path(st, `fill="none" ${o(14 * k + w * 2, ink)}`) : '') + path(L, `fill="${fill}"`) + path(st, `fill="none" ${o(14 * k, fill)}`); };
const creature = p => { const lit = p !== pal[0], w = 7;
  const body = curve([[-230, -20], [-205, -115], [-110, -165], [20, -155], [130, -95], [215, -30], [225, 20], [140, 75], [20, 128], [-110, 134], [-205, 80]]);
  return path(curve([[195, -25], [255, -75], [318, -135], [348, -112], [312, -8], [352, 92], [316, 112], [250, 60], [195, 28]]), `fill="${p.fin}" ${o(w, p.ink)}`)
    + [[-40, -160, 44], [40, -146, 48], [112, -108, 42], [172, -64, 32]].map(([x, y, s]) => path(curve([[x - s * .6, y + 14], [x + s * .3, y - s], [x + s * .75, y - s * .7], [x + s * .7, y + 22]]), `fill="${p.fin}" ${o(w, p.ink)}`)).join('')
    + path(body, `fill="${p.body}" ${o(w, p.ink)}`)
    + `<clipPath id="cb${lit}"><path d="${body}"/></clipPath><g clip-path="url(#cb${lit})">` + path(curve([[-240, 70], [-120, 62], [30, 70], [230, 0], [240, 160], [-240, 170]]), `fill="${p.belly}"`) + path(curve([[-60, 160], [40, 96], [150, 46], [240, -30], [260, 60], [120, 190]]), `fill="${p.body2}"`)
    + [[50, -92, 20], [104, -50, 14], [12, -50, 12], [150, -14, 9], [72, -20, 9]].map(a => circ(...a, `fill="${p.spot}"`)).join('') + '</g>'
    + path(body, `fill="none" ${o(w, p.ink)}`)
    + path(curve([[-238, 0], [-226, -108], [-150, -176], [-52, -178], [-74, -120], [-132, -84], [-160, -20], [-176, 44], [-222, 48]]), `fill="${p.plate}" ${o(w, p.ink)}`)
    + (lit ? path(curve([[-214, -40], [-198, -104], [-140, -148], [-150, -118], [-186, -70]]), 'fill="#fff" opacity=".45"') + path('M-206 8l26 6M-190 -56l26 14M-138 -116l12 24', `fill="none" ${o(5, p.ink)}`) : '')
    + path('M-212 78Q-150 66 -70 98', `fill="none" ${o(w, p.ink)}`) + path('M-186 71l10 26 14-26zM-138 72l8 24 15-18z', `fill="${p.tooth}" ${o(5, p.ink)}`)
    + path(curve([[-8, 34], [58, 48], [112, 104], [96, 138], [40, 128], [-14, 86]]), `fill="${p.fin}" ${o(w, p.ink)}`) + (lit ? path('M24 66l44 42M48 60l40 36', `fill="none" ${o(5, p.ink)}`) : '');
};
const eye = (x, y) => circ(x, y, 36, `fill="#fff3b0" ${o(7)}`) + circ(x - 9, y + 5, 17, `fill="${INK}"`) + circ(x - 15, y - 2, 6, 'fill="#fff"') + path(`M${x - 46} ${y - 32}L${x + 30} ${y - 12}L${x + 40} ${y - 44}L${x - 20} ${y - 60}Z`, `fill="#9a4396" ${o(7)}`);
const world = p => { const i = pal.indexOf(p); let r = rnd(5);
  return rect(0, 0, 1920, 1080, 0, `fill="${p.w[2]}"`) + path('M0 0H1920V560Q1500 470 1000 590T0 540Z', `fill="${p.w[1]}"`) + path('M0 0H1920V210Q1400 130 900 260T0 230Z', `fill="${p.w[0]}"`)
    + kelpFar.map(([x, h], k) => plant(x, 1080, h, 46, k * 1.7, p.far, 0, 0, .95)).join('')
    + path(curve([[-60, 1130], [-40, 880], [160, 840], [360, 900], [620, 930], [900, 900], [1160, 850], [1420, 850], [1640, 790], [1980, 760], [1980, 1130]]), `fill="${p.mid}" opacity=".9"`)
    + g(...CREAT, 1, creature(p))
    + kelpMid.map(([x, h], k) => plant(x, 1080, h, 40, k * 2.1 + 1, p.leaf, p.ink, i ? 6 : 0, 1.15)).join('')
    + path(curve(ceil), `fill="${p.rock}" ${o(i ? 8 : 0, p.ink)}`) + path(curve(ceil.map(([x, y]) => [x + 20, y - 34])), `fill="${p.rock2}" opacity=".6"`)
    + path(curve(floor), `fill="${p.rock}" ${o(i ? 8 : 0, p.ink)}`) + path(curve(floor.map(([x, y]) => [x, y + 40])), `fill="${p.rock2}" opacity=".5"`);
};
const HEL = [(s, a) => circ(0, 0, 30 * s, a), (s, a) => rect(-29 * s, -28 * s, 58 * s, 56 * s, 13 * s, a), (s, a) => path(curve([[0, -36], [18, -20], [31, 8], [20, 27], [-20, 27], [-31, 8], [-18, -20]].map(q => q.map(v => v * s))), a), (s, a) => path(poly(ngon(0, 0, 33 * s, 6, 0)), a)];
const SYM = [a => path(poly(ngon(0, 0, 10, 5, -Math.PI / 2, .48)), a), a => path('M-9 -2Q-4 -10 0 -2T9 -2M-9 6Q-4 -2 0 6T9 6', a + ' fill-opacity="0"'), a => path(curve([[0, -10], [7, 2], [0, 9], [-7, 2]]), a), a => path(poly(ngon(0, 0, 9, 4)), a)];
export const head = (c, s = 1, mood = '') => { const [a, b] = COL[c];
  return `<g transform="scale(${s})">` + HEL[c](1, `fill="${a}" ${o(5.5)}`) + path('M-22 14Q-6 30 20 14L16 24L-12 26Z', `fill="${b}"`) + rect(-20, -16, 41, 31, 14, `fill="#fff3dc" ${o(4.5)}`)
    + (mood === 'müde' ? path('M-9 1q4 4 8 0M5 1q4 4 8 0', `fill="none" ${o(3.5)}`) : `<ellipse cx="-7" cy="-3" rx="4" ry="6" fill="${INK}"/><ellipse cx="10" cy="-3" rx="4" ry="6" fill="${INK}"/>` + circ(-8, -5.5, 1.6, 'fill="#fff"') + circ(9, -5.5, 1.6, 'fill="#fff"') + path('M-2 6Q2 10 6 6', `fill="none" ${o(3)}`)) + '</g>'; };
const figure = ({ col: c, x, y }, arm) => { const [a, b] = COL[c];
  return g(x, y, 1, path('M-13 -22V-4M12 -22V-4', `fill="none" ${o(17)}`) + path('M-13 -22V-5M12 -22V-5', `fill="none" ${o(8, b)}`) + rect(-23, -52, 46, 38, 15, `fill="${a}" ${o(5.5)}`) + path('M-20 -26Q0 -16 20 -26V-22Q14 -16 0 -16T-20 -22Z', `fill="${b}"`)
    + g(0, -31, .8, SYM[c](`fill="${INK}" stroke="${INK}" stroke-width="3"`)) + g(0, -77, 1, head(c, 1)) + path(arm, `fill="none" ${o(17)}`) + path(arm, `fill="none" ${o(8, a)}`)); };
const boat = () => { const hull = curve([[-440, 10], [-402, -112], [-272, -188], [0, -208], [235, -194], [388, -118], [444, 0], [402, 118], [252, 188], [0, 204], [-272, 184], [-402, 112]]), room = curve([[-382, 5], [-345, -92], [-236, -148], [0, -164], [222, -152], [330, -92], [376, 0], [334, 92], [222, 146], [0, 158], [-236, 146], [-345, 96]]);
  const wheel = (x, y, r) => circ(x, y, r, `fill="none" ${o(15)}`) + circ(x, y, r, `fill="none" ${o(6, '#c5743a')}`) + ngon(x, y, r + 10, 6, 0).map(q => path(poly([[x, y], q], false), o(7))).join('') + circ(x, y, 7, `fill="#ffd23f" ${o(4)}`);
  return `<clipPath id="room"><path d="${room}"/></clipPath><clipPath id="hull"><path d="${hull}"/></clipPath>`
    + path(curve([[-430, -44], [-500, -108], [-540, -92], [-500, 0], [-540, 92], [-500, 108], [-430, 44]]), `fill="#c23f3c" ${o(9)}`) + rect(-528, -13, 80, 26, 8, `fill="#ffd23f" ${o(7)}`) + `<ellipse cx="-540" cy="-46" rx="15" ry="45" fill="#ffe9b0" ${o(7)}/><ellipse cx="-540" cy="46" rx="15" ry="45" fill="#e0a83a" ${o(7)}/>`
    + path(curve([[-110, -190], [-96, -270], [0, -292], [92, -268], [112, -190]]), `fill="#ff7a4d" ${o(9)}`) + path('M-30 -280V-344H14', `fill="none" ${o(26)}`) + path('M-30 -280V-344H14', `fill="none" ${o(11, '#ffd23f')}`) + circ(0, -232, 24, `fill="#bff3e6" ${o(8)}`) + path('M-12 -236A14 14 0 0 1 4 -246', `fill="none" ${o(5, '#fff')}`)
    + path(hull, `fill="#f4623f" ${o(10)}`) + `<g clip-path="url(#hull)">` + path(curve([[-460, 60], [-300, 150], [0, 178], [260, 158], [460, 50], [460, 240], [-460, 240]]), 'fill="#bf3a3d"') + path(curve([[-420, -60], [-290, -160], [0, -186], [240, -172], [380, -100], [230, -156], [0, -172], [-280, -146]]), 'fill="#ffb27a"') + '</g>'
    + ngon(0, 0, 1, 26).map(([a, b]) => [a * (410 - Math.abs(b) * 20), b * 178]).map(q => circ(...q, 5, 'fill="#8c2433"')).join('')
    + path(room, 'fill="#ffe0a3"') + `<g clip-path="url(#room)">` + rect(-400, -170, 800, 60, 0, 'fill="#ffeec7"') + rect(-400, 0, 800, 170, 0, 'fill="#f3b667"') + rect(-400, 0, 800, 24, 0, 'fill="#d98d4b"')
    + [-300, -190, -95, 85, 290].map(x => path(`M${x} -170V-10M${x} 0V160`, 'stroke="#e9a95e" stroke-width="7" opacity=".55"')).join('') + path('M-400 -118H-150Q-130 -118 -130 -98V-8M330 -110H120', `fill="none" ${o(9, '#d98d4b')}`)
    + rect(-400, -9, 335, 17, 0, `fill="#8a4a38" ${o(6)}`) + rect(-5, -9, 400, 17, 0, `fill="#8a4a38" ${o(6)}`) + rect(-400, 127, 800, 60, 0, `fill="#8a4a38" ${o(6)}`)
    + path('M-58 -60V128M-14 -60V128M-58 -34H-14M-58 0H-14M-58 34H-14M-58 68H-14M-58 102H-14', `fill="none" ${o(13)}`) + path('M-58 -60V128M-14 -60V128M-58 -34H-14M-58 0H-14M-58 34H-14M-58 68H-14M-58 102H-14', `fill="none" ${o(5, '#ffd23f')}`)
    + /* Kombüse */ rect(-318, -46, 90, 38, 6, `fill="#5e84b8" ${o(6)}`) + rect(-300, -80, 56, 36, 8, `fill="#e8eef2" ${o(6)}`) + path('M-284 -92q-8 -12 0 -22M-262 -92q-8 -12 0 -22', `fill="none" ${o(6, '#fff')}`) + rect(-208, -104, 76, 12, 3, `fill="#8a4a38" ${o(5)}`) + rect(-200, -128, 20, 24, 4, `fill="#3fd6bd" ${o(5)}`) + rect(-172, -122, 24, 18, 4, `fill="#ff86b0" ${o(5)}`)
    + /* Maschine */ rect(-342, 58, 124, 70, 10, `fill="#4b78ad" ${o(7)}`) + rect(-332, 36, 42, 24, 5, `fill="#7ea6d0" ${o(6)}`) + circ(-300, 92, 20, `fill="#fff3dc" ${o(6)}`) + path('M-300 92l10 -12', o(5, '#e0403a')) + circ(-222, 84, 29, `fill="#ffd23f" ${o(7)}`) + circ(-222, 84, 9, `fill="${INK}"`) + path('M-222 84L-204 66', o(9)) + path('M-250 60q14 -30 60 -34t52 -14', `fill="none" ${o(7, '#e0403a')}`) + path('M-262 58q20 -44 80 -42t70 -10', `fill="none" ${o(7, '#1f9c97')}`)
    + /* Licht */ rect(56, -66, 30, 60, 5, `fill="#4b78ad" ${o(6)}`) + rect(40, -110, 62, 48, 12, `fill="#123560" ${o(6)}`) + circ(71, -86, 16, `fill="#3fd6bd"`) + path('M71 -86L85 -92L83 -78Z', `fill="#fff3b0"`) + path('M71 -110V-170', `fill="none" ${o(12)}`)
    + /* Steuer */ rect(252, -46, 24, 40, 4, `fill="#4b78ad" ${o(6)}`) + wheel(246, -64, 27)
    + /* Arm */ path('M182 128L192 78H262L276 128Z', `fill="#4b78ad" ${o(7)}`) + path('M206 78L196 46M240 78L252 48', `fill="none" ${o(8)}`) + circ(196, 44, 9, `fill="#ff5a4a" ${o(5)}`) + circ(252, 46, 9, `fill="#ffd23f" ${o(5)}`) + '</g>'
    + path(room, `fill="none" ${o(8)}`) + figure(crew[0], 'M14 -44Q26 -50 30 -58') + figure(crew[1], 'M14 -44Q28 -52 42 -60') + figure(crew[2], 'M-14 -44Q-26 -50 -36 -60') + figure(crew[3], 'M14 -44Q38 -46 64 -80')
    + path('M-336 -62Q-300 -128 -190 -144', `fill="none" ${o(9, '#fff')} opacity=".8"`)
    + /* Lampe */ path('M392 -112L436 -92', o(24)) + g(446, -84, 'rotate(-8)', path('M-22 -30H8L30 -44V44L8 30H-22Q-36 0 -22 -30Z', `fill="#ffd23f" ${o(8)}`) + `<ellipse cx="30" cy="0" rx="11" ry="43" fill="#fffbe0" ${o(7)}/>`)
    + /* Greifarm */ path('M236 184L352 262L470 214', `fill="none" ${o(34)}`) + path('M236 184L352 262L470 214', `fill="none" ${o(18, '#7ea6d0')}`) + circ(352, 262, 21, `fill="#ffd23f" ${o(7)}`) + circ(240, 186, 23, `fill="#ffd23f" ${o(7)}`) + path(curve([[470, 200], [500, 160], [552, 160], [530, 180], [506, 206]]), `fill="#e8eef2" ${o(7)}`) + path(curve([[470, 226], [510, 246], [556, 226], [530, 216], [502, 212]]), `fill="#e8eef2" ${o(7)}`) + circ(474, 213, 15, `fill="#ff5a4a" ${o(6)}`); };
const plates = (x, y, n) => Array.from({ length: 5 }, (_, i) => path(curve([[0, -20], [20, -14], [18, 8], [0, 24], [-18, 8], [-20, -14]].map(([a, b]) => [x + i * 50 + a, y + b])), `fill="${i < n ? '#ff7a4d' : '#17406e'}" ${o(6)}`)).join('');
const bang = (x, y, s) => g(x, y, s, path(curve([[0, -44], [46, 34], [-46, 34]], true, 12), `fill="#ffd23f" ${o(8)}`) + path('M0 -14V8', o(10)) + circ(0, 22, 5.5, `fill="${INK}"`));
export const tv = () => { const r = rnd(9), [lx, ly] = LAMP, c = (h, l) => wedge(lx, ly, ANGLE, h, l);
  return page(1920, 1080, F, `<g font-family="T" fill="#fff6dc">` + world(pal[0])
    + `<clipPath id="k1"><path d="${c(.37, 900)}"/></clipPath><clipPath id="k2"><path d="${c(.29, 770)}"/></clipPath><g clip-path="url(#k1)">${world(pal[1])}</g><g clip-path="url(#k2)">${world(pal[2])}</g>`
    + path(c(.12, 330), 'fill="#fff3b0" opacity=".5"') + eye(CREAT[0] - 92, CREAT[1] - 40)
    + Array.from({ length: 34 }, () => { const a = ANGLE + (r() - .5) * .5, d = 120 + r() * 620; return circ(lx + Math.cos(a) * d, ly + Math.sin(a) * d, 2.5 + r() * 4, 'fill="#eafff2" opacity=".85"'); }).join('')
    + /* Schläfer */ g(330, 930, 1, path(curve([[-190, 60], [-150, -30], [-30, -66], [110, -40], [190, 60]]), 'fill="#0c2346"') + path('M-92 6q16 14 32 0M-30 0q16 14 32 0', `fill="none" ${o(7, '#6fd6e0')}`)) + text(388, 832, 'z', 38, 'fill="#6fd6e0"') + text(414, 802, 'z', 54, 'fill="#6fd6e0"')
    + /* Augen */ [[1300, 1010, 1], [1346, 1006, 1]].map(([x, y, s]) => g(x, y, s, `<ellipse rx="13" ry="17" fill="#ffe27a"/><ellipse rx="4" ry="13" fill="${INK}"/>`)).join('')
    + /* Qualle */ [[250, 300, 1], [1190, 830, .6], [430, 170, .55]].map(([x, y, s]) => g(x, y, s, circ(0, 6, 84, 'fill="#5fe0dc" opacity=".13"') + path('M-34 20q-10 26 2 50t-2 40M-10 24q-8 26 2 54t0 44M14 24q-8 26 2 50t0 42M36 20q-8 22 2 44t0 36', `fill="none" ${o(6, '#58c9d6')}`) + path('M-52 22C-54 -58 54 -58 52 22Q38 34 26 22Q13 34 0 22Q-13 34 -26 22Q-38 34 -52 22Z', 'fill="#7fe9e2"') + path('M-34 0C-30 -28 -8 -34 4 -32', `fill="none" ${o(7, '#e4fffb')}`))).join('')
    + g(...BOAT, 1, boat())
    + [[66, 520, 14], [44, 474, 9], [84, 440, 18], [58, 388, 11], [36, 350, 7]].map(([x, y, s]) => circ(x, y + 30, s, `fill="none" ${o(5, '#7fc8e6')}`)).join('')
    + kelpNear.map(([x, h], k) => plant(x, 1110, h, 50, k * 2.3, '#081a36', 0, 0, 1.7)).join('')
    + rect(40, 36, 306, 78, 39, `fill="#0a1f3e" ${o(6)}`) + plates(92, 74, 4) + rect(1692, 36, 188, 78, 39, `fill="#0a1f3e" ${o(6)}`) + text(1786, 92, '340 m', 48, 'text-anchor="middle"')
    + bang(806, 104, 1) + `<g paint-order="stroke" ${o(14)}>` + text(866, 128, 'Es ist wach!', 72) + '</g></g>'); };
export const handy = () => { const cx = 195, cy = 352, R = 150, S = ([a, b]) => [cx + a * R, cy + b * R], [ax, ay] = S(sonar.awake);
  const spots = [[82, 'maschine', 2], [160, 'arm', 3], [238, 'licht', 0], [313, 'steuer', 1]];
  return page(390, 844, F, `<g font-family="T" fill="#fff6dc">` + rect(0, 0, 390, 844, 0, 'fill="#f4623f"') + path('M0 0H390V150Q195 90 0 150Z', 'fill="#ff7a4d"') + path('M0 690Q195 640 390 690V844H0Z', 'fill="#bf3a3d"')
    + g(46, 84, .95, head(0)) + text(88, 80, 'Mika', 30, `paint-order="stroke" ${o(6)}`) + text(88, 104, 'Licht und Sonar', 17, `fill="${INK}"`)
    + rect(262, 62, 110, 44, 22, `fill="#0a1f3e" ${o(5)}`) + [0, 1, 2, 3].map(i => rect(304 + i * 15, 73, 10, 22, 4, `fill="${i < 3 ? '#3fd6bd' : '#1d4570'}"`)).join('') + g(284, 84, .75, `<ellipse rx="13" ry="10" fill="#fff6dc"/>` + circ(0, 0, 5.5, `fill="${INK}"`))
    + rect(24, 126, 342, 50, 25, `fill="#ffd23f" ${o(5)}`) + text(195, 160, 'Es ist wach! Halte Licht drauf', 21, `text-anchor="middle" fill="${INK}"`)
    + circ(cx, cy + 6, R + 24, `fill="#8c2433" ${o(6)}`) + circ(cx, cy, R + 24, `fill="#ffd23f" ${o(6)}`) + path(`M${cx - 158} ${cy - 62}A170 170 0 0 1 ${cx - 40} ${cy - 164}`, `fill="none" ${o(8, '#fff3b0')}`) + circ(cx, cy, R, `fill="#123560" ${o(6)}`)
    + ngon(cx, cy, R + 12, 12).map(q => circ(...q, 3.5, `fill="${INK}"`)).join('') + `<clipPath id="d"><circle cx="${cx}" cy="${cy}" r="${R - 3}"/></clipPath><g clip-path="url(#d)">` + circ(cx, cy, 104, 'fill="#17406e"') + circ(cx, cy, 54, 'fill="#1f5688"')
    + path(wedge(cx, cy, -.02, .34, 128), 'fill="#2f9c9f"') + path(wedge(cx, cy, -.02, .24, 112), 'fill="#6fd8c4"') + path(poly([S([0, 0]), S([.93, -.36])], false), `${o(4, '#fff3b0')} stroke-dasharray="3 9"`)
    + sonar.walls.map(w => path(curve(w.map(S), false), `fill="none" ${o(9, '#7fe9e2')}`)).join('') + '</g>'
    + path(poly(ngon(ax, ay, 25, 9, 0, .68)), `fill="#ff5a4a" ${o(5)}`) + circ(ax, ay, 6, 'fill="#fff6dc"') + sonar.asleep.map(q => { const [x, y] = S(q); return circ(x, y, 14, `fill="#5d8fc9" ${o(5)}`) + path(`M${x - 6} ${y}q6 5 12 0`, `fill="none" ${o(3.5)}`); }).join('') + (([x, y]) => path(poly(ngon(x, y, 14, 4)), `fill="#ffd23f" ${o(5)}`))(S(sonar.find))
    + path(curve([[-24, 0], [-12, -13], [12, -13], [25, 0], [12, 13], [-12, 13]].map(([a, b]) => [cx + a, cy + b])), `fill="#f4623f" ${o(5)}`) + circ(cx - 4, cy, 4.5, 'fill="#ffeec7"') + circ(cx + 9, cy, 4.5, 'fill="#ffeec7"')
    + g(cx + Math.cos(-.37) * (R + 13), cy + Math.sin(-.37) * (R + 13), 'rotate(-21)', rect(-19, -26, 38, 52, 15, `fill="#fff6dc" ${o(6)}`) + path('M-6 -10V10M6 -10V10', o(4)))
    + rect(24, 566, 218, 92, 34, `fill="#1f9c97" ${o(6)}`) + rect(24, 556, 218, 90, 34, `fill="#3fd6bd" ${o(6)}`) + g(70, 601, 1, circ(0, 0, 7, `fill="${INK}"`) + path('M12 -14A19 19 0 0 1 12 14M22 -23A32 32 0 0 1 22 23', `fill="none" ${o(6)}`)) + text(160, 617, 'PING', 46, `text-anchor="middle" fill="${INK}"`)
    + rect(258, 556, 108, 102, 26, `fill="#0a1f3e" ${o(6)}`) + [0, 1, 2].map(i => rect(308, 625 - i * 26, 42, 19, 6, `fill="${i < 2 ? '#ffd23f' : '#1d4570'}"`)).join('') + path('M290 574L274 610H287L280 640L302 600H289L298 574Z', 'fill="#ffd23f"')
    + path(curve([[22, 754], [44, 700], [195, 688], [346, 700], [370, 754], [346, 808], [195, 820], [44, 808]]), `fill="#ffe0a3" ${o(6)}`) + path('M18 720L4 706V802L18 788', `fill="#ffd23f" ${o(5)}`)
    + spots.map(([x, s, c]) => (c === 0 ? rect(x - 36, 708, 72, 92, 20, `fill="#3fd6bd" ${o(5)}`) : '') + g(x, 742, .82, head(c)) + g(x, 785, .8, { maschine: path('M-4 -12L-12 3H-2L-6 14L12 -4H2L8 -12Z', `fill="${INK}"`), arm: path('M-12 10L0 0M0 0Q-2 -14 12 -12M0 0Q14 4 14 -6', `fill="none" ${o(5)}`), licht: path('M-13 -5H-3L13 -13V13L-3 5H-13Z', `fill="${INK}"`), steuer: circ(0, 0, 9, `fill="none" ${o(5)}`) + path('M0 -14V14M-14 0H14', o(4)) }[s])).join('')
    + '</g>'); };
