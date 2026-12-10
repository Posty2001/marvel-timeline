#!/usr/bin/env python3
"""Friends 3.0 F1 — test UI (Chromium EMULATO, non Safari/iPad reali). Rete SIMULATA: friends3/net.js è sostituito da un trasporto finto (nessun contatto con Firebase).
Uso: python3 tests/f1_ui_test.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
base = os.path.dirname(URL)
FAKE = r"""
(function(W){
var st={user:null,cb:null,pairs:[],pend:[]}; W.__f3fake=st;
function P(v){return Promise.resolve(v);}
W.tvaF3Net=Object.freeze({
 init:function(){return P();}, serverNow:function(){return Date.now();}, online:function(){return navigator.onLine!==false;}, state:{}, stopAll:function(){},
 auth:{onChange:function(cb){st.cb=cb;setTimeout(function(){cb(st.user);},0);return function(){};},
  login:function(e,p){st.user={uid:'u1',email:e,verified:/ok/.test(e)};st.cb(st.user);return P();},
  register:function(e,p){st.user={uid:'u1',email:e,verified:false};st.cb(st.user);return P();},
  logout:function(){st.user=null;st.cb(null);return P();}, resend:function(){return P();}, reset:function(){return P();},
  refreshVerified:function(){st.user.verified=true;return P(true);}},
 nexus:{watchPairs:function(u,cb){setTimeout(function(){cb([]);},0);return function(){};},watchNexus:function(){return function(){};},
  create:function(){return P('n0123456789ab');},invite:function(){return P({text:'N0123-4567-89AB-CDEF-GHJK-MNPQ',h:'a'.repeat(64),exp:Date.now()+86400000});},
  revoke:function(){return P();},accept:function(){return P({pid:'n0123456789ab',h:'b'.repeat(64),ts:Date.now()});},probeMember:function(){return P(false);},
  linkUserPair:function(){return P();},confirm:function(){return P();},close:function(){return P();},consent:function(){return P();},withdraw:function(){return P();},
  reopen:function(){return P();},block:function(){return P();},unblock:function(){return P();},publishCard:function(){return P();},removeCard:function(){return P();}}
});})(window);
"""
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
def sess(b, vp, scheme='dark'):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, color_scheme=scheme, service_workers='block')
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.route('**/friends3/net.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    p.goto(base + '/index.html'); p.wait_for_timeout(2500)
    p.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); p.wait_for_timeout(700)
    return c, p, errs
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for name, vp in (('iPhone', (390, 844)), ('iPad verticale', (820, 1180)), ('iPad orizzontale', (1180, 820))):
        c, p, errs = sess(b, vp)
        chk(p.evaluate("!!(window.tvaF3&&window.tvaF3.enabled())"), name + ': tvaF3 abilitato su localhost')
        chk(p.evaluate("window.tvaFriends3===undefined||window.tvaFriends3.enabled()===false"), name + ': ramo Firestore legacy spento')
        p.evaluate("window.tvaF3.open()"); p.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); p.wait_for_timeout(500)
        chk(p.evaluate("document.querySelector('#f3Root').getAttribute('data-t')") == 'dark', name + ': tema scuro predefinito')
        chk('Accedi' in p.inner_text('#f3Root'), name + ': schermata di accesso')
        # nessuna sovrapposizione con la linguetta di Miss Minutes: i controlli di Friends restano a sinistra del FAB
        ov = p.evaluate("""(function(){var fab=document.getElementById('mmFab');var r=document.querySelector('#f3Root');var worst=0;var fr=fab?fab.getBoundingClientRect():null;
          Array.prototype.forEach.call(r.querySelectorAll('button,input,a'),function(e){var q=e.getBoundingClientRect();if(!q.width||!fr)return;
          var ix=Math.min(q.right,fr.right)-Math.max(q.left,fr.left),iy=Math.min(q.bottom,fr.bottom)-Math.max(q.top,fr.top);if(ix>0&&iy>0)worst++;});return worst;})()""")
        chk(ov == 0, name + ': nessun controllo sotto la linguetta Miss Minutes (%s)' % ov)
        chk(p.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1"), name + ': nessuno scorrimento orizzontale')
        # registrazione -> verifica -> hub
        p.click('#f3Root .tabs2 button:nth-child(2)'); p.fill('#f3e', 'a@b.it'); p.fill('#f3p', 'password1'); p.fill('#f3p2', 'password1'); p.click('#f3Root .btn.p.w'); p.wait_for_timeout(600)
        chk('Verifica l’e-mail' in p.inner_text('#f3Root'), name + ': dopo la registrazione serve la verifica')
        p.click('#f3Root .btn.p.w'); p.wait_for_timeout(800)
        chk('Nessun Nexus' in p.inner_text('#f3Root'), name + ': hub «Nessun Nexus» dopo la verifica')
        # tema chiaro/automatico
        p.click('#f3Root header .ibtn[aria-label="Account e impostazioni"]'); p.wait_for_timeout(300)
        p.click('#f3Root .seg button:nth-child(2)'); p.wait_for_timeout(300)
        chk(p.evaluate("document.querySelector('#f3Root').getAttribute('data-t')") == 'light', name + ': tema chiaro selezionabile')
        chk(p.evaluate("(localStorage.getItem('marvel-ultimate-timeline-friends3-nexus-v1')||'').indexOf('light')>0"), name + ': tema salvato solo localmente')
        chk(not [e for e in errs if 'f3' in e.lower() or 'friends' in e.lower()], name + ': nessun errore di pagina (%s)' % errs[:2])
        p.screenshot(path='/tmp/f1_%s.png' % name.replace(' ', '_'))
        c.close()
    # host non consentito: nessuna apertura (simulato con kill-switch)
    c = b.new_context(); c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-friends3-off','1')"); p = c.new_page(); p.goto(base + '/index.html'); p.wait_for_timeout(1500)
    chk(p.evaluate("window.tvaF3.enabled()") is False, 'kill-switch locale spegne Friends 3.0'); c.close()
    b.close()
print('ok', ok, 'fail', fail); sys.exit(1 if fail else 0)
