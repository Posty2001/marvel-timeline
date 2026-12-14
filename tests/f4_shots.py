#!/usr/bin/env python3
"""Friends 3.0 F4 — screenshot di tutte le sezioni su 4 layout (Chromium EMULATO, SDK Firebase FINTO, dati sintetici). Uso: python3 tests/f4_shots.py <cartella_uscita>"""
import os, sys, json, time, re
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/f4_shots'; sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f3_ui_test.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f3_ui_test.py'); exec(src)
FAKE += "\n;try{localStorage.setItem('marvel-ultimate-timeline-user-name',(window.__uid||'x').charAt(0).toUpperCase()+(window.__uid||'x').slice(1));}catch(e){}"
os.makedirs(OUT, exist_ok=True)
VPS = {'iphone': (390, 844), 'ipad_v': (820, 1180), 'ipad_o': (1180, 820), 'desktop': (1440, 900)}
SECS = ['insieme', 'chat', 'attivita', 'rankings', 'archivio', 'tessere', 'notes']
with sync_playwright() as pw:
    b = pw.chromium.launch(); errs = []
    for vn, vp in VPS.items():
        seed(n_msgs=24); DB['pairs'][PID]['card'] = {'bob': {'n': 'Bob', 'av': 'variante', 'rev': 1, 'ti': 'Agente del Tempo', 'lv': 12, 'rk': 'Agente', 'xp': 4300}}
        c, A = user(b, 'alice', vp, errs)
        for s in SECS:
            try:
                if s == 'tessere': A.click('#f3Root [data-sc="tessere"]', timeout=4000)
                elif s == 'notes': A.click('#f3Root [data-sc="notes"]', timeout=4000)
                else: A.click('#f3Root [data-sc="%s"]' % s, timeout=4000)
                A.wait_for_timeout(900)
            except Exception as e: print('skip', vn, s, str(e)[:60]); continue
            A.screenshot(path=os.path.join(OUT, '%s_%s.png' % (vn, s)))
        c.close()
    b.close()
print('ok', OUT, errs[:2])
