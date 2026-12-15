#!/usr/bin/env python3
"""Friends 3.0 F1.3 — apertura REALE del nuovo Friends dall'app intera (CSS, caricatore, cancelli del guscio e navigazione veri; solo la rete Firebase è SIMULATA).
Parte dallo stato reale della Home (homeHubExited NON spuntato): è la condizione in cui il pannello risultava generato ma invisibile (display:none dai cancelli del guscio).
Chromium EMULATO (non Safari). Uso: python3 tests/f13_open_test.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
base = os.path.dirname(URL)
FAKE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f1_ui_test.py')).read().split('FAKE = r"""')[1].split('"""')[0]
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
INFO = """()=>{var r=document.getElementById('f3Root');if(!r)return null;var cs=getComputedStyle(r),q=r.getBoundingClientRect();return {hidden:r.hidden,disp:cs.display,vis:cs.visibility,w:q.width,h:q.height,n:document.querySelectorAll('#f3Root').length,top:(function(){var e=document.elementFromPoint(q.width/2,Math.min(q.height,innerHeight)/2);return !!(e&&r.contains(e))})(),lock:document.documentElement.style.overflow,hub:[journeyStarted.checked,homeHubExited.checked]}}"""
def visible(i): return bool(i) and not i['hidden'] and i['disp'] != 'none' and i['w'] >= 300 and i['h'] >= 300 and i['top']
def boot(b, vp, scheme, theme=None, sw='block'):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, service_workers=sw, color_scheme=scheme); errs = []
    if theme: c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-friends3-nexus-v1',%s)" % json.dumps(json.dumps({'v': 1, 'theme': theme})))
    p = c.new_page(); p.on('pageerror', lambda e: errs.append(str(e)))
    p.route('**/friends3/net.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
    p.goto(base + '/index.html'); p.wait_for_timeout(2200)
    p.click('#journeyStartBtn'); p.wait_for_timeout(2200)      # registrazione reale
    p.get_by_text('Inizia la timeline').click(); p.wait_for_timeout(2500)   # Home reale
    return c, p, errs
def wait_open(p):
    try: p.wait_for_selector('#f3Root .app', timeout=12000)
    except Exception: pass
    p.wait_for_timeout(500); return p.evaluate(INFO)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for name, vp in (('iPhone', (390, 844)), ('iPad verticale', (820, 1180)), ('iPad orizzontale', (1180, 820))):
        for scheme, theme in (('dark', None), ('light', 'light'), ('light', None)):
            tag = '%s/%s/%s' % (name, scheme, theme or 'auto')
            c, p, errs = boot(b, vp, scheme, theme)
            st = p.evaluate("[journeyStarted.checked,homeHubExited.checked]")
            chk(st == [True, False], tag + ': stato reale della Home (homeHubExited non spuntato) %s' % st)
            # 1) dal pulsante Friends della barra
            p.click('#appTabFriends'); i = wait_open(p)
            chk(visible(i), tag + ': Friends dal pulsante della barra VISIBILE %s' % i)
            chk(i and i['n'] == 1, tag + ': un solo #f3Root')
            chk(p.evaluate("!!document.querySelector('#tfRoot') ? document.getElementById('tfRoot').hidden : true"), tag + ': il Friends classico non si apre sopra')
            chk(bool(p.query_selector('#f3Root #f3e')) or bool(p.query_selector('#f3Root .app')), tag + ': registrazione/accesso o schermata Insieme presenti')
            chk(p.evaluate("document.getElementById('f3Root').contains(document.activeElement)"), tag + ': il focus è dentro il pannello')
            # 2) chiusura e riapertura
            p.click('#f3Root .ibtn[aria-label="Chiudi Friends"]'); p.wait_for_timeout(500)
            i = p.evaluate(INFO); chk(i and i['hidden'] and i['lock'] == '', tag + ': chiuso, scorrimento ripristinato %s' % i)
            p.click('#appTabFriends'); i = wait_open(p); chk(visible(i), tag + ': riapertura VISIBILE')
            p.keyboard.press('Escape'); p.wait_for_timeout(400); i = p.evaluate(INFO); chk(i and i['hidden'], tag + ': Esc chiude')
            if name == 'iPhone' and scheme == 'dark':
                # 3) funzioni classiche raggiungibili dal nuovo Friends; Squadre non più in navigazione
                p.click('#appTabFriends'); wait_open(p); chk(p.evaluate("!document.getElementById('f3Classic')"), tag + ': nessuna voce «Funzioni classiche» nel nuovo Friends (F4-05)'); p.click('#f3Root .ibtn[aria-label="Chiudi Friends"]'); p.evaluate("window.dispatchEvent(new Event('tva-friends-classic'))"); p.wait_for_timeout(800)
                chk(p.evaluate("!!document.getElementById('tfRoot') && !document.getElementById('tfRoot').hidden"), tag + ': «Funzioni classiche» apre il Friends classico')
                tabs = p.evaluate("[...document.querySelectorAll('#tfRoot .tf-tab')].map(e=>e.getAttribute('data-tab'))")
                chk('squadre' not in tabs and 'varianti' in tabs and 'serate' in tabs and 'sfide' in tabs, tag + ': tab classici senza Squadre %s' % tabs)
                chk(p.evaluate("document.querySelector('#tfNexus') && document.querySelector('#tfNexus').textContent.trim()") == 'Nuovo Friends', tag + ': pulsante verso il nuovo Friends distinto dal tab «Nexus»')
                p.click('#tfNexus'); i = wait_open(p); chk(visible(i), tag + ': dal classico al nuovo Friends VISIBILE')
                p.keyboard.press('Escape'); p.wait_for_timeout(300)
                # 4) dalla Tessera
                p.click('#appTabTessera'); p.wait_for_timeout(2500)
                lk = p.query_selector('#tesseraFriendsLink')
                if lk:
                    p.evaluate("document.getElementById('tesseraFriendsLink').click()"); i = wait_open(p); chk(visible(i), tag + ': Friends dalla Tessera VISIBILE %s' % i)
                else: chk(False, tag + ': link Friends della Tessera assente')
            chk(not errs, tag + ': nessun errore di pagina %s' % errs[:2]); c.close()
    # 5) Service Worker attivo (build distribuita): stesso percorso con il SW registrato
    c, p, errs = boot(b, (390, 844), 'dark', None, sw='allow'); p.wait_for_timeout(2500)
    p.reload(); p.wait_for_timeout(3000)
    reg = p.evaluate("navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(r=>!!r)")
    p.click('journeyStartBtn' if False else '#journeyStartBtn') if p.query_selector('#journeyStartBtn') and p.evaluate("!journeyStarted.checked") else None
    p.wait_for_timeout(1500)
    if p.get_by_text('Inizia la timeline').first.is_visible(): p.get_by_text('Inizia la timeline').click(); p.wait_for_timeout(2000)   # B3: l'utente già registrato salta la registrazione (pulsante presente ma nascosto)
    chk(p.evaluate("!homeHubExited.checked"), 'SW: Home reale (hub non uscito)')
    p.click('#appTabFriends'); i = wait_open(p); chk(visible(i), 'Service Worker attivo (registrato=%s): Friends VISIBILE %s' % (reg, i)); c.close()
print('f13: %d ok, %d fail' % (ok, fail)); sys.exit(1 if fail else 0)
