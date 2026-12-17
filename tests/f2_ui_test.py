#!/usr/bin/env python3
"""Friends 3.0 F2 — test UI della chat (Chromium EMULATO, non Safari/iPad reali). Il codice REALE di friends3/net.js, chatcore.js, chat.js, ui.js gira su un SDK Firebase FINTO
(tests/f2_fake_firebase.js) con DB condiviso lato Python: due utenti = due contesti del browser. Le regole di sicurezza NON sono applicate qui (si collaudano con firebase/friends3-kit/f2).
Uso: python3 tests/f2_ui_test.py"""
import os, sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
base = os.path.dirname(URL); HERE = os.path.dirname(os.path.abspath(__file__))
FAKE = open(os.path.join(HERE, 'f2_fake_firebase.js'), encoding='utf-8').read()
PID = 'n0123456789ab'
DB = {}; FLAGS = {'applied_but_error': 0, 'delay': 0, 'down': 0}
def walk(path, create=False):
    cur = DB
    parts = [p for p in path.split('/') if p]
    for p in parts[:-1]:
        if p not in cur or not isinstance(cur[p], dict):
            if not create: return None, None
            cur[p] = {}
        cur = cur[p]
    return cur, (parts[-1] if parts else None)
def getv(path):
    if not path: return DB
    c, k = walk(path)
    return None if c is None else c.get(k)
def setv(path, v):
    c, k = walk(path, True)
    if v is None: c.pop(k, None)
    else: c[k] = v
    parts = [p for p in path.split('/') if p][:-1]               # pota i rami vuoti
    while parts:
        n = getv('/'.join(parts))
        if n == {}: setv('/'.join(parts), None); parts = parts[:-1]
        else: break
def rpc(s):
    r = json.loads(s)
    if FLAGS['down']: return json.dumps({'err': 'network-error'})
    if FLAGS['delay'] and r['op'] != 'get': time.sleep(FLAGS['delay'])
    if r['op'] == 'get': return json.dumps({'v': getv(r['path'])})
    m = r['map']
    if any('/chat/' in k for k in m) and any(v is True for v in (getv('pairs/%s/block' % PID) or {}).values()): return json.dumps({'err': 'PERMISSION_DENIED'})   # come le regole: nessuna scrittura in chat con un blocco attivo
    for k, v in m.items():                                       # simulazione della contesa sul contatore (stessa condizione delle regole)
        if k.endswith('/cnt/active'):
            base_ = k[:-len('/cnt/active')]
            cur = getv(k) or 0
            chat_keys = [x for x in m if x.startswith(base_ + '/chat/') and x.count('/') == base_.count('/') + 2]
            if chat_keys:
                creating = any(m[x] is not None for x in chat_keys)
                if (creating and v != cur + 1) or (not creating and v != cur - 1): return json.dumps({'err': 'PERMISSION_DENIED'})
    for k, v in m.items(): setv(k, v)
    if FLAGS['applied_but_error']:
        FLAGS['applied_but_error'] -= 1; return json.dumps({'err': 'network-error'})
    return json.dumps({'ok': 1})
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
def seed(n_msgs=0, base_ts=None, extra=None):
    DB.clear(); t0 = int(time.time() * 1000)
    DB['pairs'] = {PID: {'meta': {'state': 'active', 'createdBy': 'alice', 'partner': 'bob', 'rev': 1, 'createdAt': t0}, 'members': {'alice': True, 'bob': True}}}
    DB['userPairs'] = {'alice': {PID: t0}, 'bob': {PID: t0}}
    if n_msgs:
        ts0 = base_ts or (t0 - n_msgs * 60000 * 3)
        chat = {('m%05d' % i): {'from': 'alice' if i % 2 == 0 else 'bob', 'ts': ts0 + i * 60000 * 3, 't': ('Messaggio numero %d' % i) + (' città' if i == 5 else '')} for i in range(n_msgs)}
        DB['pairs'][PID]['chat'] = chat; DB['pairs'][PID]['cnt'] = {'active': n_msgs, 'last': 'm%05d' % (n_msgs - 1)}
