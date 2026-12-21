"""D2 — catture di verifica (Chromium emulato, NON Safari reale). Uso: ONLY=<filtro> python3 tools/cd2_shots.py [cartella]. Home/Dossier/Progressione a pagina intera; Osservatorio/Nexus a viewport (bottom sheet reale)."""
import os, sys, re
sys.argv = [sys.argv[0]] + sys.argv[1:]
import socket, threading, http.server, functools
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'docs/consolidamento/consegna-d2')
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except Exception: pass
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
DEV = {'iphone320': (320, 640, True), 'iphone': (390, 844, True), 'iphone430': (430, 932, True), 'ipadv': (820, 1180, True), 'ipadh': (1180, 820, True), 'desktop': (1440, 900, False), 'wide': (2560, 1440, False)}
SC = {'home': ("{v:'home'}", True), 'osservatorio': ("{v:'mv'}", False), 'nexus': ("{v:'nx',c:'id-peter-parker-mcu'}", False), 'dossier': ("{v:'dos',id:'id-peter-parker-mcu'}", True), 'progressione': ("{v:'pr'}", True), 'raccolte': ("{v:'pf'}", True), 'catalogo': ("{v:'cat0'}", False), 'catalogo': ("{v:'cat',t:'p',m:'g',n:36}", False), 'percorsi': ("{v:'pc'}", False), 'confronto': ("{v:'cp'}", False), 'preferiti': ("{v:'pf'}", False), 'ritratti': ("{v:'rit'}", False), 'ricerca': ("{v:'search',q:'spider'}", False), 'numeri': ("{v:'cls'}", False)}
def boot(b, dev, theme):
    w, h, mob = DEV[dev]
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=mob, is_mobile=mob, service_workers='block', device_scale_factor=2 if mob else 1)
    c.add_init_script("localStorage.setItem('tva-atlante-ui','v2');localStorage.setItem('tva-ds-theme','%s');" % theme)
    pg = c.new_page(); pg.goto(U); pg.wait_for_timeout(2500)
    for _ in range(40):
        if pg.evaluate("()=>typeof journeyStarted") == 'object': break
        pg.wait_for_timeout(500)
    pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(600)
    pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500)
    return c, pg
only = os.environ.get('ONLY'); devs = os.environ.get('DEVS', 'iphone').split(','); themes = os.environ.get('THEMES', 'dark').split(',')
with sync_playwright() as p:
    b = p.chromium.launch()
    for d in devs:
        for th in themes:
            c, pg = boot(b, d, th)
            for k, (sc, fullp) in SC.items():
                if only and k not in only.split(','): continue
                pg.evaluate("(a)=>window.tvaA3Ctx().api.nav('a3',{a3:eval('('+a+')')})", sc); pg.wait_for_timeout(3200)
                f = '%s/%s_%s_%s.png' % (OUT, k, d, th)
                if fullp:
                    h = pg.evaluate("()=>{var b=document.querySelector('.a3');return Math.min(b.scrollHeight,4200)}"); w = pg.viewport_size['width']; vh = pg.viewport_size['height']
                    pg.set_viewport_size({'width': w, 'height': max(h + 80, vh)}); pg.wait_for_timeout(600); pg.screenshot(path=f); pg.set_viewport_size({'width': w, 'height': vh})
                else: pg.screenshot(path=f)
                print(f)
                if os.environ.get('PROBE'): print(pg.evaluate(os.environ['PROBE']))
            c.close()
    b.close()
