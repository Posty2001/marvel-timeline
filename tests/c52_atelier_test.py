#!/usr/bin/env python3
"""C5.2 — Atelier: categorie a tessere con icona anche con la scala di sistema (≥768 px, nessuna soglia di altezza); 3 colonne solo ≥1180×600. Chromium EMULATO."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
OUT = sys.argv[1] if len(sys.argv) > 1 else ''
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for (w, h) in ((1093, 650), (1152, 700), (1229, 576), (1024, 768), (1440, 900), (390, 844)):
        c, pg = H.boot(b, dict(H.PERS), w, h); H.open_tessera(pg); pg.wait_for_timeout(800)
        pg.evaluate("()=>{var t=[...document.querySelectorAll('.t2-tab,[role=tab]')].find(x=>/Atelier/.test(x.textContent)); if(t) t.click()}"); pg.wait_for_timeout(1000)
        r = pg.evaluate("""()=>({ci:document.querySelectorAll('#t2Cats .t2-ci').length,cols:getComputedStyle(document.getElementById('t2Cats')).display,aside:!!document.getElementById('t2Aside'),combo:[...document.querySelectorAll('#t2Cats .t2-cat')].filter(x=>/Combinazioni/.test(x.textContent)).map(x=>getComputedStyle(x).display)[0],ovf:document.documentElement.scrollWidth>innerWidth+1})""")
        wide = w >= 1180 and h >= 600
        chk(not r['ovf'], '%dx%d: nessun overflow orizzontale' % (w, h))
        if w >= 768:
            chk(r['ci'] == 9 and r['cols'] == 'grid', '%dx%d: categorie a tessere con icona %s' % (w, h, r))
            chk(r['aside'] == wide, '%dx%d: colonna destra solo con ≥1180×600 %s' % (w, h, r))
            chk((r['combo'] == 'none') == wide, '%dx%d: scheda Combinazioni nascosta solo con 3 colonne %s' % (w, h, r))
        else:
            chk(r['ci'] == 0, '%dx%d: iPhone invariato (nessuna tessera) %s' % (w, h, r))
        if OUT: pg.screenshot(path=os.path.join(OUT, 'atelier_%dx%d.png' % (w, h)))
        c.close()
    b.close()
print('C5.2 Atelier: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
