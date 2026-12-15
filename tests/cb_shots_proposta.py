#!/usr/bin/env python3
"""Consegna B: screenshot delle anteprime PROPOSTE (4 pagine × 4 formati scuro; iPhone+desktop chiaro) + audit overflow/bersagli. Chromium emulato.
Uso: python3 tests/cb_shots_proposta.py --out /tmp/cb/proposta"""
import os, sys, argparse, json
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/cb/proposta'); a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); d = root + '/docs/consolidamento/consegna-b/anteprime/'
PAGES = ['home', 'arcade', 'rankings-archivio', 'rankings-editor']
FM = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
JS = """() => { const r={ovx: document.documentElement.scrollWidth>innerWidth+1, small:[]};
 document.querySelectorAll('a,button,.chip,.tab,.bar-i,.rail-i').forEach(e=>{const b=e.getBoundingClientRect(); if(b.width&&b.height&&(b.height<40||b.width<40)&&getComputedStyle(e).display!=='none') r.small.push((e.className||e.tagName)+':'+Math.round(b.width)+'x'+Math.round(b.height));});
 return r; }"""
res = {}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for pg_ in PAGES:
        for th in ('dark', 'light'):
            for k, (w, h) in FM.items():
                if th == 'light' and k not in ('iphone', 'desktop'): continue
                p = b.new_page(viewport={'width': w, 'height': h}); p.goto('file://' + d + pg_ + '.html?t=' + th); p.wait_for_timeout(250)
                p.screenshot(path=f'{a.out}/{pg_}_{th}_{k}.png', full_page=(k in ('iphone',)))
                res[f'{pg_}_{th}_{k}'] = p.evaluate(JS); p.close()
    b.close()
json.dump(res, open(a.out + '/audit.json', 'w'), indent=1)
bad = {k: v for k, v in res.items() if v['ovx'] or v['small']}
print('audit:', 'OK' if not bad else json.dumps(bad)[:1500]); sys.exit(1 if bad else 0)
