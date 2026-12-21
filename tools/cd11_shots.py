"""D1.1 — catture reali (Chromium emulato) a parità di schermata/dispositivo con le anteprime rev.3 + confronto affiancato. Uso: python3 tools/cd11_shots.py [out]"""
import os, sys, socket, threading, http.server, functools
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/consolidamento/consegna-d11')
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except Exception: pass
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
DEV = {'desktop': (1440, 900, False), 'iphone': (390, 844, True), 'ipad-v': (820, 1180, False), 'wide': (2560, 1440, False)}
def boot(b, dev, theme):
    w, h, mob = DEV[dev]
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=mob, service_workers='block')
    c.add_init_script("localStorage.setItem('tva-atlante-ui','v2');localStorage.setItem('tva-ds-theme','%s');" % theme)
    pg = c.new_page(); pg.goto(U); pg.wait_for_timeout(2500)
    for _ in range(40):
        if pg.evaluate("()=>typeof journeyStarted") == 'object': break
        pg.wait_for_timeout(500)
    pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(600)
    pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500)
    return c, pg
def nav(pg, a, wait=2600): pg.evaluate("(a)=>window.tvaA3Ctx().api.nav('a3',{a3:eval('('+a+')')})", a); pg.wait_for_timeout(wait)
def full(pg, path):
    pg.evaluate("()=>{var b=document.querySelector('.a3');b.scrollTop=0}")
    h = pg.evaluate("()=>{var b=document.querySelector('.a3');return Math.min(b.scrollHeight,5200)}"); w = pg.viewport_size['width']
    pg.set_viewport_size({'width': w, 'height': max(h + 70, 600)}); pg.wait_for_timeout(700); pg.screenshot(path=path); 
SC = {'01_home': "{v:'home'}", '02_osservatorio': "{v:'mv'}", '04_nexus': "{v:'nx',c:'id-peter-parker-mcu'}", '03_dossier': "{v:'dos',id:'id-peter-parker-mcu'}"}
JOBS = [(k, d, 'dark') for k in SC for d in ('desktop', 'iphone')] + [('02_osservatorio', 'ipad-v', 'dark'), ('01_home', 'wide', 'dark'), ('03_dossier', 'ipad-v', 'dark')] + [(k, 'desktop', 'light') for k in SC] + [('01_home', 'iphone', 'light'), ('02_osservatorio', 'iphone', 'light')]
only = os.environ.get('ONLY')
with sync_playwright() as p:
    b = p.chromium.launch(); cur = None
    for k, d, th in JOBS:
        if only and only not in k + d + th: continue
        c, pg = boot(b, d, th); nav(pg, SC[k]); f = '%s/%s_%s_%s.png' % (OUT, k, d, th); full(pg, f)
        ref = os.path.join(ROOT, 'docs/consolidamento/consegna-d3/shots/%s_%s_%s.webp' % (k, d, th))
        if os.path.exists(ref):
            a = Image.open(ref).convert('RGB'); n = Image.open(f).convert('RGB'); H = min(max(a.height, n.height), 2600)
            cv = Image.new('RGB', (a.width + n.width + 20, H), (30, 30, 30)); cv.paste(a.crop((0, 0, a.width, min(a.height, H))), (0, 0)); cv.paste(n.crop((0, 0, n.width, min(n.height, H))), (a.width + 20, 0)); cv.save(f.replace('.png', '_vs_rev3.png'))
        print('ok', f); c.close()
    b.close()
