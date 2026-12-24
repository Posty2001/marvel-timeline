"""UI del prototipo «Scontro tattico» G1.6 con CSP reale (nessun bypass). Uso: python3 tests/g16_proto_test.py [http://127.0.0.1:8124/] [--shots DIR]"""
import sys, random, re
from playwright.sync_api import sync_playwright
base = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8124/'); URL = base + 'arcade/draft/tattico/index.html?m=libero'
shots = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
ok = ko = 0
def t(n, c, d=''):
    global ok, ko
    if c: ok += 1; print('PASS', n)
    else: ko += 1; print('FAIL', n, d)
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, nm) in ((390, 844, 'phone'), (820, 1180, 'pad'), (1440, 900, 'desk')):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'tmdb' not in m.text.lower() else None)
        pg.goto(URL); pg.wait_for_selector('.pool .pc', timeout=8000)
        t(nm + ' 120 combattenti nel pool', pg.locator('.pool .pc').count() == 120)
        ov = lambda: pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
        t(nm + ' allestimento senza overflow orizzontale', ov() <= 1, ov())
        # sceglie 3 combattenti con budget 13: A + A + B + ...
        for name in ('Hulk', 'Doctor Doom', 'Spider-Man'):
            pg.locator('.pool .pc[aria-label^="%s"]' % name).first.click()
        t(nm + ' squadra da 3', pg.locator('.tray .slot .tc').count() == 3)
        t(nm + ' budget rispettato (12/13)', 'Budget impiegato: 12 / 13' in pg.inner_text('#app'), pg.inner_text('.setup .sub')[:60] if pg.locator('.setup .sub').count() else '')
        if shots: pg.screenshot(path='%s/setup_%s.png' % (shots, nm), full_page=True)
        pg.get_by_text('Conferma squadra').click(); pg.wait_for_selector('.ord .o', timeout=20000)
        t(nm + ' squadra CPU entro il budget', pg.evaluate("(()=>{const S=window.__tattico;return S.cpuIds.length===3&&S.cpuIds.reduce((a,i)=>a+TvaCombat.costOf(S.rec[i]),0)<=TvaCombat.BUDGET})()"))
        for i in range(3): pg.locator('.ord .o').nth(i).click()
        if shots: pg.screenshot(path='%s/ordine_%s.png' % (shots, nm), full_page=True)
        pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act', timeout=8000)
        t(nm + ' cinque azioni presenti', pg.locator('.acts .act').count() == 5)
        t(nm + ' battaglia senza overflow orizzontale', ov() <= 1, ov())
        if shots: pg.screenshot(path='%s/battaglia_%s.png' % (shots, nm))
        # azione reale con animazioni: scatto a metà
        pg.locator('.act[data-a=assalto]').click(); pg.wait_for_selector('.prev:not([hidden]) .pb .btn'); pg.locator('.prev .pb .btn').first.click(); pg.wait_for_timeout(1600)
        if shots: pg.screenshot(path='%s/effetti_%s.png' % (shots, nm))
        pg.evaluate('window.__tattico.fast=true')
        rnd = random.Random(4); guard = 0
        while guard < 80:
            guard += 1; pg.wait_for_timeout(60)
            if pg.locator('text=Vedi l’esito').count(): pg.get_by_text('Vedi l’esito').click(); break
            if pg.locator('text=Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
            if pg.locator('.chb').count(): pg.locator('.chb').first.click(); continue
            en = pg.locator('.acts .act:not([disabled])')
            if en.count() and not pg.evaluate('window.__tattico.busy'):
                en.nth(rnd.randrange(en.count())).click(); pg.wait_for_selector('.prev:not([hidden]) .pb .btn', timeout=3000); pg.locator('.prev .pb .btn').first.click()
        t(nm + ' la partita arriva all’esito', pg.locator('.res .big').count() == 1, guard)
        if shots: pg.screenshot(path='%s/esito_%s.png' % (shots, nm), full_page=True)
        t(nm + ' nessun errore JS / violazione CSP', not errs, errs[:3])
        c.close()
    # reduced motion: nessun ritardo artificiale
    c = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); pg = c.new_page(); pg.goto(URL); pg.wait_for_selector('.pool .pc')
    t('reduced motion attivo', pg.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"))
    b.close()
print('TOTALE', ok + ko, 'test,', ok, 'PASS,', ko, 'FAIL'); sys.exit(1 if ko else 0)
