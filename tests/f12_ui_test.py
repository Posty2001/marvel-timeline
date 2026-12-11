#!/usr/bin/env python3
"""Friends 3.0 F1.2 — revoca con Friends chiuso, ripetizione automatica delle scritture, tre stati della revoca (Chromium EMULATO; rete SIMULATA; dati sintetici).
Uso: python3 tests/f12_ui_test.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
base = os.path.dirname(URL)
FAKE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f1_ui_test.py')).read().split('FAKE = r"""')[1].split('"""')[0]
FAKE += r"""
(function(W){var N=W.tvaF3Net.nexus,cbs=[],S=W.__st={cards:{u2:{n:'Mara Vance',av:'x3',rev:1}},pub:[],rem:[],fail:0,tries:0,online:true};
if(W.__f3card)S.cards.u1=W.__f3card;
if(W.__f3card){var _oc=W.tvaF3Net.auth.onChange;W.tvaF3Net.auth.onChange=function(cb){setTimeout(function(){cb({uid:'u1',email:'ok@b.it',verified:true});},0);return function(){};};}   /* sessione già aperta (persistenza locale di Firebase) */
function emit(){cbs.forEach(function(cb){cb({uid:'u1',meta:{createdBy:'u1',state:'active',rev:3,partner:'u2'},join:{},block:{},reactivate:{},cards:JSON.parse(JSON.stringify(S.cards)),errors:[]});});}
N.watchPairs=function(u,cb){setTimeout(function(){cb([{pid:'n0123456789ab',ts:1}]);},0);return function(){};};
N.watchNexus=function(pid,uid,cb){cbs.push(cb);setTimeout(emit,0);return function(){};};
function gate(){S.tries++;if(S.fail>0){S.fail--;return Promise.reject(Object.assign(new Error('x'),{code:'f3/timeout'}));}return null;}
N.publishCard=function(pid,uid,card){var g=gate();if(g)return g;S.pub.push(JSON.parse(JSON.stringify(card)));S.cards[uid]=card;setTimeout(emit,0);return Promise.resolve();};
N.removeCard=function(pid,uid){var g=gate();if(g)return g;S.rem.push(1);delete S.cards[uid];setTimeout(emit,0);return Promise.resolve();};
})(window);
"""
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
def priv(**kw):
    d = {k: 'a' for k in ['carta', 'identita', 'rango', 'titolo', 'preferiti', 'statistiche', 'emblemi', 'vetrina']}; d.update(kw)
    return json.dumps({'v': 1, 'privacy': d})
FKEY = 'marvel-ultimate-timeline-friends3-nexus-v1'
STORE = json.dumps({'v': 1, 'theme': 'dark', 'consent': {'n0123456789ab': {'minimal': True, 'fields': {'xp': True}, 'rev': 1}}})
def sess(b, vp, store=None, card=None, tess=None):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, service_workers='block'); errs = []
    js = "localStorage.setItem('marvel-ultimate-timeline-tessera-v2', %s);localStorage.setItem('marvel-ultimate-timeline-user-name','Agente Test');" % json.dumps(tess or priv())
    if store: js += "localStorage.setItem(%s,%s);" % (json.dumps(FKEY), json.dumps(store))
    if card: js += "window.__f3card=%s;" % json.dumps(card)
    c.add_init_script(js)
    p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
    p.route('**/friends3/net.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    p.goto(base + '/index.html'); p.wait_for_timeout(3000)
    p.evaluate("()=>{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); p.wait_for_timeout(700)
    return c, p, errs
def login(p):
    p.wait_for_timeout(800)
    if not p.query_selector('#f3e'): return
    p.fill('#f3e', 'ok@b.it'); p.fill('#f3p', 'password1'); p.click('#f3Root .btn.p.w'); p.wait_for_timeout(1500)
def outs(p): return p.evaluate("JSON.parse(localStorage.getItem(%s)||'{}').out||{}" % json.dumps(FKEY))
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # ---- A. ritiro con Friends CHIUSO (mai aperto in questa sessione): la privacy della Tessera cambia, la card perde il campo da sola ----
    for name, vp in (('iPhone', (390, 844)), ('iPad verticale', (820, 1180))):
        c, p, errs = sess(b, vp, STORE, card={'n': 'Agente Test', 'av': 'variante', 'rev': 1, 'xp': 123})
        # per la prova senza interfaccia serve un utente già connesso nel Nexus simulato: lo stesso login simulato di f1_ui_test (onAuthStateChanged) parte in sync()
        chk(p.evaluate("!document.getElementById('f3Root')"), name + ': Friends mai aperto (nessuna interfaccia montata)')
        p.evaluate("window.tvaT2Ensure && window.tvaT2Ensure()"); p.wait_for_timeout(5500)       # la Tessera si carica (come quando l'utente ne cambia la privacy): wake() di avvio → sincronizzazione senza interfaccia
        st = p.evaluate("window.tvaF3UI ? window.tvaF3UI.state() : null")
        chk(st is not None, name + ': la sincronizzazione senza interfaccia ha caricato il modulo (state=%s)' % st)
        p.evaluate("window.tvaT2.go('identita')"); p.wait_for_timeout(1200)
        p.evaluate("()=>{var l=[...document.querySelectorAll('.t2-tog')].find(e=>/Registro di servizio/.test(e.textContent));l.querySelector('input').click();}")     # come l'utente: «Registro di servizio» (statistiche) → privato
        p.wait_for_timeout(9000)
        cardnow = p.evaluate("window.__st ? window.__st.cards.u1 : 'nofake'")
        chk(cardnow is not None and cardnow != 'nofake' and 'xp' not in cardnow, name + ': con Friends chiuso, privacy «statistiche» resa privata → la card cloud perde gli XP (%s)' % json.dumps(cardnow))
        chk(not p.evaluate("!!document.getElementById('f3Root') && !document.getElementById('f3Root').hidden"), name + ': l’interfaccia di Friends è rimasta chiusa')
        o = outs(p).get('n0123456789ab'); chk(o and o['st'] == 'confermata', name + ': revoca confermata dal server e persistita (%s)' % o)
        chk(not errs, name + ': nessun errore di pagina %s' % errs[:2]); c.close()
    # ---- B. ripetizione automatica + tre stati (Friends aperto) ----
    c, p, errs = sess(b, (390, 844), STORE.replace('"xp": true', '"xp": true'), card={'n': 'Agente Test', 'av': 'variante', 'rev': 1, 'xp': 123, 'bd': 'x'})
    p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root .app', timeout=15000); login(p)
    p.click('#f3Root .nav a:has-text("Tessere")'); p.wait_for_timeout(2500)
    p.evaluate("window.__st.fail=2")                                 # le prime due scritture falliscono
    p.click('#f3Root .fld:has(b:text-is("XP totali")) .tg'); p.wait_for_timeout(700)
    t = p.inner_text('#f3Root'); o = outs(p).get('n0123456789ab')
    chk(o and o['st'] in ('attesa', 'local'), 'B: dopo il tocco la revoca non è ancora confermata (%s)' % (o and o['st']))
    chk('Revoca' in t and 'confermata dal server' not in t, 'B: l’interfaccia non dichiara ancora la conferma')
    p.wait_for_timeout(5000)
    o = outs(p).get('n0123456789ab')
    chk(o and o['st'] == 'attesa' and 'attesa di connessione' in p.inner_text('#f3Root'), 'B: dopo il fallimento: «in attesa di connessione» (%s)' % o)
    p.wait_for_timeout(16000)                                        # 4 s + 10 s di attesa crescente
    tries = p.evaluate("window.__st.tries"); o = outs(p).get('n0123456789ab')
    chk(tries >= 3, 'B: ripetizione automatica (tentativi %s)' % tries)
    chk(o and o['st'] == 'confermata' and 'Revoca confermata dal server' in p.inner_text('#f3Root'), 'B: alla fine «confermata dal server» (%s)' % o)
    chk('xp' not in p.evaluate("window.__st.cards.u1"), 'B: il campo è davvero assente dalla card cloud')
    chk(not errs, 'B: nessun errore di pagina %s' % errs[:2])
    # ---- C. offline: revoca in attesa, alla riconnessione parte subito ----
    p.evaluate("window.__st.fail=0"); p.click('#f3Root .fld:has(b:text-is("XP totali")) .tg'); p.wait_for_timeout(9500)      # riattiva (pubblica)
    c.set_offline(True); p.wait_for_timeout(300)
    p.evaluate("window.__f3off=true; Object.defineProperty(navigator,'onLine',{get:function(){return false},configurable:true})")
    p.click('#f3Root .fld:has(b:text-is("XP totali")) .tg'); p.wait_for_timeout(800)
    o = outs(p).get('n0123456789ab'); chk(o and o['st'] == 'attesa', 'C: offline → revoca «in attesa di connessione» (%s)' % o)
    chk('xp' in p.evaluate("window.__st.cards.u1"), 'C: offline la card cloud non è stata toccata')
    p.evaluate("Object.defineProperty(navigator,'onLine',{get:function(){return true},configurable:true})"); c.set_offline(False); p.evaluate("window.dispatchEvent(new Event('online'))"); p.wait_for_timeout(2500)
    o = outs(p).get('n0123456789ab'); chk(o and o['st'] == 'confermata' and 'xp' not in p.evaluate("window.__st.cards.u1"), 'C: alla riconnessione la revoca parte subito e viene confermata (%s)' % o)
    c.close(); b.close()
print('F12 UI: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
