"""G1.13b — integrazione delle 4 modalità nell'Arena 4.2 (120 combattenti): salvataggi, ripresa, registrazione unica, Coppa, Draft, Simulatore.
CSP reale (Chromium emulato, NON Safari/iPad reali). Server: python3 -m http.server 8124 dalla radice."""
import json, sys
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8124/arcade/draft/tattico/g113.html'
K = 'tva-draft-tattico-v42'; MP = K + '-mp'; DONE = K + '-done'; V4 = 'tva-draft-tattico-v4'
res = []
def t(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else d)
PREF = "localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":true,\"lvl\":\"recluta\",\"scn\":\"asgard\",\"n\":3}')"
OVER = "document.documentElement.scrollWidth<=innerWidth+1"
def page(b, w=390, h=844, init=''):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 1000); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.add_init_script(PREF + ';' + init); pg.goto(URL); pg.wait_for_selector('.gm'); return pg, errs, c
def ls(pg, k): return pg.evaluate("k=>localStorage.getItem(k)", k)
def lsj(pg, k):
    v = ls(pg, k); return json.loads(v) if v else None
def begin_libero(pg):
    pg.locator('.gm[data-gm=libero]').click(); pg.wait_for_selector('#sqp'); pg.locator('.au').first.click(); pg.wait_for_timeout(200); pg.locator('#vi').click(); pg.wait_for_selector('#go'); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv')
def step(pg, i):
    en = pg.locator('.dock:not(.busy) .mv:not([disabled])')
    if en.count():
        en.nth(i % en.count()).click(timeout=5000)
        if pg.get_by_text('Conferma').count(): pg.get_by_text('Conferma').first.click()
    else:
        bt = pg.locator('.btn.pri:visible')
        if bt.count() and not pg.locator('.fin').count(): bt.first.click()
def finish(pg, limit=1500):
    for i in range(limit):
        if pg.locator('.fin').count(): return True
        step(pg, i); pg.wait_for_timeout(80)
    return False
