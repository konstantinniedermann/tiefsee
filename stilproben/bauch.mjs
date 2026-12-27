// Bauch der Krake: kleine Fassung bis 7, grosse mit drittem Deck ab 8 Personen (node bauch.mjs → ../docs/stil/bauch-*.png). Wegwerfcode, massgebend sind Anordnung und Masse.
import { writeFileSync, readFileSync, readdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { homedir } from 'node:os';
import * as B from './flotte.mjs'; import * as F from './final.mjs'; import * as L from './lib.mjs'; const {path,g,circ,st,fi,clip,ngon}=L;
const P=import.meta.dirname+'/', O=P+'../docs/stil', K='#0b0920',A='#ffc45c',W='#fff0c4',R='#e0483f',T='#58d6c0';
const c=homedir()+'/Library/Caches/ms-playwright/',d=c+readdirSync(c).filter(x=>x.startsWith('chromium_headless_shell')).sort().at(-1)+'/',s=d+readdirSync(d).find(x=>x.startsWith('chrome'))+'/',bin=s+readdirSync(s).find(x=>/^(chrome-)?headless[-_]shell$/.test(x));
const RAUM='M0 -418Q-44 -352 -132 -318Q-262 -270 -308 -120Q-336 -10 -290 80Q-262 130 -210 150H210Q262 130 290 80Q336 -10 308 -120Q262 -270 132 -318Q44 -352 0 -418Z';
const SITZ=[[0,-105,-21],[1,105,-21],[2,-92,127],[3,82,127],[4,-262,-21],[5,266,-21],[6,-238,127],[7,238,127],[8,-60,-169],[9,96,-169]];
const RICHT=[-1,1,-1,1,1,-1,1,-1,-1,1];
const innen=n=>path(RAUM,fi('#a83a2c'))+clip(RAUM,`<ellipse cy="-100" rx="310" ry="260" fill="#dd6a34"/><ellipse cy="-105" rx="250" ry="205" fill="#ff9d3f"/><ellipse cy="-110" rx="175" ry="140" fill="${A}"/><ellipse cy="-115" rx="95" ry="72" fill="#ffe3a0"/>`
 +path('M-400 -21H400V-9H-400Z',fi(K))+path('M-400 -169H400V-157H-400Z',fi(K))+path('M-400 127H400V200H-400Z',fi(K))
 +path('M0 -225V130',st(5,K))+Array.from({length:16},(_,i)=>path(`M-24 ${-216+i*22}Q0 ${-204+i*22} 24 ${-216+i*22}`,st(5,K))).join('')
 // Magen (oben links), Funkmuschel (oben rechts)
 +g(-140,-196,.8,path('M-54 38C-82 -6 -50 -44 -14 -34C2 -30 10 -46 6 -70L24 -140H38L24 -64C34 -20 14 40 -54 38Z',fi(K))+path('M-44 26C-52 8 -36 -2 -14 4C0 8 8 0 12 -8C10 16 -10 30 -44 26Z',fi(T)))
 +g(172,-196,1,path('M0 26V0M0 0Q-30 -10 -30 -44Q0 -40 0 0Q0 -40 30 -44Q30 -10 0 0',st(6,K)))
 // Auge
 +g(-184,-12,.92,path('M0 -48V-6M0 -100V-150',st(6,K))+path('M-38 -76Q0 -118 38 -76Q0 -36 -38 -76Z',fi(K))+path('M-28 -76Q0 -104 28 -76Q0 -48 -28 -76Z',fi(W))+circ(2,-76,12,fi(T))+path('M2 -87V-65',st(5,K)))
 // Nerven
 +g(186,-78,.9,ngon(0,0,40,9).map(q=>path(`M0 0L${q[0]} ${q[1]}`,st(4.5,K))+circ(...q,4.5,fi(K))).join('')+circ(0,0,14,fi(K))+circ(0,0,7,fi(T))+path('M0 14V62',st(7,K)))
 // Herz
 +g(-166,74,.8,path('M-8 -30Q-16 -62 -44 -66M6 -32Q8 -60 -4 -80M22 -28Q34 -52 66 -40',st(12,K))+path(B.HERZ,fi(K))+g(0,4,.8,path(B.HERZ,fi(R))+path('M-20 -22Q0 6 -6 40M-8 4Q12 8 24 -8',st(4,K))))
 // Muskel
 +g(160,127,.8,path('M-46 0C-58 -46 -42 -84 -14 -96C22 -86 52 -52 44 0Z',fi(K))+[0,1,2,3].map(i=>path(`M${-32+i*19} -10Q${-40+i*20} -46 ${-18+i*8} -78`,st(4.5,R))).join(''))
 +SITZ.slice(0,n).map(([col,x,y],i)=>B.fig({col,x,y},RICHT[i]>0?'M6 -72L38 -62':'M-6 -72L-38 -62')).join(''))+path(RAUM,st(6,K));
const vorne=B.spiegel(q=>[[84,-374,38,28],[176,-318,40,30],[262,-244,46,34],[326,-150,68,32],[348,-50,88,28]].map(([x,y,w,l])=>B.sichel(q*x,y,q*w,l)).join('')+B.schlitz(q*254,196,46,q*-14,[.7,0]));
const tier=n=>{const l=[(1112-690)/.8,(498-560)/.8]; const t=B.tier('krake',[.8,-.15],[.7,-.1],l,.5); // Bauch und Verzierung überdecken
 return t+path(F_MANTEL,fi(K,`stroke="#34337a" stroke-width="2"`))+innen(n)+vorne;};
const F_MANTEL='M0 -470Q-70 -372 -196 -314Q-352 -236 -366 -70Q-370 20 -318 84Q-300 130 -330 176Q-300 236 -200 246Q0 268 200 246Q300 236 330 176Q300 130 318 84Q370 20 366 -70Q352 -236 196 -314Q70 -372 0 -470Z';
const shot=(n,html,w=1920,h=1080)=>{writeFileSync(P+'bauch.html',html);execFileSync(bin,['--hide-scrollbars','--allow-file-access-from-files',`--window-size=${w},${h}`,'--virtual-time-budget=2000',`--screenshot=${O}/${n}.png`,'file://'+P+'bauch.html']);};
const voll=(n,zoom=1,blur=0)=>F.tv().replace('</svg>',`<g transform="translate(690 560) scale(.8)">${tier(n)}</g></svg>`).replace('<svg ',`<svg style="transform-origin:690px 470px;transform:scale(${zoom});filter:blur(${blur}px)" `);

// Kleine Krake: zwei Decks, Mantel niedriger, Breite und Figuren gleich
const Y=y=>y<-60?-60+(y+60)*.66:y;
const MK='M0 -400Q-60 -318 -190 -262Q-352 -196 -366 -50Q-370 26 -318 84Q-300 130 -330 176Q-300 236 -200 246Q0 268 200 246Q300 236 330 176Q300 130 318 84Q370 26 366 -50Q352 -196 190 -262Q60 -318 0 -400Z';
const RK='M0 -300Q-44 -244 -140 -218Q-276 -178 -306 -60Q-326 20 -290 80Q-262 130 -210 150H210Q262 130 290 80Q326 20 306 -60Q276 -178 140 -218Q44 -244 0 -300Z';
const innenK=n=>{let h=innen(n); h=h.replaceAll(RAUM,RK).replace(path('M-400 -169H400V-157H-400Z',fi(K)),'').replace('M0 -225V130','M0 -90V130');
 const lad=Array.from({length:16},(_,i)=>path(`M-24 ${-216+i*22}Q0 ${-204+i*22} 24 ${-216+i*22}`,st(5,K))); for(const x of lad.slice(0,6)) h=h.replace(x,'');
 // Magen und Funk entfallen als eigenes Deck: Magen hängt klein zwischen Auge und Nerven an der Decke
 const i0=h.indexOf('<g transform="translate(-140 -196)'), i1=h.indexOf('<g transform="translate(-184 -12)'); h=h.slice(0,i0)+h.slice(i1);
 return h;};
const vorneK=B.spiegel(q=>[[78,-312,38,26],[176,-262,40,28],[266,-192,46,34],[326,-108,64,32],[348,-26,88,28]].map(([x,y,w,l])=>B.sichel(q*x,y,q*w,l)).join('')+B.schlitz(q*254,196,46,q*-14,[.7,0]));
const klein=n=>{const l=[(1112-690)/.8,(498-560)/.8]; let t=B.tier('krake',[.8,-.15],[.7,-.1],l,.5); t=t.replaceAll(F_MANTEL,MK); const i=t.indexOf(MK), e=t.indexOf('/>',i)+2, lat=t.lastIndexOf('<g transform="translate('+l[0]);
 return t.slice(0,e)+innenK(n)+vorneK+(lat>e?t.slice(lat):'');};
const alt=F.tv(), t0=B.tier('krake',[.8,-.15],[.7,-.1],[(1112-690)/.8,(498-560)/.8],.5);
const teil=t0.slice(0,120), ende=t0.slice(-200); const a0=alt.indexOf(teil), a1=alt.indexOf(ende,a0)+ende.length;
if(a0<0||a1<a0+500) throw 'Krake nicht gefunden';
const szene=x=>alt.slice(0,a0)+x+alt.slice(a1);
shot('bauch-klein',szene(klein(4))); shot('bauch-gross',szene(tier(10)));
