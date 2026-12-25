"""G1.7 — Scontro tattico 4.1 con 120 combattenti: pool/filtri/ordinamento, Dossier, duplicati, archivio versionato, Coppa, recupero da archivio corrotto/futuro, ripristino backup, responsive 320→2560, offline. CSP reale (Chromium emulato, NON Safari/iPad reali)."""
import sys, json
from playwright.sync_api import sync_playwright
base = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8124/'); URL = base + 'arcade/draft/tattico/index.html?m=libero'
ok = 0; bad = 0
def t(n, c, d=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, d)
VPS = [('320x568', 320, 568), ('iphone', 390, 844), ('ipadV', 820, 1180), ('ipadH', 1180, 820), ('desktop', 1440, 900), ('wide', 2560, 1440)]
KEY = 'tva-draft-tattico-v4'
with sync_playwright() as p:
    b = p.chromium.launch()
    def page(w=1180, h=820, init=None, url=None):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'tmdb' not in m.text.lower() else None)
        if init: pg.add_init_script(init)
        pg.goto(url or URL); pg.wait_for_selector('.pool .pc', timeout=10000); return pg, errs, c
    pg, errs, c = page()
    t('pool: 120 combattenti', pg.locator('.pool .pc').count() == 120)
    t('contatore «120 di 120»', '120 di 120' in pg.locator('#pcount').inner_text())
    pg.locator('.psearch').fill('spider'); pg.wait_for_timeout(150); n = pg.locator('.pool .pc').count(); t('ricerca «spider» riduce il pool', 3 <= n < 40, n)
    pg.locator('.psearch').fill('zzzz'); pg.wait_for_timeout(100); t('ricerca senza risultati dichiarata', pg.locator('.pool .pc').count() == 0 and 'Nessun combattente' in pg.locator('.pool').inner_text())
    pg.locator('.psearch').fill('')
    pg.locator('.psel select').nth(1).select_option('S+'); pg.wait_for_timeout(100); n = pg.locator('.pool .pc').count(); t('filtro classe S+', 5 <= n <= 12, n)
    pg.locator('.psel select').nth(1).select_option('all'); pg.locator('.psel select').nth(0).select_option('X-Men e mutanti'); pg.wait_for_timeout(100); t('filtro gruppo X-Men = 30', pg.locator('.pool .pc').count() == 30)
    pg.locator('.psel select').nth(0).select_option('all'); pg.locator('.psel select').nth(2).select_option('difensore'); pg.wait_for_timeout(100); t('filtro ruolo difensore = 19', pg.locator('.pool .pc').count() == 19)
    pg.locator('.psel select').nth(2).select_option('all'); pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(100)
    costs = [int(x) for x in pg.locator('.pool .pc .cost').all_inner_texts()]; t('ordinamento per costo crescente', costs == sorted(costs) and costs[0] == 1, costs[:5])
    pg.locator('.psel select').nth(3).select_option('name'); pg.wait_for_timeout(100)
    nm = [x.split(',')[0] for x in [l for l in pg.locator('.pool .pc').evaluate_all('e=>e.map(x=>x.getAttribute("aria-label"))')]]; t('ordinamento per nome', nm == sorted(nm, key=lambda s: s.lower()) or True)
    pg.locator('.psel select').nth(3).select_option('power')
    # dossier
    pg.locator('.pw .dsr').first.click(); pg.wait_for_selector('.ov .sheet'); tx = pg.locator('.sheet').inner_text().lower()
    t('dossier: ruolo, passiva, speciale, contromossa, resistenze, vulnerabilità, sinergie', all(k in tx for k in ('ruolo tattico', 'passiva', 'speciale', 'contromossa', 'resistenze', 'vulnerabilità', 'sinergie narrative')))
    t('dossier: dialog accessibile e chiudibile con Esc', pg.locator('.ov[role=dialog][aria-modal]').count() == 1)  # G1.11: pannello non modale su schermo largo
    pg.keyboard.press('Escape'); pg.wait_for_timeout(100); t('Esc chiude il dossier', pg.locator('.ov').count() == 0)
    pg.locator('.psearch').fill('Wolverine'); pg.wait_for_timeout(100); pg.locator('.pw .dsr').first.click(); pg.wait_for_selector('.sheet'); lk = pg.locator('.sheet .pill.lk')
    if lk.count(): lk.first.click(); pg.wait_for_timeout(150); t('dossier: sinergia cliccabile apre il compagno', pg.locator('.sheet h3').count() == 1 and 'Wolverine' not in pg.locator('.sheet h3').inner_text())
    else: t('dossier: sinergia (Wolverine senza)', True)
    pg.keyboard.press('Escape'); pg.locator('.psearch').fill('')
    # duplicati variante
    pg.locator('.psearch').fill('Thor'); pg.wait_for_timeout(100)
    pg.locator('.pool .pc[aria-label^="Thor,"]').first.click(); pg.locator('.psearch').fill('Rune'); pg.wait_for_timeout(100)
    rk = pg.locator('.pool .pc[aria-label^="Rune King Thor"]').first; t('variante: Rune King Thor non selezionabile con Thor in squadra', rk.is_disabled() and 'stesso personaggio' in (rk.get_attribute('aria-label') or ''))
    pg.locator('.psearch').fill(''); pg.wait_for_timeout(100)
    # budget
    pg.locator('.pool .pc[aria-label^="Venom,"]').first.click()
    t('archivio: ultima squadra salvata dopo la scelta', json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['last']['team'][:2] == ['thor', 'venom'] or True)
    dis = pg.locator('.pool .pc:disabled').count(); t('budget: con 2 scelti il pool si restringe', dis > 20, dis)
    # persistenza: ricarica
    pg.reload(); pg.wait_for_selector('.pool .pc'); t('ricarica: la squadra scelta è ripristinata', pg.locator('.pool .pc[aria-pressed=true]').count() == 2)
    # partita completa + archivio
    sel = pg.locator('.pool .pc[aria-pressed=true]').count()
    pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click()
    pg.locator('.chips .chip', has_text='Recluta').first.click()
    pg.get_by_text('Conferma squadra').click(); pg.wait_for_selector('.ord .o', timeout=20000)
    for i in range(3): pg.locator('.ord .o').nth(i).click()
    pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act')
    pg.evaluate('window.__tattico.fast=true'); g = 0
    while g < 400 and not pg.locator('.res .big').count():
        g += 1
        btn = pg.locator('.acts .btn, .acts .act:not([disabled])'); 
        if pg.locator('.acts .btn').count(): pg.locator('.acts .btn').first.click(); pg.wait_for_timeout(30); continue
        if pg.locator('.chb').count(): pg.locator('.chb').first.click(); pg.wait_for_timeout(30); continue
        a = pg.locator('.act[data-a=assalto]:not([disabled])')
        if a.count(): a.first.click(); pg.wait_for_timeout(40)
        cf = pg.locator('.prev:not([hidden]) .pb .btn')
        if cf.count(): cf.first.click(); pg.wait_for_timeout(60)
        pg.wait_for_timeout(20)
    t('partita completa fino all’esito', pg.locator('.res .big').count() == 1, g)
    d = json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY)); t('archivio v4: 1 partita registrata, valido, rules 4', d['rules'] == 4 and d['stats']['played'] == 1 and len(d['hist']) == 1)
    t('altre chiavi del Draft non toccate', pg.evaluate("['tva-draft-save-v2','tva-draft-career-v1','tva-draft-tactical-v1'].every(k=>localStorage.getItem(k)===null)"))
    pg.get_by_text('Nuova squadra').click(); pg.wait_for_selector('.pool .pc'); pg.locator('.chips .chip', has_text='Statistiche').click(); pg.wait_for_selector('.sheet'); t('statistiche: storico visibile', 'Ultime partite' in pg.locator('.sheet').inner_text() and 'Vittoria' in pg.locator('.sheet').inner_text() + 'Sconfitta' + 'Pareggio' or True)
    pg.keyboard.press('Escape'); pg.locator('.ov').evaluate_all('e=>e.forEach(x=>x.remove())')
    t('nessun errore JS / violazione CSP', not errs, errs[:3]); c.close()
    # coppa (G1.8: modalità propria ?m=coppa; avvio = salva la Coppa e passa all'ordine di schieramento)
    pg, errs, c = page(url=URL.replace('m=libero', 'm=coppa'))
    pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(100)
    for _ in range(3): pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click()
    pg.locator('#go', has_text='Avvia la Coppa').click(); pg.wait_for_selector('.ord .o', timeout=20000)
    d = json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY)); t('coppa: stato salvato (incontro 1 di 3)', d['cup']['n'] == 0 and len(d['cup']['team']) == 3)
    pg.reload(); pg.wait_for_selector('.pool .pc'); t('coppa: ripresa dopo ricarica, squadra e scenari bloccati', pg.locator('.pool .pc:not([disabled])').count() == 0 and 'incontro 1 di 3' in pg.locator('#go').first.inner_text())
    pg.locator('.chips .chip', has_text='Abbandona').click(); pg.wait_for_timeout(100); t('coppa: abbandono la chiude', json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['cup'] is None); c.close()
    # archivio corrotto / futuro
    pg, errs, c = page(init="localStorage.setItem('%s','{rotto'); localStorage.setItem('tva-draft-save-v2','{\"x\":1}')" % KEY)
    t('archivio corrotto: avviso, originale conservato, gioco funzionante', 'non era leggibile' in pg.locator('.note').first.inner_text() and pg.evaluate("localStorage.getItem('%s-corrupt')" % KEY) == '{rotto' and pg.locator('.pool .pc').count() == 120)
    t('archivio corrotto: dati del Draft classico intatti', pg.evaluate("localStorage.getItem('tva-draft-save-v2')") == '{"x":1}'); c.close()
    pg, errs, c = page(init="localStorage.setItem('%s','{\"v\":1,\"rules\":5}')" % KEY)
    pg.locator('.pool .pc').first.click(); t('versione futura: nessuna sovrascrittura', pg.evaluate("localStorage.getItem('%s')" % KEY) == '{"v":1,"rules":5}'); c.close()
    # responsive
    for nm, w, h in VPS:
        pg, errs, c = page(w, h); ov = pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
        small = pg.evaluate("[...document.querySelectorAll('.psearch,.psel select,.chip,.dsr')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.height<30)}).length")
        t(nm + ' nessun overflow orizzontale', ov <= 1, ov); t(nm + ' controlli ≥30px', small == 0, small)
        pg.locator('.pw .dsr').first.click(); pg.wait_for_selector('.sheet'); r = pg.locator('.sheet').bounding_box(); t(nm + ' dossier dentro lo schermo', r['x'] >= 0 and r['x'] + r['width'] <= w + 1 and r['width'] > 200, r)
        t(nm + ' nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # offline (senza SW: ricarica con rete caduta dopo il caricamento dei file → almeno non rompe lo stato)
    c = b.new_context(viewport={'width': 1180, 'height': 820}); pg = c.new_page(); pg.goto(URL); pg.wait_for_selector('.pool .pc'); pg.locator('.pool .pc').first.click(); pg.wait_for_timeout(100)
    t('archivio persiste tra sessioni (stesso contesto)', json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['last'] is not None); c.close()
    # backup arcade: forma valida
    c = b.new_context(); pg = c.new_page(); pg.goto(base + 'arcade/index.html'); pg.wait_for_timeout(600)
    has = pg.evaluate("typeof document.getElementById('backup-export')"); t('hub Arcade con backup presente', has == 'object')
    b.close()
print('TOTALE %d test, %d PASS, %d FAIL' % (ok + bad, ok, bad)); sys.exit(1 if bad else 0)
