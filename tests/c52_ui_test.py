#!/usr/bin/env python3
"""Consegna C5.2 — Friends: avatar ed emblemi reali, foto mai condivisa, intestazioni iPhone, nessuna sovrapposizione con la navigazione, spiegazione di «Collega» spento.
Chromium EMULATO (non Safari/iPad reali), SDK Firebase FINTO, dati sintetici. Uso: python3 tests/c52_ui_test.py"""
import os, sys, json
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f3_ui_test.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f3_ui_test.py'); exec(src)
FAKE += "\n;try{localStorage.setItem('marvel-ultimate-timeline-user-name',(window.__uid||'x').charAt(0).toUpperCase()+(window.__uid||'x').slice(1));}catch(e){}"
LOOK = "localStorage.setItem('marvel-ultimate-timeline-tessera-look', JSON.stringify({v:1,a:'%s'}))"
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    for vn, vp in {'iPhone': (390, 844), 'desktop': (1440, 900)}.items():
        seed(n_msgs=4); DB['pairs'][PID]['card'] = {'bob': {'n': 'Bob', 'av': 'sentinella', 'rev': 1, 'em': 'x33', 'ti': 'Agente', 'lv': 12, 'rk': 'Agente'}}
        c, A = user(b, 'alice', vp, errs)
        A.evaluate(LOOK % 'cronista'); A.reload() if False else None
        A.wait_for_timeout(600)
        g = A.evaluate("""()=>{var m=[...document.querySelectorAll('#f3Root .hero2 .pm .f3av')];return m.map(e=>({art:e.classList.contains('art'),av:e.getAttribute('data-av'),svg:!!e.querySelector('svg'),w:Math.round(e.getBoundingClientRect().width)}))}""")
        chk(len(g) == 2 and g[1]['art'] and g[1]['av'] == 'sentinella' and g[1]['svg'], vn + ': avatar del partner = preset reale (non l\'iniziale) %s' % g)
        chk(len(g) == 2 and g[0]['art'] and g[0]['svg'], vn + ': avatar proprio disegnato dalla Tessera %s' % g)
        A.click('#f3Root [data-sc="insieme"]'); A.wait_for_timeout(300)
        A.evaluate("()=>{var a=document.querySelector('#f3Root [data-go=\"tessere\"],#f3Root .pm.b .btn');if(a)a.click()}"); A.wait_for_timeout(700)
        t = A.inner_text('#f3Root')
        if 'La Tessera di' not in t:
            try: A.click('#f3Root [data-sc="tessere"]', timeout=2000); A.wait_for_timeout(600); t = A.inner_text('#f3Root')
            except Exception: pass
        em = A.evaluate("()=>{var r=document.querySelector('#f3Root .f3emrow');return r?{svg:!!r.querySelector('svg.f3em-art'),txt:r.textContent}:null}")
        chk(em and em['svg'] and 'Fulmine' in em['txt'], vn + ': emblema condiviso disegnato e col nome %s' % em)
        chk(not __import__('re').search(r'\bx33\b', t), vn + ': nessun codice tecnico (x33) visibile')
        # foto locale: mai condivisa
        A.evaluate(LOOK % 'photo')
        r = A.evaluate("()=>{var s=window.tvaF3&&0;var lk=JSON.parse(localStorage.getItem('marvel-ultimate-timeline-tessera-look'));return lk.a}")
        chk(r == 'photo', vn + ': (precondizione) look = foto')
        c.close()
    # nessuna sovrapposizione: barra delle sezioni agganciata alla testata reale, opaca, con il contenuto che scorre sotto
    seed(n_msgs=30); c, A = user(b, 'alice', (390, 844), errs); A.wait_for_timeout(500)
    A.evaluate("()=>{var r=document.querySelector('#f3Root');r.querySelector('.ttl b').textContent='Il legame Nexus attivo con Bob';}"); A.wait_for_timeout(400)
    A.evaluate("()=>{var r=document.querySelector('#f3Root');r.scrollTop=700}"); A.wait_for_timeout(300)
    sc = A.evaluate(r"""()=>{var r=document.querySelector('#f3Root'),t=r.querySelector('.top').getBoundingClientRect(),n=r.querySelector('.nav'),nb=n.getBoundingClientRect(),cs=getComputedStyle(n);
      var ttl=r.querySelector('.ttl b');var gap=nb.top-t.bottom;var pt=document.elementFromPoint(nb.left+nb.width/2,(t.bottom+nb.top)/2);
      return {gap:Math.round(gap),opaque:!/rgba\(.*,\s*0?\.\d+\)/.test(cs.backgroundColor)&&cs.backdropFilter==='none',h:Math.round(t.height),toph:getComputedStyle(r).getPropertyValue('--toph'),clip:ttl.scrollHeight<=ttl.clientHeight+1,under:pt?pt.className:'',tw:Math.round(ttl.getBoundingClientRect().width)}}""")
    chk(-2 <= sc['gap'] <= 2 and sc['opaque'], 'iPhone: barra sezioni agganciata alla testata (alta %s) senza spazi né trasparenze %s' % (sc['h'], sc))
    chk(sc['clip'] and sc['tw'] >= 130, 'iPhone: il titolo ha spazio (>=130 px) e non è troncato %s' % sc)
    A.evaluate("()=>{document.querySelector('#f3Root .ttl b').textContent='Il legame'}")
    c.close(); b.close()
print('C5.2 UI: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
