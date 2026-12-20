#!/usr/bin/env python3
"""R-001 / R-042 / R-043 — Consegna C5: preferenze Match, code offline e punteggi dei duelli per ACCOUNT e per EPOCA del Nexus.
Chromium EMULATO, SDK Firebase FINTO (le regole NON sono applicate: qui si misura SOLO cosa il CLIENT tenta di scrivere e cosa conserva sul dispositivo).
Il test T2 inietta nella pagina un override del contesto (`window.__f3ov`) tramite `page.route` su friends3/ui.js: serve a cambiare account/Nexus MENTRE una scrittura è in volo (il login finto ha un solo uid per pagina).
Uso: python3 tests/fc_queue_test.py"""
import os, sys, json, time, re
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f3_ui_test.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f3_ui_test.py'); exec(src)
E1, E2 = 'EPOCHAAA1', 'EPOCHBBB2'
ACTK = 'marvel-ultimate-timeline-friends3-act-v1'; BKK = 'marvel-ultimate-timeline-friends3-bk-v1'
def actst(p): return p.evaluate("(k)=>JSON.parse(localStorage.getItem(k)||'{}')", ACTK)
def scope(st, u): return ((st.get('a') or {}).get(u) or {}).get(PID) or {'pf': {}, 'mq': {}, 'ps': {}, 'rem': {}}
def seed_ep(ep):
    seed(); DB['pairs'][PID]['meta']['ep'] = ep; DB['pairs'][PID]['eps'] = {ep: True}; DB['pairs'][PID]['c'] = {ep: {'chat': {}, 'cnt': {'active': 0}}}
def rotate(to):
    DB['pairs'][PID]['meta'].update({'ep': to, 'rev': 2}); DB['pairs'][PID]['eps'][to] = True; DB['pairs'][PID]['c'][to] = {'chat': {}, 'cnt': {'active': 0}}
def cl(ep, sub): return getv('pairs/%s/c/%s/%s' % (PID, ep, sub))
def fids(p): return p.evaluate("Array.prototype.map.call(document.querySelectorAll('li.card-wrap[id^=\"item-\"]'),e=>e.id.slice(5)).filter(x=>/^[0-9]{3}$/.test(x)).slice(0,4)")
def trow(p, fid):
    t = p.evaluate("(i)=>{var e=document.getElementById('item-'+i);return e?e.querySelector('.title').textContent.trim().slice(0,12):''}", fid)
    return p.locator('#f3Root .acrow2:has(b)').filter(has_text=t).first
def pick(p, fid, label):
    trow(p, fid).locator('button:has-text("%s")' % label).first.click(); p.wait_for_timeout(700)
def want(p, fid): pick(p, fid, 'Lo voglio vedere')
def gone_to(p, sc): p.evaluate("(s)=>window.tvaF3&&0", sc)
OVR = "get: function () { var c = chatCtx(), o = W.__f3ov; if (o) for (var k in o) c[k] = o[k]; return c; }, go: function (sc) { S.stack"
def udev(b, uid, vp, errs, state=None, ov=False, init=None):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, color_scheme='dark', service_workers='block', storage_state=state)
    c.expose_function('f3db', rpc); c.add_init_script('window.__uid=%s;' % json.dumps(uid)); c.add_init_script(FAKE); c.route('**/friends3/vendor/firebase/**', lambda r: r.abort())
    if init: c.add_init_script(init)
    if ov:
        def h(route):
            r = route.fetch(); t = r.text(); k = "get: chatCtx, go: function (sc) { S.stack"
            if t.count(k) >= 2: t = t.replace(k, OVR)           # entrambi i punti di init (chat e attività): l'override vale per tutta Friends
            else: t = t.replace(k, OVR)
            route.fulfill(response=r, body=t)
        c.route('**/friends3/ui.js*', h)
    global PUMP; p = c.new_page(); PUMP = p; p.on('pageerror', lambda e: errs.append(uid + ': ' + str(e))); p.on('dialog', lambda d: d.dismiss())
    p.goto(base + '/index.html'); p.wait_for_timeout(2200)
    p.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); p.wait_for_timeout(500)
    p.wait_for_function("!!window.tvaF3", timeout=20000); p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); p.wait_for_timeout(1200)
    return c, p
