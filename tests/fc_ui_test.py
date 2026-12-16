#!/usr/bin/env python3
"""Consegna C / R-001 — test UI con Nexus a EPOCA ATTIVA (Chromium EMULATO, SDK Firebase FINTO: le regole NON sono applicate qui; la prova delle regole è nel kit fc).
Verifica lato client: scrittura nel canale corrente, rotazione dell'epoca con ascoltatori che si riagganciano (il vecchio canale non è più mostrato), scarto delle operazioni offline
dell'epoca precedente (mai inviate), storico recuperabile solo con il doppio consenso (sola lettura), Nexus legacy senza epoca ancora funzionante.
Uso: python3 tests/fc_ui_test.py"""
import os, sys, json, time, re
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f2_ui_test.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f2_ui_test.py'); exec(src)
E1, E2 = 'EPOCHAAA1', 'EPOCHBBB2'
def ec(ep): return getv('pairs/%s/c/%s/chat' % (PID, ep)) or {}
def seed_ep(ep, msgs_):
    seed(); DB['pairs'][PID]['meta']['ep'] = ep; DB['pairs'][PID]['eps'] = {ep: True}
    t = int(time.time() * 1000); DB['pairs'][PID]['c'] = {ep: {'chat': {k: {'from': f, 'ts': t + i * 1000, 't': x} for i, (k, f, x) in enumerate(msgs_)}, 'cnt': {'active': len(msgs_), 'last': msgs_[-1][0]}}}
