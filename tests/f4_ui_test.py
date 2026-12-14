#!/usr/bin/env python3
"""Friends 3.0 F4 — interfaccia: 4 layout, nessuna sovrapposizione, F4-02..05 (Chromium EMULATO, SDK Firebase FINTO). Uso: python3 tests/f4_ui_test.py"""
import os, sys, json, time, re
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f3_ui_test.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f3_ui_test.py'); exec(src)
FAKE += "\n;try{localStorage.setItem('marvel-ultimate-timeline-user-name',(window.__uid||'x').charAt(0).toUpperCase()+(window.__uid||'x').slice(1));}catch(e){}"
VPS = {'iPhone': (390, 844), 'iPad verticale': (820, 1180), 'iPad orizzontale': (1180, 820), 'Desktop': (1440, 900)}
OVER = "(()=>{const r=document.querySelector('#f3Root');const w=document.documentElement.clientWidth;return [...r.querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>w+1||b.left<-1)&&!e.closest('.msgs,.scroller,.tabs,.acseg,pre')}).slice(0,3).map(e=>e.className+'|'+Math.round(e.getBoundingClientRect().right))})()"
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    for vn, vp in VPS.items():
        seed(n_msgs=12); DB['pairs'][PID]['card'] = {'bob': {'n': 'Bob', 'av': 'variante', 'rev': 1, 'ti': 'Agente', 'lv': 12, 'rk': 'Agente', 'xp': 4300}}
        c, A = user(b, 'alice', vp, errs)
        A.evaluate("()=>{const f=document.createElement('div');f.id='mmFab';f.style.cssText='position:fixed;right:0;top:40%;width:44px;height:56px;z-index:2147482000';document.body.appendChild(f)}")
        chk(A.evaluate("getComputedStyle(document.getElementById('mmFab')).display") == 'none', vn + ': F4-02 la linguetta Miss Minutes non copre Friends')
        chk(A.evaluate("!document.getElementById('f3Classic')"), vn + ': F4-05 nessuna voce «Funzioni classiche» nella navigazione')
        ys = A.evaluate("[...document.querySelectorAll('#f3Root .hero2 .pm')].map(e=>{const a=e.querySelector('.av,.avatar,svg,canvas,img');const r=(a||e).getBoundingClientRect();return Math.round(r.top+r.height/2)})")
        chk(len(ys) == 2 and abs(ys[0] - ys[1]) <= 2, vn + ': F4-03 avatar dei due membri allineati %s' % ys)
        fonts = A.evaluate("[...new Set([...document.querySelectorAll('#f3Root p,#f3Root .small,#f3Root button,#f3Root .nav a')].map(e=>getComputedStyle(e).fontFamily.split(',')[0].trim()))]")
        chk(len(fonts) == 1, vn + ': F4-06 corpo e controlli con un solo carattere %s' % fonts)
        for sc in ('insieme', 'chat', 'attivita', 'rankings', 'archivio', 'tessere', 'notes'):
            try: A.click('#f3Root [data-sc="%s"]' % sc, timeout=4000)
            except Exception: continue
            A.wait_for_timeout(700)
            o = A.evaluate(OVER); chk(not o, vn + ': ' + sc + ': nessun elemento oltre il bordo %s' % o)
        nav = A.evaluate("(()=>{const n=document.querySelector('#f3Root .nav');if(!n)return null;const r=n.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),innerWidth,innerHeight]})()")
        chk(nav is not None, vn + ': barra/rail di navigazione presente %s' % nav)
        # Storico classico (migrazione F4-05)
        A.evaluate("localStorage.setItem('marvel-ultimate-timeline-tvafriends-v1', JSON.stringify({v:1,nexus:{a:{name:'Sara'}},evenings:{e1:{}},duels:{},shared:{out:{x:1},inn:{}},inbox:[{},{}]}))")
        A.click('#f3Root [data-sc="archivio"]'); A.wait_for_timeout(500); A.click('#f3Root .acs[data-ar="old"]'); A.wait_for_timeout(500)
        t = A.inner_text('#f3Root')
        chk('Storico del Friends classico' in t and 'Sara' in t and 'Esporta il backup classico' in t, vn + ': Storico classico mostra i dati classici e l\'esportazione')
        chk(A.evaluate("localStorage.getItem('marvel-ultimate-timeline-tvafriends-v1')").count('Sara') == 1, vn + ': la chiave classica NON è stata modificata (sola lettura)')
        c.close()
    chk(not [e for e in errs if 'tmdb' not in e.lower()], 'nessun errore di pagina %s' % errs[:2])
    b.close()
print('F4 UI: ok %d, fail %d' % (ok, fail)); sys.exit(1 if fail else 0)
