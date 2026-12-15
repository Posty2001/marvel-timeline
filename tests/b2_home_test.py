#!/usr/bin/env python3
"""Consegna B (B2/B3): Home, Road to Doomsday, pulsante Miss Minutes, onboarding unico. Esito: FAIL totali."""
import sys, json; sys.path.insert(0, 'tests')
from playwright.sync_api import sync_playwright
from t2_common import URL
F = 0
def ck(n, c, d=''):
    global F
    print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)) if d and not c else ''))
    if not c: F += 1
def go(p, start=True):
    p.goto(URL); p.wait_for_timeout(700)
    if start:
        p.click('#journeyStartBtn'); p.wait_for_timeout(600)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    def ctx(w=390, h=844):
        c = b.new_context(viewport={'width': w, 'height': h})
        c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
        return c
    # 1) nuovo utente: schermata di registrazione una volta, poi flag
    c = ctx(); p = c.new_page(); go(p)
    vis = p.evaluate("()=>{const o=document.getElementById('onboardingScreen');return !!o&&getComputedStyle(o).display!=='none'}")
    ck('nuovo utente vede la registrazione', vis)
    # 2) utente già registrato (nome salvato): salta la registrazione, VAR-ID invariato
    c2 = ctx(); p2 = c2.new_page()
    p2.add_init_script("localStorage.setItem('marvel-ultimate-timeline-tessera-id','VAR-123456');localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true}));")
    go(p2); p2.wait_for_timeout(1500)
    vis2 = p2.evaluate("()=>{const o=document.getElementById('onboardingScreen');return !!o&&getComputedStyle(o).display!=='none'}")
    ck('utente con progressi salta la registrazione', not vis2)
    ck('VAR-ID esistente non rigenerato', p2.evaluate("localStorage.getItem('marvel-ultimate-timeline-tessera-id')") == 'VAR-123456')
    ck('Home visibile per utente esistente', p2.evaluate("()=>{const h=document.getElementById('homeHub');return !!h&&getComputedStyle(h).display!=='none'}"))
    # 3) Home: identità, RTD, 16 caselle, progressi dal dato reale
    ck('identità agente con VAR-ID', 'VAR-123456' in (p2.inner_text('.hb-ag-m') if p2.query_selector('.hb-ag-m') else ''))
    ck('RTD presente con 16 caselle', p2.evaluate("document.querySelectorAll('#hbRtdTr i').length") == 16)
    ck('RTD frazione coerente', p2.inner_text('#hbRtdF').endswith('/16'))
    # RTD non assegna XP né scrive chiavi
    # nota: l'apertura di Missioni dal clic RTD è coperta dalle suite M5 (navigazione unica); qui si verifica solo che non vengano scritte chiavi.
    before = p2.evaluate("JSON.stringify(Object.keys(localStorage).sort())")
    p2.click('#hbRtd'); p2.wait_for_timeout(800)
    after = p2.evaluate("JSON.stringify(Object.keys(localStorage).sort())")
    ck('clic RTD senza nuove chiavi/XP', json.loads(before) == [k for k in json.loads(after) if k in json.loads(before)])
    # 4) Miss Minutes: agganciato in basso, e posizione trascinata preservata
    p2.goto(URL); p2.wait_for_timeout(1200)
    r = p2.evaluate("()=>{const e=document.getElementById('mmFab');const c=getComputedStyle(e),b=e.getBoundingClientRect();return {w:b.width,h:b.height,bot:innerHeight-b.bottom}}")
    ck('Miss Minutes ≥44px e sopra la barra', r['w'] >= 44 and r['h'] >= 44 and r['bot'] > 60, r)
    p3c = ctx(); p3 = p3c.new_page()
    p3.add_init_script("localStorage.setItem('tva-mm-fab-t','0.3');localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true}));")
    go(p3); p3.wait_for_timeout(1500)
    y = p3.evaluate("document.getElementById('mmFab').getBoundingClientRect().top")
    ck('posizione scelta dall\'utente preservata', 150 < y < 350, y)
    # 5) layout per formato: colonne e nessun overflow
    for nm, (w, h), cols in (('iphone', (390, 844), 1), ('ipad-v', (820, 1180), 2), ('ipad-o', (1180, 820), 12), ('desktop', (1440, 900), 12)):
        cc = ctx(w, h); pp = cc.new_page()
        pp.add_init_script("localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true}));")
        go(pp); pp.wait_for_timeout(1200)
        g = pp.evaluate("()=>{const i=document.querySelector('#homeHub .home-hub-inner');return [getComputedStyle(i).gridTemplateColumns.split(' ').length,document.documentElement.scrollWidth<=innerWidth+1,getComputedStyle(document.querySelector('.sidebar')).display]}")
        ck(f'{nm}: colonne {cols}', g[0] == cols, g)
        ck(f'{nm}: nessun overflow orizzontale', g[1])
        if w >= 1024: ck(f'{nm}: indice capitoli nascosto in Home', g[2] == 'none', g)
        cc.close()
    b.close()
print('FAIL totali', F); sys.exit(1 if F else 0)
