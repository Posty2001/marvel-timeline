#!/usr/bin/env python3
"""Friends 3.0 F1.1 — XP, sigilli, vetrina, badge ed estetica della Tessera in Friends (Chromium EMULATO; rete SIMULATA con Nexus attivo stateful; dati sintetici).
Uso: python3 tests/f11_ui_test.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
base = os.path.dirname(URL)
FAKE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f1_ui_test.py')).read().split('FAKE = r"""')[1].split('"""')[0]
FAKE += r"""
(function(W){var N=W.tvaF3Net.nexus,cbs=[],S=W.__st={cards:{u2:{n:'Mara Vance',av:'x3',rev:1}},pub:[],rem:[]};
function emit(){cbs.forEach(function(cb){cb({uid:'u1',meta:{createdBy:'u1',state:'active',rev:3,partner:'u2'},join:{},block:{},reactivate:{},cards:JSON.parse(JSON.stringify(S.cards)),errors:[]});});}
N.watchPairs=function(u,cb){setTimeout(function(){cb([{pid:'n0123456789ab',ts:1}]);},0);return function(){};};
N.watchNexus=function(pid,uid,cb){cbs.push(cb);setTimeout(emit,0);return function(){};};
N.publishCard=function(pid,uid,card){S.pub.push(JSON.parse(JSON.stringify(card)));S.cards[uid]=card;setTimeout(emit,0);return Promise.resolve();};
N.removeCard=function(pid,uid){S.rem.push(1);delete S.cards[uid];setTimeout(emit,0);return Promise.resolve();};
})(window);
"""
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
PRIV = json.dumps({'v': 1, 'privacy': {k: 'a' for k in ['carta', 'identita', 'rango', 'titolo', 'preferiti', 'statistiche', 'emblemi', 'vetrina']}})
def sess(b, vp):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, service_workers='block'); errs = []
    c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-tessera-v2', %s);localStorage.setItem('marvel-ultimate-timeline-user-name','Agente Test')" % json.dumps(PRIV))
    p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
    p.route('**/friends3/net.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    p.goto(base + '/index.html'); p.wait_for_timeout(3000)
    p.evaluate("()=>{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); p.wait_for_timeout(700)
    return c, p, errs
def to_tessere(p):
    p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root .app', timeout=15000)
    p.fill('#f3e', 'ok@b.it'); p.fill('#f3p', 'password1'); p.click('#f3Root .btn.p.w'); p.wait_for_timeout(1500)
    p.click('#f3Root [data-sc="tessere"]'); p.wait_for_timeout(600)
def sw(p, label): p.click('#f3Root .fld:has(b:text-is("%s")) .tg' % label); p.wait_for_timeout(500)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for name, vp in (('iPhone', (390, 844)), ('iPad verticale', (820, 1180)), ('iPad orizzontale', (1180, 820))):
        c, p, errs = sess(b, vp)
        # il contratto non esiste finché Friends non lo richiede: nessun caricamento anticipato della Tessera nell'avvio
        before = p.evaluate("typeof window.tvaTesseraPublic")
        to_tessere(p); p.wait_for_timeout(2500)
        chk(p.evaluate("typeof window.tvaTesseraPublic") == 'object', name + ': contratto tvaTesseraPublic disponibile (prima: %s)' % before)
        ls0 = p.evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k).length]))")
        pub = p.evaluate("window.tvaTesseraPublic.read()")
        xpdom = p.evaluate("parseInt(document.getElementById('tesseraXpTotale').textContent,10)")
        chk(pub['xp']['totale'] == xpdom, name + ': XP del contratto = XP mostrato dalla Tessera (%s/%s)' % (pub['xp']['totale'], xpdom))
        chk(p.evaluate("window.marvelXpInfo.xp") == xpdom, name + ': fonte unica marvelXpInfo')
        chk(all(pub['stati'][k] in ('ok', 'nd') for k in ('xp', 'sigilli', 'vetrina', 'badge', 'estetica')), name + ': stati coerenti %s' % pub['stati'])
        chk(p.evaluate("JSON.stringify(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k).length]))") == ls0, name + ': la lettura non scrive nulla in localStorage')
        txt = p.inner_text('#f3Root')
        chk('XP totali' in txt and 'Sigilli e specializzazione' in txt and 'Vetrina' in txt and 'Badge e trofei' in txt and 'Personalizzazioni estetiche' in txt, name + ': i cinque campi sono nella schermata')
        chk('Non ancora disponibile per Friends' not in txt, name + ': nessun campo «non ancora disponibile per Friends»')
        # niente è condiviso senza consenso
        chk(p.evaluate("window.__st.pub.length") == 0, name + ': nessuna card pubblicata senza consenso')
        sw(p, 'Nome agente e avatar')
        for lab in ('XP totali', 'Badge e trofei', 'Personalizzazioni estetiche'):
            en = p.evaluate("(l)=>{var f=[...document.querySelectorAll('#f3Root .fld')].find(x=>x.querySelector('b').textContent===l);return f&&!f.classList.contains('dis')}", lab)
            if en: sw(p, lab)
        card = p.evaluate("window.__st.pub[window.__st.pub.length-1]")
        chk(card and card.get('xp') == xpdom, name + ': card cloud con gli XP reali della Tessera (%s)' % (card and card.get('xp')))
        chk(card and 'bd' in card and 'pe' in card, name + ': badge ed estetica pubblicati con il consenso (%s)' % (card and sorted(card)))
        chk(card and not ({'ve', 'se'} & set(card)), name + ': vetrina e sigilli NON pubblicati senza consenso specifico')
        chk(card and set(card) <= {'n', 'av', 'rev', 'xp', 'bd', 'pe', 'ti', 'tid', 'mo', 'em', 'lv', 'rk', 'se', 've', 'or', 'pf'}, name + ': solo chiavi della whitelist (nessuna foto)')
        # coerenza: cambia l'XP in Tessera -> la card si aggiorna al ciclo successivo
        p.evaluate("()=>{const c=document.querySelector('.watch-check:not(:checked)'); if(c){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));}}"); p.wait_for_timeout(500)
        p.wait_for_timeout(10500)
        xp2 = p.evaluate("window.marvelXpInfo.xp")      # F4: il contatore a schermo è animato (a 500 ms mostrava 70 mentre il valore reale era già 75): si legge la fonte unica dopo il ciclo
        card2 = p.evaluate("window.__st.pub[window.__st.pub.length-1]")
        chk(xp2 != xpdom and card2.get('xp') == xp2, name + ': aggiornamento coerente al cambiamento della Tessera (%s -> %s, card %s)' % (xpdom, xp2, card2.get('xp')))
        # ritiro del consenso su un campo: rimozione effettiva dal cloud
        sw(p, 'XP totali'); card3 = p.evaluate("window.__st.pub[window.__st.pub.length-1]")
        chk('xp' not in card3 and 'bd' in card3, name + ': ritiro del consenso sugli XP: il campo scompare dalla card cloud')
        # privacy della Tessera: il campo diventa privato -> rimosso dal cloud al prossimo ciclo
        p.evaluate("window.tvaF3.close()")
        p.evaluate("()=>{const t=document.getElementById('tesseraToggle'); t.checked=true; t.dispatchEvent(new Event('change',{bubbles:true}));}"); p.wait_for_timeout(800)
        p.evaluate("window.tvaT2.go('identita')"); p.wait_for_timeout(600)
        sel = "#t2Root .t2-tog:has-text('Emblemi e ricompense') input"
        if p.locator(sel).count():
            p.locator(sel).first.evaluate("i=>{i.checked=false;i.dispatchEvent(new Event('change',{bubbles:true}));}"); p.wait_for_timeout(500)
            chk(p.evaluate("window.tvaTesseraPublic.read().stati.badge") == 'privato' and 'badge' not in p.evaluate("Object.keys(window.tvaTesseraPublic.read())"), name + ': badge privati in Tessera -> contratto senza badge')
            p.evaluate("()=>{const t=document.getElementById('tesseraToggle'); t.checked=false; t.dispatchEvent(new Event('change',{bubbles:true}));}")
            p.evaluate("window.tvaF3.open()"); p.wait_for_timeout(7000)
            card4 = p.evaluate("window.__st.pub[window.__st.pub.length-1]")
            chk('bd' not in card4 and 'pe' in card4, name + ': badge resi privati in Tessera -> rimossi dalla card cloud (%s)' % sorted(card4))
        else: chk(False, name + ': interruttore privacy Tessera non trovato')
        # ritiro dell'identità minima: la card viene rimossa del tutto
        p.evaluate("window.tvaF3.open()"); p.wait_for_timeout(500)
        p.click('#f3Root [data-sc="tessere"]'); p.wait_for_timeout(500); sw(p, 'Nome agente e avatar')
        chk(p.evaluate("window.__st.rem.length") >= 1 and p.evaluate("!window.__st.cards.u1"), name + ': ritiro del consenso: card rimossa dal cloud')
        chk(p.evaluate("typeof window.tvaTesseraPublic.read==='function'"), name + ': contratto ancora integro')
        chk(not [e for e in errs if 'f3' in e.lower() or 'friends' in e.lower() or 'pubread' in e.lower()], name + ': nessun errore di pagina (%s)' % errs[:2])
        c.close()
    b.close()
print('ok', ok, 'fail', fail); sys.exit(1 if fail else 0)
