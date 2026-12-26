"""G1.13b.1 — regressione UI dei difetti dell'audit: ripresa del Draft al turno del giocatore, Coppa dall'hub (scenario di rotazione, RID nuovo per incontro, nessun riuso),
nessuna sostituzione silenziosa di una partita in corso, errori di scrittura e ripresa dopo il ricaricamento, archivi corrotti grandi.
CSP reale (Chromium emulato, NON Safari/iPad reali). Server: python3 -m http.server 8124 dalla radice."""
import json, sys
from playwright.sync_api import sync_playwright
URL = 'http://127.0.0.1:8124/arcade/draft/tattico/g113.html'
K = 'tva-draft-tattico-v42'; MP = K + '-mp'
res = []
def t(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n, '' if c else d)
PREF = "localStorage.setItem('tva-g112-v1','{\"tut\":1,\"fast\":true,\"lvl\":\"recluta\",\"scn\":\"asgard\",\"n\":3}')"
def page(b, init='', w=390, h=844):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.add_init_script(PREF + ';' + init); pg.goto(URL); pg.wait_for_selector('.gm'); return pg, errs, c
def ls(pg, k): return pg.evaluate("k=>localStorage.getItem(k)", k)
def lsj(pg, k):
    v = ls(pg, k); return json.loads(v) if v else None
def S(pg, expr): return pg.evaluate("()=>{const S=window.TvaG112.S;return " + expr + "}")
def pick_team(pg):
    pg.wait_for_selector('#sqp'); pg.locator('.au').first.click(); pg.wait_for_timeout(200); pg.locator('#vi').click(); pg.wait_for_selector('#go')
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
        if S(pg, "S.log.length") >= k: return True
        step(pg, i); pg.wait_for_timeout(80)
    return False
