#!/usr/bin/env python3
"""Cattura le schermate ATTUALI e corrette di TVA Atlas (build in repository). Uso: python3 cattura_attuale.py [out_dir]
Chromium emulato (non Safari/iPad reali). Profilo vuoto, preferenza tva-atlante-ui=v2."""
import os, sys, socket, threading, http.server, functools, json
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), 'attuale')
os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except Exception: pass
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
FMT = [('iphone', 390, 844, True), ('ipad-v', 820, 1180, False), ('ipad-o', 1180, 820, False), ('desktop', 1440, 900, False), ('wide', 2560, 1440, False)]
SCR = [('01_home', "{v:'home'}"), ('02_osservatorio', "{v:'mv'}"), ('03_dossier_personaggio', "{v:'dos',id:'id-peter-parker-mcu'}"),
       ('04_dossier_universo', "{v:'hub',id:'uni-earth-199999-mcu'}"), ('05_nexus', "{v:'nx',c:'id-peter-parker-mcu'}"), ('06_percorsi', "{v:'pc',a:'id-peter-parker-mcu',b:'id-iron-man',m:'n'}"),
       ('07_confronto_universi', "{v:'cp',ua:'uni-earth-199999-mcu',ub:'uni-earth-96283-raimi-verse'}"), ('08_catalogo', "{v:'cat',t:'p',m:'g',n:60}"), ('09_ricerca', "{v:'search',q:'spider'}"),
       ('10_preferiti', "{v:'pf'}"), ('11_progressione', "{v:'pr'}")]
with sync_playwright() as p:
    b = p.chromium.launch()
    for theme in ('dark', 'light'):
        for fn, w, h, mob in FMT:
            if theme == 'light' and fn not in ('iphone', 'desktop'): continue
            c = b.new_context(viewport={'width': w, 'height': h}, has_touch=mob, is_mobile=mob, service_workers='block')
            c.add_init_script("localStorage.setItem('tva-atlante-ui','v2');localStorage.setItem('tva-ds-theme','%s')" % theme)
            pg = c.new_page(); pg.goto(U); pg.wait_for_timeout(2500)
            pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(600)
            pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(1800)
            for name, a in SCR:
                try:
                    pg.evaluate("(a)=>window.tvaA3.ctx().api.nav('a3',{a3:eval('('+a+')')})", a); pg.wait_for_timeout(1500)
                    pg.screenshot(path=os.path.join(OUT, '%s_%s_%s.png' % (name, fn, theme)))
                except Exception as e: print('ERR', name, fn, theme, str(e)[:80])
            c.close()
    b.close()
print('ok', len(os.listdir(OUT)))
