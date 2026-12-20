#!/usr/bin/env python3
"""R-001 / Consegna C — verifica delle code OFFLINE delle Attività (Match `ST.mq`, risultati duelli `ST.ps`, `reconcileMine`) tra epoche e tra account.
Chromium EMULATO, SDK Firebase FINTO (le regole NON sono applicate: qui si misura SOLO cosa il CLIENT tenta di scrivere; la prova delle regole resta al kit fc).
Esito atteso dopo la correzione: nessuna intenzione scritta in un'epoca diversa da quella in cui è nata, né a nome di un altro account.
Uso: python3 tests/fc_queue_test.py"""
import os, sys, json, time, re
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f3_ui_test.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f3_ui_test.py'); exec(src)
E1, E2 = 'EPOCHAAA1', 'EPOCHBBB2'
ACTK = 'marvel-ultimate-timeline-friends3-act-v1'
def actst(p): return p.evaluate("(k)=>JSON.parse(localStorage.getItem(k)||'{}')", ACTK)
def seed_ep(ep):
    seed(); DB['pairs'][PID]['meta']['ep'] = ep; DB['pairs'][PID]['eps'] = {ep: True}; DB['pairs'][PID]['c'] = {ep: {'chat': {}, 'cnt': {'active': 0}}}
def rotate(to):
    DB['pairs'][PID]['meta'].update({'ep': to, 'rev': 2}); DB['pairs'][PID]['eps'][to] = True; DB['pairs'][PID]['c'][to] = {'chat': {}, 'cnt': {'active': 0}}
def cl(ep, sub): return getv('pairs/%s/c/%s/%s' % (PID, ep, sub))
def fids(p): return p.evaluate("Array.prototype.map.call(document.querySelectorAll('li.card-wrap[id^=\"item-\"]'),e=>e.id.slice(5)).filter(x=>/^[0-9]{3}$/.test(x)).slice(0,4)")
def want(p, fid):
    t = p.evaluate("(i)=>{var e=document.getElementById('item-'+i);return e?e.querySelector('.title').textContent.trim().slice(0,12):''}", fid)
    p.locator('#f3Root .acrow2:has(b)').filter(has_text=t).first.locator('button:has-text("Lo voglio vedere")').first.click(); p.wait_for_timeout(700)
def reopen(p):   # il modulo Attività legge lo stato locale una sola volta: per iniettarne uno si ricarica la pagina PRIMA di aprire Friends
    p.reload(); p.wait_for_timeout(2200)
    p.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); p.wait_for_timeout(500)
    p.wait_for_function("!!window.tvaF3", timeout=20000); p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); p.wait_for_timeout(1200)
