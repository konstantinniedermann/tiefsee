# uv run --with playwright --with imageio-ffmpeg --with numpy --with pillow python messen.py <stile...>
import sys, os, json, base64, io, subprocess, functools, threading, http.server, re, numpy as np, imageio_ffmpeg
from PIL import Image
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('clips', exist_ok=True); os.makedirs('messwerte', exist_ok=True); FF = imageio_ffmpeg.get_ffmpeg_exe(); TMP = os.environ['TMPF']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
import glob; CH = glob.glob(os.path.expanduser('~/Library/Caches/ms-playwright/chromium-*/*/*.app/Contents/MacOS/*'))[-1]
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/player.html'
def ff(*a): return subprocess.run([FF, '-hide_banner', '-y', *a], capture_output=True, text=True).stderr
nur_tempo = '--tempo' in sys.argv; stile = [a for a in sys.argv[1:] if a[0] != '-']; ohne = '--ohnetex' in sys.argv; nurk = '--kante' in sys.argv
with sync_playwright() as p:
    if nur_tempo: # nacheinander, damit sich die Messungen nicht stören
        for name, b in (('chromium', p.chromium.launch(executable_path=CH, args=['--headless=new'])), ('webkit', p.webkit.launch())):
            pg = b.new_page(viewport=dict(width=1920, height=1080)); pg.goto(URL)
            for s in stile:
                i = pg.evaluate('s => load(s)', s); pg.evaluate('tempo(20)'); i['ms'] = sorted(pg.evaluate('tempo()') for _ in range(3))[1]; f = f'messwerte/{s}-{name}.json'; json.dump(i, open(f, 'w')); print(name, s, i)
            if name == 'chromium': print(pg.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl');const e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()"))
            b.close()
        sys.exit()
    b = p.chromium.launch(executable_path=CH, args=['--headless=new'])
    for s in stile:
        pg = b.new_page(viewport=dict(width=960, height=540)); pg.goto(URL); pg.evaluate('s => load(s)', s); d = f'{TMP}/{s}'; os.makedirs(d, exist_ok=True); shot = "([t, o]) => { frame(t, o); return c.toDataURL('image/jpeg', .97).split(',')[1] }"
        g = None
        for i in range(0 if nurk else 90): open(f'{d}/{i:03}.jpg', 'wb').write(base64.b64decode(pg.evaluate(shot, [i/30, {'notex': ohne}])))
        if nurk:
            k = lambda pan: np.asarray(Image.open(io.BytesIO(base64.b64decode(pg.evaluate("o => { frame(0, o); return c.toDataURL('image/png').split(',')[1] }", {'still': True, 'pan': pan, 'da': 0, 'notex': True})))).convert('L'), float)[190:700, 1150:1780]
            a = k(0); v = round(float(np.abs(a - (np.roll(a, 1, 1) + 2*a + np.roll(a, -1, 1))/4)[:, 2:-2].mean()), 2); f = f'messwerte/{s}-video.json'; r = json.load(open(f)); r['kante'] = v; r.pop('flimmern', None); json.dump(r, open(f, 'w')); print(s, 'kante', v); continue
        if ohne:
            ff('-framerate','30','-i',f'{d}/%03d.jpg','-vf','format=yuv420p','-c:v','libx264','-preset','veryfast','-tune','zerolatency','-crf','23',f'{d}/o.mp4'); print(s,'ohne Textur',round(os.path.getsize(f'{d}/o.mp4')*8/3/1e6,1),'Mbit/s'); continue
        src = ['-framerate', '30', '-i', f'{d}/%03d.jpg']; r = {}
        ff(*src, '-vf', 'scale=1280:720:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-movflags', '+faststart', f'clips/{s}.mp4')
        live = ['-vf', 'format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'zerolatency']
        ff(*src, *live, '-crf', '23', f'{d}/q.mp4'); r['mbit'] = round(os.path.getsize(f'{d}/q.mp4')*8/3/1e6, 1)
        for rate in (4, 10):
            ff(*src, *live, '-b:v', f'{rate}M', '-maxrate', f'{rate}M', '-bufsize', f'{rate/4}M', f'{d}/r{rate}.mp4'); m = re.search(r'All:([\d.]+)', ff('-i', f'{d}/r{rate}.mp4', *src, '-lavfi', '[0:v][1:v]ssim', '-f', 'null', '-')); r[f'ssim{rate}'] = float(m[1])
        ff('-i', f'{d}/r4.mp4', '-vf', 'select=eq(n\\,52)', '-frames:v', '1', f'{TMP}/{s}-r4.png')
        # Flimmern: Fahrt mit 3,25 Pixel je Bild, bewegungsbereinigter Unterschied zwischen aufeinanderfolgenden Bildern
        g = lambda pan: np.asarray(Image.open(io.BytesIO(base64.b64decode(pg.evaluate("o => { frame(0, o); return c.toDataURL('image/png').split(',')[1] }", {'still': True, 'pan': pan, 'da': 0, 'notex': True})))).convert('L'), float)[190:700, 1150:1780]
        a, h = g(0), g(.5); r['flimmern'] = round(float(np.abs(h - (a + np.roll(a, 1, 1))/2)[:, 2:].mean()), 2); r['kante'] = round(float(np.abs(a - (np.roll(a, 1, 1) + 2*a + np.roll(a, -1, 1))/4)[:, 2:-2].mean()), 2)
        json.dump(r, open(f'messwerte/{s}-video.json', 'w')); print(s, r, os.path.getsize(f'clips/{s}.mp4')//1024, 'KB', flush=True); pg.close()
    b.close()
