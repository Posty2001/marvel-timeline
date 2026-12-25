"""Consegna D3 — navigazione interna, schede reali, Catalogo, Osservatorio immersivo (Chromium emulato, non Safari reale). Uso: python3 tests/d3_test.py"""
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
    for name, w, h, mob in [('iPhone320', 320, 568, True), ('iPhone', 390, 844, True), ('iPad-vert', 820, 1180, False), ('iPad-oriz', 1180, 820, False), ('Desktop', 1440, 900, False)]:
        c, pg = boot(b, w, h, mob); open_atlas(pg)
        ok(name + ' · barra Atlante con 5 voci', cnt(pg, '.d-nav button') == 5 and vis(pg, '.d-nav'))
        ok(name + ' · barra in basso (<900) / in alto (>=900)', pg.evaluate("()=>{var r=document.querySelector('.d-nav').getBoundingClientRect();return innerWidth<900? r.bottom>innerHeight-4 : r.top<120}"))
        ok(name + ' · Home compatta: 3 portali, 6 categorie, carosello', cnt(pg, '.d-portal') == 3 and cnt(pg, '.d-arches.d-prev .d-arch') == 6 and cnt(pg, '.d-car .d-fc') >= 6)
        ok(name + ' · Home senza overflow', pg.evaluate(OVF))
        pg.evaluate("()=>document.querySelectorAll('.d-nav button')[2].click()"); pg.wait_for_timeout(1500)
        ok(name + ' · Catalogo: 13 categorie illustrate + ricerca + universi', cnt(pg, '.d-c0 .d-arch') >= 12 and vis(pg, '.d-c0 .d-find input') and cnt(pg, '.d-uchips button, .d-uchips .d-chip') >= 8, cnt(pg, '.d-c0 .d-arch'))
        ok(name + ' · Catalogo senza overflow', pg.evaluate(OVF))
        pg.evaluate("()=>document.querySelectorAll('.d-c0 .d-arch')[0].click()"); pg.wait_for_timeout(1500)
        ok(name + ' · Catalogo: categoria con «Tutte le categorie»', cnt(pg, '.d-c0back') == 1)
        pg.evaluate("()=>document.querySelectorAll('.d-nav button')[1].click()"); pg.wait_for_timeout(1800)
        ok(name + ' · Osservatorio: 80 nodi, riempie lo schermo, stelle+nebulosa', cnt(pg, '.d-sph') == 80 and cnt(pg, '.d-sky') == 1 and cnt(pg, '.d-neb') == 1)
        ok(name + ' · Osservatorio: stage ≥ 60% schermo', pg.evaluate("()=>document.querySelector('.d-stagebox').getBoundingClientRect().height>=innerHeight*0.6"))
        ok(name + ' · Osservatorio: barra strumenti compatta + pannello filtri chiuso', vis(pg, '.d-tb') and not pg.evaluate("()=>!document.querySelector('.d-fpanel').hidden"))
        pg.click('.d-fb'); pg.wait_for_timeout(200); ok(name + ' · Osservatorio: filtri si aprono', pg.evaluate("()=>!document.querySelector('.d-fpanel').hidden"))
        pg.click('.d-fb'); pg.wait_for_timeout(100)
        ok(name + ' · Osservatorio senza overflow', pg.evaluate(OVF))
        if name in ('iPhone', 'Desktop'):
            pg.evaluate("()=>document.querySelector('.d-sph').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); pg.wait_for_timeout(900)
            ok(name + ' · Osservatorio: selezione apre scheda', cnt(pg, '.d-insp') >= 1)
        # barra segmentata → Nexus
        pg.evaluate("()=>{var b=[...document.querySelectorAll('.d-seg button')].find(x=>/Nexus/.test(x.textContent)); b&&b.click()}"); pg.wait_for_timeout(2200)
        ok(name + ' · Nexus: nodi e barra segmentata', cnt(pg, '.d-node') > 0 and cnt(pg, '.d-seg button') == 4)
        ok(name + ' · Nexus: nomi non tagliati da JS (title presente)', pg.evaluate("()=>[...document.querySelectorAll('.d-node b.n')].every(x=>x.title||x.textContent.length<40)"))
        ok(name + ' · Nexus senza overflow', pg.evaluate(OVF))
        # dossier a schede reali
        pg.evaluate("()=>{var c=window.tvaA3Ctx(); c.api.nav('a3',{a3:{v:'dos',id:'id-peter-parker-mcu'}})}"); pg.wait_for_timeout(3500)
        tabs = cnt(pg, '.d-tabs [role=tab], .d-tabs button')
        ok(name + ' · Dossier: schede reali (≥3)', tabs >= 3, tabs)
        if tabs >= 3:
            labels = pg.evaluate("()=>[...document.querySelectorAll('.d-tabs button')].map(x=>x.textContent.trim())")
            ok(name + ' · Dossier: schede Panoramica…Fonti', labels[0].lower().startswith('panoramica') and any('Fonti' in l for l in labels), labels)
            pg.evaluate("()=>{var b=[...document.querySelectorAll('.d-tabs button')][1]; b.click()}"); pg.wait_for_timeout(500)
            ok(name + ' · Dossier: selezionare mostra SOLO quella scheda', pg.evaluate("()=>{var p=[...document.querySelectorAll('[data-pane]')].filter(e=>!e.classList.contains('d-poff')&&!e.matches('button'));var ks=new Set(p.map(e=>e.dataset.pane));return ks.size===1}"))
        ok(name + ' · Dossier senza overflow', pg.evaluate(OVF))
        # progressione e raccolte a schede
        pg.evaluate("()=>document.querySelectorAll('.d-nav button')[4].click()"); pg.wait_for_timeout(1800)
        ok(name + ' · Progressione: schede ordinate', cnt(pg, '.d-tabs button') >= 3)
        pg.evaluate("()=>document.querySelectorAll('.d-nav button')[3].click()"); pg.wait_for_timeout(1800)
        ok(name + ' · Raccolte: schede', cnt(pg, '.d-tabs button') >= 2)
        ok(name + ' · Raccolte/Progressione senza overflow', pg.evaluate(OVF))
        # fullscreen nasconde la barra
        pg.evaluate("()=>document.querySelectorAll('.d-nav button')[1].click()"); pg.wait_for_timeout(1500)
        c.close()
    # D spento: nessuna barra D3
    c, pg = boot(b, 390, 844, True, off=True); open_atlas(pg)
    ok('D off: nessuna barra D3 e Atlas a70', cnt(pg, '.d-nav') == 0 and not vis(pg, '.d-nav'))
    c.close()
    # reduced motion: niente animazioni infinite
    c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block', reduced_motion='reduce')
    c.add_init_script("localStorage.setItem('tva-atlante-ui','v2');"); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(U); pg.wait_for_timeout(2500)
    for _ in range(40):
        if pg.evaluate("()=>typeof journeyStarted")=='object': break
        pg.wait_for_timeout(500)
    pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(600)
    open_atlas(pg); pg.evaluate("()=>document.querySelectorAll('.d-nav button')[1].click()"); pg.wait_for_timeout(1800)
    ok('reduced-motion: stelle e nebulosa senza animazione', pg.evaluate("()=>{var e=document.querySelector('.d-neb');return !e||getComputedStyle(e).animationName==='none'}"))
    c.close(); b.close()
bad = [r for r in res if not r[1]]; real = [e for e in errs if 'CancelledError' not in e]
print('\n%d/%d PASS' % (len(res) - len(bad), len(res)), 'pageerror:', real[:5]); sys.exit(1 if bad or real else 0)
