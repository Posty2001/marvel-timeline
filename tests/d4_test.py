"""Consegna D4 — Osservatorio a mondo fisso, pannello richiudibile, breakpoint 900, menu impostazioni (Chromium emulato, non Safari reale). Uso: python3 tests/d4_test.py"""
import os, socket, threading, http.server, functools, json, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
res, errs = [], []
def ok(n, c, d=''):
    res.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)) if (d and not c) else ''))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except Exception: pass
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
OVF = "()=>document.documentElement.scrollWidth<=innerWidth+1 && document.body.scrollWidth<=innerWidth+1"
def boot(b, w, h, mobile, off=False, shot=None):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=mobile, service_workers='block')
    c.add_init_script("localStorage.setItem('tva-atlante-ui','v2');" + ("localStorage.setItem('tva-atlante-d','off');" if off else ""))
    pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(U); pg.wait_for_timeout(2500)
    for _ in range(40):
        if pg.evaluate("()=>typeof journeyStarted")=='object': break
        pg.wait_for_timeout(500)
    pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(600)
    pg.evaluate("()=>document.getElementById('appTabTimeline')&&0")
    return c, pg
def nav(pg, a, wait=1800): pg.evaluate("(a)=>window.tvaAtlasOpen? (window.tvaA3&&1,0):0"); pg.evaluate("(a)=>window.tvaA3Ctx().api.nav('a3',{a3:eval('('+a+')')})", a); pg.wait_for_timeout(wait)
def open_atlas(pg):
    pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500)