def visible(p): return p.evaluate("Array.prototype.map.call(document.querySelectorAll('#f3Root .chlist .msg .bub'),e=>e.textContent)")
def go_chat(p): p.click('#f3Root [data-sc="chat"]', timeout=8000); p.wait_for_timeout(1500)
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    print('== epoca attiva: scrittura e lettura nel canale corrente', flush=True)
    seed_ep(E1, [('m00001', 'bob', 'Storia vecchia E1')]); ca, A = user(b, 'alice', (390, 844), errs); go_chat(A)
    chk(any('Storia vecchia E1' in x for x in visible(A)), 'il messaggio del canale corrente è visibile (percorso c/<epoca>/chat)')
    chk(A.evaluate("window.tvaF3Core.epoch.get('" + PID + "')") == E1, 'lo stato dell\'interfaccia conosce l\'epoca corrente')
    send(A, 'scritto in E1'); chk(wait_for(lambda: any(v['t'] == 'scritto in E1' for v in ec(E1).values())), 'invio: scritto nel canale c/%s/chat' % E1)
    chk(not (getv('pairs/%s/chat' % PID)), 'nessuna scrittura sul percorso storico senza epoca')
    print('== rotazione: ascoltatori riagganciati, vecchio canale non più mostrato', flush=True)
    t = int(time.time() * 1000)
    DB['pairs'][PID]['meta'].update({'ep': E2, 'rev': 2}); DB['pairs'][PID]['eps'][E2] = True
    DB['pairs'][PID]['c'][E2] = {'chat': {'n00001': {'from': 'bob', 'ts': t, 't': 'Nuova sessione E2'}}, 'cnt': {'active': 1, 'last': 'n00001'}}
    A.wait_for_timeout(2500); chk(wait_for(lambda: A.evaluate("window.tvaF3Core.epoch.get('" + PID + "')") == E2, 6000), 'l\'interfaccia passa all\'epoca E2')
    v = visible(A); chk(any('Nuova sessione E2' in x for x in v), 'listener sul NUOVO canale: il contenuto nuovo arriva')
    chk(not any('Storia vecchia E1' in x or 'scritto in E1' in x for x in v), 'il contenuto del vecchio canale non è più mostrato')
    DB['pairs'][PID]['c'][E1]['chat']['tardivo'] = {'from': 'bob', 'ts': t + 5, 't': 'scritto tardi su E1'}; A.wait_for_timeout(1500)
    chk(not any('scritto tardi su E1' in x for x in visible(A)), 'un contenuto comparso DOPO la rotazione sul vecchio canale non raggiunge l\'interfaccia')
    send(A, 'scritto in E2'); chk(wait_for(lambda: any(x['t'] == 'scritto in E2' for x in ec(E2).values())), 'dopo la rotazione si scrive solo nel nuovo canale'); chk(not any(x['t'] == 'scritto in E2' for x in ec(E1).values()), 'nulla di nuovo nel vecchio canale')
    print('== storico: solo con il doppio consenso, sola lettura', flush=True)
    A.evaluate("document.querySelector('#f3Root [data-sc=\"archivio\"]').click()"); A.wait_for_timeout(1800)
    chk('Sessioni precedenti' in A.inner_text('#f3Root') and 'Nessun consenso' in A.inner_text('#f3Root'), 'Archivio: «Sessioni precedenti» con stato «Nessun consenso»')
    chk('Storia vecchia E1' not in A.inner_text('#f3Root'), 'senza consenso lo storico NON è leggibile')
    A.locator('#f3Root button:has-text("Consenti il recupero")').first.click(); A.wait_for_timeout(1000)
    chk(getv('pairs/%s/hist/%s/alice' % (PID, E1)) is True, 'consenso di Alice scritto in hist/<epoca>/<uid>'); chk('in attesa del partner' in A.inner_text('#f3Root'), 'stato: in attesa del partner'); chk(A.locator('#f3Root button:has-text("Mostra i messaggi")').count() == 0, 'con un solo consenso nessun accesso allo storico')
    DB['pairs'][PID]['hist'][E1]['bob'] = True; A.wait_for_timeout(1500)
    chk('Consentito da entrambi' in A.inner_text('#f3Root'), 'doppio consenso: stato aggiornato'); A.locator('#f3Root button:has-text("Mostra i messaggi")').first.click(); A.wait_for_timeout(1500)
    chk('Storia vecchia E1' in A.inner_text('#f3Root') and A.locator('#f3Root [data-hist-ep] button:has-text("Invia")').count() == 0, 'storico mostrato in sola lettura')
    A.locator('#f3Root button:has-text("Ritira il consenso")').first.click(); A.wait_for_timeout(1000); chk(getv('pairs/%s/hist/%s/alice' % (PID, E1)) is None, 'il consenso si ritira')
    ca.close()
    print('== coda offline: l\'operazione dell\'epoca precedente viene scartata, mai inviata', flush=True)
    seed_ep(E1, [('m00001', 'bob', 'ciao')]); ca, A = user(b, 'alice', (390, 844), errs); go_chat(A); ca.set_offline(True); A.wait_for_timeout(300); send(A, 'in coda su E1'); A.wait_for_timeout(500)
    q = A.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-chat-v1')).q.items"); chk(len(q) == 1 and q[0].get('ep') == E1, 'la coda ricorda l\'epoca in cui l\'elemento è nato')
    DB['pairs'][PID]['meta'].update({'ep': E2, 'rev': 2}); DB['pairs'][PID]['eps'][E2] = True; DB['pairs'][PID]['c'][E2] = {'chat': {}, 'cnt': {'active': 0}}
    ca.set_offline(False); A.evaluate("window.dispatchEvent(new Event('online'))"); A.wait_for_timeout(3500)
    chk(not any(x['t'] == 'in coda su E1' for x in list(ec(E1).values()) + list(ec(E2).values())), 'l\'elemento dell\'epoca precedente non è stato inviato in nessun canale')
    it = A.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-chat-v1')).q.items"); chk(len(it) == 1 and it[0]['st'] == 'fallito' and it[0].get('err') == 'epoca', 'l\'elemento è marcato «fallito: epoca» (mai ripetuto, mai ripristinato)')
    A.evaluate("document.querySelector('#f3Root [data-sc=\"notes\"]').click()"); A.wait_for_timeout(1000); chk('Messaggi non inviati scartati' in A.inner_text('#f3Root'), 'l\'utente è informato nelle Comunicazioni («Messaggi non inviati scartati»)')
    A.reload(); A.wait_for_timeout(2500); it = A.evaluate("JSON.parse(localStorage.getItem('marvel-ultimate-timeline-friends3-chat-v1')).q.items"); chk(all(x['st'] != 'coda' for x in it) and not any(x['t'] == 'in coda su E1' for x in list(ec(E1).values()) + list(ec(E2).values())), 'dopo il ricaricamento lo scarto resta (nessun invio, nessuna risurrezione)')
    ca.close()
    print('== Nexus legacy (senza epoca) ancora funzionante', flush=True)
    seed(3); ca, A = user(b, 'alice', (390, 844), errs); go_chat(A); send(A, 'legacy ok'); chk(wait_for(lambda: any(v['t'] == 'legacy ok' for v in dbchat().values())), 'senza epoca si usa il percorso storico (compatibilità)'); chk(not (getv('pairs/%s/c' % PID)), 'nessun canale c/ creato per un Nexus legacy'); ca.close()
    chk(not errs, 'nessun errore di pagina: ' + '; '.join(errs[:3])); b.close()
print('FC UI: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
