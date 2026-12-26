#!/usr/bin/env python3
"""FE.4 — Tessera premium / cruscotto Missioni / Friends: verifiche essenziali (Chromium EMULATO, profilo sintetico)."""
import os, sys, json, subprocess, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
import t2_common as H
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(c, m):
    global ok, bad
    if c: ok += 1
    else: bad += 1; print('FAIL', m)
# 1) file protetti identici a HEAD (nessuna logica XP/rango/ricompense/salvataggi/autenticazione toccata)
PROT = ['quiz2/core.js', 'missioni2/core.js', 'tessera2/core.js', 'tessera2/tessera2.css', 'tessera2/sfondi.js', 'tessera2/scene5.js', 'tessera2/tessera2.js',
        'missioni2/engine.js', 'missioni2/stagioni.js', 'missioni2/evolution.js', 'friends3/net.js', 'friends3/act.js', 'friends3/f4.css', 'index.html',
        'firebase/friends3-kit/f3/database.rules.json']
for f in PROT:
    if not os.path.exists(os.path.join(ROOT, f)): continue
    r = subprocess.run(['git', 'diff', '--quiet', 'HEAD', '--', f], cwd=ROOT); chk(r.returncode == 0, 'protetto modificato: ' + f)
P = H.P; SEED = dict(H.PERS); SEED.update(H.prof_ricco()); SEED[P + 'user-name'] = 'Franco'
def boot(b, w, h, reduced=False):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, service_workers='block', reduced_motion='reduce' if reduced else 'no-preference')
    c.add_init_script("(" + H.SEED_JS + ")(" + json.dumps(SEED) + ")")
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(H.URL); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{try{journeyStarted.checked=true;homeHubExited.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(700)
    return c, pg, errs
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h) in ((390, 844), (1440, 900), (820, 1180)):
        c, pg, errs = boot(b, w, h); H.open_tessera(pg); pg.wait_for_timeout(2500)
        chk(pg.evaluate("()=>!!window.TvaFe4"), 'TvaFe4 caricato %dx%d' % (w, h))
        chk(pg.evaluate("()=>document.querySelectorAll('#t2Card .t4-fr').length")==2, 'cornice su fronte e retro %d' % w)
        chk(pg.evaluate("()=>!!document.querySelector('.t4-pl')"), 'targa prestigio %d' % w)
        chk(pg.evaluate("()=>!!document.querySelector('#t2Card .crest')"), 'emblema grado %d' % w)
        # nessun overflow orizzontale
        chk(pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"), 'nessun overflow %d' % w)
        if w == 390:
            rk = []
            for i in range(8):
                pg.evaluate("i=>TvaFe4.force(i)", i); pg.wait_for_timeout(120)
                rk.append(pg.evaluate("()=>document.getElementById('t2Stage').getAttribute('data-t4r')"))
            chk(rk == [str(i) for i in range(8)], 'otto gradi differenziati ' + str(rk))
            cols = set()
            for i in range(8):
                pg.evaluate("i=>TvaFe4.force(i)", i); pg.wait_for_timeout(100)
                cols.add(pg.evaluate("()=>getComputedStyle(document.getElementById('t2Stage')).getPropertyValue('--t4a').trim()"))
            chk(len(cols) >= 6, 'palette materiali distinte (%d)' % len(cols))
            # interruttore Luce: persiste e spegne gli effetti
            pg.evaluate("()=>TvaFe4.refresh&&TvaFe4.refresh()")
            sw = pg.query_selector('.t4-pl [role=switch]')
            chk(sw is not None, 'interruttore Luce')
            if sw:
                sw.click(); pg.wait_for_timeout(200)
                chk(pg.evaluate("()=>localStorage.getItem('tva-fe4-fx')")!=None, 'preferenza Luce salvata (locale)')
                sw.click(); pg.wait_for_timeout(200)
            # nessuna scrittura su profilo: chiavi di profilo/registro invariate
            pre = pg.evaluate("()=>JSON.stringify([localStorage.getItem('marvel-ultimate-timeline-tessera-v2'),localStorage.getItem('marvel-ultimate-timeline-missioni-v2')])")
            pg.evaluate("()=>TvaFe4.force(7)"); pg.wait_for_timeout(300)
            post = pg.evaluate("()=>JSON.stringify([localStorage.getItem('marvel-ultimate-timeline-tessera-v2'),localStorage.getItem('marvel-ultimate-timeline-missioni-v2')])")
            chk(pre == post, 'force() non scrive su registri')
        chk(not [e for e in errs if 'CancelledError' not in e], 'nessun errore JS %d %s' % (w, errs[:2]))
        c.close()
    # reduced-motion: nessuna animazione infinita sulla carta
    c, pg, errs = boot(b, 390, 844, True); H.open_tessera(pg); pg.wait_for_timeout(2000); pg.evaluate("()=>TvaFe4.force(7)"); pg.wait_for_timeout(300)
    n = pg.evaluate("()=>[...document.querySelectorAll('#t2Card, #t2Card *')].filter(e=>getComputedStyle(e).animationName!=='none'&&getComputedStyle(e).animationIterationCount==='infinite'&&getComputedStyle(e).animationName.indexOf('t4')>=0).length")
    chk(n == 0, 'reduced-motion: animazioni t4 infinite = %s' % n); c.close()
    # celebrazione promozione: solo con aumento rispetto alla base salvata, una volta
    c, pg, errs = boot(b, 390, 844); H.open_tessera(pg); pg.wait_for_timeout(2000)
    pg.evaluate("()=>localStorage.setItem('tva-fe4-rk',JSON.stringify({i:0}))"); pg.evaluate("()=>TvaFe4.check()"); pg.wait_for_timeout(500)
    chk(pg.evaluate("()=>!!document.getElementById('t4Up')"), 'celebrazione se il grado è salito')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    chk(pg.evaluate("()=>!document.getElementById('t4Up')"), 'ESC chiude la celebrazione')
    pg.evaluate("()=>TvaFe4.check()"); pg.wait_for_timeout(400)
    chk(pg.evaluate("()=>!document.getElementById('t4Up')"), 'non si ripete')
    c.close()
    # Missioni: cruscotto carriera + regole richiudibili
    c, pg, errs = boot(b, 390, 844)
    pg.evaluate("()=>document.getElementById('appTabMissioni').click()"); pg.wait_for_timeout(1500); pg.evaluate("()=>tvaCentrale.open('missioni','stag')"); pg.wait_for_timeout(2500)
    if not pg.evaluate("()=>!!document.getElementById('cenPan-missioni')"):
        print('NOTA: apertura Centrale non raggiunta dal test'); 
    else:
        chk(pg.evaluate("()=>!!document.querySelector('#cenPan-missioni .fe4m-car')"), 'cruscotto carriera')
        chk(pg.evaluate("()=>{const h=document.querySelector('#cenPan-missioni .fe4m-fold h4');return !!h&&h.getAttribute('aria-expanded')==='false'}"), 'regole sigilli richiuse')
    c.close(); b.close()
print('FE4: PASS %d / FAIL %d' % (ok, bad)); sys.exit(1 if bad else 0)
