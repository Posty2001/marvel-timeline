"""G1.9 — catture di riferimento (Chromium emulato). Uso: python3 tools/g19_shots.py"""
import json, io
from playwright.sync_api import sync_playwright
from PIL import Image
BASE = 'http://127.0.0.1:8124/arcade/draft/tattico/index.html'; OUT = 'docs/arcade/g16/g19/'
VP = {'iphone': (390, 844), 'iphone-se-320': (320, 568), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
def save(pg, name):
    im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB'); im.save(OUT + name + '.webp', quality=78)
def setup(pg, rounds=4, fast=True):
    pg.wait_for_selector('.pool .pc'); d = pg.locator('.pfilters')
    if d.count() and not d.evaluate('e=>e.open'): d.locator('summary').click()
    pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(60)
    for _ in range(3): pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click()
    pg.get_by_role('tab', name='Partita').click() if pg.get_by_role('tab', name='Partita').count() and pg.get_by_role('tab', name='Partita').is_visible() else None
    pg.locator('.chips .chip', has_text='Recluta').first.click(); pg.locator('.chips .chip', has_text='%d round' % rounds).first.click(); pg.locator('.chips .chip', has_text='Rapida').first.click()
    pg.locator('#go').click(); pg.wait_for_selector('.ord .o')
    for i in range(3): pg.locator('.ord .o').nth(i).click()
    pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act')
    if fast: pg.evaluate('window.__tattico.fast=true')
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for vn, (w, h) in VP.items():
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); pg.goto(BASE + '?m=libero'); pg.wait_for_selector('.pool .pc'); pg.wait_for_timeout(500); save(pg, vn + '-catalogo')
        setup(pg, 4, fast=False); pg.wait_for_timeout(350); save(pg, vn + '-vs')
        pg.wait_for_timeout(1100); pg.locator('.acts .act[data-a=assalto]').click(); 
        try: pg.wait_for_selector('.fxk', timeout=6000); pg.wait_for_timeout(260)
        except Exception: pass
        save(pg, vn + '-effetto')
        pg.evaluate('window.__tattico.fast=true')
        for _ in range(500):
            if pg.locator('div.res').count(): break
            if pg.locator('.chg .chb').count(): pg.locator('.chg .chb').first.click(); continue
            if pg.get_by_text('Vedi l’esito').count(): pg.get_by_text('Vedi l’esito').click(); continue
            if pg.get_by_text('Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
            a = pg.locator('.acts .act:not([disabled])')
            if a.count(): a.first.click()
            pg.wait_for_timeout(60)
        pg.wait_for_timeout(500); save(pg, vn + '-esito'); c.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}); pg = c.new_page(); pg.goto(BASE + '?m=coppa'); pg.wait_for_selector('.pool .pc')
    ids = pg.evaluate("Object.keys(__tattico.rec).slice(0,3)"); full = pg.evaluate("TvaTattico4Store.empty()")
    full['cup'] = {'n': 1, 'res': [1], 'team': ids, 'scn': 'asgard', 'lvl': 'agente', 'seed': 5}
    pg.evaluate("s=>localStorage.setItem('tva-draft-tattico-v4',s)", json.dumps(full)); pg.goto(BASE + '?m=coppa'); pg.wait_for_selector('.brk', state='attached')
    pg.get_by_role('tab', name='Partita').click(); pg.wait_for_timeout(300); pg.locator('.brk').scroll_into_view_if_needed(); save(pg, 'iphone-tabellone-coppa'); c.close()
    b.close()
