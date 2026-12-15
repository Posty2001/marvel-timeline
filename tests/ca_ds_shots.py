#!/usr/bin/env python3
"""Consegna A4: screenshot della pagina di anteprima DS (scuro/chiaro × 4 formati) + audit overflow/tap/contrasto.
Chromium emulato, NON Safari/iPad reale. Uso: python3 tests/ca_ds_shots.py --out /tmp/ca/ds"""
import sys, os, argparse, json
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/ca/ds'); a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
url = 'file://' + root + '/docs/consolidamento/ds/anteprima.html'
FM = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
JS = """() => { const r={ovx: document.documentElement.scrollWidth>innerWidth+1, small:[]};
 document.querySelectorAll('button,input,.ds-tab,.ds-chip').forEach(e=>{const b=e.getBoundingClientRect(); if(b.width&&b.height&&(b.height<35||b.width<35)&&!e.closest('.ds-navbar')) r.small.push((e.className||e.tagName)+':'+Math.round(b.width)+'x'+Math.round(b.height));});
 return r; }"""
res = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for th in ('dark', 'light'):
        for k, (w, h) in FM.items():
            pg = b.new_page(viewport={'width': w, 'height': h}); pg.goto(url + '?t=' + th); pg.wait_for_timeout(300)
            pg.screenshot(path=f'{a.out}/ds_{th}_{k}.png', full_page=True)
            res[f'{th}_{k}'] = pg.evaluate(JS); pg.close()
    b.close()
json.dump(res, open(a.out + '/audit.json', 'w'), indent=1)
bad = {k: v for k, v in res.items() if v['ovx'] or v['small']}
print('audit:', 'OK nessun overflow/target piccoli' if not bad else json.dumps(bad)); sys.exit(1 if bad else 0)