def rounds(pg, k):
    for i in range(400):
        if pg.evaluate("window.TvaG112.S.log.length") >= k: return True
        step(pg, i); pg.wait_for_timeout(80)
    return False
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---- menu e archivi separati ----
    pg, errs, c = page(b, init="localStorage.setItem('tva-draft-tattico-v4','SENTINELLA-4.1');localStorage.setItem('tva-draft-career-v1','SENTINELLA-CAR')")
    t('menu: quattro modalità', pg.locator('.gm').count() == 4 and pg.locator('#stbtn').count() == 1)
    t('menu: nessun overflow a 390 px', pg.evaluate(OVER)); t('menu: nessun salvataggio all\'apertura', ls(pg, K) is None and ls(pg, MP) is None)
    # ---- libero: partita completa, registrazione unica ----
    begin_libero(pg); t('libero: partita avviata e salvata (mp)', lsj(pg, MP) is not None and lsj(pg, MP)['stage'] == 'duel')
    t('libero: finisce con la schermata finale', finish(pg))
    a = lsj(pg, K); t('libero: esito registrato una sola volta', a and a['stats']['played'] == 1 and len(a['hist']) == 1 and a['hist'][0]['kind'] == 'match', a)
    t('libero: salvataggio in corso rimosso a fine partita', ls(pg, MP) is None); done = (lsj(pg, K) or {}).get('done'); t('libero: identificativo nel registro anti-doppia (dentro l\'archivio, un solo salvataggio)', done and len(done) == 1 and ls(pg, DONE) is None)
    t('libero: archivio 4.1 e Carriera intatti', ls(pg, V4) == 'SENTINELLA-4.1' and ls(pg, 'tva-draft-career-v1') == 'SENTINELLA-CAR')
    pg.reload(); pg.wait_for_selector('.gm'); t('libero: dopo il ricaricamento nulla cambia', lsj(pg, K)['stats']['played'] == 1)
    pg.locator('#stbtn').click(); pg.wait_for_selector('.shx'); t('statistiche: foglio con partite e storico', 'Partite' in pg.locator('.shx').inner_text() and 'Ultime partite' in pg.locator('.shx').inner_text()); pg.locator('.shx button:has-text("Chiudi")').click()
    t('libero: nessun errore JS', not errs, errs[:3]); c.close()
    # ---- ripresa a metà partita ----
    pg, errs, c = page(b); begin_libero(pg); rounds(pg, 2); pg.wait_for_timeout(300)
    snap = pg.evaluate("JSON.stringify(window.TvaG112.S.M)"); mpj = lsj(pg, MP)
    t('ripresa: salvataggio coerente con lo stato in memoria', mpj and json.dumps(mpj['M'], sort_keys=True) == json.dumps(json.loads(snap), sort_keys=True))
    pg.reload(); pg.wait_for_selector('.gm'); t('ripresa: riquadro «Partita in corso» dopo la chiusura', pg.locator('#resume').count() == 1)
    pg.locator('#resume').click(); pg.wait_for_selector('.dock .mv'); back = pg.evaluate("JSON.stringify(window.TvaG112.S.M)")
    t('ripresa: stato ripristinato identico', json.dumps(json.loads(back), sort_keys=True) == json.dumps(mpj['M'], sort_keys=True))
    t('ripresa: registro dei round ripristinato', pg.evaluate("window.TvaG112.S.log.length") == len(mpj['log']))
    t('ripresa: la partita ripresa arriva alla fine', finish(pg)); a = lsj(pg, K); t('ripresa: esito registrato una sola volta', a['stats']['played'] == 1 and len(a['hist']) == 1)
    t('ripresa: nessun errore JS', not errs, errs[:3]); c.close()
    # ---- doppia registrazione: rientro su una partita già conclusa ----
    pg, errs, c = page(b); begin_libero(pg); finish(pg); first = lsj(pg, K); rid = lsj(pg, K)['done'][0]
    # ricostruisce un mp «partita conclusa» con lo stesso rid, come dopo una chiusura prima della pulizia
    mp = pg.evaluate("""()=>{const S=window.TvaG112.S;const o={gm:S.gm,stage:'duel',cfg:{scn:S.scn,lvl:S.lvl,n:S.n,rid:S.rid,cupN:0,fast:true},rng:{seed:S.seed,n:S.rn.n},sel:S.sel,foe:S.foe||S.M.teams[1].ids,M:S.M,log:S.log,t:'x',v:1,rules:'4.2'};o.ck=window.TvaTattico42Store.ck(o);return JSON.stringify(o)}""")
    pg.evaluate("([k,v])=>localStorage.setItem(k,v)", [MP, mp]); st = pg.evaluate("window.TvaG112.S.M.over"); t('doppia: la partita simulata è conclusa', st is True)
    pg.reload(); pg.wait_for_selector('.gm')
    t('doppia: il riquadro di ripresa compare', pg.locator('#resume').count() == 1)
    pg.locator('#resume').click(); pg.wait_for_selector('.fin', timeout=8000)
    after = lsj(pg, K); t('doppia: riprendere una partita già registrata non la conta di nuovo', after['stats']['played'] == first['stats']['played'] and len(after['hist']) == len(first['hist']), (first['stats'], after['stats']))
    c.close()
    # ---- Draft tattico ----
    pg, errs, c = page(b); pg.locator('.gm[data-gm=draft]').click(); pg.wait_for_selector('#market .dro')
    t('draft: otto offerte nel mercato e budget visibili', pg.locator('#market .dro').count() == 8 and 'budget 13/13' in pg.locator('.drh').inner_text())
    t('draft: salvato dal primo turno', lsj(pg, MP) and lsj(pg, MP)['stage'] == 'recruit')
    pg.locator('#market .dro:not([disabled])').first.click(); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_selector('.gm'); t('draft: ripresa del reclutamento dopo la chiusura', pg.locator('#resume').count() == 1)
    pg.locator('#resume').click(); pg.wait_for_selector('#market')
    for i in range(30):
        if pg.locator('#ordr').count(): break
        en = pg.locator('#market .dro:not([disabled])')
        if en.count(): en.first.click()
        pg.wait_for_timeout(900 if True else 0)
    t('draft: sei scelte → ordine di ingresso', pg.locator('#ordr').count() == 1, pg.locator('#app').inner_text()[:120])
    sel = pg.evaluate("window.TvaG112.S.sel"); foe = pg.evaluate("window.TvaG112.S.foe"); t('draft: due squadre da 3 senza doppioni', len(sel) == 3 and len(foe) == 3 and not set(sel) & set(foe), (sel, foe))
    cost = pg.evaluate("ids=>ids.reduce((a,i)=>a+window.TvaCombat12.costOf(window.TvaG112.REC()[i]),0)", sel); t('draft: budget rispettato', cost <= 13, cost)
    pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); t('draft: la partita parte con le squadre scelte', pg.evaluate("window.TvaG112.S.M.teams[1].ids").__eq__(foe))
    t('draft: finisce e viene registrata come Draft', finish(pg) and lsj(pg, K)['hist'][0]['kind'] == 'draft' and lsj(pg, K)['stats']['played'] == 1)
    t('draft: nessun errore JS', not errs, errs[:3]); c.close()
    # ---- Coppa ----
    pg, errs, c = page(b); pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('#sqp'); pg.locator('.au').first.click(); pg.wait_for_timeout(200); pg.locator('#vi').click(); pg.wait_for_selector('#go')
    cup = lsj(pg, K)['cup']; t('coppa: creata e salvata prima del primo incontro', cup and cup['n'] == 0 and len(cup['team']) == 3, cup)
    scn0 = pg.evaluate("window.TvaG112.S.scn"); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); t('coppa: incontro 1 nello scenario di partenza', pg.evaluate("window.TvaG112.S.M.scn") == scn0)
    finish(pg); a = lsj(pg, K); w = a['hist'][0]['w']
    if w == 1: t('coppa: vittoria → la Coppa avanza all\'incontro 2 e lo scenario ruota', a['cup'] and a['cup']['n'] == 1 and a['hist'][0]['kind'] == 'cup' and pg.locator('#again:has-text("Prossimo incontro")').count() == 1, a['cup'])
    else: t('coppa: non vittoria → Coppa chiusa senza titolo', a['cup'] is None and a['stats']['cups'] == 1 and a['stats']['champ'] == 0, a['stats'])
    t('coppa: un solo esito per incontro', a['stats']['played'] == 1 and len(a['hist']) == 1)
    if w == 1:
        pg.locator('#again').click(); pg.wait_for_selector('#go'); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); scn1 = pg.evaluate("window.TvaG112.S.M.scn")
        t('coppa: secondo incontro in uno scenario diverso', scn1 != scn0, (scn0, scn1)); pg.reload(); pg.wait_for_selector('.gm'); t('coppa: ripresa del secondo incontro dopo la chiusura', pg.locator('#resume').count() == 1)
    t('coppa: nessun errore JS', not errs, errs[:3]); c.close()
    # ---- Simulatore ----
    pg, errs, c = page(b); pg.locator('.gm[data-gm=sim]').click(); pg.wait_for_selector('#simgo'); pg.locator('.opt:has-text("50")').first.click(); pg.locator('#simgo').click(); pg.wait_for_selector('.cmp', timeout=60000)
    txt = pg.locator('.scr').inner_text(); t('simulatore: risultati con esiti e combattenti', 'Squadra A vince' in txt and 'Combattenti più efficaci' in txt)
    pcs = [float(x.replace(',', '.').replace('%', '')) for x in pg.locator('.cmp .cr b').all_inner_texts()]; t('simulatore: percentuali coerenti (somma ≈ 100)', len(pcs) == 3 and abs(sum(pcs) - 100) < 0.5, pcs)
    t('simulatore: non scrive statistiche né partita in corso', lsj(pg, MP) is None and (lsj(pg, K) is None or lsj(pg, K)['stats']['played'] == 0)); t('simulatore: nessun errore JS', not errs, errs[:3]); c.close()
    # ---- archivio futuro / corrotto / partita futura ----
    fut = json.dumps({'v': 9, 'rules': '5.0', 'stats': {}})
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s)" % (K, json.dumps(fut))); t('futuro: avviso nel menu', 'versione più recente' in pg.locator('.scr').inner_text())
    begin_libero(pg); finish(pg); t('futuro: l\'archivio non viene sovrascritto', ls(pg, K) == fut); t('futuro: la fine partita avvisa che non è registrata', 'non è stato possibile registrare' in pg.locator('.fin').inner_text().lower()); c.close()
    pg, errs, c = page(b, init="localStorage.setItem('%s','{rotto')" % K); t('corrotto: avviso e copia conservata', 'non era leggibile' in pg.locator('.scr').inner_text() and ls(pg, K + '-corrupt') == '{rotto'); c.close()
    mpf = json.dumps({'v': 2, 'rules': '4.2', 'rev': '9.0.0'})
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s)" % (MP, json.dumps(mpf))); t('partita futura: avviso, non toccata, nessun «Riprendi»', pg.locator('#resume').count() == 0 and ls(pg, MP) == mpf and 'versione più recente' in pg.locator('.scr').inner_text()); c.close()
    # ---- layout ----
    for nm, w, h in (('iPhone', 390, 844), ('iPadV', 820, 1180), ('desktop', 1440, 900)):
        pg, errs, c = page(b, w, h); ok1 = pg.evaluate(OVER); pg.locator('.gm[data-gm=draft]').click(); pg.wait_for_selector('#market .dro'); ok2 = pg.evaluate(OVER); pg.go_back() if False else None
        pg.locator('.ic').first.click(); pg.wait_for_selector('.gm'); pg.locator('.gm[data-gm=sim]').click(); pg.wait_for_selector('#simgo'); ok3 = pg.evaluate(OVER); t('layout %s: menu, draft e simulatore senza overflow' % nm, ok1 and ok2 and ok3, (ok1, ok2, ok3)); c.close()
    b.close()
print('OK %d FAIL %d' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
