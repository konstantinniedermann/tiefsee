# uv run --with pillow python umfrage.py <Zielordner>  →  öffentliche Umfrageseite ohne technische Angaben
import json, os, shutil, sys
from PIL import Image
Z = os.path.abspath(sys.argv[1]); os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs(Z, exist_ok=True)
S = [('maerchen', 'Schattenmärchen', 'Schwarze Scherenschnitte vor leuchtendem Papier. Eine alte Laterne erzählt von verwunschenen Wesen, die ihr erlöst.'),
 ('karte', 'Seekarte', 'Eine Entdeckerreise. Das Unbekannte liegt unter Tinte, euer Licht legt die Karte der Tiefe frei.'),
 ('organisch', 'Lebendes Boot', 'Euer U-Boot ist ein junges Meerestier, die Stationen sind seine Organe. Ihr bringt es nach Hause.'),
 ('schattenboot', 'Lebendes Boot im Schattenmärchen', 'Die Geschichte des Lebenden Boots im Stil des Schattenmärchens: Das junge Meerestier ist ein Scherenschnitt, in seinem Bauch leuchten Herz und Organe.'),
 ('glas', 'Glasfenster', 'Alles besteht aus buntem Glas. Ihr sammelt die Scherben eines zersprungenen Lichts.'),
 ('stick', 'Gesticktes Meer', 'Eine Welt aus Stoff, Faden und Knöpfen. Jemand zieht am Faden, ihr flickt sie wieder zusammen.'),
 ('lino', 'Linolschnitt', 'Wie von Hand gedruckt, mit vier Farben. Das Licht ist aus dem Dunkel herausgeschnitten.'),
 ('linobunt', 'Linolschnitt bunt', 'Der gedruckte Look mit mehr Farben für Figuren und Wesen.'),
 ('toon', 'Toon', 'Klare Umrisse, satte Farben, wie ein Trickfilm.'),
 ('modell', 'Modellwelt', 'Wie ein gebautes Miniatur-Set aus Knete, Lack und Messing.')]
for k, *_ in S:
    shutil.copy(f'clips/{k}.mp4', Z)
    for n, w in (('tv', 1280), ('handy', 560)):
        i = Image.open(f'bilder/{k}-{n}.png').convert('RGB'); i.resize((w, round(i.height*w/i.width)), Image.LANCZOS).save(f'{Z}/{k}-{n}.webp', quality=84, method=5)
karten = ''.join(f'''<article id="{k}"><h2>{i}. {n}</h2><p>{t}</p><div><video src="{k}.mp4" poster="{k}-tv.webp" muted loop playsinline preload="none" aria-label="{n}, Spielszene am Fernseher"></video><img src="{k}-handy.webp" width="560" height="1212" loading="lazy" alt="{n}, Ansicht auf dem Handy"></div><button data-n="{i} {n}" aria-pressed="false">Gefällt mir</button></article>''' for i, (k, n, t) in enumerate(S, 1))
open(f'{Z}/index.html', 'w').write('''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Welcher Stil gefällt dir?</title><style>
*{box-sizing:border-box;min-width:0}body{margin:0;background:#22262c;color:#eef1f4;font:18px/1.5 -apple-system,system-ui,Roboto,sans-serif;padding-bottom:110px}main{max-width:1180px;margin:auto;padding:28px 16px}h1{font-size:36px;line-height:1.1;margin:0 0 10px}h2{font-size:27px;line-height:1.2;margin:0 0 4px}p{margin:0 0 14px;max-width:62ch}article{margin-top:60px}article div{display:grid;grid-template-columns:minmax(0,3.85fr) minmax(0,1fr);gap:12px;align-items:start}video,img{width:100%;height:auto;display:block;border-radius:10px;background:#000}video{aspect-ratio:16/9;cursor:pointer}
button{font:inherit;font-weight:600;color:#eef1f4;background:#414955;border:0;border-radius:10px;min-height:50px;padding:8px 22px;margin-top:14px;cursor:pointer}button[aria-pressed=true]{background:#ffd23f;color:#22262c}button:focus-visible{outline:3px solid #7cc7ff;outline-offset:2px}
footer{position:fixed;inset:auto 0 0;background:#14181d;padding:12px 16px calc(12px + env(safe-area-inset-bottom));display:flex;gap:14px;align-items:center;justify-content:center}footer button{margin:0;flex:none}footer button:disabled{opacity:.45;cursor:default}
@media(max-width:640px){article div{grid-template-columns:1fr}article img{width:62%;margin:auto}h1{font-size:31px}}
</style></head><body><main><h1>Welcher Stil gefällt dir?</h1><p>Wir planen ein Spiel für den Fernseher: Gemeinsam steuert ihr ein U-Boot durch die Tiefsee, das Handy ist eure Station an Bord. Hier siehst du zehnmal dieselbe Szene in verschiedenen Stilen, jeweils als kurzen Clip und als Handybild. Es sind Entwürfe, noch kein fertiges Spiel.</p><p>Markiere bis zu drei Favoriten und schick sie unten ab. Schreib gern dazu, was dich anspricht oder stört.</p>''' + karten + '''</main><footer><span id="s" role="status">Noch nichts gewählt</span><button id="t" disabled>Auswahl teilen</button></footer><script>
const B=[...document.querySelectorAll('article button')],s=document.getElementById('s'),t=document.getElementById('t'),W=()=>B.filter(b=>b.getAttribute('aria-pressed')=='true');
B.forEach(b=>b.onclick=()=>{const an=b.getAttribute('aria-pressed')=='true';if(!an&&W().length>2){s.textContent='Höchstens drei Favoriten';return}b.setAttribute('aria-pressed',!an);b.textContent=an?'Gefällt mir':'Mein Favorit';const n=W().length;s.textContent=n?n+' von 3 gewählt':'Noch nichts gewählt';t.disabled=!n});
t.onclick=async()=>{const x='Meine Favoriten: '+W().map(b=>b.dataset.n).join(', ')+'. Weil: ';if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text:x})}catch(e){}return}try{await navigator.clipboard.writeText(x);s.textContent='Kopiert, jetzt in eine Nachricht einfügen'}catch(e){prompt('Zum Kopieren:',x)}};
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()),{threshold:.35});document.querySelectorAll('video').forEach(v=>{io.observe(v);v.onclick=()=>v.paused?v.play():v.pause()});
</script></body></html>''')
