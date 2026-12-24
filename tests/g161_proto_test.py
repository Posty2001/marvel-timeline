"""G1.6.1 — UI del prototipo tattico: anteprima/conferma, arena, registro, scelta del sostituto, riepilogo, accessibilità, TEST nel Draft. CSP reale. Uso: python3 tests/g161_proto_test.py [http://127.0.0.1:8124/] [--shots DIR]"""
import sys, random
from playwright.sync_api import sync_playwright
base = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8124/'); URL = base + 'arcade/draft/tattico/index.html'
shots = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
ok = ko = 0
def t(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('PASS', n)
    else: ko += 1; print('FAIL', n, d)
VP = ((390, 844, 'phone'), (820, 1180, 'padV'), (1180, 820, 'padH'), (1440, 900, 'desk'), (2560, 1440, 'wide'))
with sync_playwright() as p:
    b = p.chromium.launch()
    # voce TEST nel Draft
    c = b.new_context(viewport={'width': 390, 'height': 844}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(base + 'arcade/draft/index.html'); pg.wait_for_selector('#tg-test')
    t('Draft: voce TEST presente', pg.locator('#tg-test-link').count() == 1)
    pg.locator('#tg-test summary').click(); pg.wait_for_timeout(200)
    t('Draft: il link TEST apre il prototipo', pg.locator('#tg-test-link').get_attribute('href') == 'tattico/index.html')
    bb = pg.locator('#tg-test-link').bounding_box(); t('Draft: link TEST ≥44px', bb and bb['height'] >= 44, bb)
    pg.locator('#tg-test-link').click(); pg.wait_for_selector('.pool .pc', timeout=8000); t('Draft: dal link si arriva al prototipo', '/tattico/' in pg.url)
    t('Draft: modalità Classica intatta (nessun errore JS)', not errs, errs[:2]); c.close()
    for (w, h, nm) in VP:
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'tmdb' not in m.text.lower() else None)
        pg.goto(URL); pg.wait_for_selector('.pool .pc', timeout=8000)
        ov = lambda: pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
        t(nm + ' tre livelli CPU: Recluta, Agente, Stratega', [x.strip() for x in pg.locator('.chips .chip').all_inner_texts() if x.strip() in ('Recluta', 'Agente', 'Stratega')] == ['Recluta', 'Agente', 'Stratega'])
        for name in ('Hulk', 'Doctor Doom', 'Spider-Man'): pg.locator('.pool .pc[aria-label^="%s"]' % name).first.click()
        pg.get_by_text('Conferma squadra').click(); pg.wait_for_selector('.ord .o', timeout=20000)
        for i in range(3): pg.locator('.ord .o').nth(i).click()
        pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act', timeout=8000)
        t(nm + ' barre squadra con 3+3 miniature', pg.locator('.tb0 .tm').count() == 3 and pg.locator('.tb1 .tm').count() == 3)
        t(nm + ' sfondo scenario applicato', pg.evaluate("getComputedStyle(document.querySelector('.arena>.abg')).backgroundImage").count('url(') >= 1)
        t(nm + ' nessun overflow orizzontale', ov() <= 1, ov())
        # descrizioni delle cinque azioni complete (nessun troncamento)
        tr = pg.evaluate("[...document.querySelectorAll('.act small')].map(e=>{const s=getComputedStyle(e);return [s.textOverflow,s.whiteSpace,e.scrollWidth>e.clientWidth+1,e.scrollHeight>e.clientHeight+1]})")
        t(nm + ' descrizioni azioni senza troncamenti', all(x[0] != 'ellipsis' and x[1] != 'nowrap' and not x[2] and not x[3] for x in tr), tr[:2])
        hh = pg.evaluate("[...document.querySelectorAll('.act')].map(e=>e.getBoundingClientRect().height)"); t(nm + ' azioni ≥44px di altezza', min(hh) >= 44, min(hh))
        if shots: pg.screenshot(path='%s/g161_arena_%s.png' % (shots, nm))
        # anteprima: non cambia lo stato; mostra costi/effetti/rischi/esiti; Esc annulla
        st0 = pg.evaluate('JSON.stringify(window.__tattico.M)')
        pg.locator('.act[data-a=speciale]').click(); pg.wait_for_selector('.prev:not([hidden]) .pb .btn', timeout=3000)
        t(nm + ' anteprima: costo, effetti e righe di esito', pg.locator('.prev .pc2').inner_text().startswith('Costo') and pg.locator('.prev .ptb .pr').count() >= 3 and pg.locator('.prev .prk li').count() >= 1)
        t(nm + ' anteprima: stato di gioco invariato prima della conferma', pg.evaluate('JSON.stringify(window.__tattico.M)') == st0)
        t(nm + ' anteprima: focus sul pulsante Conferma', pg.evaluate("document.activeElement && document.activeElement.textContent.startsWith('Conferma')"))
        if shots: pg.screenshot(path='%s/g161_anteprima_%s.png' % (shots, nm))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(150); t(nm + ' anteprima: Esc annulla', pg.locator('.prev:not([hidden])').count() == 0 and pg.evaluate('JSON.stringify(window.__tattico.M)') == st0)
        # stati e registro
        pg.locator('.act[data-a=assalto]').click(); pg.wait_for_selector('.prev:not([hidden]) .pb .btn'); pg.locator('.prev .pb .btn').first.click(); pg.wait_for_timeout(2300)
        if shots: pg.screenshot(path='%s/g161_effetti_%s.png' % (shots, nm))
        t(nm + ' registro con spiegazione del colpo (base, moltiplicatori, esito)', pg.locator('.logb .why').count() >= 1 and '→' in pg.locator('.logb .why').first.inner_text(), pg.locator('.logb').inner_text()[:200])
        bt = pg.locator('.logw .logh .link'); bt.click(); t(nm + ' registro espandibile (aria-expanded)', bt.get_attribute('aria-expanded') == 'true'); bt.click()
        t(nm + ' indicatori di stato per entrambi i combattenti', pg.locator('.fp>.sts').count() == 2 and pg.locator('.fp>.std').count() == 2)
        pg.evaluate('window.__tattico.fast=true'); rnd = random.Random(7); guard = 0; chooser = 0
        while guard < 140:
            guard += 1; pg.wait_for_timeout(60)
            if pg.locator('text=Vedi l’esito').count(): pg.get_by_text('Vedi l’esito').click(); break
            if pg.locator('text=Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
            if pg.locator('.chb').count(): chooser += 1; pg.locator('.chb').nth(rnd.randrange(pg.locator('.chb').count())).click(); continue
            en = pg.locator('.acts .act:not([disabled])')
            if en.count() and not pg.evaluate('window.__tattico.busy'):
                en.nth(rnd.randrange(en.count())).click(); pg.wait_for_selector('.prev:not([hidden]) .pb .btn', timeout=3000); pg.locator('.prev .pb .btn').first.click()
        t(nm + ' partita completa fino all’esito', pg.locator('.res .big').count() == 1, guard)
        t(nm + ' riepilogo per combattente (6 righe)', pg.locator('.tbl tr.me').count() + pg.locator('.tbl tr.foe').count() == 6, pg.locator('.tbl tr').count())
        t(nm + ' nessun overflow in esito', ov() <= 1, ov())
        if shots: pg.screenshot(path='%s/g161_esito_%s.png' % (shots, nm), full_page=True)
        t(nm + ' nessun errore JS / violazione CSP', not errs, errs[:3]); c.close()
    # nessun intervento sul Draft classico: chiavi di salvataggio non toccate
    c = b.new_context(viewport={'width': 390, 'height': 844}); pg = c.new_page(); pg.goto(URL); pg.wait_for_selector('.pool .pc')
    t('prototipo non scrive in localStorage', pg.evaluate('localStorage.length') == 0, pg.evaluate('JSON.stringify(Object.keys(localStorage))'))
    c.close(); b.close()
print('TOTALE', ok + ko, 'test,', ok, 'PASS,', ko, 'FAIL'); sys.exit(1 if ko else 0)
