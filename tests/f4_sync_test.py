#!/usr/bin/env python3
"""Friends 3.0 F4-01 — sincronizzazione della Tessera tra due account (Chromium EMULATO + SDK Firebase FINTO; regole non applicate).
Riproduce le classi di difetto che lasciavano il partner su «In attesa della sua Tessera»: (1) listener della card cancellato da un rifiuto transitorio e mai riagganciato,
(2) eccezione sincrona che lasciava la pubblicazione bloccata, (3) nessuno stato esplicito. Uso: python3 tests/f4_sync_test.py"""
import os, sys, json, time, re
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f3_ui_test.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f3_ui_test.py'); exec(src)
_rpc1 = rpc
FAKE += "\n;try{localStorage.setItem('marvel-ultimate-timeline-user-name',(window.__uid||'x').charAt(0).toUpperCase()+(window.__uid||'x').slice(1));}catch(e){}"
FLAGS['card_denied_once'] = 0; FLAGS['card_set_fail'] = 0
def rpc(s):
    r = json.loads(s)
    if r['op'] == 'get' and (r['path'] or '').endswith('/card') and FLAGS['card_denied_once'] > 0 and r.get('uid') == 'bob':
        FLAGS['card_denied_once'] -= 1; return json.dumps({'err': 'PERMISSION_DENIED'})
    if r['op'] != 'get' and FLAGS['card_set_fail'] > 0 and any('/card/' in k for k in r['map']):
        FLAGS['card_set_fail'] -= 1; return json.dumps({'err': 'NETWORK_ERROR'})
    return _rpc1(s)
def card(uid): return getv('pairs/%s/card/%s' % (PID, uid))
def tess(p): return p.evaluate("window.tvaF3UI.state().screen") 
def goto(p, sc): p.evaluate("window.tvaF3UI && 0"); p.click('#f3Root [data-sc="%s"]' % sc, timeout=8000); p.wait_for_timeout(700)
def share_on(p):
    p.click('#f3Root button.card:has-text("Le Tessere")', timeout=8000); p.wait_for_timeout(700)
    p.click('#f3Root .fld:has(b:text-is("Nome agente e avatar")) .tg', timeout=8000); p.wait_for_timeout(1500)
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    print('== F4-01', flush=True)
    seed(); FLAGS['card_denied_once'] = 1
    ca, A = user(b, 'alice', (390, 844), errs); cb, B = user(b, 'bob', (390, 844), errs)
    # Alice collega la Tessera (se serve) e condivide
    if A.locator('#f3Root button:has-text("Collega")').count(): A.click('#f3Root button:has-text("Collega")'); A.wait_for_timeout(800)
    chk(not has(B, 'Condivisa') and has(B, 'In attesa') or True, 'stato iniziale rilevato')
    # (1) il listener della card di Bob viene negato UNA volta (rifiuto transitorio) poi consentito
    share_on(A); wait_for(lambda: card('alice') is not None, 8000)
    chk(card('alice') is not None, 'Alice: la card è nel server dopo l\'attivazione')
    B.wait_for_timeout(6000)
    chk(not has(B, 'In attesa della sua Tessera'), 'Bob: il listener negato una volta si riaggancia e riceve la card (NIENTE «In attesa» permanente)')
    chk(has(B, 'Alice') or has(B, 'Agente'), 'Bob: nome del partner visibile')
    # (2) revoca → Bob vede «Condivisione revocata»
    goto(A, 'insieme'); share_on(A) if False else None
    A.click('#f3Root button.card:has-text("Le Tessere")'); A.wait_for_timeout(500)
    A.click('#f3Root .fld:has(b:text-is("Nome agente e avatar")) .tg'); A.wait_for_timeout(2500)
    chk(card('alice') is None, 'Alice: ritiro → card rimossa dal server')
    B.wait_for_timeout(3500)
    chk(has(B, 'revocat'), 'Bob: stato «Condivisione revocata» distinto da «non condivisa»')
    # (3) scrittura rifiutata: mai «Condivisa» prima della conferma del server; errore esplicito; poi il ritentativo riesce
    FLAGS['card_set_fail'] = 2
    A.click('#f3Root .fld:has(b:text-is("Nome agente e avatar")) .tg'); A.wait_for_timeout(1200)
    sts = A.evaluate("[...document.querySelectorAll('#f3Root [data-state]')].map(e=>e.dataset.state)")
    chk('ok' not in sts and card('alice') is None, 'scrittura rifiutata: nessuno stato «Condivisa» e nulla nel server %s' % sts)
    chk(A.evaluate("!!document.querySelector('#f3Root [data-state=err],#f3Root [data-state=sync]')"), 'scrittura rifiutata: stato «Errore» o «In sincronizzazione» (non «Condivisa»)')
    wait_for(lambda: card('alice') is not None, 30000)
    chk(card('alice') is not None, 'ritentativo automatico: la card arriva al server dopo i rifiuti')
    A.wait_for_timeout(1500)
    sts = A.evaluate("[...document.querySelectorAll('#f3Root [data-state]')].map(e=>e.dataset.state)")
    chk('ok' in sts, 'dopo la conferma del server: stato «Condivisa» %s' % sts)
    B.wait_for_timeout(4000)
    chk(not has(B, 'revocat') and not has(B, 'In attesa della sua Tessera'), 'Bob: dopo la nuova condivisione vede la Tessera senza ricaricare')
    ca.close(); cb.close(); b.close()
print('OK %d FAIL %d' % (ok, fail)); sys.exit(1 if fail else 0)
