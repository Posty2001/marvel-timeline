#!/usr/bin/env python3
"""Friends 3.0 F2 — apertura REALE della chat dall'app intera (CSS, caricatore, cancelli del guscio, navigazione veri; solo il database Firebase è SIMULATO
con lo stesso SDK finto di f2_ui_test). Parte dallo stato reale della Home (homeHubExited NON spuntato), apre Friends dalla barra, entra in Chat/Avvisi/Archivio,
invia un messaggio e controlla visibilità, assenza di sovrapposizioni con la linguetta Miss Minutes e assenza di scorrimento orizzontale.
Chromium EMULATO (non Safari). Uso: python3 tests/f2_open_test.py"""
import os, sys, json
sys.argv = ['x']
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f2_ui_test.py'), encoding='utf-8').read().split("with sync_playwright() as pw:")[0]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); __file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f2_ui_test.py'); exec(src)
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
def real_home(b, uid, vp, errs, scheme='dark'):
    global PUMP
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, color_scheme=scheme, service_workers='block')
    c.expose_function('f3db', rpc); c.add_init_script('window.__uid=%s;' % json.dumps(uid)); c.add_init_script(FAKE); c.route('**/friends3/vendor/firebase/**', lambda r: r.abort())   # CA: l'SDK classico ora è locale e sovrascriverebbe l'SDK finto (prima gstatic era bloccato dal proxy)
    p = c.new_page(); PUMP = p; p.on('pageerror', lambda e: errs.append(uid + ': ' + str(e)))
    p.goto(base + '/index.html'); p.wait_for_timeout(2200)
    p.click('#journeyStartBtn'); p.wait_for_timeout(2200)
    p.get_by_text('Inizia la timeline').click(); p.wait_for_timeout(2500)
    return c, p
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    for name, vp in (('iPhone', (390, 844)), ('iPad verticale', (820, 1180)), ('iPad orizzontale', (1180, 820))):
        seed(8); c, p = real_home(b, 'alice', vp, errs)
        chk(p.evaluate("[journeyStarted.checked,homeHubExited.checked]") == [True, False], name + ': stato reale della Home')
        p.click('#appTabFriends'); p.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); p.wait_for_timeout(1500)
        r = p.evaluate("(function(){var r=document.getElementById('f3Root'),q=r.getBoundingClientRect();return [getComputedStyle(r).display,q.width,q.height]})()")
        chk(r[0] != 'none' and r[1] >= 300 and r[2] >= 300, name + ': pannello Friends visibile dalla Home reale %s' % (r,))
        nav(p, 'chat'); p.wait_for_selector('#f3Root .chlist', timeout=8000)
        chk(p.evaluate("(function(){var e=document.querySelector('#f3Root .chcomp'),q=e.getBoundingClientRect();return getComputedStyle(e).display!=='none'&&q.height>20&&q.bottom<=innerHeight+1})()"), name + ': composer visibile dentro lo schermo')
        p.fill('#f3chT', 'Prova dalla Home reale'); p.click('#f3Root .chsend'); p.wait_for_timeout(1200)
        chk(any(v['t'] == 'Prova dalla Home reale' for v in dbchat().values()), name + ': il messaggio arriva al database')
        chk(p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), name + ': nessuno scorrimento orizzontale')
        g = p.evaluate("(function(){var f=document.querySelector('#mmFab'),s=document.querySelector('#f3Root .chsend');if(!f||!s)return null;var a=f.getBoundingClientRect(),b=s.getBoundingClientRect();return [Math.min(a.right,b.right)-Math.max(a.left,b.left),Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)]})()")
        chk(g is None or not (g[0] > 0 and g[1] > 0), name + ': Invia non sovrapposto alla linguetta Miss Minutes')
        for sc in ('notes', 'archivio', 'insieme'):
            p.evaluate("document.activeElement&&document.activeElement.blur()"); nav(p, sc); p.wait_for_timeout(300)
            chk(p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), name + ': %s senza scorrimento orizzontale' % sc)
        # chiusura e riapertura: Home di nuovo raggiungibile
        p.evaluate("window.tvaF3.close()"); p.wait_for_timeout(500)
        chk(p.evaluate("(function(){var r=document.getElementById('f3Root');return !r||r.hidden||getComputedStyle(r).display==='none'})()"), name + ': chiusura di Friends')
        c.close()
    chk(not errs, 'nessun errore JS di pagina: %s' % errs[:3]); b.close()
print('F2 OPEN: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