def user(b, uid, vp, errs, scheme='dark'):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, color_scheme=scheme, service_workers='block', accept_downloads=True)
    c.expose_function('f3db', rpc); c.add_init_script('window.__uid=%s;' % json.dumps(uid)); c.add_init_script(FAKE); c.route('**/friends3/vendor/firebase/**', lambda r: r.abort())   # CA: l'SDK classico ora è locale e sovrascriverebbe l'SDK finto (prima gstatic era bloccato dal proxy)
    global PUMP; p = c.new_page(); PUMP = p; p.on('pageerror', lambda e: errs.append(uid + ': ' + str(e))); p.on('dialog', lambda d: d.dismiss())
    p.goto(base + '/index.html'); p.wait_for_timeout(2200)
    p.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); p.wait_for_timeout(500)
    p.wait_for_function("!!window.tvaF3", timeout=20000); p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); p.wait_for_timeout(1200)
    return c, p
def nav(p, sc):
    p.click('#f3Root [data-sc="%s"]' % sc, timeout=8000); p.wait_for_timeout(700)
    if sc == 'archivio' and p.locator('#f3Root [data-ar="chat"]').count():          # F3: l'Archivio si apre su «Cronologia e raccolte»; questi test riguardano la scheda Chat
        p.click('#f3Root [data-ar="chat"]'); p.wait_for_timeout(700)
def msgs(p): return p.evaluate("Array.prototype.map.call(document.querySelectorAll('#f3Root .chlist .msg:not(.pend) .tx'),e=>e.textContent)")
def dbchat(): return getv('pairs/%s/chat' % PID) or {}
def send(p, text):
    p.fill('#f3chT', text); p.click('#f3Root .chsend'); p.wait_for_timeout(900)
PUMP = None
def wait_for(fn, t=6000):
    t0 = time.time()
    while time.time() - t0 < t / 1000:
        if fn(): return True
        PUMP.wait_for_timeout(150)      # time.sleep bloccherebbe le RPC del DB finto (serve il ciclo di Playwright)
    return False

