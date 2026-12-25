"""Consegna D — Atlas/Osservatorio/Nexus (livello additivo d.js). Uso: python3 tests/d_test.py   (Chromium emulato, non Safari reale)"""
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
    pg.evaluate("()=>{var a=window.tvaAtlas2; a.ext.api.nav('a3',{a3:{v:'home'}})}"); pg.wait_for_timeout(2000)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, mob in [('iPhone', 390, 844, True), ('iPad-vert', 820, 1180, False), ('Desktop', 1440, 900, False), ('Wide', 2560, 1440, False)]:
        c, pg = boot(b, w, h, mob); open_atlas(pg)
        ok(name + ' · Home D presente', pg.evaluate("()=>!!document.querySelector('.d-hero')&&document.querySelectorAll('.d-portal').length===3&&document.querySelectorAll('.d-arch').length>=6&&!!document.querySelector('.d-car')"))
        ok(name + ' · Home: etichetta «nodi della mappa» (non universi)', pg.evaluate("()=>/nodi della mappa/.test(document.querySelector('.d-stats').textContent)&&!/universi\\b/.test(document.querySelector('.d-stats').textContent)"))
        ok(name + ' · Home senza overflow', pg.evaluate(OVF))
        nav(pg, "{v:'mv'}"); 
        n = pg.evaluate("()=>document.querySelectorAll('.d-sph').length"); ok(name + ' · Osservatorio: 80 nodi', n == 80, n)
        chips = pg.evaluate("()=>[...document.querySelectorAll('.d-filters .d-chip b')].slice(0,6).map(b=>+b.textContent)"); ok(name + ' · classi sommano a 80', sum(chips) == 80 and len(chips) == 6, chips)
        ok(name + ' · Osservatorio senza overflow', pg.evaluate(OVF))
        if name == 'Desktop':
            t0 = pg.evaluate("()=>document.querySelector('.d-svg').style.transform"); pg.click('.d-ctl button[aria-label="Ingrandisci"]'); pg.wait_for_timeout(200)
            t1 = pg.evaluate("()=>document.querySelector('.d-svg').style.transform"); ok('Osservatorio: zoom cambia la trasformazione', t0 != t1, (t0, t1))
            pg.click('.d-ctl button[aria-label="Schermo intero"]'); pg.wait_for_timeout(300); ok('Osservatorio: schermo intero (classe)', pg.evaluate("()=>document.querySelector('.d-app').classList.contains('d-full-on')")); pg.click('.d-ctl button[aria-label="Schermo intero"]'); pg.wait_for_timeout(300)
            ok('Osservatorio: uscita da schermo intero', pg.evaluate("()=>!document.querySelector('.d-app').classList.contains('d-full-on')"))
            pg.fill('.d-bar input', 'Peter'); pg.wait_for_timeout(500); hit = pg.evaluate("()=>document.querySelectorAll('.d-sph:not(.d-dim)').length"); ok('Osservatorio: ricerca evidenzia universi (non tutti)', 0 < hit < 80, hit)
            ok('Osservatorio: selezione apre ispettore con dossier', pg.evaluate("()=>/Apri il dossier/.test(document.querySelector('.d-insp').textContent)"))
            pg.fill('.d-bar input', '')
            pg.click('.d-fb'); pg.click('.d-filters .d-chip:nth-child(5)'); pg.wait_for_timeout(200); ok('Osservatorio: filtro classe nasconde nodi', pg.evaluate("()=>[...document.querySelectorAll('.d-sph')].filter(g=>g.style.display==='none').length")==35)
        nav(pg, "{v:'nx'}", 3000)
        nn = pg.evaluate("()=>document.querySelectorAll('.d-node').length"); ok(name + ' · Nexus: nodi presenti', nn >= 3, nn)
        ok(name + ' · Nexus senza overflow', pg.evaluate(OVF))
        if name == 'Desktop':
            ed0 = pg.evaluate("()=>document.querySelectorAll('.d-edge.ed').length"); ok('Nexus: associazioni editoriali nascoste di default', ed0 == 0, ed0)
            pg.evaluate("()=>document.querySelector('.d-node:not(.ctr)').click()"); pg.wait_for_timeout(500)
            ok('Nexus: selezione mostra relazione con verifica', pg.evaluate("()=>/(Da verificare|Guida classica|Fonte consultata)/.test(document.querySelector('.d-insp').textContent)"))
            ok('Nexus: nessuna co-apparizione tra le relazioni', pg.evaluate("()=>!/co-appariz/i.test([...document.querySelectorAll('.d-rel')].map(x=>x.textContent).join(' '))"))
            pg.click('.d-fb'); pg.evaluate("()=>document.querySelector('.d-fpanel .d-chip, .d-bar .d-chip').click()"); pg.wait_for_timeout(700); ok('Nexus: toggle editoriali', pg.evaluate("()=>document.querySelector('.d-fpanel .d-chip, .d-bar .d-chip').getAttribute('aria-pressed')==='true'"))
        nav(pg, "{v:'cls'}")
        tot = pg.evaluate("()=>[...document.querySelectorAll('.d-tab')[0].querySelectorAll('td.n')].map(x=>+x.textContent)"); ok(name + ' · Guida: classi + totale', len(tot) == 7 and sum(tot[:6]) == tot[6] == 80, tot)
        ok(name + ' · Guida senza overflow', pg.evaluate(OVF))
        nav(pg, "{v:'dos',id:'id-peter-parker-mcu'}", 3500)
        ok(name + ' · Dossier: schede, Controllo dati richiudibile', pg.evaluate("()=>!!document.querySelector('.d-tabs')&&!!document.querySelector('details.d-chk')&&document.querySelector('details.d-chk').open===false"))
        ok(name + ' · Dossier: progressione a5 collegata (slot + modulo)', pg.evaluate("()=>!!document.querySelector('.a5-slot')&&!!window.tvaA5"))
        ok(name + ' · Dossier senza overflow', pg.evaluate(OVF))
        nav(pg, "{v:'cat',t:'p',m:'c',n:36}")
        ok(name + ' · Vista non ridisegnata mantiene funzioni (catalogo) e pelle D', pg.evaluate("()=>document.body.querySelector('.a3.d-on')!==null||document.querySelector('.a2-scroll.a3.d-on')!==null"))
        if name == 'iPhone':
            r = pg.evaluate("()=>{var a=window.tvaAsset.resolve('p','id-peter-parker-mcu',{dimensione:'m',contesto:'atelier'});return [a.privato,a.stato,window.tvaAsset.contestiPrivati]}")
            ok('Resolver: contesto fuori Atlante non usa ritratti privati', r[0] is False and 'atelier' not in r[2] and 'friends' not in r[2], r)
            a = pg.evaluate("()=>window.tvaAsset.resolve('p','id-peter-parker-mcu',{dimensione:'m',contesto:'nexus'}).privato"); ok('Resolver: Nexus abilita il tentativo privato (nessun ritratto salvato = emblema)', a is True)
        c.close()
    c, pg = boot(b, 1440, 900, False, off=True); open_atlas(pg)
    ok('Preferenza off: torna l\'Atlas a70 (hero originale, niente D)', pg.evaluate("()=>!!document.querySelector('.a3-hero')&&!document.querySelector('.d-hero')"))
    ok('Preferenza off: invito a provare la nuova interfaccia', pg.evaluate("()=>!!document.querySelector('.d-switch')"))
    c.close(); b.close()
bad = [r for r in res if not r[1]]; real = [e for e in errs if 'CancelledError' not in e]
print('\n%d/%d PASS' % (len(res) - len(bad), len(res)), 'pageerror:', real[:5]); sys.exit(1 if bad or real else 0)
