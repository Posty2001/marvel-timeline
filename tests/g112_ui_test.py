"""G1.12 — Arena 4.2 prototipo: UI con CSP reale della pagina (Chromium emulato, NON Safari/iPad reali). Server: python3 -m http.server 8124 dalla radice del repository."""
import sys
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8124/arcade/draft/tattico/g112.html'
res = []; SHOTS = sys.argv[1] if len(sys.argv) > 1 else None
def t(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else d)
def page(b, w, h, init="localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":true,\"lvl\":\"agente\",\"scn\":\"asgard\",\"n\":3}')"):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 700 else 1, has_touch=w < 1000); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.add_init_script(init); pg.goto(URL); pg.wait_for_selector('.opt'); return pg, errs, c
def shot(pg, name):
    if SHOTS: pg.screenshot(path=f'{SHOTS}/{name}.png')
def opencat(pg):
    if pg.locator('#catT[aria-expanded=false]').count(): pg.locator('#catT').click()
def go3(pg):
    pg.locator('#vi').click(); pg.wait_for_selector('#go'); pg.locator('#go').click()
OVER = "document.documentElement.scrollWidth<=innerWidth+1"
with sync_playwright() as p:
    b = p.chromium.launch()
    for nm, w, h in (('iPhone', 390, 844), ('iPhoneSE', 320, 568), ('iPadV', 820, 1180), ('iPadO', 1180, 820), ('desktop', 1440, 900), ('wide', 2560, 1440)):
        pg, errs, c = page(b, w, h); shot(pg, f'{nm}_1menu'); t(f'{nm}: menu senza overflow', pg.evaluate(OVER))
        pg.get_by_text('Scegli i combattenti').click(); pg.wait_for_selector('#sqp'); opencat(pg); pg.wait_for_selector('.tl'); shot(pg, f'{nm}_2squadra')
        pg.locator('.tl').nth(3).click(); pg.locator('.tl').nth(0).click(); pg.locator('.tl').nth(6).click()
        nums = pg.evaluate("[...document.querySelectorAll('.tl .nb')].map(e=>e.textContent).join(',')"); t(f'{nm}: ordine di schieramento numerato 1,2,3', sorted(nums.split(',')) == ['1','2','3'], nums)
        t(f'{nm}: squadra senza overflow, barra visibile', pg.evaluate(OVER) and pg.evaluate("(()=>{const r=document.querySelector('.sq').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>0})()"))
        go3(pg); pg.wait_for_selector('.dock .mv'); pg.wait_for_timeout(500); shot(pg, f'{nm}_3battaglia')
        r = pg.evaluate("""(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();const d=q('.dock'),a=q('.ar');const cs=[...document.querySelectorAll('.cd')].map(e=>e.getBoundingClientRect());
          return {dockIn:d.bottom<=innerHeight+1&&d.top>0,arH:a.height,cards:cs.length,cardH:cs.map(c=>Math.round(c.height)),noOv:document.documentElement.scrollWidth<=innerWidth+1,btns:document.querySelectorAll('.dock .mv').length,minTap:Math.min(...[...document.querySelectorAll('.dock .mv')].map(e=>e.getBoundingClientRect().height))}})()""")
        t(f'{nm}: dock nello schermo, 5 mosse, nessun overflow', r['dockIn'] and r['btns'] == 5 and r['noOv'], r)
        t(f'{nm}: carte protagoniste (altezza ≥ 150 px, arena ≥ 280 px)', min(r['cardH']) >= 150 and r['arH'] >= 280, r) if h >= 800 or w >= 800 else t(f'{nm}: carte leggibili su schermo piccolo (≥ 90 px)', min(r['cardH']) >= 90, r)
        t(f'{nm}: bersagli ≥ 44 px', r['minTap'] >= 44 or h < 600, r['minTap'])
        t(f'{nm}: nessun banner «Riprendi» durante la partita', pg.locator('text=Riprendi').count() == 0)
        pg.locator('.dock .mv').nth(0).click(); pg.wait_for_selector('.pvw .nums'); pg.wait_for_timeout(350); shot(pg, f'{nm}_4anteprima')
        t(f'{nm}: anteprima con intervalli e relazioni', pg.locator('.pvw .nums div').count() == 3 and 'Batte' in pg.locator('.pvw .rel').inner_text())
        t(f'{nm}: anteprima + dock nello schermo e senza sovrapposizioni', pg.evaluate("(()=>{const a=document.querySelector('.pvw').getBoundingClientRect(),d=document.querySelector('.dock').getBoundingClientRect();return a.bottom<=d.top+1&&a.top>0})()"))
        pg.get_by_text('Conferma').click(); pg.wait_for_timeout(250); shot(pg, f'{nm}_5risoluzione'); pg.wait_for_selector('.dock:not(.busy) .mv', timeout=25000); shot(pg, f'{nm}_6dopo')
        t(f'{nm}: round risolto e dock di nuovo attivo', pg.locator('.dock.busy').count() == 0)
        t(f'{nm}: nessun errore JS/CSP', not errs, errs[:3]); c.close()
    # ---- partita completa 3v3 contro Stratega a tutta velocità (fino al termine)
    pg, errs, c = page(b, 390, 844); pg.get_by_text('Scegli i combattenti').click(); pg.locator('.au[data-s=equilibrio]').click(); go3(pg); pg.wait_for_selector('.dock .mv')
    n = 0
    while pg.locator('.end').count() == 0 and n < 80:
        try:
            pg.wait_for_selector('.end, .dock:not(.busy) .mv:not([disabled])', timeout=20000)
        except Exception: break
        if pg.locator('.end').count(): break
        pg.evaluate("[...document.querySelectorAll('.dock .mv')].filter(b=>!b.disabled).pop().click()"); pg.get_by_text('Conferma').click(); n += 1
    t('partita 3v3 completata fino alla schermata finale', pg.locator('.end').count() == 1, n); shot(pg, 'iPhone_7fine'); t('fine partita: tabella statistiche e pulsanti', pg.locator('.end .tb div').count() >= 7 and pg.get_by_text('Rivincita').count() == 1)
    t('partita completa senza errori JS/CSP', not errs, errs[:3]); c.close()
    # ---- registro, regole, dettagli kit, 1v1
    pg, errs, c = page(b, 390, 844, "localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":true,\"n\":1,\"lvl\":\"recluta\",\"scn\":\"wakanda\"}')"); pg.get_by_text('Scegli i combattenti').click(); pg.wait_for_selector('#sqp'); opencat(pg); pg.locator('.tl .ri').nth(2).click(); pg.wait_for_selector('.shx'); shot(pg, 'iPhone_8kit'); t('scheda kit: passiva, 5 mosse, punto debole', pg.locator('.shx .kv .m').count() == 5 and 'punto debole' in pg.locator('.shx').inner_text().lower()); pg.get_by_text('Chiudi').click()
    opencat(pg); pg.locator('.tl').nth(1).click(); pg.get_by_text('Via', exact=True).click(); pg.wait_for_selector('.dock .mv'); pg.locator('.dock .mv').nth(0).click(); pg.get_by_text('Conferma').click(); pg.wait_for_selector('.dock:not(.busy) .mv', timeout=25000)
    pg.locator('[aria-label="Registro della partita"]').click(); pg.wait_for_selector('.lg p'); shot(pg, 'iPhone_9registro'); t('registro leggibile con almeno 4 righe', pg.locator('.lg p').count() >= 4); pg.get_by_text('Come si gioca').click(); pg.wait_for_selector('.legend'); shot(pg, 'iPhone_10regole'); t('regole: 4 stili spiegati', pg.locator('.legend > div').count() == 4); c.close()
    # ---- movimento ridotto
    c = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); pg = c.new_page(); pg.add_init_script("localStorage.setItem('tva-g112-v1','{\"tut\":1,\"n\":1}')"); pg.goto(URL); pg.wait_for_selector('.opt'); pg.get_by_text('Scegli i combattenti').click(); pg.wait_for_selector('#sqp'); opencat(pg); pg.locator('.tl').nth(0).click(); pg.get_by_text('Via', exact=True).click(); pg.wait_for_selector('.dock .mv'); pg.locator('.dock .mv').nth(0).click(); pg.get_by_text('Conferma').click(); pg.wait_for_selector('.dock:not(.busy) .mv', timeout=30000); t('movimento ridotto: round risolto', True); c.close()
    b.close()
print('OK' if all(res) else 'FALLITI', sum(res), '/', len(res)); sys.exit(0 if all(res) else 1)
