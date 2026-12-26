"""FE.3 — Arcade Cinematic Edition: guardie del livello di presentazione (Chromium emulato, NON Safari/iPad reali).
Server: python3 -m http.server 8124 dalla radice. Verifica: carte decorate, audio OFF di default, reduced-motion,
nessun overflow, finale non compresso, file motore/dati identici (impronte)."""
import hashlib, json, sys, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'http://127.0.0.1:8124/arcade/draft/tattico/g113.html'
res = []
def t(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else d)
PROT = {  # impronte SHA-256 dei file motore/dati rilevate sul riferimento fe2 (6520a90); FE.3 non li deve toccare
 'arcade/draft/tattico/g112/combat12.js': None, 'arcade/draft/tattico/g112/recruit12.js': None, 'arcade/draft/tattico/g112/store42.js': None,
 'arcade/draft/tattico/g112/kits108.js': None, 'arcade/draft/tattico/g112/strength12.js': None, 'arcade/draft/tattico/g112/strength113.js': None,
 'arcade/draft/tattico/g112/cfg113.js': None, 'arcade/draft/tattico/combat.js': None, 'arcade/draft/tattico/roster120.json': None,
 'arcade/draft/tattico/kits120.json': None, 'quiz2/core.js': None, 'missioni2/core.js': None}
HASHFILE = os.path.join(ROOT, 'tests', 'fe3_protected_sha256.json')
if os.path.exists(HASHFILE):
    ref = json.load(open(HASHFILE))
    for f, h in ref.items():
        t('file protetto invariato: ' + f, hashlib.sha256(open(os.path.join(ROOT, f), 'rb').read()).hexdigest() == h)
else:
    t('manifest impronte presente', False, HASHFILE)
PREF = "localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":true,\"lvl\":\"recluta\",\"scn\":\"asgard\",\"n\":3}')"
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in ((320, 568), (390, 844), (430, 932), (820, 1180), (1440, 900)):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1000); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script(PREF); pg.goto(URL); pg.wait_for_selector('.gm')
        t('%d: audio spento di default' % w, pg.evaluate("!(window.TvaCine&&window.TvaCine.sound&&window.TvaCine.sound.on)"))
        pg.locator('.gm[data-gm=draft]').click(); pg.wait_for_selector('#market .dro'); pg.wait_for_timeout(700)
        n = pg.locator('#market .dro').count(); d = pg.locator('#market .dro.f3c').count()
        t('%d: carte reclutamento decorate (%d/%d)' % (w, d, n), n > 0 and d == n)
        t('%d: badge classe e potenza presenti' % w, pg.locator('#market .dro .f3-cls').count() > 0 and pg.locator('#market .dro .f3-pw').count() > 0)
        t('%d: nessun overflow orizzontale' % w, pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
        t('%d: nessun errore JS' % w, not errs, errs[:2])
        c.close()
    # reduced-motion: nessuna animazione infinita sulle carte
    c = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); pg = c.new_page(); pg.add_init_script(PREF); pg.goto(URL); pg.wait_for_selector('.gm')
    pg.locator('.gm[data-gm=draft]').click(); pg.wait_for_selector('#market .dro.f3c'); pg.wait_for_timeout(500)
    an = pg.evaluate("[...document.querySelectorAll('#market .dro.f3c')].map(e=>getComputedStyle(e).animationName+'|'+getComputedStyle(e,'::after').animationName)")
    t('reduced-motion: carte senza animazioni', all(x == 'none|none' for x in an), an[:2]); c.close()
    # finale completo senza compressione
    c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True); pg = c.new_page(); pg.add_init_script(PREF); pg.goto(URL); pg.wait_for_selector('.gm')
    pg.locator('.gm[data-gm=draft]').click(); pg.wait_for_selector('#market .dro')
    for i in range(30):
        if pg.locator('#ordr').count(): break
        en = pg.locator('#market .dro:not([disabled])')
        if en.count(): en.first.click()
        pg.wait_for_timeout(500)
    pg.locator('#go').click(); pg.wait_for_selector('.cvs, .dock .mv', timeout=8000)
    ok = False
    for i in range(1500):
        if pg.locator('.fin').count(): ok = True; break
        en = pg.locator('.dock:not(.busy) .mv:not([disabled])')
        if en.count():
            en.nth(i % en.count()).click(timeout=5000)
            if pg.get_by_text('Conferma').count(): pg.get_by_text('Conferma').first.click()
        else:
            bt = pg.locator('.btn.pri:visible')
            if bt.count() and not pg.locator('.fin').count(): bt.first.click()
        pg.wait_for_timeout(80)
    t('partita completata fino al finale', ok)
    if ok:
        pg.wait_for_timeout(1500)
        hh = pg.evaluate("[document.querySelector('.fin .fh')?.getBoundingClientRect().height||0, document.querySelector('.fin .fmvp')?.getBoundingClientRect().height||0]")
        t('finale: titolo e MVP non compressi', hh[0] > 40 and hh[1] > 60, hh)
    c.close(); b.close()
print('OK %d FAIL %d' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
