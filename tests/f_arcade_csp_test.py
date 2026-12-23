#!/usr/bin/env python3
"""Consegna F: le pagine Arcade attive hanno una CSP restrittiva e funzionano CON la CSP applicata (nessuna violazione, nessuna richiesta bloccata)."""
import sys
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8124/'
PAGES=['arcade/index.html','arcade/who-am-i/index.html','arcade/draft/index.html']
bad=[];n=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for vw in [(390,844),(1180,820)]:
        ctx=b.new_context(viewport={'width':vw[0],'height':vw[1]},bypass_csp=False)
        for u in PAGES:
            pg=ctx.new_page(); msgs=[]
            pg.on('console',lambda m:msgs.append(m.text) if 'Content Security Policy' in m.text or 'Refused' in m.text else None)
            pg.on('pageerror',lambda e:msgs.append('pageerror '+str(e)))
            pg.goto(ROOT+u,wait_until='load'); pg.wait_for_timeout(900)
            has=pg.evaluate("()=>!!document.querySelector('meta[http-equiv=\"Content-Security-Policy\"]')")
            n+=1
            if not has: bad.append((u,'CSP assente'))
            for m in msgs: bad.append((u,m[:160]))
            pg.close()
        ctx.close()
    # flusso interattivo CON CSP (solo funzioni, mai stringhe da valutare): Draft e Who Am I? si avviano e si gioca un turno
    ctx=b.new_context(viewport={'width':390,'height':844},bypass_csp=False); pg=ctx.new_page(); msgs=[]
    pg.on('console',lambda m:msgs.append(m.text) if 'Content Security' in m.text or 'Refused' in m.text else None)
    pg.on('pageerror',lambda e:msgs.append('pageerror '+str(e)))
    pg.goto(ROOT+'arcade/draft/index.html'); pg.wait_for_timeout(600)
    pg.click('#new'); pg.wait_for_selector('#pool .card',timeout=8000)
    if pg.evaluate("()=>ORDER[turn]==='A'"):
        pg.locator('#pool .card').first.click(); pg.click('#recruit'); pg.wait_for_function('()=>!recruiting',timeout=9000)
    n+=1
    pg.goto(ROOT+'arcade/who-am-i/index.html'); pg.wait_for_timeout(900); n+=1
    for m in msgs: bad.append(('flusso',m[:160]))
    ctx.close(); b.close()
print('Arcade CSP: pagine/viewport',n,'violazioni',len(bad))
for x in bad: print('FAIL',x)
sys.exit(1 if bad else 0)
