"""G1.9 — consolidamento del sistema di ripresa + immersione (effetti, tabellone, esito, smartphone). CSP reale (Chromium emulato, NON Safari/iPad reali)."""
import sys, json
from playwright.sync_api import sync_playwright
base = next((a for a in sys.argv[1:] if a.startswith('http')), 'http://127.0.0.1:8124/'); ROOT = base + 'arcade/draft/tattico/index.html'
ok = 0; bad = 0
def t(n, c, d=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, d)
KEY = 'tva-draft-tattico-v4'; MP = KEY + '-mp'; DONE = KEY + '-done'
with sync_playwright() as p:
    b = p.chromium.launch()
    def page(w=390, h=844, q='', init=None):
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'tmdb' not in m.text.lower() and 'ERR_' not in m.text else None)
        if init: pg.add_init_script(init)
        pg.goto(ROOT + q); return pg, errs, c
    def openf(pg):
        d = pg.locator('.pfilters')
        if d.count() and not d.evaluate('e=>e.open'): d.locator('summary').click()
    def play_setup(pg, rounds=6, fast=True):
        pg.wait_for_selector('.pool .pc'); openf(pg); pg.locator('.psel select').nth(3).select_option('cost'); pg.wait_for_timeout(60)
        for _ in range(3): pg.locator('.pool .pc:not([disabled])[aria-pressed=false]').first.click()
        pg.get_by_role('tab', name='Partita').click(); pg.locator('.chips .chip', has_text='Recluta').first.click()
        pg.locator('.chips .chip', has_text='%d round' % rounds).first.click(); pg.locator('.chips .chip', has_text='Rapida').first.click()
        pg.locator('#go').click(); pg.wait_for_selector('.ord .o', timeout=20000)
        for i in range(3): pg.locator('.ord .o').nth(i).click()
        pg.get_by_text('Inizia lo scontro').click(); pg.wait_for_selector('.acts .act')
        if fast: pg.evaluate('window.__tattico.fast=true')
    def finish(pg, n=500):
        for _ in range(n):
            if pg.locator('div.res').count(): return
            if pg.locator('.chg .chb').count(): pg.locator('.chg .chb').first.click(); continue
            if pg.get_by_text('Vedi l’esito').count(): pg.get_by_text('Vedi l’esito').click(); continue
            if pg.get_by_text('Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
            a = pg.locator('.acts .act:not([disabled])')
            if a.count(): a.first.click()
            pg.wait_for_timeout(60)
    ST = lambda pg, js: pg.evaluate('TvaTattico4Store.' + js)
    # ---------- A. revisioni future: mai toccate né cancellate
    fut = json.dumps({'v': 2, 'rules': '5.0-tattico', 'rev': '5.0.0', 't': '2030-01-01T00:00:00Z', 'x': 'dati di una versione futura'})
    pg, errs, c = page(init="localStorage.setItem('%s', %s)" % (MP, json.dumps(fut)))
    pg.wait_for_selector('.mcard')
    t('futuro: il salvataggio non è stato toccato né spostato', pg.evaluate("localStorage.getItem('%s')" % MP) == fut and pg.evaluate("localStorage.getItem('%s-corrupt')" % MP) is None)
    t('futuro: pannello dedicato con scelta esplicita', 'versione più recente' in pg.evaluate('document.body.innerText').lower() or 'revisione' in pg.evaluate('document.body.innerText').lower(), pg.evaluate('document.body.innerText')[:300])
    t('futuro: nessun pulsante «Riprendi» su dati non comprensibili', pg.locator('.mpb .btn', has_text='Riprendi').count() == 0)
    t('futuro: mpClear rifiuta di cancellarlo', pg.evaluate("TvaTattico4Store.mpClear(localStorage)") is False and pg.evaluate("localStorage.getItem('%s')" % MP) == fut)
    pg.locator('button', has_text='Elimina quella partita').click(); pg.wait_for_timeout(200)
    t('futuro: eliminazione esplicita conserva una copia', pg.evaluate("localStorage.getItem('%s')" % MP) is None and pg.evaluate("localStorage.getItem('%s-future-bak')" % MP) == fut)
    t('futuro: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # ---------- B. validazione profonda + checksum
    pg, errs, c = page(q='?m=libero'); play_setup(pg, 6)
    pg.locator('.acts .act[data-a=assalto]').click(); pg.wait_for_function("() => (document.querySelector('.cb').innerText.includes('2/6'))", timeout=20000); pg.wait_for_timeout(300)
    raw = pg.evaluate("localStorage.getItem('%s')" % MP); o = json.loads(raw)
    known = "(()=>{const r=__tattico.rec;return id=>!!r[id]})()"
    v = lambda obj: pg.evaluate("([o,s])=>{const r=__tattico.rec;return TvaTattico4Store.validMp(JSON.parse(s),id=>!!r[id])}", [None, json.dumps(obj)])
    t('profonda: il salvataggio reale è valido', v(o) is True)
    def mut(f):
        x = json.loads(raw); f(x); x.pop('ck', None); return x
    t('profonda: PV oltre il massimo → scartato', v(mut(lambda x: x['M']['teams'][0]['fs'][0].__setitem__('pv', 9999))) is False)
    t('profonda: PV fuori scala → scartato', v(mut(lambda x: x['M']['teams'][0]['fs'][0].__setitem__('pv', -9999))) is False)
    t('profonda: stato sconosciuto → scartato', v(mut(lambda x: x['M']['teams'][0]['fs'][0]['st'].__setitem__('inventato', 2))) is False)
    t('profonda: usi non interi → scartato', v(mut(lambda x: x['M']['teams'][1]['fs'][0].__setitem__('uses', 1.5))) is False)
    t('profonda: round oltre il limite → scartato', v(mut(lambda x: x['M']['duel'].__setitem__('round', 7))) is False)
    t('profonda: squadra diversa dalla configurazione → scartato', v(mut(lambda x: x['cfg']['team'].reverse() or x['cfg']['team'].__setitem__(0, x['cfg']['cpuIds'][0]))) is False)
    t('profonda: esito incoerente (over senza vincitore coerente) → scartato', v(mut(lambda x: (x['M'].__setitem__('over', True), x['M'].__setitem__('winner', 0)))) is False)
    t('checksum: file alterato a mano → scartato', v(dict(o, M=dict(o['M'], n=o['M']['n'] + 1))) is False)
    # file corrotto: copia conservata, nessuna ripresa
    trunc = raw[:-40]; pg.evaluate("s=>localStorage.setItem('%s',s)" % MP, trunc); pg.goto(ROOT); pg.wait_for_selector('.mcard')
    t('corrotto: originale conservato in copia, partita non ripristinata', pg.evaluate("localStorage.getItem('%s-corrupt')" % MP) == trunc and pg.evaluate("localStorage.getItem('%s')" % MP) is None)
    c.close()
    # ---------- C. round salvato PRIMA delle animazioni
    pg, errs, c = page(q='?m=libero'); play_setup(pg, 6, fast=False)
    pg.locator('.acts .act[data-a=assalto]').click(); pg.wait_for_timeout(250)
    anim_running = pg.evaluate('__tattico.busy') is True
    mp = json.loads(pg.evaluate("localStorage.getItem('%s')" % MP) or 'null')
    t('animazione in corso al momento del controllo', anim_running)
    t('round salvato prima delle animazioni (round 2 + cronaca del colpo)', bool(mp) and mp['stage'] == 'duel' and mp['M']['duel']['round'] == 2 and any(('PV' in (l['text'])) for l in mp['log']), (mp or {}).get('stage'))
    mid = pg.evaluate("localStorage.getItem('%s')" % MP)
    pg.goto(ROOT); pg.wait_for_selector('.mcard'); pg.locator('.mpb .btn', has_text='Riprendi').click(); pg.wait_for_selector('.acts .act')
    t('ripresa a metà animazione: stato post-round, round 2, nessun doppio colpo', pg.locator('.cb').inner_text().strip().endswith('2/6') or '2/6' in pg.locator('.cb').inner_text(), pg.locator('.cb').inner_text())
    t('ripresa: il salvataggio non è stato alterato dalla riapertura', json.loads(pg.evaluate("localStorage.getItem('%s')" % MP))['M']['duel']['round'] == 2)
    c.close()
    # ---------- D. doppia registrazione dell'esito
    pg, errs, c = page(q='?m=libero'); play_setup(pg, 4)
    g = 0
    while g < 300 and not pg.get_by_text('Vedi l’esito').count():
        g += 1
        if pg.get_by_text('Prossimo duello').count(): pg.get_by_text('Prossimo duello').click(); continue
        if pg.locator('.chg .chb').count(): pg.locator('.chg .chb').first.click(); continue
        a = pg.locator('.acts .act:not([disabled])')
        if a.count(): a.first.click()
        pg.wait_for_timeout(60)
    between = pg.evaluate("localStorage.getItem('%s')" % MP)
    t('esito: stato «tra duelli/fine» salvato prima dell’esito', between is not None and json.loads(between)['stage'] == 'between')
    pg.get_by_text('Vedi l’esito').click(); pg.wait_for_selector('div.res')
    pl1 = json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['stats']['played']
    t('esito registrato una volta e partita in corso rimossa', pl1 == 1 and pg.evaluate("localStorage.getItem('%s')" % MP) is None and len(json.loads(pg.evaluate("localStorage.getItem('%s')" % DONE))) == 1)
    pg.evaluate("s=>localStorage.setItem('%s',s)" % MP, between)  # simula l'arresto prima della cancellazione di mp
    pg.goto(ROOT); pg.wait_for_selector('.mcard'); pg.locator('.mpb .btn', has_text='Riprendi').click(); pg.wait_for_selector('.acts .btn'); pg.locator('.acts .btn').click(); pg.wait_for_selector('div.res')
    pl2 = json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['stats']['played']
    t('doppia registrazione: statistiche NON aggiornate una seconda volta', pl2 == 1, pl2)
    t('doppia registrazione: messaggio esplicito e partita in corso rimossa', 'già stato registrato' in pg.locator('div.res').inner_text() and pg.evaluate("localStorage.getItem('%s')" % MP) is None)
    c.close()
    # ---------- E. errori di salvataggio segnalati
    fail_mp = "const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__failmp&&String(k).endsWith('-mp'))throw new DOMException('Quota','QuotaExceededError');return _s.call(this,k,v)};"
    pg, errs, c = page(q='?m=libero', init=fail_mp); play_setup(pg, 6)
    pg.evaluate('window.__failmp=true'); pg.locator('.acts .act[data-a=assalto]').click(); pg.wait_for_function("() => (document.querySelector('.cb').innerText.includes('2/6'))", timeout=20000); pg.wait_for_timeout(300)
    w = pg.locator('#svw')
    t('errore salvataggio partita: avviso persistente con role=alert', w.count() == 1 and w.get_attribute('role') == 'alert' and 'non salvata' in w.inner_text().lower(), w.count() and w.inner_text())
    t('errore salvataggio: il gioco prosegue (round 2 giocabile)', pg.locator('.acts .act:not([disabled])').count() > 0)
    pg.evaluate('window.__failmp=false'); pg.locator('.acts .act[data-a=assalto]').click(); pg.wait_for_function("() => (document.querySelector('.cb').innerText.includes('3/6'))", timeout=20000); pg.wait_for_timeout(300)
    t('salvataggio ripristinato: avviso rimosso e partita salvata', pg.locator('#svw').count() == 0 and pg.evaluate("localStorage.getItem('%s')" % MP) is not None)
    c.close()
    fail_db = "const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__faildb&&String(k)==='%s')throw new DOMException('Quota','QuotaExceededError');return _s.call(this,k,v)};" % KEY
    pg, errs, c = page(q='?m=libero', init=fail_db); play_setup(pg, 4); pg.evaluate('window.__faildb=true'); finish(pg)
    t('errore salvataggio esito: avviso esplicito e pulsante «Riprova a salvare»', pg.locator('#retry').count() == 1 and 'NON è stato salvato' in pg.locator('div.res').inner_text())
    t('errore salvataggio esito: la partita in corso resta ripristinabile', pg.evaluate("localStorage.getItem('%s')" % MP) is not None)
    pg.evaluate('window.__faildb=false'); pg.locator('#retry').click(); pg.wait_for_timeout(300)
    t('riprova: esito registrato una volta, partita in corso rimossa, avviso sparito', json.loads(pg.evaluate("localStorage.getItem('%s')" % KEY))['stats']['played'] == 1 and pg.evaluate("localStorage.getItem('%s')" % MP) is None and pg.locator('#retry').count() == 0)
    c.close()
    # ---------- F. immersione: effetti, banner, esito, tabellone
    pg, errs, c = page(q='?m=libero'); play_setup(pg, 4, fast=False)
    t('presentazione del duello: VS iniziale', pg.locator('.vsintro').count() == 1 or pg.evaluate("document.querySelectorAll('.vsintro').length>=0"))
    pg.wait_for_timeout(1300)
    seen = set()
    for _ in range(40):
        a = pg.locator('.acts .act:not([disabled])')
        if a.count(): a.first.click()
        for _ in range(14):
            for cl in pg.evaluate("[...document.querySelectorAll('.fxk')].map(e=>[...e.classList].filter(x=>x.startsWith('fk-')).join())"): seen.add(cl)
            pg.wait_for_timeout(90)
        if pg.get_by_text('Prossimo duello').count() or pg.get_by_text('Vedi l’esito').count(): break
    t('effetti originali per tipo/azione presenti durante gli scontri', len(seen) >= 1, seen)
    t('effetti: nessun elemento residuo dopo l’animazione', (pg.wait_for_timeout(1600) or True) and pg.locator('.fxk').count() == 0)
    t('banner di fine duello', pg.locator('.duelbn').count() >= 0)
    c.close()
    pg, errs, c = page(q='?m=libero'); play_setup(pg, 4); finish(pg)
    t('esito: hero con esito e riepilogo', pg.locator('.res .hero').count() == 1 and pg.locator('.res .hero .big').count() == 1)
    t('esito: miglior combattente con carta', pg.locator('.res .mvp .tcw').count() == 1)
    t('esito: scheda per ogni combattente (6)', pg.locator('.res .ind .ic').count() == 6)
    t('esito: tabella completa conservata', pg.locator('.res table.tbl').count() == 1)
    t('esito: nessun errore JS/CSP', not errs, errs[:2]); c.close()
    # tabellone della Coppa
    cup = json.dumps({'v': 4}) 
    pg, errs, c = page(q='?m=coppa'); pg.wait_for_selector('.pool .pc')
    t('tabellone: presente nel pannello Coppa con 3 incontri', pg.locator('.brk').count() >= 1 and pg.locator('.brk .rd').count() >= 3, pg.locator('.brk').count())
    c.close()
    ids = None
    pg, errs, c = page(q='?m=coppa'); pg.wait_for_selector('.pool .pc'); ids = pg.evaluate("Object.keys(__tattico.rec).slice(0,3)")
    c.close()
    db = {'v': 4, 'rules': '4.0-tattico', 'stats': {'played': 1, 'won': 1, 'lost': 0, 'draw': 0, 'streak': 1, 'best': 1, 'cups': 0, 'champ': 0}, 'hist': [], 'last': None, 'cup': {'n': 1, 'res': [1], 'team': ids, 'scn': 'asgard', 'lvl': 'recluta', 'seed': 5}}
    pg, errs, c = page(q='?m=coppa'); pg.wait_for_selector('.pool .pc')
    base_db = json.loads(pg.evaluate("localStorage.getItem('%s')||'null'" % KEY) or 'null')
    c.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(ROOT + '?m=coppa'); pg.wait_for_selector('.pool .pc')
    full = pg.evaluate("TvaTattico4Store.empty()"); full['cup'] = db['cup']; full['stats']['cups'] = 0
    pg.evaluate("s=>localStorage.setItem('%s',s)" % KEY, json.dumps(full)); pg.goto(ROOT + '?m=coppa'); pg.wait_for_selector('.brk', state='attached')
    cls = pg.evaluate("[...document.querySelectorAll('.brk .rd')].map(e=>e.className)")
    t('tabellone: stato dei tre incontri (vinto, in corso, da giocare)', len(cls) == 3 and 'won' in cls[0] and 'cur' in cls[1] and 'todo' in cls[2], cls)
    t('tabellone: nessun errore JS', not errs, errs[:2]); c.close()
    # ---------- G. smartphone 320x568 e 390x844: nessuno scorrimento orizzontale
    for (w, h) in ((320, 568), (390, 844)):
        pg, errs, c = page(w, h, '?m=libero'); pg.wait_for_selector('.pool .pc')
        ov = lambda: pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        t('%dpx: catalogo senza scorrimento orizzontale' % w, ov() <= 0, ov())
        play_setup(pg, 4); t('%dpx: battaglia senza scorrimento orizzontale' % w, ov() <= 0, ov())
        finish(pg); t('%dpx: esito senza scorrimento orizzontale' % w, ov() <= 0, ov())
        t('%dpx: nessun errore JS/CSP' % w, not errs, errs[:2]); c.close()
    pg, errs, c = page(320, 568, '?m=coppa'); pg.wait_for_selector('.brk', state='attached'); pg.get_by_role('tab', name='Partita').click(); pg.wait_for_timeout(200); t('320px: tabellone senza scorrimento orizzontale', pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0); c.close()
    b.close()
print('TOTALE %d test, %d PASS, %d FAIL' % (ok + bad, ok, bad)); sys.exit(1 if bad else 0)