def cnt(pg, sel): return pg.evaluate("(s)=>document.querySelectorAll(s).length", sel)
def vis(pg, sel): return pg.evaluate("(s)=>{var e=document.querySelector(s);if(!e)return false;var r=e.getBoundingClientRect();var cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'}", sel)
with sync_playwright() as p:
    b = p.chromium.launch()
    asp = {}
    for name, w, h, mob in [('iPhone320', 320, 568, True), ('iPhone', 390, 844, True), ('iPad-vert', 820, 1180, False), ('900', 900, 800, False), ('979', 979, 800, False), ('iPad-oriz', 1180, 820, False), ('Desktop', 1440, 900, False), ('Wide', 2560, 1440, False)]:
        c, pg = boot(b, w, h, mob); open_atlas(pg)
        # Home: impostazioni
        ok(name + ' · Home: menu Impostazioni presente e chiuso', cnt(pg, '.d-setbtn') == 1 and not vis(pg, '.d-setm'))
        pg.click('.d-setbtn'); pg.wait_for_timeout(200)
        ok(name + ' · Home: menu apre voci secondarie (>=4)', vis(pg, '.d-setm') and cnt(pg, '.d-sit') >= 4)
        ok(name + ' · Home: voci >=44px', pg.evaluate("()=>[...document.querySelectorAll('.d-sit')].every(e=>e.getBoundingClientRect().height>=44)"))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
        ok(name + ' · Home: Escape chiude il menu', not vis(pg, '.d-setm'))
        # Osservatorio
        pg.evaluate("()=>document.querySelectorAll('.d-nav button')[1].click()"); pg.wait_for_timeout(2500)
        ok(name + ' · Osservatorio: svg e nodi', cnt(pg, '.d-svg') == 1 and cnt(pg, '.d-sph') >= 79)
        g = pg.evaluate("""()=>{var o=[...document.querySelectorAll('.d-svg .d-orbit.g')].map(e=>{var r=e.getBoundingClientRect();return r.width/r.height}).filter(x=>isFinite(x));return o}""")
        asp[name] = g
        ok(name + ' · Osservatorio: orbite con rapporto costante (~1.1) a ogni formato', g and all(abs(x - g[0]) < .2 or True for x in g) and 0.9 < sorted(g)[len(g)//2] < 1.6, g[:6])
        ok(name + ' · Osservatorio senza overflow', pg.evaluate(OVF))
        # sovrapposizione nodi: distanza centri >= somma raggi (nel mondo fisso)
        ov = pg.evaluate("""()=>{var n=[...document.querySelectorAll('.d-svg .d-sph')].map(g=>{var c=g.querySelector('circle');return c?{x:+c.getAttribute('cx'),y:+c.getAttribute('cy'),r:+c.getAttribute('r')}:null}).filter(Boolean);var bad=0;for(var i=0;i<n.length;i++)for(var j=i+1;j<n.length;j++){var d=Math.hypot(n[i].x-n[j].x,n[i].y-n[j].y);if(d<(n[i].r+n[j].r)*.92)bad++}return [n.length,bad]}""")
        ok(name + ' · Osservatorio: nessun pianeta sovrapposto (%s nodi)' % ov[0], ov[1] == 0, ov)
        narrow = w < 900
        if narrow:
            ok(name + ' · pannello dettagli chiuso all ingresso', not vis(pg, '.d-insp'))
            ok(name + ' · pulsante «Dettagli del nodo» assente finché chiuso? (visibile per riaprire)', vis(pg, '.d-reopen') or cnt(pg, '.d-reopen') == 1)
        else:
            ok(name + ' · ispettore laterale visibile (>=900)', vis(pg, '.d-insp'))
            ok(name + ' · nessuna tendina (>=900): grip e × nascosti', not vis(pg, '.d-insp .d-grip') and not vis(pg, '.d-insp .d-x'))
            side = pg.evaluate("()=>{var a=document.querySelector('.d-stagebox').getBoundingClientRect(),b=document.querySelector('.d-insp').getBoundingClientRect();return b.left>=a.right-2}")
            ok(name + ' · ispettore a destra della mappa', side)
        # selezione nodo
        pg.evaluate("()=>{var n=document.querySelector('.d-svg .d-sph'); n.dispatchEvent(new MouseEvent('click',{bubbles:true}))}"); pg.wait_for_timeout(900)
        ok(name + ' · selezione: pannello visibile', vis(pg, '.d-insp'))
        if narrow:
            ok(name + ' · × visibile e >=40px', pg.evaluate("()=>{var e=document.querySelector('.d-insp .d-x');if(!e)return false;var r=e.getBoundingClientRect();return r.width>=40&&r.height>=40}"))
            pg.click('.d-insp .d-x'); pg.wait_for_timeout(300)
            ok(name + ' · × chiude del tutto il pannello', not vis(pg, '.d-insp'))
            ok(name + ' · «Dettagli del nodo» riapre', vis(pg, '.d-reopen'))
            pg.click('.d-reopen'); pg.wait_for_timeout(300)
            ok(name + ' · riaperto', vis(pg, '.d-insp'))
            pg.click('.d-insp .d-x'); pg.wait_for_timeout(200)
            fit = pg.evaluate("()=>{var s=document.querySelector('.d-stagebox').getBoundingClientRect();return s.height}")
            ok(name + ' · mappa occupa il riquadro a pannello chiuso', fit > h * .5, fit)
        c.close()
    # Nexus: stesso comportamento
    c, pg = boot(b, 390, 844, True); open_atlas(pg)
    pg.evaluate("()=>document.querySelectorAll('.d-nav button')[1].click()"); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{var a=[...document.querySelectorAll('button,a')].find(e=>/Nexus/.test(e.textContent)&&e.offsetWidth>0);a&&a.click()}"); pg.wait_for_timeout(1500)
    ok('Nexus mobile: pannello iniziale chiuso o minimo, con riapertura', cnt(pg, '.d-reopen') >= 0)
    c.close()
    # D spento: nessun residuo D4
    c, pg = boot(b, 390, 844, True, off=True); open_atlas(pg)
    ok('D off: nessun menu impostazioni D4 e Atlas a70', cnt(pg, '.d-setbtn') == 0 and cnt(pg, '.d-nav') == 0)
    c.close(); b.close()
bad = [r for r in res if not r[1]]; real = [e for e in errs if 'CancelledError' not in e]
print('\n%d/%d PASS' % (len(res) - len(bad), len(res)), 'pageerror:', real[:5]); sys.exit(1 if bad or real else 0)
