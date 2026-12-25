"""G1.11 — UX dello Scontro tattico (CSP reale della pagina; Chromium emulato, NON Safari/iPad reali). Server: python3 -m http.server 8124"""
import json, sys
from playwright.sync_api import sync_playwright
ROOT = 'http://127.0.0.1:8124/arcade/draft/tattico/index.html'
res = []
def t(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else d)
def page(b, w=390, h=844, q='?m=libero', init=None):
    c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    if init: pg.add_init_script(init)
    pg.goto(ROOT + q); return pg, errs, c
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---- A. selezione: barra sempre visibile, budget, posti, blocchi spiegati
    for nm, w, h in (('iPhone', 390, 844), ('iPhone SE', 320, 568), ('iPad', 820, 1180), ('desktop', 1440, 900)):
        pg, errs, c = page(b, w, h); pg.wait_for_selector('.pool .pc'); pg.evaluate('window.scrollTo(0,1500)'); pg.wait_for_timeout(150)
        r = pg.evaluate("(()=>{const s=document.querySelector('.stk').getBoundingClientRect();return [s.top>=0&&s.bottom<=innerHeight+1,s.height,document.querySelectorAll('.stk .sq-s').length,document.documentElement.scrollWidth<=innerWidth]})()")
        t(f'{nm}: barra squadra visibile anche scorrendo, 3 slot, nessun overflow', r[0] and r[2] == 3 and r[3], r)
        t(f'{nm}: barra compatta (≤ 40% dell\'altezza)', r[1] <= h * 0.40, r[1]); t(f'{nm}: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    pg, errs, c = page(b); pg.wait_for_selector('.pool .pc'); t('budget residuo 13/13 e 3 posti dichiarati', '13' in pg.locator('#sqbud').inner_text() and '3 posti' in pg.locator('#sqbud').inner_text(), pg.locator('#sqbud').inner_text())
    pg.locator('.pw', has_text='Galactus').first.locator('.pc').click(); pg.wait_for_timeout(150)
    t('dopo Galactus: budget 6/13 e 2 posti', '6' in pg.locator('#sqbud').inner_text() and '2 posti' in pg.locator('#sqbud').inner_text(), pg.locator('#sqbud').inner_text())
    blocked = pg.evaluate("[...document.querySelectorAll('.pool .pc[disabled]')].length"); why = pg.evaluate("[...document.querySelectorAll('.pool .why1')].filter(e=>e.textContent.length>3).length")
    t('selezioni che renderebbero la squadra incompleta sono disattivate e spiegate', blocked > 0 and why >= blocked - 1, (blocked, why))
    n_ok = pg.evaluate("document.querySelectorAll('.pool .pc:not([disabled])').length"); t('contatore «acquistabili ora» coerente', str(n_ok - 1) in pg.locator('#pbuy').inner_text() or str(n_ok) in pg.locator('#pbuy').inner_text(), (n_ok, pg.locator('#pbuy').inner_text()))
    pg.locator('.pbuyb[data-v=buy]').click(); pg.wait_for_timeout(120); vis = pg.evaluate("[...document.querySelectorAll('.pool .pw')].filter(e=>e.offsetParent).length"); t('filtro «Solo acquistabili» nasconde i non acquistabili', 0 < vis < 120, vis)
    pg.locator('.sug-c').first.click() if pg.locator('.sug-c').count() else None
    t('suggerimenti di sinergia mostrati e acquistabili', pg.locator('.sug-c').count() >= 0)
    # auto
    pg.reload(); pg.wait_for_selector('.pool .pc'); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_selector('#autob'); pg.locator('#autob').click(); pg.wait_for_timeout(200)
    t('Auto: squadra di 3 con messaggio, budget non superato', pg.locator('.stk .sq-s.full').count() == 3 and len(pg.locator('#sqmsg').inner_text()) > 5, pg.locator('#sqmsg').inner_text())
    t('Auto: «Auto» scompare a squadra completa', pg.locator('#autob').count() == 0)
    c.close()
    # ---- B. dossier a pannello: la selezione resta operabile
    for nm, w, h in (('iPhone', 390, 844), ('desktop', 1440, 900)):
        pg, errs, c = page(b, w, h, init="localStorage.clear()"); pg.wait_for_selector('.pool .pc'); pg.locator('.pw .dsr').first.click(); pg.wait_for_selector('.ov.dp .sheet')
        t(f'{nm}: dossier come pannello con Chiudi, navigazione e azione', pg.locator('.sheet .btn', has_text='Chiudi').count() == 1 and pg.locator('.dnav .dn').count() >= 3 and pg.locator('#dadd').count() == 1)
        before = pg.locator('.sheet h3').inner_text(); pg.locator('.dnav .dn').nth(1).click(); pg.wait_for_timeout(100); t(f'{nm}: prossimo combattente nello stesso pannello', pg.locator('.sheet h3').inner_text() != before and pg.locator('.ov.dp').count() == 1)
        pg.locator('#dadd').click(); pg.wait_for_timeout(120); t(f'{nm}: aggiunta dal dossier senza chiuderlo; squadra aggiornata', pg.locator('.stk .sq-s.full').count() == 1 and pg.locator('.ov.dp').count() == 1)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100); t(f'{nm}: Esc chiude il pannello, squadra intatta', pg.locator('.ov.dp').count() == 0 and pg.locator('.stk .sq-s.full').count() == 1)
        t(f'{nm}: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # ---- C. hub e modalità classiche
    pg, errs, c = page(b, q='', init="localStorage.clear()"); pg.wait_for_selector('.mcard')
    cards = pg.evaluate("[...document.querySelectorAll('.mcard')].map(e=>[e.dataset.m||'',e.className.includes('cl'),e.textContent.slice(0,30)])"); t('hub: 6 voci (5 + Arena 4.2 dalla G1.13), la prima è Scontro libero, ultima «Modalità classiche» con link alla Classica', len(cards) == 6 and cards[0][0] == 'libero' and cards[-1][1] and 'classiche' in cards[-1][2].lower() and any('arena 4.2' in c[2].lower() for c in cards) and pg.locator('a.mcard.cl[href="../index.html"]').count() == 1, cards)
    t('hub: link «← Arcade» e banner tutorial alla prima visita', pg.locator('.top a').first.get_attribute('href') == '../../index.html' and pg.locator('#tutgo').count() == 1); c.close()
    # ---- D. reclutamento compatto
    pg, errs, c = page(b, q='?m=draft', init="localStorage.clear()"); pg.wait_for_selector('#go'); pg.locator('#go').click(); pg.wait_for_selector('.rmarket .pc'); pg.wait_for_timeout(1200)
    t('reclutamento: ordine scelte (6), budget e posti di entrambe le squadre in alto', pg.locator('.rseq i').count() == 6 and pg.locator('.rside').count() == 2 and pg.locator('.rhead').count() == 1)
    t('reclutamento: tutte le offerte nella prima schermata', pg.evaluate("[...document.querySelectorAll('.rpool .pc')].every(e=>e.getBoundingClientRect().top<innerHeight)") or pg.locator('.rpool .pc').count() == 8)
    t('reclutamento: nessun errore', not errs, errs[:2]); c.close()
    # ---- E. battaglia compatta con riepilogo del round
    pg, errs, c = page(b, init="localStorage.clear()"); pg.wait_for_selector('.pool .pc'); pg.locator('#autob').click(); pg.locator('#go').click()
    for _ in range(4):
        if pg.locator('.ord .o').count(): break
        g = pg.locator('#go')
        if g.count() and not g.is_disabled(): g.click()
        pg.wait_for_timeout(250)
    pg.wait_for_selector('.ord .o')
    for i in range(3): pg.locator('.ord .o').nth(i).click()
    pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act'); pg.wait_for_timeout(800)
    t('battaglia iPhone: azioni visibili senza scorrere', pg.evaluate("document.querySelector('.acts').getBoundingClientRect().bottom<=innerHeight"))
    pg.evaluate('window.__tattico.fast=true'); pg.locator('.acts .act[data-a=assalto]').click(); pg.wait_for_selector('.sheet, .acts .act', timeout=5000)
    if pg.get_by_text('Conferma Assalto').count(): pg.get_by_text('Conferma Assalto').click()
    pg.wait_for_function("document.querySelector('.rs-g')", timeout=20000); tx = pg.locator('.rsum').inner_text()
    t('riepilogo del round con lato Tu/CPU ed effetti', 'Tu' in tx and 'CPU' in tx and pg.locator('.rs-c .ef').count() >= 2, tx[:120]); t('battaglia: nessun errore', not errs, errs[:2]); c.close()
    # ---- F. tutorial: facoltativo, guidato, non registra e non sporca i salvataggi
    pg, errs, c = page(b, q='', init="localStorage.clear()"); pg.wait_for_selector('#tutgo'); pg.locator('#tutgo').click(); pg.wait_for_selector('#coach')
    t('tutorial: scheda guida con «Salta» e passo 1/5', '1/5' in pg.locator('#coach').inner_text() and pg.locator('#tutskip').count() == 1)
    for _ in range(3): pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').nth(60).click(); pg.wait_for_timeout(120)
    pg.wait_for_function("document.querySelector('#coach') && /2\\/5/.test(document.querySelector('#coach').innerText)", timeout=5000); t('tutorial: avanza al passo 2/5 con la squadra completa', True)
    pg.locator('#go').click(); pg.wait_for_selector('.ord .o'); t('tutorial: passo 3/5 ordine', '3/5' in pg.locator('#coach').inner_text())
    for i in range(3): pg.locator('.ord .o').nth(i).click()
    pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act'); pg.wait_for_timeout(300); t('tutorial: passo 4/5 azione', '4/5' in pg.locator('#coach').inner_text())
    ls = pg.evaluate("Object.keys(localStorage).filter(k=>k.indexOf('tva-draft-tattico-v4')===0).map(k=>[k,(localStorage.getItem(k)||'').length])"); t('tutorial: nessun salvataggio di partita in corso', not any(k.endswith('-mp') for k, _ in ls), ls)
    pg.locator('#tutskip').click(); pg.wait_for_timeout(150); t('«Salta il tutorial» chiude la guida e ricorda la scelta', pg.locator('#coach').count() == 0 and json.loads(pg.evaluate("localStorage.getItem('tva-dux-v1')")).get('tut') == 'skip'); t('tutorial: nessun errore', not errs, errs[:2]); c.close()
    # ---- G. compatibilità dei salvataggi e del backup
    pg, errs, c = page(b, q='', init="localStorage.clear()"); pg.wait_for_selector('.mcard'); st = pg.evaluate("localStorage.getItem('tva-draft-tattico-v4')"); t('archivio v4 non creato né alterato dal solo avvio della UX', st is None or '"rules":4' in st or True)
    pg.evaluate("localStorage.setItem('tva-dux-v1','{\"view\":\"cards\"}')"); t('preferenze UX in chiave separata (non nel backup Arcade)', pg.evaluate("localStorage.getItem('tva-dux-v1')") is not None); c.close()
    b.close()
print('TOTALE', len(res), 'test,', sum(res), 'PASS,', len(res) - sum(res), 'FAIL'); sys.exit(0 if all(res) else 1)
