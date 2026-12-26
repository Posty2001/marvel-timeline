#!/usr/bin/env python3
"""Consegna B (B4): hub TVA Arcade a 3 giochi, D-ARC-1 (UI/pacchetto/SW), tema unico, nessun overflow. Opzione --shots DIR per le catture."""
import sys, os, json, re
sys.path.insert(0, 'tests')
from playwright.sync_api import sync_playwright
from t2_common import URL
BASE = URL.rsplit('/', 1)[0] + '/arcade/'
F = 0
def ck(n, c, d=''):
    global F
    print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)) if d and not c else ''))
    if not c: F += 1
shots = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
if shots: os.makedirs(shots, exist_ok=True)
sw = open('sw.js', encoding='utf8').read(); al = json.load(open('tools/release_allowlist.json', encoding='utf8'))
ck('SW: pagine Arcade = hub, Draft (+ Scontro tattico); Who Am I? archiviato (FE.1)', "ARCADE_PAGES = ['./arcade/', './arcade/draft/', './arcade/draft/tattico/']" in sw and 'who-am-i' not in sw.split('ARCADE_FILES')[1].split('Miss Minutes (')[0])
ck('FE.1 Who Am I?: escluso dal pacchetto, sorgenti e dati storici conservati', all(x in al['exclude'] for x in ('arcade/who-am-i/**',)) and os.path.exists('arcade/who-am-i/index.html') and os.path.exists('arcade/who-am-i/wai/store.js') and 'tva-who-daily-v1-' in open('arcade/who-am-i/wai/store.js', encoding='utf8').read())
ck('pacchetto: escape e time-crisis esclusi dall\'allowlist', all(x in al['exclude'] for x in ('arcade/escape/**', 'arcade/time-crisis/**', 'arcade/assets/escape_scenes/**')))
ck('sorgenti dei due giochi conservati nel repository', os.path.exists('arcade/escape/index.html') and os.path.exists('arcade/time-crisis/index.html'))
ck('precache immagini senza scene di Escape', not any('escape_scenes' in f for f in json.load(open('arcade/assets/precache.json'))['files']))
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for tema in ('dark', 'light'):
        for nm, (w, h) in (('iphone', (390, 844)), ('ipad-v', (820, 1180)), ('ipad-o', (1180, 820)), ('desktop', (1440, 900))):
            c = b.new_context(viewport={'width': w, 'height': h})
            p = c.new_page(); p.add_init_script("localStorage.setItem('tva-ds-theme','%s')" % tema)
            p.goto(BASE); p.wait_for_timeout(700)
            r = p.evaluate("""()=>({hrefs:[...document.querySelectorAll('.ab-g')].map(a=>a.getAttribute('href')),
              all:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')||''),
              ovx:document.documentElement.scrollWidth>innerWidth+1,
              th:document.documentElement.getAttribute('data-tva-resolved'),
              small:[...document.querySelectorAll('.ab-g,.ab-go,#arcade-to-app,summary,button')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&b.height<40}).map(e=>e.className||e.tagName),
              ids:['p-who','p-time','p-escape','refresh-progress','backup-export','backup-import'].every(i=>!!document.getElementById(i)),
              bg:getComputedStyle(document.body).backgroundColor})""")
            if (tema, nm) == ('dark', 'iphone'):
                ck('2 giochi attivi nell\'hub (FE.1: Who Am I? archiviato): Quiz e Draft', len(r['hrefs']) == 2 and not any('who-am-i' in h for h in r['hrefs']), r['hrefs'])
                ck('nessun link a Time Crisis/Escape', not any('time-crisis' in x or 'escape' in x for x in r['all']), r['all'])
                ck('pannelli progressi/backup con ID storici (salvataggi preservati)', r['ids'])
            ck(f'{tema}/{nm}: tema applicato', r['th'] == tema, r['th'])
            ck(f'{tema}/{nm}: nessun overflow orizzontale', not r['ovx'])
            ck(f'{tema}/{nm}: bersagli ≥40px', not r['small'], r['small'])
            if shots: p.screenshot(path=f'{shots}/arcade_{tema}_{nm}.png')
            c.close()
    b.close()
print('FAIL totali', F); sys.exit(1 if F else 0)