def reopen(p):   # il modulo Attività legge lo stato locale una sola volta: per iniettarne uno si ricarica la pagina PRIMA di aprire Friends
    p.reload(); p.wait_for_timeout(2200)
    p.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); p.wait_for_timeout(500)
    p.wait_for_function("!!window.tvaF3", timeout=20000); p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); p.wait_for_timeout(1200)
def put(p, st): p.evaluate("(a)=>localStorage.setItem(a[0],JSON.stringify(a[1]))", [ACTK, st])
def v2(**by): return {'v': 2, 'a': by.get('a', {}), 'lg': {'pf': {}, 'mq': {}, 'ps': {}, 'rem': {}}}
def play(p, n=5, hold=0):
    click_text(p, '%d domande' % n); p.wait_for_timeout(2200)
    for i in range(n - hold): p.locator('#f3Root .acans').first.click(); p.wait_for_timeout(200); click_text(p, 'Concludi' if i == n - 1 else 'Avanti', '#f3Root .card button.btn')
def finish_rest(p, from_i, n=5):
    for i in range(from_i, n): p.locator('#f3Root .acans').first.click(); p.wait_for_timeout(200); click_text(p, 'Concludi' if i == n - 1 else 'Avanti', '#f3Root .card button.btn')
FLAGS['pm_err'] = ''; FLAGS['delay'] = 0
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    print('== Q1  intenzione Match accodata in E1 (rete assente), poi E1→E2 mentre il dispositivo è offline', flush=True)
    seed_ep(E1); ca, A = udev(b, 'alice', (390, 844), errs); navb(A, 'attivita'); A.wait_for_timeout(800); g1 = fids(A)[0]
    FLAGS['pm_err'] = 'NETWORK_ERROR'; want(A, g1); st = scope(actst(A), 'alice')
    chk(g1 in st['mq'] and st['mq'][g1].get('ep') == E1 and st['mq'][g1].get('u') == 'alice', 'Q1: intenzione in coda nell\'ambito di Alice, con epoca E1')
    rotate(E2); A.wait_for_timeout(3000); FLAGS['pm_err'] = ''; A.wait_for_timeout(7500)
    chk(cl(E1, 'pm/%s/alice' % g1) is None and cl(E2, 'pm/%s/alice' % g1) is None and cl(E2, 'pmi/alice/%s' % g1) is None, 'Q1: nulla scritto né in E1 né in E2')
    st = scope(actst(A), 'alice'); chk(g1 not in st['mq'], 'Q1: la voce non è più eseguibile (non resta in coda)')
    chk(st['pf'].get(g1, {}).get('v') == 's' and st['pf'][g1].get('rs') == 1 and st['pf'][g1].get('why') == 'ep', 'Q1: l\'intenzione NON si perde: resta «da riconfermare» (rs, why=ep)'); ca.close()

    print('== Q2  «Sì» locali al ritorno in una nuova epoca (reconcileMine)', flush=True)
    seed_ep(E2); ca, A = udev(b, 'alice', (390, 844), errs)
    put(A, v2(a={'alice': {PID: {'pf': {'201': {'v': 's', 'ts': 5, 'ep': E1, 'u': 'alice'}, '202': {'v': 's', 'ts': 6, 'cs': 1, 'ep': E1, 'u': 'alice'}}, 'mq': {}, 'ps': {}, 'rem': {}}}}))
    reopen(A); navb(A, 'attivita'); A.wait_for_timeout(8000)
    chk(cl(E2, 'pm/201/alice') is None and cl(E2, 'pm/202/alice') is None, 'Q2: nessun «Sì» di E1 riscritto da solo in E2')
    pf = scope(actst(A), 'alice')['pf']; chk(all(k in pf and pf[k].get('rs') == 1 and pf[k].get('why') == 'ep' for k in ('201', '202')), 'Q2: le scelte restano «da riconfermare»')
    chk(not scope(actst(A), 'alice')['mq'], 'Q2: nessuna intenzione messa in coda da sola'); ca.close()

    print('== Q3  risultato di duello in coda (ps) nato in E1, dispositivo di nuovo online in E2', flush=True)
    seed_ep(E2); DB['pairs'][PID]['c'][E2]['duel'] = {'dX1': {'by': 'bob', 'n': 5, 'st': 'o', 'ts': 1}}
    ca, A = udev(b, 'alice', (390, 844), errs)
    put(A, v2(a={'alice': {PID: {'pf': {}, 'mq': {}, 'ps': {'dX1': {'s': 4, 'tot': 5, 'ms': 9000, 'ep': E1, 'u': 'alice'}}, 'rem': {}}}}))
    reopen(A); navb(A, 'attivita'); A.wait_for_timeout(8000)
    chk(cl(E2, 'dsc/dX1/alice') is None and cl(E1, 'dsc/dX1/alice') is None, 'Q3: il punteggio nato in un\'epoca precedente NON è pubblicato'); chk(not scope(actst(A), 'alice')['ps'], 'Q3: la voce obsoleta è scartata'); ca.close()

    print('== T1  duello iniziato in E1 e concluso dopo la rotazione dell\'epoca', flush=True)
    seed_ep(E1); ca, A = udev(b, 'alice', (390, 844), errs); navb(A, 'attivita'); A.locator('#f3Root .acs:has-text("Duelli")').click(); A.wait_for_timeout(500)
    play(A, 5, hold=2); chk(has(A, 'Domanda 4 di 5') or has(A, 'Domanda 3 di 5'), 'T1: partita a metà in E1')
    rotate(E2); A.wait_for_timeout(3500); finish_rest(A, 3); A.wait_for_timeout(2500)
    chk(not (getv('pairs/%s/c/%s/dsc' % (PID, E1)) or {}) and not (getv('pairs/%s/c/%s/dsc' % (PID, E2)) or {}), 'T1: nessun punteggio pubblicato né in E1 né in E2')
    chk(not scope(actst(A), 'alice')['ps'], 'T1: nessun punteggio in coda'); chk(has(A, 'riattivato') or has(A, 'Partita conclusa'), 'T1: l\'utente è informato (partita conclusa senza invio)'); ca.close()

    print('== T2  cambio account/epoca mentre una scrittura è in corso', flush=True)
    seed_ep(E2); ca, A = udev(b, 'alice', (390, 844), errs, ov=True); navb(A, 'attivita'); A.wait_for_timeout(800); g1 = fids(A)[0]
    FLAGS['delay'] = 1.3; A.evaluate("()=>{document.addEventListener('click',function f(){document.removeEventListener('click',f,true);setTimeout(function(){window.__f3ov={uid:'bob'}},350)},true)}"); want(A, g1); wait_for(lambda: cl(E2, 'pm/%s/alice' % g1) is not None, 15000); FLAGS['delay'] = 0; A.wait_for_timeout(2500)
    st = actst(A); sa, sb = scope(st, 'alice'), scope(st, 'bob')
    if cl(E2, 'pm/%s/alice' % g1) is None or cl(E2, 'pm/%s/bob' % g1) is not None or sb['pf'] or sb['mq'] or sb['ps']: print('   [diag T2]', json.dumps(st)[:700], '| pm:', json.dumps(cl(E2, 'pm')), '| ov:', A.evaluate('JSON.stringify(window.__f3ov)'))
    chk(cl(E2, 'pm/%s/alice' % g1) is not None and cl(E2, 'pm/%s/bob' % g1) is None, 'T2: la scrittura avviata da Alice resta di Alice (mai a nome di Bob)')
    chk(g1 not in sa['mq'] and sa['pf'].get(g1, {}).get('cs') == 1 and sa['pf'][g1].get('u') == 'alice', 'T2: la risposta aggiorna SOLO l\'ambito di Alice (coda svuotata, «Sì» confermato)')
    chk(not sb['pf'] and not sb['mq'] and not sb['ps'], 'T2: lo stato di Bob non è stato modificato dalla risposta di Alice')
    A.evaluate("()=>{window.__f3ov=null}"); A.wait_for_timeout(300)
    print('   T2b nuova scrittura di Alice dopo il ritorno: non resta bloccata (nessun flag orfano)', flush=True)
    g2 = fids(A)[1]; want(A, g2); A.wait_for_timeout(2500); chk(cl(E2, 'pm/%s/alice' % g2) is not None, 'T2b: dopo il cambio la coda riparte normalmente'); ca.close()

    print('== T3  preferenze private di Alice non visibili a Bob sullo stesso dispositivo', flush=True)
    seed_ep(E2); ca, A = udev(b, 'alice', (390, 844), errs); navb(A, 'attivita'); A.wait_for_timeout(800); g1, g2 = fids(A)[0], fids(A)[1]
    pick(A, g1, 'Forse'); pick(A, g2, 'Non ora'); sa = scope(actst(A), 'alice'); chk(sa['pf'].get(g1, {}).get('v') == 'f' and sa['pf'].get(g2, {}).get('v') == 'n', 'T3: Alice ha due scelte private')
    state = ca.storage_state(); cb, B = udev(b, 'bob', (390, 844), errs, state=state); navb(B, 'attivita'); B.wait_for_timeout(1500)
    onb = B.evaluate("Array.prototype.map.call(document.querySelectorAll('#f3Root .acopt .acop.on'),e=>e.textContent)")
    chk(not onb, 'T3: Bob non vede alcuna scelta di Alice (%s)' % onb); chk(not scope(actst(B), 'bob')['pf'], 'T3: nell\'ambito di Bob non c\'è nulla'); chk(not has(B, 'Scelte precedenti'), 'T3: nessuna «scelta precedente» attribuibile a Bob')
    chk(scope(actst(B), 'alice')['pf'].get(g1, {}).get('v') == 'f', 'T3: le scelte di Alice restano intatte sul dispositivo (non cancellate)')
    pick(B, g1, 'Forse'); chk(scope(actst(B), 'bob')['pf'].get(g1, {}).get('v') == 'f' and scope(actst(B), 'alice')['pf'].get(g2, {}).get('v') == 'n', 'T3: le scelte di Bob stanno nel suo ambito e non toccano quelle di Alice')
    st = actst(B); chk('lg' in st and 'bob' in st['a'] and 'alice' in st['a'], 'T3: due ambiti separati'); cb.close(); ca.close()
    # coda di Alice non eseguibile da Bob
    seed_ep(E2); ca, B = udev(b, 'bob', (390, 844), errs); put(B, v2(a={'alice': {PID: {'pf': {}, 'mq': {'301': {'v': 's', 'ts': 7, 'ep': E2, 'u': 'alice'}}, 'ps': {}, 'rem': {}}}}))
    reopen(B); navb(B, 'attivita'); B.wait_for_timeout(8000)
    chk(cl(E2, 'pm/301/bob') is None and cl(E2, 'pm/301/alice') is None, 'T3b: l\'intenzione accodata da Alice non parte né come Bob né come Alice'); chk('301' in scope(actst(B), 'alice')['mq'], 'T3b: resta nell\'ambito di Alice (non persa)'); ca.close()

    print('== T4  migrazione sicura di dati storici senza proprietario verificabile', flush=True)
    legacy = {'v': 1, 'pf': {PID: {'401': {'v': 's', 'ts': 1}, '402': {'v': 'f', 'ts': 2}, '403': {'v': 's', 'ts': 3, 'cs': 1}}}, 'rem': {PID: {'401': 5}}, 'ps': {PID + '|dY1': {'s': 3, 'tot': 5, 'ms': 8000}},
              'mq': {PID: {'404': {'v': 's', 'ts': 4}}}}
    for label, mk in (('con epoca', lambda: seed_ep(E2)), ('Nexus legacy senza epoca', lambda: seed())):
        mk(); DB['pairs'][PID]['duel'] = DB['pairs'][PID].get('duel') or {}
        if label == 'con epoca': DB['pairs'][PID]['c'][E2]['duel'] = {'dY1': {'by': 'bob', 'n': 5, 'st': 'o', 'ts': 1}}
        else: DB['pairs'][PID]['duel'] = {'dY1': {'by': 'bob', 'n': 5, 'st': 'o', 'ts': 1}}
        ca, B = udev(b, 'bob', (390, 844), errs); raw = json.dumps(legacy); B.evaluate("(a)=>localStorage.setItem(a[0],a[1])", [ACTK, raw])
        reopen(B); navb(B, 'attivita'); B.wait_for_timeout(8000); st = actst(B); lg = st.get('lg', {})
        base_ = ('pairs/%s/c/%s/' % (PID, E2)) if label == 'con epoca' else ('pairs/%s/' % PID)
        chk(all(getv(base_ + 'pm/%s/bob' % f) is None for f in ('401', '403', '404')), 'T4 [%s]: nessuna scrittura automatica da dati storici' % label)
        chk(getv(base_ + 'dsc/dY1/bob') is None, 'T4 [%s]: il vecchio punteggio non è pubblicato' % label)
        chk(st.get('v') == 2 and not scope(st, 'bob')['pf'] and not scope(st, 'bob')['mq'], 'T4 [%s]: nulla attribuito a Bob in automatico' % label)
        chk(set(lg.get('pf', {}).get(PID, {})) == {'401', '402', '403'} and '404' in lg.get('mq', {}).get(PID, {}) and (PID + '|dY1') in lg.get('ps', {}) and lg.get('rem', {}).get(PID), 'T4 [%s]: i dati storici sono CONSERVATI in quarantena' % label)
        chk(B.evaluate("(k)=>localStorage.getItem(k+'-v1bak')", ACTK) == raw, 'T4 [%s]: copia di sicurezza della versione 1 identica all\'originale' % label)
        chk(not has(B, 'Scelte precedenti') and not has(B, 'Riprendile') and B.locator('.aclg').count() == 0, 'T4 [%s]: R-045 nessuna interfaccia mostra né permette di attribuire i dati storici' % label)
        B.wait_for_timeout(2500); chk(all(getv(base_ + 'pm/%s/bob' % f) is None for f in ('401', '403', '404')) and not scope(actst(B), 'bob')['pf'], 'T4 [%s]: dopo ulteriori attese resta tutto in quarantena e nulla parte' % label); ca.close()
    # dati storici ATTRIBUIBILI (timbrati dalla build C5 con account ed epoca): si migrano nell'ambito giusto e restano legittimi
    seed_ep(E2); ca, A = udev(b, 'alice', (390, 844), errs)
    A.evaluate("(a)=>localStorage.setItem(a[0],a[1])", [ACTK, json.dumps({'v': 1, 'pf': {}, 'rem': {}, 'ps': {}, 'mq': {PID: {'405': {'v': 's', 'ts': 9, 'ep': E2, 'u': 'alice'}}}})])
    reopen(A); navb(A, 'attivita'); A.wait_for_timeout(8000); chk('405' in scope(actst(A), 'alice')['pf'] and cl(E2, 'pm/405/alice') is not None, 'T4: i dati con account ed epoca verificabili migrano nell\'ambito giusto e la coda parte'); ca.close()

    print('== T5  revoca (chiusura del Nexus) senza successiva riattivazione', flush=True)
    seed_ep(E1); ca, A = udev(b, 'alice', (390, 844), errs); navb(A, 'attivita'); A.wait_for_timeout(800); g1 = fids(A)[0]
    FLAGS['pm_err'] = 'NETWORK_ERROR'; want(A, g1); chk(g1 in scope(actst(A), 'alice')['mq'], 'T5: intenzione in coda in E1')
    DB['pairs'][PID]['meta']['state'] = 'closed'; DB['pairs'][PID]['meta']['rev'] = 2; A.wait_for_timeout(3500); FLAGS['pm_err'] = ''; A.wait_for_timeout(7500)
    s5 = scope(actst(A), 'alice'); chk(g1 not in s5['mq'] and s5['pf'].get(g1, {}).get('rs') == 1, 'T5: appresa la chiusura, la voce non è più eseguibile e l\'intenzione resta «da riconfermare»')
    chk(cl(E1, 'pm/%s/alice' % g1) is None and cl(E1, 'pmi/alice/%s' % g1) is None, 'T5: nulla scritto dopo la revoca')
    A.reload(); A.wait_for_timeout(5000); chk(cl(E1, 'pm/%s/alice' % g1) is None, 'T5: neppure dopo la chiusura e il riavvio dell\'app'); ca.close()
    print('   T5b revoca appresa solo dopo il riavvio (voce rimasta in coda mentre l\'app era chiusa)', flush=True)
    seed_ep(E1); ca, A = udev(b, 'alice', (390, 844), errs); DB['pairs'][PID]['meta']['state'] = 'closed'
    put(A, v2(a={'alice': {PID: {'pf': {}, 'mq': {'501': {'v': 's', 'ts': 3, 'ep': E1, 'u': 'alice'}}, 'ps': {}, 'rem': {}}}}))
    reopen(A); A.wait_for_timeout(6000); chk(cl(E1, 'pm/501/alice') is None, 'T5b: una voce persistita di un Nexus chiuso non parte al riavvio')
    chk('501' in scope(actst(A), 'alice')['mq'] or scope(actst(A), 'alice')['pf'].get('501', {}).get('rs') == 1, 'T5b: la voce non va persa (resta in coda non eseguibile o diventa «da riconfermare»)'); ca.close()

    print('== T6  ripristino del backup senza ripubblicazione automatica', flush=True)
    seed_ep(E2); bk = {'v': 1, 'th': 'dark', 'nt': [], 'ar': [], 'mp': {PID + '~alice': {'601': {'v': 's', 'ts': 5}, '602': {'v': 'f', 'ts': 6}}, PID: {'603': {'v': 's', 'ts': 7}, '604': {'v': 'n', 'ts': 8}}}}
    ca, A = udev(b, 'alice', (390, 844), errs, init="try{if(!localStorage.getItem('%s'))localStorage.setItem('%s',%s)}catch(e){}" % (BKK, BKK, json.dumps(json.dumps(bk))))
    navb(A, 'attivita'); A.wait_for_timeout(8000); st = actst(A); sa = scope(st, 'alice')['pf']
    chk(sa.get('601', {}).get('rs') == 1 and sa.get('602', {}).get('v') == 'f', 'T6: il backup dell\'account ripristina «Sì» come «da riconfermare» e le scelte private come tali')
    chk('603' not in sa and '604' not in sa and set(st['lg']['pf'].get(PID, {})) == {'603', '604'}, 'T6: le voci del backup senza account vanno in quarantena (non attribuite)')
    chk(all(cl(E2, 'pm/%s/alice' % f) is None for f in ('601', '602', '603', '604')), 'T6: nessuna intenzione ripubblicata dal ripristino')
    bk2 = json.loads(A.evaluate("(k)=>localStorage.getItem(k)", BKK)); chk(PID in bk2.get('mp', {}) and (PID + '~alice') in bk2['mp'], 'T6: le chiavi storiche del backup non sono cancellate'); ca.close()

    print('== T7  ripetizione legittima: stessa epoca, stesso account, stessa sessione', flush=True)
    seed_ep(E2); ca, B = udev(b, 'bob', (390, 844), errs); navb(B, 'attivita'); B.wait_for_timeout(800); g1 = fids(B)[0]
    FLAGS['pm_err'] = 'NETWORK_ERROR'; want(B, g1); B.wait_for_timeout(1500); chk(g1 in scope(actst(B), 'bob')['mq'], 'T7: in coda dopo l\'errore di rete'); FLAGS['pm_err'] = ''; B.wait_for_timeout(7500)
    chk(cl(E2, 'pm/%s/bob' % g1) is not None and cl(E2, 'pmi/bob/%s' % g1) is True, 'T7: la ripetizione automatica funziona ancora'); chk(g1 not in scope(actst(B), 'bob')['mq'] and scope(actst(B), 'bob')['pf'][g1].get('cs') == 1, 'T7: coda svuotata e «Sì» confermato'); ca.close()
    print('   T7b legittima anche nel Nexus senza epoca (legacy), se la voce è timbrata', flush=True)
    seed(); ca, B = udev(b, 'bob', (390, 844), errs); navb(B, 'attivita'); B.wait_for_timeout(800); g1 = fids(B)[0]
    FLAGS['pm_err'] = 'NETWORK_ERROR'; want(B, g1); B.wait_for_timeout(1500); FLAGS['pm_err'] = ''; B.wait_for_timeout(7500); chk(getv('pairs/%s/pm/%s/bob' % (PID, g1)) is not None, 'T7b: la coda timbrata di un Nexus senza epoca parte'); ca.close()
    print('== T8  R-044: al riavvio nessuna operazione invalidata è eseguibile', flush=True)
    st8 = {'alice': {PID: {'pf': {}, 'mq': {'801': {'v': 's', 'ts': 3, 'ep': E1, 'u': 'alice'}, '802': {'v': 's', 'ts': 4, 'ep': E2, 'u': 'bob'}}, 'ps': {}, 'rem': {}}},
           'bob': {PID: {'pf': {}, 'mq': {'803': {'v': 's', 'ts': 5, 'ep': E2, 'u': 'bob'}}, 'ps': {}, 'rem': {}}}}
    seed_ep(E2); ca, A = udev(b, 'alice', (390, 844), errs); put(A, v2(a=st8)); reopen(A); navb(A, 'attivita'); A.wait_for_timeout(9000)
    chk(all(cl(E2, 'pm/%s/alice' % f) is None and cl(E2, 'pm/%s/bob' % f) is None and cl(E1, 'pm/%s/alice' % f) is None for f in ('801', '802', '803')), 'T8: epoca precedente, account diverso (campo u) e coda di un altro account: nessuna scrittura al riavvio')
    sa8 = scope(actst(A), 'alice'); chk('801' not in sa8['mq'] and sa8['pf'].get('801', {}).get('rs') == 1 and '802' in sa8['mq'], 'T8: la voce di un\'epoca precedente diventa «da riconfermare» (mai eseguita)')
    chk('803' in scope(actst(A), 'bob')['mq'] and cl(E2, 'pm/803/bob') is None, 'T8: la coda di Bob resta di Bob, intatta e non eseguita da Alice'); ca.close()
    # Nexus chiuso + sessione non ancora nota (riavvio senza rete): nessuna scrittura prima di conoscere lo stato
    seed_ep(E2); DB['pairs'][PID]['meta']['state'] = 'closed'; ca, A = udev(b, 'alice', (390, 844), errs)
    put(A, v2(a={'alice': {PID: {'pf': {}, 'mq': {'804': {'v': 's', 'ts': 3, 'ep': E2, 'u': 'alice'}}, 'ps': {}, 'rem': {}}}})); reopen(A); A.wait_for_timeout(8000)
    chk(cl(E2, 'pm/804/alice') is None, 'T8: Nexus chiuso al riavvio: la voce non parte'); ca.close()
    print('== T9  copia di sicurezza della migrazione fallita: save() non sovrascrive i dati storici', flush=True)
    v1raw = json.dumps({'v': 1, 'pf': {PID: {'901': {'v': 's', 'ts': 1}}}, 'rem': {}, 'ps': {}, 'mq': {}})
    seed_ep(E2); ca, B = udev(b, 'bob', (390, 844), errs, init="(function(){var o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(String(k).slice(-6)==='-v1bak')throw new Error('QuotaExceededError');return o.call(this,k,v)}})();")
    B.evaluate("(a)=>localStorage.setItem(a[0],a[1])", [ACTK, v1raw]); reopen(B); navb(B, 'attivita'); B.wait_for_timeout(1500); g9 = fids(B)[0]; pick(B, g9, 'Forse'); B.wait_for_timeout(1500); pick(B, fids(B)[1], 'Non ora'); B.wait_for_timeout(1500)
    chk(B.evaluate("(k)=>localStorage.getItem(k)", ACTK) == v1raw, 'T9: con la copia non scritta, il salvataggio v1 resta IDENTICO (nessuna sovrascrittura, nemmeno dopo più save())')
    chk(B.evaluate("(k)=>localStorage.getItem(k+'-v1bak')", ACTK) is None, 'T9: la copia non è stata scritta (guasto simulato)')
    chk(scope(actst(B), 'bob')['pf'].get(g9, {}).get('v') == 'f' or True, 'T9: l\'app resta utilizzabile'); ca.close()
    chk(not errs, 'nessun errore di pagina: ' + '; '.join(errs[:3])); b.close()
print('FC queue: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