FLAGS['pm_err'] = ''
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    print('== Q1  intenzione Match accodata in E1 (rete assente), poi E1→E2 mentre il dispositivo è offline', flush=True)
    seed_ep(E1); ca, A = user(b, 'alice', (390, 844), errs); navb(A, 'attivita'); A.wait_for_timeout(800); g1 = fids(A)[0]
    FLAGS['pm_err'] = 'NETWORK_ERROR'; want(A, g1); st = actst(A)
    chk(g1 in (st.get('mq', {}).get(PID, {})), 'Q1: intenzione in coda in E1'); chk(st['mq'][PID][g1].get('ep') == E1 and st['mq'][PID][g1].get('u') == 'alice', 'Q1: la voce ricorda epoca (E1) e account (alice) di origine')
    rotate(E2); A.wait_for_timeout(3000); FLAGS['pm_err'] = ''; A.wait_for_timeout(7500)
    chk(cl(E1, 'pm/%s/alice' % g1) is None, 'Q1: nulla scritto nel vecchio canale E1')
    chk(cl(E2, 'pm/%s/alice' % g1) is None and cl(E2, 'pmi/alice/%s' % g1) is None, 'Q1: la vecchia intenzione NON è ripubblicata nella nuova epoca E2')
    st = actst(A); chk(g1 not in (st.get('mq', {}).get(PID, {})) or st['mq'][PID][g1].get('err') == 'epoca', 'Q1: la voce è scartata/segnata «epoca», mai ripetuta'); ca.close()

    print('== Q2  «Sì» locali al ritorno in una nuova epoca (reconcileMine)', flush=True)
    seed_ep(E2); ca, A = user(b, 'alice', (390, 844), errs)
    A.evaluate("(k)=>{localStorage.setItem(k,JSON.stringify({v:1,pf:{%s:{'201':{v:'s',ts:5},'202':{v:'s',ts:6,cs:1}}},rem:{},ps:{},mq:{}}))}" % json.dumps(PID), ACTK)
    reopen(A); navb(A, 'attivita'); A.wait_for_timeout(8000)
    chk(cl(E2, 'pm/201/alice') is None, 'Q2: un «Sì» locale MAI confermato non è riscritto da solo nella nuova epoca')
    chk(cl(E2, 'pm/202/alice') is None, 'Q2: un «Sì» confermato in E1 non è riscritto da solo in E2')
    st = actst(A); pf = st.get('pf', {}).get(PID, {}); chk(all(k in pf and pf[k].get('rs') == 1 and pf[k].get('why') == 'ep' for k in ('201', '202')), 'Q2: le scelte NON si perdono: restano «da riconfermare» (rs, why=ep)')
    chk(not st.get('mq', {}).get(PID), 'Q2: nessuna intenzione messa in coda da sola'); ca.close()

    print('== Q3  risultato di duello in coda (ps) nato in E1, dispositivo di nuovo online in E2', flush=True)
    seed_ep(E2); DB['pairs'][PID]['c'][E2]['duel'] = {'dX1': {'by': 'bob', 'n': 5, 'st': 'o', 'ts': 1}}
    ca, A = user(b, 'alice', (390, 844), errs)
    A.evaluate("(k)=>{localStorage.setItem(k,JSON.stringify({v:1,pf:{},rem:{},mq:{},ps:{%s:{s:4,tot:5,ms:9000}}}))}" % json.dumps(PID + '|dX1'), ACTK)
    reopen(A); navb(A, 'attivita'); A.wait_for_timeout(8000)
    chk(cl(E2, 'dsc/dX1/alice') is None, 'Q3: il punteggio nato in un\'epoca precedente NON è pubblicato nella nuova'); chk(not actst(A).get('ps'), 'Q3: la voce obsoleta è scartata (non resta in coda)'); ca.close()

    print('== Q4  cambio account sullo stesso dispositivo (stesso Nexus): le code di Alice non partono come Bob', flush=True)
    seed_ep(E2); ca, B = user(b, 'bob', (390, 844), errs)
    B.evaluate("(k)=>{localStorage.setItem(k,JSON.stringify({v:1,pf:{},rem:{},ps:{},mq:{%s:{'301':{v:'s',ts:7}}}}))}" % json.dumps(PID), ACTK)
    reopen(B); navb(B, 'attivita'); B.wait_for_timeout(8000)
    chk(cl(E2, 'pm/301/bob') is None and cl(E2, 'pm/301/alice') is None, 'Q4: l\'intenzione accodata da un altro account non è pubblicata a nome di Bob')
    ca.close()
    print('== Q5  controllo positivo: la coda di Bob, nata nel SUO account e nella SUA epoca, parte', flush=True)
    seed_ep(E2); ca, B = user(b, 'bob', (390, 844), errs); navb(B, 'attivita'); B.wait_for_timeout(800); g1 = fids(B)[0]
    FLAGS['pm_err'] = 'NETWORK_ERROR'; want(B, g1); FLAGS['pm_err'] = ''; B.wait_for_timeout(7500)
    chk(cl(E2, 'pm/%s/bob' % g1) is not None and cl(E2, 'pmi/bob/%s' % g1) is True, 'Q5: stessa epoca e stesso account → la ripetizione automatica funziona ancora'); ca.close()
    chk(not errs, 'nessun errore di pagina: ' + '; '.join(errs[:3])); b.close()
print('FC queue: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
