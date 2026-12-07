#!/usr/bin/env python3
"""Q3 — avvio a freddo OFFLINE del Quiz con il catalogo esteso (Chromium emulato): dopo l'installazione del Service Worker, senza rete, il Quiz si apre e carica
i moduli Q3 e tutti gli shard Q2 dalla cache (precache non bloccante)."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
base = os.path.dirname(URL); ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(bypass_csp=True); p = c.new_page()
    p.goto(URL); p.evaluate("navigator.serviceWorker.ready.then(()=>1)"); 
    p.wait_for_function("navigator.serviceWorker.controller||true"); t0 = time.time()
    names = ['MCU', 'SPI', 'XMN', 'SER', 'ALT', 'ANI', 'FUM', 'profili']
    while time.time() - t0 < 60:
        n = p.evaluate("async()=>{const ks=await caches.keys();let n=0;for(const k of ks){const c=await caches.open(k);for(const nm of %r){if(await c.match('/quiz2/data/q2/'+nm+'.json'))n++;}}return n}" % names)
        if n >= len(names): break
        p.wait_for_timeout(1000)
    chk('1 shard del catalogo Q2 precaricati dal Service Worker (8/8)', n >= len(names), str(n))
    files = p.evaluate("async()=>{const out={};for(const f of ['spoiler','formats','engine2']){let h=false;for(const k of await caches.keys()){if(await (await caches.open(k)).match('/quiz2/'+f+'.js'))h=true}out[f]=h}return out}")
    chk('2 moduli Q3 in cache', all(files.values()), str(files))
    c.set_offline(True); q = c.new_page(); errs = []; q.on('pageerror', lambda e: errs.append(str(e)))
    q.goto(base + '/quiz/index.html'); q.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready", timeout=30000)
    cnt = q.evaluate("TVAQuizQ3.state.counts")
    chk('3 Quiz offline: catalogo esteso caricato (4.791 domande Q2)', cnt['q2'] == 4791 and not q.evaluate("TVAQuizQ3.state.error"), str(cnt))
    chk('4 nessun errore di pagina offline', not errs, str(errs[:2]))
    b.close()
print('\n%d ok, %d falliti' % (ok, bad)); sys.exit(1 if bad else 0)
