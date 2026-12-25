"""G1.13 — Arena 4.2 a 120 combattenti + schermata finale: UI con CSP reale (Chromium emulato, NON Safari/iPad reali). Server: python3 -m http.server 8124 dalla radice. Uso: python3 tests/g113_ui_test.py [cartella_catture]"""
import sys
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8124/arcade/draft/tattico/g113.html'
res = []; SHOTS = sys.argv[1] if len(sys.argv) > 1 else None
def t(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else d)
INIT = "localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":true,\"lvl\":\"%s\",\"scn\":\"%s\",\"n\":3}')"
OVER = "document.documentElement.scrollWidth<=innerWidth+1"
def start(b, w, h, lvl='recluta', scn='asgard', rm=False):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 700 else 1, has_touch=w < 1000, reduced_motion='reduce' if rm else 'no-preference'); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.add_init_script(INIT % (lvl, scn)); pg.goto(URL); pg.wait_for_selector('.opt'); return pg, errs, c
def libero(pg):
    (pg.locator('.gm[data-gm=libero]') if pg.locator('.gm').count() else pg.get_by_text('Scegli i combattenti')).click()
def play(pg, limit=1500):
    libero(pg); pg.wait_for_selector('#sqp'); pg.locator('.au').first.click(); pg.wait_for_timeout(250)
    pg.locator('#vi').click(); pg.wait_for_selector('#go'); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv')
    for i in range(limit):
        if pg.locator('.fin').count(): return True
        if pg.locator('.dock:not(.busy) .mv').count():
            en = pg.locator('.dock .mv:not([disabled])'); en.nth(i % max(1, en.count())).click()
            if pg.get_by_text('Conferma').count(): pg.get_by_text('Conferma').first.click()
        else:
            bt = pg.locator('.btn.pri:visible')
            if bt.count(): bt.first.click()
        pg.wait_for_timeout(100)
    return False
with sync_playwright() as p:
    b = p.chromium.launch()
    pg, errs, c = start(b, 390, 844)
    t('catalogo: 120 combattenti caricati', pg.evaluate("Object.keys(window.TvaG112.REC()).length") == 120)
    t('motore: kit completo per tutti i 120', pg.evaluate("Object.keys(window.TvaCombat12.KIT).length") == 120)
    libero(pg); pg.wait_for_selector('#sqp')
    t('reclutamento: massimo tre consigli, squadra e budget visibili', 1 <= pg.locator('.rcd').count() <= 3 and pg.locator('.sl').count() == 3 and 'Budget 0/13' in pg.locator('.sqs').inner_text())
    if pg.locator('#catT[aria-expanded=false]').count(): pg.locator('#catT').click()
    t('catalogo completo: 120 voci scorrevoli', pg.locator('.tl').count() >= 120, pg.locator('.tl').count())
    srch = pg.locator('input[type=search], input#q, .srch input'); 
    if srch.count():
        srch.first.fill('Thor'); pg.wait_for_timeout(200); n = pg.locator('.tl:visible').count(); t('ricerca: «Thor» filtra il catalogo', 1 <= n < 20, n)
    c.close()
    for nm, w, h in (('iPhone390', 390, 844), ('SE320', 320, 568), ('iPadV', 820, 1180), ('desktop', 1440, 900)):
        pg, errs, c = start(b, w, h, 'recluta'); ok = play(pg); t(f'{nm}: partita completa fino alla schermata finale', ok)
        if not ok: c.close(); continue
        pg.wait_for_timeout(800)
        t(f'{nm}: nessun overflow orizzontale', pg.evaluate(OVER)); t(f'{nm}: nessun errore JS/CSP', not errs, errs[:3])
        t(f'{nm}: titolo esito + MVP + confronto + 6 schede + analisi', pg.locator('.fh h2').count() == 1 and pg.locator('.fmvp').count() == 1 and pg.locator('.cmp .cr').count() == 7 and pg.locator('.sf').count() == 6 and pg.locator('.ana p').count() >= 3)
        t(f'{nm}: CTA Rivincita / Cambia squadra / Modalità ≥ 44 px', pg.locator('.fcta .btn').count() == 3 and pg.evaluate("[...document.querySelectorAll('.fcta .btn')].every(e=>e.getBoundingClientRect().height>=44)"))
        t(f'{nm}: tabella e registro solo come approfondimento chiuso', pg.locator('details.deep').count() == 1 and pg.evaluate("!document.querySelector('details.deep').open"))
        t(f'{nm}: nessun testo con undefined/NaN', not pg.evaluate("/undefined|NaN|\\[object/.test(document.querySelector('.fin').innerText)"))
        t(f'{nm}: i numeri delle schede coincidono con il motore', pg.evaluate("(()=>{const A=window.TvaG112.S.fin;const M=window.TvaG112.S.M;return A.fighters.every(f=>{const x=M.teams[f.s].fs[f.pos].stat;return Math.round(x.dealt)===f.dealt&&x.kos===f.kos&&x.ult===f.ult})})()"))
        if nm == 'iPhone390':
            pg.add_style_tag(content='html,body,#app{height:auto!important;overflow:visible!important}.scr{overflow:visible!important}')
            if SHOTS: pg.screenshot(path=f'{SHOTS}/finale_{nm}.png', full_page=True)
            pg.locator('.fcta .btn.pri').click(); pg.wait_for_selector('.dock .mv', timeout=8000); t('Rivincita: riparte una nuova partita', pg.locator('.fin').count() == 0)
        elif SHOTS: pg.screenshot(path=f'{SHOTS}/finale_{nm}.png', full_page=False)
        c.close()
    pg, errs, c = start(b, 390, 844, 'agente', 'wakanda', rm=True); ok = play(pg); t('movimento ridotto: finale raggiunto, coriandoli assenti', ok and pg.locator('.fconf').count() == 0 and not errs, errs[:2]); c.close()
    b.close()
print(f'{sum(res)}/{len(res)}'); sys.exit(0 if all(res) else 1)