with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    # ---------------- 1. flusso base a due utenti (iPhone) ----------------
    print('== sezione 1', flush=True)
    seed(); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs)
    chk('Chat' in A.inner_text('#f3Root .nav') and A.evaluate("!!document.querySelector('#f3Root .hero2')"), 'Insieme: cruscotto di coppia e navigazione Chat presenti (F4)')
    chk(A.evaluate("document.querySelectorAll('#f3Root .nav a').length") == 5, 'nav a 5 voci')
    chk(A.evaluate("!!document.querySelector('#f3Root .nav a[data-sc=\"archivio\"]')") and A.evaluate("!document.querySelector('#f3Root .nav a[data-sc=\"squadre\"]')"), 'nessuna voce Squadre (D1)')
    nav(A, 'chat'); chk('Ancora nessun messaggio' in A.inner_text('#f3Root'), 'chat vuota: stato vuoto')
    send(A, 'Ciao Bob\nsecondo rigo'); chk(wait_for(lambda: len(dbchat()) == 1), 'invio: messaggio nel DB')
    m1 = list(dbchat())[0]; chk(getv('pairs/%s/cnt' % PID) == {'active': 1, 'last': m1}, 'contatore accoppiato all\'invio')
    wait_for(lambda: msgs(A) == ['Ciao Bob\nsecondo rigo'], 5000); chk(msgs(A) == ['Ciao Bob\nsecondo rigo'], 'messaggio visibile all\'autore (con a capo)')
    chk(A.evaluate("document.querySelector('#f3chT').value===''"), 'composer svuotato dopo l\'invio')
    chk(B.evaluate("document.querySelector('#f3Root .nav a[data-sc=\"chat\"] .nb')&&document.querySelector('#f3Root .nav a[data-sc=\"chat\"] .nb').textContent")=='1', 'Bob: contatore non letti = 1 sulla voce Chat')
    nav(B, 'notes'); chk('Nuovo messaggio' in B.inner_text('#f3Root'), 'Bob: Comunicazioni «Nuovo messaggio»')
    nav(B, 'chat'); B.wait_for_timeout(1500)
    chk(msgs(B) == ['Ciao Bob\nsecondo rigo'], 'Bob riceve il messaggio in tempo reale')
    chk(wait_for(lambda: (getv('pairs/%s/read/bob' % PID) or 0) > 0), 'Bob: conferma di lettura scritta')
    A.wait_for_timeout(500); chk('Letto' in A.inner_text('#f3Root .chlist'), 'Alice vede «Letto»')
    chk(B.evaluate("!document.querySelector('#f3Root .nav a[data-sc=\"chat\"] .nb')"), 'Bob: contatore azzerato dopo la lettura')
    # risposta + reazione + modifica + eliminazione
    B.click('#f3Root .chlist .msg.th .bub'); B.wait_for_selector('.f3dlg'); B.click('.f3dlg button:has-text("Rispondi")'); B.wait_for_timeout(300)
    chk('Risposta a' in B.inner_text('#f3Root .chbar'), 'barra «Risposta a»'); send(B, 'Ciao Alice!'); chk(wait_for(lambda: len(dbchat()) == 2), 'risposta inviata')
    m2 = [k for k in dbchat() if k != m1][0]; chk(dbchat()[m2].get('reply') == m1, 'campo reply = id del messaggio citato')
    A.wait_for_timeout(600); chk('Ciao Bob' in A.inner_text('#f3Root .chlist .msg.th .qt'), 'citazione mostrata')
    A.click('#f3Root .chlist .msg.th .bub'); A.wait_for_selector('.f3dlg'); A.click('.f3dlg .rxb:nth-child(1)'); A.wait_for_timeout(700)
    chk(getv('pairs/%s/rx/%s/alice' % (PID, m2)) == 'heart', 'reazione salvata')
    B.wait_for_timeout(500); chk('❤️' in B.inner_text('#f3Root .chlist'), 'reazione visibile al partner')
    A.click('#f3Root .chlist .msg.me .bub'); A.wait_for_selector('.f3dlg'); A.click('.f3dlg button:has-text("Modifica")'); A.wait_for_timeout(300)
    chk(A.evaluate("document.querySelector('#f3chT').value")=='Ciao Bob\nsecondo rigo', 'modifica: composer precompilato'); A.fill('#f3chT', 'Ciao Bob (corretto)'); A.click('#f3Root .chsend'); A.wait_for_timeout(1000)
    chk(dbchat()[m1]['t'] == 'Ciao Bob (corretto)' and dbchat()[m1].get('ed'), 'modifica salvata con «ed»'); B.wait_for_timeout(500); chk('Modificato' in B.inner_text('#f3Root .chlist'), '«Modificato» visibile al partner')
    A.click('#f3Root .chlist .msg.me .bub'); A.wait_for_selector('.f3dlg'); A.click('.f3dlg button:has-text("Elimina")'); A.wait_for_selector('.f3dlg'); A.click('.f3dlg button:has-text("Elimina")'); A.wait_for_timeout(900)
    chk(dbchat()[m1].get('del') is True and dbchat()[m1]['t'] == '', 'eliminazione logica (testo vuoto + del)'); B.wait_for_timeout(500); chk('Messaggio eliminato' in B.inner_text('#f3Root .chlist'), '«Messaggio eliminato» visibile al partner')
    # ricerca senza accenti
    A.fill('#f3chT', ''); A.click('#f3chSearchBtn'); A.fill('#f3chQ', 'ciao alice'); A.wait_for_timeout(400); chk('1 di 1' in A.inner_text('#f3Root .chcount'), 'ricerca: 1 risultato'); chk(A.evaluate("document.querySelectorAll('#f3Root .msg.hit').length")==1, 'risultato evidenziato')
    # ---------------- 2. offline, doppioni, contesa ----------------
    print('== sezione 2', flush=True)
    A.click('#f3Root .chsearch .ibtn[aria-label="Chiudi la ricerca"]')
    ca.set_offline(True); A.wait_for_timeout(300); send(A, 'scritto offline'); A.wait_for_timeout(500)
    chk('In attesa di connessione' in A.inner_text('#f3Root .chlist'), 'offline: stato «In attesa di connessione»'); chk(len(dbchat()) == 2, 'offline: nulla inviato al server (nessuna falsa conferma)')
    chk(A.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-chat-v1')).q.items.length")==1, 'coda persistente su localStorage')
    ca.set_offline(False); FLAGS['down'] = 1; A.reload(); A.wait_for_timeout(2500)
    A.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); A.evaluate("window.tvaF3.open()"); A.wait_for_selector('#f3Root:not([hidden]) .app'); A.wait_for_timeout(1500)
    chk(A.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-chat-v1')).q.items.length")==1, 'la coda sopravvive al ricaricamento'); chk(len(dbchat()) == 2, 'server irraggiungibile: ancora nulla di inviato'); FLAGS['down'] = 0
    FLAGS['down'] = 0; A.evaluate("window.dispatchEvent(new Event('online'))"); chk(wait_for(lambda: len(dbchat()) == 3, 15000), 'dopo il ricaricamento e la riconnessione il messaggio parte')
    A.wait_for_timeout(1500); chk(len([k for k, v in dbchat().items() if v['t'] == 'scritto offline']) == 1, 'esattamente UNA copia')
    nav(A, 'chat'); A.wait_for_timeout(600)
    FLAGS['applied_but_error'] = 1; send(A, 'esito incerto'); A.wait_for_timeout(2500); A.evaluate("window.dispatchEvent(new Event('online'))"); A.wait_for_timeout(5000)
    FLAGS['applied_but_error'] = 0
    chk(len([k for k, v in dbchat().items() if v['t'] == 'esito incerto']) == 1, 'scrittura applicata ma senza conferma: nessun doppione al nuovo tentativo')
    chk(getv('pairs/%s/cnt/active' % PID) == len(dbchat()), 'contatore coerente con i messaggi (%s)' % getv('pairs/%s/cnt/active' % PID))
    FLAGS['delay'] = 0.25; A.fill('#f3chT', 'A contemporanea')
    B.fill('#f3chT', 'B contemporanea'); A.click('#f3Root .chsend'); B.click('#f3Root .chsend'); A.wait_for_timeout(5000); FLAGS['delay'] = 0
    texts = [v['t'] for v in dbchat().values()]; chk('A contemporanea' in texts and 'B contemporanea' in texts, 'invii simultanei: nessun messaggio perso')
    chk(getv('pairs/%s/cnt/active' % PID) == len(dbchat()), 'contatore coerente dopo la contesa')
    # ---------------- 3. blocco: nessun accesso, coda svuotata ----------------
    print('== sezione 3', flush=True)
    ca.set_offline(True); send(A, 'in coda prima del blocco'); setv('pairs/%s/block/bob' % PID, True); ca.set_offline(False); A.evaluate("window.dispatchEvent(new Event('online'))"); A.wait_for_timeout(2500)
    chk('Serve un legame attivo' in A.inner_text('#f3Root'), 'blocco: la chat non è più accessibile')
    chk(A.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-chat-v1')).q.items.length")==0, 'blocco: coda di invio ripulita')
    chk(not any(v['t'] == 'in coda prima del blocco' for v in dbchat().values()), 'blocco: nessun invio dopo la revoca')
    nav(A, 'notes'); chk('bloccato' in A.inner_text('#f3Root').lower() or 'blocco' in A.inner_text('#f3Root').lower(), 'blocco: avviso nelle Comunicazioni')
    setv('pairs/%s/block' % PID, None); ca.close(); cb.close()
    # ---------------- 4. paginazione, separatori, ricerca nella cronologia ----------------
    print('== sezione 4', flush=True)
    seed(130); ca, A = user(b, 'alice', (390, 844), errs); nav(A, 'chat'); A.wait_for_timeout(1500)
    n0 = len(msgs(A)); chk(n0 == 40, 'caricamento iniziale: 40 messaggi (%s)' % n0)
    chk(A.evaluate("document.querySelectorAll('#f3Root .chday').length")>=1, 'separatori di data')
    A.evaluate("document.querySelector('#f3Root .chlist').scrollTop=600"); A.wait_for_timeout(300); A.evaluate("document.querySelector('#f3Root .chlist').scrollTop=0"); A.wait_for_timeout(1800); chk(len(msgs(A)) >= 80, 'scorrendo in alto si caricano i precedenti (%s)' % len(msgs(A)))
    A.click('#f3chSearchBtn'); A.fill('#f3chQ', 'citta'); A.wait_for_timeout(500); chk('Cerca in tutta la cronologia' in A.inner_text('#f3Root .chsearch'), 'ricerca: offerta di cercare nella cronologia completa')
    A.click('#f3Root .chsearch button:has-text("Cerca in tutta")'); A.wait_for_timeout(2500); chk('1 di 1' in A.inner_text('#f3Root .chcount'), 'ricerca in tutta la cronologia, senza accenti (città)')
    ca.close()
    # ---------------- 5. archiviazione ----------------
    print('== sezione 5', flush=True)
    seed(600); ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs); nav(A, 'archivio'); A.wait_for_timeout(1200)
    chk('600 di 20.000' in A.inner_text('#f3Root'), 'Archivio: capienza 600 / 20.000')
    A.click('#f3Root button:has-text("Avvia l’archiviazione")'); A.wait_for_selector('.f3dlg', timeout=10000)
    with A.expect_download() as dlw: A.click('.f3dlg button:has-text("Scarica il file e proponi")')
    dl = dlw.value; exp = json.load(open(dl.path(), encoding='utf-8')); A.wait_for_timeout(1500)
    chk(exp['format'] == 'tva-friends3-chat-archive' and exp['n'] == 400 and len(exp['messages']) == 400, 'file esportato: 400 messaggi + impronta (%s)' % exp['n'])
    P = getv('pairs/%s/archive/pending' % PID); chk(P and P['hash'] == exp['hash'] and P['n'] == 400 and P['removed'] == 0 and P['ack']['alice'] == P['hash'], 'proposta con impronta e conferma del proponente')
    chk(len(dbchat()) == 600, 'nessun messaggio rimosso prima della conferma di Bob')
    A.click('#f3Root button:has-text("Annulla la proposta")') if False else None
    nav(B, 'archivio'); B.wait_for_timeout(1500); chk('Verifica e conferma' in B.inner_text('#f3Root'), 'Bob vede la proposta'); nav(B, 'notes'); chk('Archiviazione da confermare' in B.inner_text('#f3Root'), 'Bob: avviso di archiviazione da confermare'); nav(B, 'archivio')
    chk(wait_for(lambda: bool(B.query_selector('#f3Root button:has-text("Verifica e conferma")')), 3000), 'pulsante conferma presente')
    # manomissione: un messaggio nell'intervallo cambia DOPO l'impronta -> Bob NON deve poterla confermare
    first = sorted(dbchat().items(), key=lambda kv: kv[1]['ts'])[0][0]; orig = dbchat()[first]['t']; setv('pairs/%s/chat/%s/t' % (PID, first), 'MODIFICATO DOPO'); 
    B.click('#f3Root button:has-text("Verifica e conferma")'); B.wait_for_timeout(2500)
    chk('NON coincide' in B.inner_text('#f3Root'), 'Bob: impronta non coincidente rifiutata'); chk(not (getv('pairs/%s/archive/pending/ack' % PID) or {}).get('bob'), 'nessuna conferma di Bob con impronta errata')
    setv('pairs/%s/chat/%s/t' % (PID, first), orig)
    B.click('#f3Root button:has-text("Verifica e conferma")'); B.wait_for_selector('.f3dlg', timeout=8000)
    with B.expect_download() as d2: B.click('.f3dlg button:has-text("Scarica il file e conferma")')
    B.wait_for_timeout(1500); chk((getv('pairs/%s/archive/pending/ack' % PID) or {}).get('bob') == P['hash'], 'Bob conferma con l\'impronta corretta')
    nav(A, 'archivio'); A.wait_for_timeout(1500); A.click('#f3Root button:has-text("Esegui la rimozione")')
    chk(wait_for(lambda: getv('pairs/%s/archive/pending' % PID) is None, 90000), 'archiviazione completata e proposta chiusa')
    ch = dbchat(); chk(len(ch) == 200, 'restano 200 messaggi recenti (%s)' % len(ch)); chk(getv('pairs/%s/cnt/active' % PID) == 200, 'contatore active = 200'); chk(first not in ch, 'messaggio archiviato rimosso')
    snap = A.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-bk-v1'))"); chk(len(snap['ar']) == 1 and snap['ar'][0]['n'] == 400 and snap['ar'][0]['h'] == P['hash'], 'copia dell\'archivio nel backup locale (D10)')
    chk(set(snap.keys()) == {'v', 'th', 'nt', 'ar'}, 'chiave backup: solo tema, comunicazioni, archivi')
    A.wait_for_timeout(500); chk('400 messaggi' in A.inner_text('#f3Root'), 'Archivio: elenco archivi salvati')
    A.click('#f3Root .arow button:has-text("Leggi")'); A.wait_for_selector('.f3dlg'); chk('Messaggio numero 0' in A.inner_text('.f3dlg'), 'lettura dell\'archivio salvato'); A.keyboard.press('Escape')
    ca.close(); cb.close()
    # ---------------- 6. layout iPhone / iPad ----------------
    print('== sezione 6', flush=True)
    for name, vp in (('iPhone', (390, 844)), ('iPhone piccolo', (320, 568)), ('iPad verticale', (820, 1180)), ('iPad orizzontale', (1180, 820))):
        seed(60); ca, A = user(b, 'alice', vp, errs); nav(A, 'chat'); A.wait_for_timeout(1200)
        g = A.evaluate("""()=>{var r=function(s){var e=document.querySelector(s);return e?e.getBoundingClientRect():null};var c=r('#f3Root .chcomp'),l=r('#f3Root .chlist'),n=r('#f3Root .nav'),f=r('#mmFab'),s=r('#f3Root .chsend');
          return {c:c&&[c.top,c.bottom,c.left,c.right],l:l&&[l.top,l.bottom],n:n&&[n.top,n.bottom,n.left,n.right],f:f&&[f.top,f.bottom,f.left,f.right],s:s&&[s.top,s.bottom,s.left,s.right],iw:innerWidth,ih:innerHeight,sw:document.documentElement.scrollWidth,side:!!document.querySelector('#f3Root .chside')&&getComputedStyle(document.querySelector('#f3Root .chside')).display!=='none',rs:document.querySelector('#f3Root').scrollHeight-document.querySelector('#f3Root').clientHeight}}""")
        chk(g['sw'] <= g['iw'] + 1, name + ': nessuno scorrimento orizzontale'); chk(g['c'] and g['c'][1] <= g['ih'] + 1, name + ': composer dentro lo schermo (%s)' % (g['c'],))
        chk(g['n'] is None or g['c'][1] <= g['n'][0] + 2 or g['n'][3] <= g['c'][2] + 2 or g['n'][1] <= g['c'][0] + 2, name + ': composer non coperto dalla barra di navigazione')
        chk(g['rs'] <= 2, name + ': la pagina non scorre (la chat riempie lo schermo) (%s)' % g['rs'])
        if g['f'] and g['s']:
            ix = min(g['s'][3], g['f'][3]) - max(g['s'][2], g['f'][2]); iy = min(g['s'][1], g['f'][1]) - max(g['s'][0], g['f'][0]); chk(not (ix > 0 and iy > 0), name + ': pulsante Invia non sovrapposto alla linguetta Miss Minutes')
        chk(g['side'] == (name == 'iPad orizzontale'), name + ': pannello laterale solo su iPad orizzontale (%s)' % g['side'])
        # tastiera virtuale simulata: visualViewport ridotto -> la barra si nasconde, il composer resta visibile
        A.focus('#f3chT'); A.wait_for_timeout(500); chk(A.evaluate("document.querySelector('#f3Root').getAttribute('data-ck')")=='1', name + ': focus sul composer = modalità tastiera')
        cc = A.evaluate("(function(){var c=document.querySelector('#f3Root .chcomp').getBoundingClientRect();return [c.top,c.bottom,innerHeight]})()"); chk(cc[1] <= cc[2] + 1, name + ': composer visibile con tastiera')
        A.screenshot(path='/tmp/f2_chat_%s.png' % name.replace(' ', '_'))
        for sc in ('notes', 'archivio', 'insieme'):
            A.evaluate("document.activeElement&&document.activeElement.blur()"); nav(A, sc); chk(A.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), name + ': %s senza scorrimento orizzontale' % sc)
        ca.close()
    chk(not errs, 'nessun errore JS di pagina: %s' % errs[:3])
    b.close()
print('F2 UI: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
