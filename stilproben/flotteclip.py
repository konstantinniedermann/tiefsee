# TMPF=… uv run --with playwright --with imageio-ffmpeg python flotteclip.py → clips/flotte.mp4
import glob, json, os, subprocess, imageio_ffmpeg
from playwright.sync_api import sync_playwright
T = os.environ['TMPF'] + '/flotte'; os.makedirs(T, exist_ok=True); subprocess.run(['node', 'flotteclip.mjs', T + '/f.json'], check=True); F = json.load(open(T + '/f.json'))
CH = sorted(glob.glob(os.path.expanduser('~/Library/Caches/ms-playwright/chromium_headless_shell*/chrome*/*headless*shell')))[-1]
with sync_playwright() as p:
    pg = p.chromium.launch(executable_path=CH).new_page(viewport=dict(width=1920, height=760)); pg.set_content('<body style="margin:0"><svg id="s" width="1920" height="760"></svg>')
    for i, f in enumerate(F): pg.evaluate("h => { document.getElementById('s').innerHTML = h }", f); pg.screenshot(path=f'{T}/{i:03d}.jpg', type='jpeg', quality=93)
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-y', '-framerate', '24', '-i', T + '/%03d.jpg', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', 'clips/flotte.mp4'], check=True)
