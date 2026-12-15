#!/usr/bin/env python3
"""CP0: legge i contatori VISUALIZZATI dall'app (Atlas, catalogo, Osservatorio, Home) in Chromium emulato. Sola lettura."""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(); c, pg = H.boot(b, {}, 390, 844)
    pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(3500)
    t = pg.evaluate("()=>document.body.innerText")
    out['atlas_home_righe_con_numeri'] = [l.strip() for l in t.split('\n') if re.search(r'\d{2,}', l) and re.search(r'identit|univers|scheda|schede|voci|person|relazion|dimension|variant', l, re.I)][:30]
    out['atlas_home_testo_primo'] = t[:1500]
    # catalogo
    try:
        pg.evaluate("()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/catalogo|esplora|sfoglia/i.test(x.textContent));b&&b.click()}"); pg.wait_for_timeout(2500)
        t2 = pg.evaluate("()=>document.body.innerText"); out['catalogo_righe'] = [l.strip() for l in t2.split('\n') if re.search(r'\d{3,}', l)][:30]
    except Exception as e: out['catalogo_errore'] = str(e)[:120]
    # Osservatorio
    try:
        pg.evaluate("()=>{const b=document.querySelector('[data-portal=mv]');b&&b.click()}"); pg.wait_for_timeout(3000)
        t3 = pg.evaluate("()=>document.body.innerText"); out['osservatorio_righe'] = [l.strip() for l in t3.split('\n') if re.search(r'\d{2,}', l)][:30]
    except Exception as e: out['osservatorio_errore'] = str(e)[:120]
    out['api'] = pg.evaluate("()=>({a3:typeof window.tvaA3, mm:typeof window.tvaMissMinutesHost, db:typeof window.tvaA3Db})")
print(json.dumps(out, ensure_ascii=False, indent=1))