CUP1 = lambda: json.dumps({'v': 1, 'rules': '4.2', 'stats': {'played': 0, 'won': 0, 'lost': 0, 'draw': 0, 'duels': 0, 'ko': 0, 'streak': 0, 'best': 0, 'f': {}, 's': {}, 'cups': 0, 'champ': 0}, 'hist': [], 'cup': {'n': 1, 'res': [1], 'team': ['iron-man', 'hulk', 'thor'], 'scn': 'asgard', 'lvl': 'recluta', 'seed': 5}, 'last': None, 'done': []})
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---- 3) Draft: ripresa quando è il turno del giocatore ----
    pg, errs, c = page(b); pg.locator('.gm[data-gm=draft]').click(); pg.wait_for_selector('#market .dro')
    t('draft: al primo turno tocca al giocatore e il salvataggio è in fase «recruit»', 'tocca a te' in pg.locator('.drh').inner_text() and lsj(pg, MP)['stage'] == 'recruit' and lsj(pg, MP)['rec']['turn'] == 0)
    pg.reload(); pg.wait_for_selector('.gm'); pg.locator('#resume').click(); pg.wait_for_timeout(500)
    t('draft: ripresa al turno del giocatore mostra subito il mercato (schermata «draft»)', pg.locator('#market .dro').count() == 8 and S(pg, "S.screen") == 'draft', S(pg, "S.screen"))
    t('draft: ripresa al turno del giocatore: tocca a te e le offerte sono scegliibili', pg.locator('.drh').count() == 1 and 'tocca a te' in pg.locator('.drh').inner_text() and pg.locator('#market .dro:not([disabled])').count() > 0)
    if pg.locator('#market .dro:not([disabled])').count(): pg.locator('#market .dro:not([disabled])').first.click(); pg.wait_for_timeout(300)
    t('draft: dopo la scelta la partita prosegue (CPU) e viene salvata', lsj(pg, MP)['stage'] == 'recruit' and len(lsj(pg, MP)['rec']['me']) == 1)
    t('draft: nessun errore JS', not errs, errs[:3]); c.close()
    # ---- 4) Coppa dall'hub dopo la chiusura: scenario di rotazione e RID nuovo ----
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s)" % (K, json.dumps(CUP1()))); pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('.shx')
    t('coppa hub: il foglio indica incontro 2 di 3 nello scenario di rotazione (non quello di partenza)', 'Incontro 2 di 3' in pg.locator('.shx').inner_text() and 'Wakanda' in pg.locator('.shx').inner_text(), pg.locator('.shx').inner_text()[:120])
    pg.locator('.shx button:has-text("Continua la Coppa")').click(); pg.wait_for_selector('#go')
    t('coppa hub: scenario = rotazione (wakanda), non lo scenario di partenza', S(pg, "S.scn") == 'wakanda' and S(pg, "S.cupN") == 1, (S(pg, "S.scn"), S(pg, "S.cupN")))
    pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); t('coppa hub: l\'incontro 2 si gioca nello scenario di rotazione', S(pg, "S.M.scn") == 'wakanda')
    t('coppa hub: partita salvata come incontro 2 della Coppa', lsj(pg, MP)['cfg']['cupN'] == 1 and lsj(pg, MP)['gm'] == 'coppa'); c.close()
    # stessa sessione: il RID dell'incontro precedente NON viene riusato
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s)" % (K, json.dumps(CUP1()))); pg.locator('.gm[data-gm=libero]').click(); pick_team(pg); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv')
    rid0 = S(pg, "S.rid"); t('stessa sessione: prima partita (libero) registrata', finish(pg) and lsj(pg, K)['stats']['played'] == 1 and rid0 in lsj(pg, K)['done'])
    cup_before = lsj(pg, K)['cup']; t('stessa sessione: la Coppa preesistente non viene toccata dal libero', cup_before and cup_before['n'] == 1)
    pg.locator('.btn:has-text("Modalità")').click(); pg.wait_for_selector('.gm'); pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('.shx'); pg.locator('.shx button:has-text("Continua la Coppa")').click(); pg.wait_for_selector('#go')
    rid1 = S(pg, "S.rid"); t('stessa sessione: «Continua la Coppa» genera un RID NUOVO (mai quello della partita precedente)', rid1 and rid1 != rid0, (rid0, rid1))
    t('stessa sessione: stato della partita precedente non riutilizzato (registro round vuoto, seme nuovo)', S(pg, "S.log.length") == 0 and S(pg, "S.scn") == 'wakanda')
    pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); finish(pg); a = lsj(pg, K)
    t('stessa sessione: l\'incontro della Coppa viene REGISTRATO (non scartato come «doppia») e la Coppa avanza o si chiude', a['stats']['played'] == 2 and a['hist'][0]['kind'] == 'cup' and rid1 in a['done'] and (a['cup'] is None or a['cup']['n'] == 2), (a['stats'], a['cup']))
    if a['cup']:
        pg.locator('#again').click(); pg.wait_for_selector('#go'); rid2 = S(pg, "S.rid"); t('coppa: terzo incontro con RID nuovo e scenario di rotazione (quantum)', rid2 not in (rid0, rid1) and S(pg, "S.scn") == 'quantum', (rid2, S(pg, "S.scn")))
    else: t('coppa: sconfitta → Coppa chiusa una sola volta', a['stats']['cups'] == 1 and a['stats']['champ'] == 0)
    t('coppa: nessun errore JS', not errs, errs[:3]); c.close()
    # ---- 4b) incontro di Coppa a metà → dall'hub si RIPRENDE quello, non se ne apre un altro ----
    pg, errs, c = page(b); pg.locator('.gm[data-gm=coppa]').click(); pick_team(pg); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); rounds(pg, 2); pg.wait_for_timeout(300)
    mp0 = ls(pg, MP); rid = lsj(pg, MP)['cfg']['rid']; nl = len(lsj(pg, MP)['log'])
    pg.reload(); pg.wait_for_selector('.gm'); pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('.shx')
    t('coppa a metà: il foglio offre «Riprendi l\'incontro»', pg.locator('.shx button:has-text("Riprendi l’incontro")').count() == 1 and pg.locator('.shx button:has-text("Continua la Coppa")').count() == 0)
    pg.locator('.shx button:has-text("Riprendi")').click(); pg.wait_for_selector('.dock .mv')
    t('coppa a metà: ripresa con lo STESSO RID e lo stesso registro dei round', S(pg, "S.rid") == rid and S(pg, "S.log.length") == nl, (S(pg, "S.rid"), rid))
    t('coppa a metà: il salvataggio non è stato sostituito', ls(pg, MP) == mp0 or (lsj(pg, MP)['cfg']['rid'] == rid and len(lsj(pg, MP)['log']) >= nl))
    finish(pg); a = lsj(pg, K); t('coppa a metà: incontro registrato una sola volta', a['stats']['played'] == 1 and len(a['hist']) == 1 and rid in a['done']); c.close()
    # ---- 5) una Coppa/partita nuova non sostituisce in silenzio una partita in corso ----
    pg, errs, c = page(b); pg.locator('.gm[data-gm=libero]').click(); pick_team(pg); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); rounds(pg, 2); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_selector('.gm'); mp0 = ls(pg, MP); t('guardia: partita libera in corso presente dopo la chiusura', mp0 is not None and pg.locator('#resume').count() == 1)
    pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('.shx')
    t('guardia: iniziare una Coppa chiede conferma (foglio «Esiste una partita in corso»)', 'Esiste una partita in corso' in pg.locator('.shx').inner_text() and pg.locator('#sqp').count() == 0)
    pg.locator('.shx button:has-text("Chiudi")').click(); pg.wait_for_timeout(200)
    t('guardia: annullando, la partita in corso è intatta (byte per byte) e si può riprendere', ls(pg, MP) == mp0 and pg.locator('#resume').count() == 1 and ((lsj(pg, K) or {}).get('stats') or {'played': 0})['played'] == 0 and (lsj(pg, K) or {}).get('cup') is None)
    pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('.shx'); pg.locator('.shx button:has-text("Inizia la nuova")').click(); pg.wait_for_selector('#sqp')
    t('guardia: confermando, la partita precedente viene eliminata davvero e parte la nuova', ls(pg, MP) is None); c.close()
    # con una Coppa già in corso e un'altra partita salvata: «Continua la Coppa» chiede conferma
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s)" % (K, json.dumps(CUP1()))); pg.locator('.gm[data-gm=libero]').click(); pick_team(pg); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); rounds(pg, 2); pg.wait_for_timeout(300)
    pg.reload(); pg.wait_for_selector('.gm'); mp0 = ls(pg, MP); pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('.shx'); pg.locator('.shx button:has-text("Continua la Coppa")').click(); pg.wait_for_selector('.shx')
    t('guardia: «Continua la Coppa» con un\'altra partita in corso chiede conferma e non la tocca', 'Esiste una partita in corso' in pg.locator('.shx').inner_text() and ls(pg, MP) == mp0 and pg.locator('#go').count() == 0)
    pg.locator('.shx button:has-text("Chiudi")').click(); pg.locator('.gm[data-gm=coppa]').click(); pg.wait_for_selector('.shx'); pg.locator('.shx button:has-text("Nuova Coppa")').click(); pg.wait_for_selector('.shx'); pg.locator('.shx button:has-text("Abbandona e ricomincia")').click(); pg.wait_for_timeout(300)
    t('guardia: «Nuova Coppa» non cancella in silenzio la partita libera in corso (altra conferma)', ls(pg, MP) == mp0 and 'Esiste una partita in corso' in pg.locator('.shx').inner_text()); c.close()
    # ---- errori di scrittura e ripresa dopo il ricaricamento ----
    FAILK = "window.__failK=false;const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__failK&&k==='%s')throw new Error('quota');return _s.call(this,k,v)}" % K
    pg, errs, c = page(b, init=FAILK); pg.locator('.gm[data-gm=libero]').click(); pick_team(pg); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); pg.evaluate("window.__failK=true")
    t('errore di scrittura: la partita finisce', finish(pg)); t('errore di scrittura: avviso esplicito (mai silenzio)', 'non è stato possibile registrare' in pg.locator('.fin').inner_text().lower())
    t('errore di scrittura: nessuna statistica scritta, partita in corso conservata', ((lsj(pg, K) or {}).get('stats') or {'played': 0})['played'] == 0 and (lsj(pg, K) or {}).get('done', []) == [] and ls(pg, MP) is not None)
    pg.evaluate("window.__failK=false"); pg.reload(); pg.wait_for_selector('.gm'); t('ripresa dopo l\'errore: la partita conclusa è ancora riprendibile', pg.locator('#resume').count() == 1)
    pg.evaluate("window.__failK=false"); pg.locator('#resume').click(); pg.wait_for_selector('.fin', timeout=8000); a = lsj(pg, K)
    t('ripresa dopo l\'errore: ora l\'esito è registrato UNA volta, RID dentro l\'archivio, partita in corso rimossa', a and a['stats']['played'] == 1 and len(a['hist']) == 1 and len(a['done']) == 1 and ls(pg, MP) is None, a)
    pg.reload(); pg.wait_for_selector('.gm'); t('dopo un altro ricaricamento: nulla riprendibile e nulla duplicato', pg.locator('#resume').count() == 0 and lsj(pg, K)['stats']['played'] == 1); c.close()
    # ---- archivio corrotto grande: copia integrale; copia impossibile → protetto ----
    big = '{rotto' + 'x' * 219994
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s)" % (K, json.dumps(big)))
    t('corrotto 220.000: avviso e copia completa (nessun troncamento a 200.000)', 'non era leggibile' in pg.locator('.scr').inner_text() and ls(pg, K + '-corrupt') == big and len(ls(pg, K + '-corrupt')) == 220000); c.close()
    NOCOPY = "const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/-corrupt/.test(k))throw new Error('quota');return _s.call(this,k,v)}"
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s);%s" % (K, json.dumps(big), NOCOPY))
    t('corrotto senza copia possibile: avviso «protetto» e originale intatto', 'non è stato possibile conservarne una copia' in pg.locator('.scr').inner_text() and ls(pg, K) == big)
    pg.locator('.gm[data-gm=libero]').click(); pick_team(pg); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv'); finish(pg)
    t('corrotto senza copia: a fine partita l\'originale NON è stato sovrascritto e l\'esito è dichiarato non registrato', ls(pg, K) == big and 'non è stato possibile registrare' in pg.locator('.fin').inner_text().lower()); c.close()
    # ---- mpClear (audit residuo): salvataggio di partita illeggibile + copia impossibile → l'esito si registra, l'originale NON viene eliminato ----
    badmp = '{partita-rotta' + 'x' * 219986
    pg, errs, c = page(b); pg.locator('.gm[data-gm=libero]').click(); pick_team(pg); pg.locator('#go').click(); pg.wait_for_selector('.dock .mv')
    pg.evaluate("(v)=>{localStorage.setItem('%s',v);const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v2){if(/-corrupt/.test(k))throw new Error('quota');return _s.call(this,k,v2)}}" % MP, badmp)
    t('mpClear: premessa — salvataggio illeggibile in archivio, copie impossibili', ls(pg, MP) == badmp)
    t('mpClear: la partita finisce', finish(pg))
    a = lsj(pg, K)
    t('mpClear: esito registrato UNA volta (statistiche e RID nello stesso archivio)', a and a['stats']['played'] == 1 and len(a['done']) == 1, a and a.get('stats'))
    t('mpClear: il salvataggio illeggibile NON è stato eliminato (byte per byte) e nessuna copia parziale', ls(pg, MP) == badmp and ls(pg, MP + '-corrupt') is None)
    pg.evaluate("()=>{Storage.prototype.setItem=Storage.prototype.setItem}")
    c.close()
    pg, errs, c = page(b, init="localStorage.setItem('%s',%s);const _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(/-corrupt/.test(k))throw new Error('quota');return _s.call(this,k,v)}" % (MP, json.dumps(badmp)))
    t('mpClear: al ricaricamento avviso «non è stato possibile conservarne una copia» e originale intatto', 'non è stato possibile conservarne una copia' in pg.locator('.scr').inner_text() and ls(pg, MP) == badmp and pg.locator('#resume').count() == 0); c.close()
    b.close()
print('OK %d FAIL %d' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
