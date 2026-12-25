"""G1.8 — Secret Wars Draft: hub delle modalità, schede mobile (Catalogo/Squadra/Partita), Draft tattico con reclutamento alternato,
Coppa Battleworld, Simulatore, partita in corso salvata e ripresa, ritratti con ripetizione, archivio con ID sconosciuti. CSP reale (Chromium emulato, NON Safari/iPad reali)."""
import sys, json
from playwright.sync_api import sync_playwright
base = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8124/'); ROOT = base + 'arcade/draft/tattico/index.html'
ok = 0; bad = 0
def t(n, c, d=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, d)
KEY = 'tva-draft-tattico-v4'; MP = KEY + '-mp'
with sync_playwright() as p:
    b = p.chromium.launch()
    def page(w=390, h=844, q='', init=None):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'tmdb' not in m.text.lower() else None)
        if init: pg.add_init_script(init)
        pg.goto(ROOT + q); return pg, errs, c
    def bodytxt(pg): return pg.evaluate('document.body.innerText')
    def rv(pg): return pg.evaluate("(document.querySelector('.rv')||{}).textContent||''")
    def openf(pg):
        d = pg.locator('.pfilters')
        if d.count() and not d.evaluate('e=>e.open'): d.locator('summary').click()
    # ---------- hub
    pg, errs, c = page(); pg.wait_for_selector('.mcard')
    t('hub: 4 modalità + Classica', pg.locator('.mcard').count() == 5 and [x for x in pg.locator('.mcard').evaluate_all('e=>e.map(x=>x.dataset.m)')] == ['libero', 'draft', 'coppa', 'sim', 'classica'])
    tx = bodytxt(pg); t('hub: revisione «4.1» mostrata, id interno 4.0-tattico mai visibile', rv(pg) == 'Regole 4.1' and '4.0-tattico' not in tx and '4.1.0' not in tx)
    t('hub: nessun «[object»', '[object' not in tx)
    t('hub: link Classica verso il Draft', pg.locator('a.mcard.cl').get_attribute('href') == '../index.html')
    t('hub: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    def finish(pg, n=400):
        for _ in range(n):
            if pg.locator('div.res').count(): return
            if pg.locator('.chg .chb').count(): pg.locator('.chg .chb').first.click(); continue
            if pg.get_by_text('Vedi l’esito').count(): pg.get_by_text('Vedi l’esito').click(); continue
            if pg.get_by_text('Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
            a = pg.locator('.acts .act:not([disabled])')
            if a.count(): a.first.click()
            pg.wait_for_timeout(60)
    # ---------- libero su iPhone: schede
    pg, errs, c = page(q='?m=libero'); pg.wait_for_selector('.pool .pc')
    openf(pg); pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(80)
    st = lambda: pg.evaluate("[...document.querySelectorAll('.pcat,#p-team,.pcfg')].map(e=>e.offsetParent!==null)")
    t('mobile: scheda Catalogo → solo catalogo visibile', st() == [True, False, False], st())
    h_cat = pg.evaluate('document.documentElement.scrollHeight')
    pg.locator('.pool .pc:not([disabled])').nth(0).click(); pg.locator('.pool .pc:not([disabled])').nth(1).click()
    pg.get_by_role('tab', name='Squadra').click(); pg.wait_for_timeout(100); t('mobile: scheda Squadra → solo squadra', st() == [False, True, False], st())
    t('mobile: rimuovi per slot', pg.locator('.slot .rmv').count() == 2)
    pg.locator('.slot .rmv').first.click(); pg.wait_for_timeout(80); t('mobile: rimuovi toglie un combattente', pg.locator('.slot .rmv').count() == 1)
    pg.get_by_role('tab', name='Partita').click(); pg.wait_for_timeout(100); t('mobile: scheda Partita → solo configurazione', st() == [False, False, True], st())
    cpu = pg.locator('.pcfg').inner_text(); t('CPU: nessun «[object» e testo completo', '[object' not in cpu and 'Nessun livello ha statistiche o risorse maggiori' in cpu)
    h_cfg = pg.evaluate('document.documentElement.scrollHeight'); t('mobile: la scheda Partita è breve (< 3 schermate)', h_cfg < 844 * 3, h_cfg)
    t('mobile: la scheda Catalogo non porta la configurazione (pagina non unica e lunga)', h_cat > h_cfg)
    ov = pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth'); t('mobile: nessun overflow orizzontale', ov <= 1, ov)
    t('mobile: barra azione senza squadra completa → disattivata', pg.locator('#go').is_disabled())
    pg.get_by_role('tab', name='Catalogo').click(); pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click(); pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click(); pg.wait_for_timeout(80)
    t('mobile: con 3 scelti il pulsante porta alla partita', 'Avanti' in pg.locator('#go').inner_text() and pg.locator('#go').is_enabled())
    t('mobile: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # ---------- contatore round + resume (6 e 4 round)
    def play_setup(pg, rounds):
        pg.wait_for_selector('.pool .pc'); openf(pg); pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(60)
        for _ in range(3): pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click()
        pg.get_by_role('tab', name='Partita').click(); pg.locator('.chips .chip', has_text='Recluta').first.click()
        pg.locator('.chips .chip', has_text='%d round' % rounds).first.click(); pg.locator('.chips .chip', has_text='Rapida').first.click()
        pg.locator('#go').click(); pg.wait_for_selector('.ord .o', timeout=20000)
        for i in range(3): pg.locator('.ord .o').nth(i).click()
        pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act'); pg.evaluate('window.__tattico.fast=true')
    for rounds in (6, 4):
        pg, errs, c = page(q='?m=libero'); play_setup(pg, rounds)
        txt = pg.locator('.cb').inner_text(); t('round: contatore coerente con %d round' % rounds, '1/%d' % rounds in txt and ('/%d' % (10 - rounds)) not in txt, txt)
        t('round: %d segnaposto' % rounds, pg.locator('.cb i').count() == rounds)
        t('intestazione: Regole 4.1', rv(pg) == 'Regole 4.1' and '4.0-tattico' not in bodytxt(pg)); c.close()
    # ---------- salvataggio e ripresa
    pg, errs, c = page(q='?m=libero'); play_setup(pg, 6)
    pg.locator('.acts .act[data-a=assalto]').click(); pg.wait_for_function("() => (document.querySelector('.cb').innerText.includes('2/6')||!document.querySelector('.act:not([disabled])'))", timeout=20000)
    try: pg.wait_for_function("() => ([...document.querySelectorAll('.acts .act')].some(a=>!a.disabled))", timeout=20000)
    except Exception as e: print('DEBUG', errs[:3], pg.evaluate("document.querySelector('.acts').innerHTML.slice(0,300)+' | busy='+__tattico.busy+' | '+document.querySelector('.hint').innerText+' | log:'+document.querySelector('.logb').innerText.slice(-200)")); raise
    mp = json.loads(pg.evaluate("localStorage.getItem('%s')" % MP)); t('mp: salvata dopo il round', mp['stage'] == 'duel' and mp['M']['duel']['round'] == 2 and mp['rng']['n'] > 0 and mp['gm'] == 'libero', {k: mp.get(k) for k in ('stage', 'rng')})
    snap = pg.evaluate('({r:__tattico.M.duel.round,pv:[__tattico.M.teams[0].fs.map(f=>Math.round(f.pv)),__tattico.M.teams[1].fs.map(f=>Math.round(f.pv))],n:__tattico.rng.count()})')
    pg.goto(ROOT); pg.wait_for_selector('.mcard'); t('ripresa: banner «Partita in corso» nell’hub', 'partita in corso' in pg.locator('.mpb').first.inner_text().lower())
    pg.locator('.mpb .btn', has_text='Riprendi').click(); pg.wait_for_selector('.acts .act')
    snap2 = pg.evaluate('({r:__tattico.M.duel.round,pv:[__tattico.M.teams[0].fs.map(f=>Math.round(f.pv)),__tattico.M.teams[1].fs.map(f=>Math.round(f.pv))],n:__tattico.rng.count()})')
    t('ripresa: stesso round, PV e posizione del generatore', snap == snap2, (snap, snap2)); t('ripresa: contatore round corretto', '2/6' in pg.locator('.cb').inner_text())
    pg.evaluate('window.__tattico.fast=true'); finish(pg)
    pg.wait_for_selector('div.res', timeout=30000)
    mpv = pg.evaluate("localStorage.getItem('%s')" % MP); pl = json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['stats']['played']
    t('ripresa: la partita finisce, risultato registrato e partita in corso cancellata', mpv is None and pl == 1, (mpv and mpv[:80], pl))
    t('ripresa: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # ripresa tra due duelli
    pg, errs, c = page(q='?m=libero'); play_setup(pg, 4); pg.evaluate('window.__tattico.fast=true'); g = 0
    while g < 80 and not pg.get_by_text('Prossimo duello').count() and not pg.get_by_text('Vedi l’esito').count():
        g += 1; a = pg.locator('.acts .act:not([disabled])')
        if a.count(): a.first.click()
        pg.wait_for_timeout(100)
    mp = json.loads(pg.evaluate("localStorage.getItem('%s')" % MP)); t('mp: salvata tra due duelli', mp['stage'] == 'between' and 'winner' in mp['res'], mp.get('stage'))
    pg.goto(ROOT); pg.wait_for_selector('.mcard'); pg.locator('.mpb .btn', has_text='Riprendi').click(); pg.wait_for_selector('.acts .btn')
    t('ripresa tra duelli: pulsante di prosecuzione presente', pg.locator('.acts .btn').inner_text() in ('Prossimo duello', 'Vedi l’esito'))
    # nuova partita con mp esistente → richiesta
    pg.goto(ROOT); pg.wait_for_selector('.mcard'); pg.locator('.mcard[data-m=draft]').click(); pg.wait_for_selector('#go'); pg.locator('#go').click(); pg.wait_for_selector('.ov .sheet')
    t('guardia: avviso prima di sostituire la partita salvata', 'partita in corso' in pg.locator('.ov').inner_text().lower() and pg.locator('.ov .btn', has_text='Riprendi').count() == 1)
    pg.locator('.ov .btn', has_text='Annulla').click(); t('guardia: annulla non cancella la partita', pg.evaluate("localStorage.getItem('%s')" % MP) is not None)
    pg.goto(ROOT); pg.wait_for_selector('.mcard'); pg.locator('.mpb .btn', has_text='Abbandona').click(); pg.locator('.ov .btn', has_text='Sì, abbandona').click(); pg.wait_for_timeout(100)
    t('abbandono: partita eliminata, statistiche intatte', pg.evaluate("localStorage.getItem('%s')" % MP) is None and pg.locator('.mpb').count() == 0); c.close()
    # ---------- Draft tattico: reclutamento alternato
    pg, errs, c = page(q='?m=draft'); pg.wait_for_selector('#go')
    t('draft: nessun catalogo nella configurazione', pg.locator('.pool').count() == 0 and pg.locator('.steps').count() == 0)
    pg.locator('.chips .chip', has_text='Recluta').first.click(); pg.locator('#go').click(); pg.wait_for_selector('.rmarket .pc')
    t('draft: mercato di 8 offerte, prima in scadenza', pg.locator('.rpool .pc').count() == 8 and pg.locator('.rpool .exp').count() == 1)
    t('draft: sequenza serpente a 6 scelte', pg.locator('.rseq i').count() == 6 and pg.evaluate("[...document.querySelectorAll('.rseq i')].map(e=>e.className.includes('me')?'T':'C').join('')") == 'TCCTTC')
    picks = 0
    for _ in range(40):
        pg.wait_for_function("() => (document.querySelector('.rmarket .lbl').textContent.includes('Tocca a te')||document.querySelector('.rmarket .btn'))", timeout=20000)
        if pg.locator('.rmarket .btn').count(): break
        before = pg.evaluate('__tattico.R.turn'); av = pg.locator('.rpool .pc:not([disabled])')
        if not av.count(): t('draft: sempre almeno un’offerta valida', False); break
        av.first.click(); picks += 1; pg.wait_for_timeout(60)
    t('draft: reclutamento concluso con 3+3 combattenti', pg.evaluate('__tattico.R.me.length==3&&__tattico.R.cpu.length==3') and pg.locator('.rmarket .btn').count() == 1)
    cost = pg.evaluate('(()=>{const R=__tattico.R;const c=(ids)=>ids.reduce((a,i)=>a+TvaCombat.costOf(__tattico.rec[i]),0);return [c(R.me),c(R.cpu)]})()'); t('draft: budget rispettato da entrambi (≤ 13)', max(cost) <= 13, cost)
    ids = pg.evaluate('__tattico.R.me.concat(__tattico.R.cpu)'); t('draft: nessun combattente duplicato tra le due squadre', len(set(ids)) == 6)
    mpj = json.loads(pg.evaluate("localStorage.getItem('%s')" % MP)); t('draft: stato salvato a ogni scelta', mpj['stage'] == 'recruit' and len(mpj['rec']['hist']) == 6)
    pg.locator('.rmarket .btn').click(); pg.wait_for_selector('.ord .o'); t('draft: ordine di schieramento con i reclutati', pg.locator('.ord .o').count() == 3 and pg.evaluate("localStorage.getItem('%s')" % MP) is not None)
    for i in range(3): pg.locator('.ord .o').nth(i).click()
    pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act'); t('draft: battaglia a round avviata', '1/6' in pg.locator('.cb').inner_text() and 'Draft tattico' in bodytxt(pg))
    t('draft: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # reclutamento: ripresa a metà
    pg, errs, c = page(q='?m=draft'); pg.wait_for_selector('#go'); pg.locator('#go').click(); pg.wait_for_selector('.rpool .pc:not([disabled])'); pg.locator('.rpool .pc:not([disabled])').first.click()
    pg.wait_for_function("() => (document.querySelector('.rmarket .lbl').textContent.includes('Tocca a te'))", timeout=20000); s1 = pg.evaluate('JSON.stringify(__tattico.R)')
    pg.goto(ROOT); pg.wait_for_selector('.mcard'); pg.locator('.mpb .btn', has_text='Riprendi').click(); pg.wait_for_selector('.rpool .pc'); s2 = pg.evaluate('JSON.stringify(__tattico.R)')
    t('draft: ripresa a metà reclutamento identica (mercato, budget, scelte)', s1 == s2); c.close()
    # ---------- Coppa
    pg, errs, c = page(q='?m=coppa'); pg.wait_for_selector('.pool .pc'); openf(pg); pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(60)
    for _ in range(3): pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click()
    pg.get_by_role('tab', name='Partita').click(); pg.wait_for_timeout(80)
    t('coppa: pulsante «Avvia la Coppa»', 'Avvia la Coppa' in pg.locator('#go').inner_text()); t('coppa: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # coppa con ID sconosciuti: archivio riparato senza errori
    bad_db = json.dumps({'v': 1, 'rules': 4, 'stats': {'played': 2, 'won': 1, 'lost': 1, 'draw': 0, 'streak': 0, 'best': 1, 'cups': 0, 'champ': 0, 'duels': 4, 'ko': 2, 'f': {}, 's': {}}, 'hist': [], 'last': None,
                         'cup': {'n': 1, 'res': [1], 'team': ['id-che-non-esiste', 'thor', 'hulk'], 'scn': 'asgard', 'lvl': 'agente', 'seed': 5}})
    pg, errs, c = page(init="localStorage.setItem('%s', %s)" % (KEY, json.dumps(bad_db))); pg.wait_for_selector('.mcard')
    t('archivio con ID sconosciuti: nessun errore, avviso, Coppa chiusa', not errs and 'non esistono più' in bodytxt(pg), errs[:2])
    d = json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY)); t('archivio con ID sconosciuti: statistiche conservate e originale copiato', d['stats']['played'] == 2 and d.get('cup') is None and pg.evaluate("localStorage.getItem('%s-corrupt')" % KEY) is not None, d.get('cup'))
    pg.locator('.mcard[data-m=coppa]').click(); pg.wait_for_selector('.pool .pc'); t('archivio con ID sconosciuti: la modalità Coppa si apre', pg.locator('.pool .pc').count() == 120); c.close()
    # ---------- Simulatore
    pg, errs, c = page(q='?m=sim'); pg.wait_for_selector('#simgo')
    pg.locator('.chips .chip', has_text='20').first.click(); pg.locator('.chips .chip', has_text='Recluta').nth(0).click(); pg.locator('.chips .chip', has_text='Recluta').nth(1).click()
    pg.locator('.chips .chip', has_text='4 round').click(); pg.locator('#simgo').click(); pg.wait_for_selector('.sbar', timeout=60000); pg.wait_for_function("() => (!document.querySelector('#simstop'))", timeout=90000)
    tx = pg.locator('#simout').inner_text(); t('simulatore: 20 partite, percentuali e rendimento per combattente', '20 partite' in tx.lower() and 'danni per partita' in tx.lower() and pg.locator('.tbl tr').count() >= 4, tx[:120])
    t('simulatore: nessun salvataggio di partita o di statistiche', pg.evaluate("localStorage.getItem('%s')" % MP) is None and (pg.evaluate("localStorage.getItem('%s')" % KEY) is None or json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['stats']['played'] == 0))
    pg.locator('select[data-k=a0]').select_option('thor'); pg.locator('select[data-k=a1]').select_option('thor'); pg.wait_for_timeout(100); t('simulatore: combattente ripetuto = avvio disattivato', pg.locator('#simgo').is_disabled())
    t('simulatore: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # ---------- sinergie documentate nel Dossier
    pg, errs, c = page(1180, 820, q='?m=libero'); pg.wait_for_selector('.pool .pc'); pg.locator('.psearch').fill('Hela'); pg.wait_for_timeout(100); pg.locator('.pw .dsr').first.click(); pg.wait_for_selector('.sheet')
    sx = pg.locator('.sheet').inner_text(); t('dossier: sinergia narrativa con fonte documentata (Hela–Thor)', 'legame documentato nel registro' in sx.lower() and 'Thor' in sx, sx[-300:]); c.close()
    # ---------- ritratti: ripetizione dopo richiesta fallita
    c = b.new_context(viewport={'width': 390, 'height': 844}); pg = c.new_page(); seen = {}; pg.add_init_script("localStorage.setItem('tva-dux-v1','{\"view\":\"cards\"}')")  # G1.11: vista a schede (l'elenco compatto non carica le carte)
    def rt(route):
        u = route.request.url.split('?')[0]
        if u.endswith('/iron-man.webp') and seen.get(u, 0) < 1: seen[u] = seen.get(u, 0) + 1; route.abort()
        else: route.continue_()
    pg.route('**/draft_portraits/*.webp', rt); pg.goto(ROOT + '?m=libero'); pg.wait_for_selector('.pool .pc'); pg.locator('.psearch').fill('Iron Man'); pg.wait_for_timeout(2500)
    ims = pg.evaluate("[...document.querySelectorAll('.pool img')].filter(i=>/iron-man\\.webp/.test(i.src)).map(i=>[i.complete,i.naturalWidth])"); t('ritratti: richiesta fallita → ripetuta e caricata', ims and all(x[0] and x[1] > 0 for x in ims), ims); c.close()
    # ---------- scorrimento: nessuna immagine vuota
    for nm, w, h in (('iPhone', 390, 844), ('iPad', 820, 1180)):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); pg.add_init_script("localStorage.setItem('tva-dux-v1','{\"view\":\"cards\"}')"); pg.goto(ROOT + '?m=libero'); pg.wait_for_selector('.pool .pc'); H = pg.evaluate('document.documentElement.scrollHeight'); y = 0
        while y < H: pg.evaluate('window.scrollTo(0,%d)' % y); pg.wait_for_timeout(80); y += int(h * 0.7)
        pg.wait_for_timeout(1500); bad_i = pg.evaluate("[...document.querySelectorAll('.pool img')].filter(i=>!(i.complete&&i.naturalWidth>0)).length"); t('ritratti %s: dopo lo scorrimento nessuna immagine incompleta' % nm, bad_i == 0, bad_i); c.close()
    # ---------- responsive: hub, catalogo, configurazione, reclutamento
    for nm, w, h in (('320x568', 320, 568), ('iphone', 390, 844), ('ipadV', 820, 1180), ('ipadH', 1180, 820), ('desktop', 1440, 900), ('wide', 2560, 1440)):
        for q in ('', '?m=libero', '?m=draft', '?m=sim', '?m=coppa'):
            pg, errs, c = page(w, h, q=q); pg.wait_for_timeout(250); ov = pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
            small = pg.evaluate("[...document.querySelectorAll('.mcard,.step,.btn,.chip,.psearch,.psel select')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height<30}).length")
            t('%s %s: nessun overflow, controlli ≥30px, nessun errore' % (nm, q or 'hub'), ov <= 1 and small == 0 and not errs, (ov, small, errs[:1])); c.close()
    pg, errs, c = page(320, 568, q='?m=draft'); pg.wait_for_selector('#go'); pg.locator('#go').click(); pg.wait_for_selector('.rpool .pc'); ov = pg.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth'); t('320x568: reclutamento senza overflow', ov <= 1, ov); c.close()
    b.close()
print('TOTALE', ok + bad, 'test,', ok, 'PASS,', bad, 'FAIL'); sys.exit(1 if bad else 0)
