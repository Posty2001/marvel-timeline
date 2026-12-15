#!/usr/bin/env python3
"""B1: tema unico — migrazione, persistenza, adattatori (classica, Quiz, Friends), assenza di flash (attributo pre-paint). Chromium emulato."""
import sys, json
from playwright.sync_api import sync_playwright
sys.path.insert(0, 'tests')
from t2_common import URL
F = 0
def ok(n, c, d=''):
    global F
    print(('PASS ' if c else 'FAIL ') + n + (' — ' + str(d) if (d and not c) else ''))
    if not c: F += 1
with sync_playwright() as pw:
    b = pw.chromium.launch()
    def page(init=None, scheme='dark'):
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme=scheme)
        ctx.route('**/*', lambda r: r.abort() if any(h in r.request.url for h in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
        p = ctx.new_page()
        if init: p.add_init_script(init)
        return ctx, p
    # 1) nuovo utente: scuro, senza lampeggiamenti (attributo presente prima del primo paint: lo leggiamo a DOMContentLoaded)
    ctx, p = page("document.addEventListener('readystatechange',function(){ if(!window.__s) window.__s=document.documentElement.getAttribute('data-tva-resolved')+'|'+document.documentElement.classList.contains('marvel-dark-mode'); });")
    p.goto(URL); p.wait_for_timeout(800)
    ok('nuovo utente: scuro predefinito', p.evaluate("tvaDS.theme.get()") == 'dark' and p.evaluate("tvaDS.theme.resolved()") == 'dark')
    ok('pre-paint: attributo e classe già presenti al primo readystatechange', p.evaluate("window.__s") == 'dark|true', p.evaluate("window.__s"))
    # 2) chiaro: adattatori
    p.evaluate("tvaDS.theme.set('light')"); p.wait_for_timeout(200)
    r = p.evaluate("({cls:document.documentElement.classList.contains('marvel-dark-mode'),cb:document.getElementById('darkModeToggle').checked,c:localStorage.getItem('marvel-skin-v2-dark'),q:localStorage.getItem('tva-quiz-theme'),d:localStorage.getItem('tva-ds-theme')})")
    ok('chiaro: classe tolta, checkbox, chiavi storiche e Quiz allineate', r == {'cls': False, 'cb': False, 'c': '0', 'q': 'light', 'd': 'light'}, r)
    p.reload(); p.wait_for_timeout(600)
    ok('persistenza dopo reload (chiaro)', p.evaluate("tvaDS.theme.get()") == 'light' and not p.evaluate("document.documentElement.classList.contains('marvel-dark-mode')"))
    # 3) il vecchio interruttore aggiorna la fonte unica
    p.evaluate("(function(){var c=document.getElementById('darkModeToggle');c.checked=true;c.dispatchEvent(new Event('change'));})()"); p.wait_for_timeout(150)
    ok('interruttore classico → fonte unica', p.evaluate("tvaDS.theme.get()") == 'dark' and p.evaluate("localStorage.getItem('tva-quiz-theme')") == 'dark')
    # 4) automatico segue il sistema
    p.evaluate("tvaDS.theme.set('auto')"); p.wait_for_timeout(100)
    ok('auto + sistema scuro = scuro', p.evaluate("tvaDS.theme.resolved()") == 'dark')
    p.emulate_media(color_scheme='light'); p.wait_for_timeout(300)
    ok('auto segue il cambio del sistema (chiaro)', p.evaluate("document.documentElement.getAttribute('data-tva-resolved')") == 'light' and not p.evaluate("document.documentElement.classList.contains('marvel-dark-mode')"))
    ctx.close()
    # 5) migrazione preferenze storiche: classica '0' → chiaro; nulla cancellato
    ctx, p = page("localStorage.setItem('marvel-skin-v2-dark','0');localStorage.setItem('tva-quiz-theme','dark');")
    p.goto(URL); p.wait_for_timeout(700)
    ok('migrazione: classica chiara → tema unico chiaro', p.evaluate("tvaDS.theme.get()") == 'light' and p.evaluate("localStorage.getItem('tva-quiz-theme')") == 'dark')
    ok('migrazione: checkbox coerente', p.evaluate("document.getElementById('darkModeToggle').checked") is False)
    ctx.close()
    ctx, p = page("localStorage.setItem('tva-quiz-theme','light');")
    p.goto(URL); p.wait_for_timeout(700)
    ok('migrazione: solo Quiz chiaro → tema unico chiaro e classica coerente', p.evaluate("tvaDS.theme.get()") == 'light' and p.evaluate("document.getElementById('darkModeToggle').checked") is False)
    # 6) Quiz legge la fonte unica
    q = ctx.new_page(); q.goto(URL.replace('index.html', '').rstrip('/') + '/quiz/index.html'); q.wait_for_timeout(500)
    ok('Quiz usa il tema unico', q.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'light')
    ctx.close()
    # 7) Friends: campo tema dello store allineato
    ctx, p = page("localStorage.setItem('marvel-ultimate-timeline-friends3-nexus-v1',JSON.stringify({v:1,theme:'dark'}));")
    p.goto(URL); p.wait_for_timeout(600)
    p.evaluate("tvaDS.theme.set('light')")
    ok('Friends: campo theme allineato, resto dello store intatto', p.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-nexus-v1'))") == {'v': 1, 'theme': 'light'})
    ctx.close()
    b.close()
print('FAIL totali:', F); sys.exit(1 if F else 0)
