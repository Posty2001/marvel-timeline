#!/usr/bin/env python3
"""Consegna B: screenshot della Home REALE (dopo onboarding) sui 4 formati + audit overflow/bersagli. Uso: python3 tests/cb_shots_reale.py --out /tmp/cb/reale [--tema light]"""
import sys, os, argparse, json
sys.path.insert(0, 'tests')
from playwright.sync_api import sync_playwright
from t2_common import URL
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/cb/reale'); ap.add_argument('--tema', default='dark'); ap.add_argument('--seed', default='')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
FM = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
JS = """() => { const r={ovx: document.documentElement.scrollWidth>innerWidth+1, small:[]};
 document.querySelectorAll('#homeHub a, #homeHub button, #mmFab').forEach(e=>{const b=e.getBoundingClientRect(); const cs=getComputedStyle(e); if(b.width&&b.height&&cs.display!=='none'&&cs.visibility!=='hidden'&&(b.height<40||b.width<40)) r.small.push((e.id||e.className)+':'+Math.round(b.width)+'x'+Math.round(b.height));}); return r; }"""
bad = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for k, (w, h) in FM.items():
        ctx = b.new_context(viewport={'width': w, 'height': h}, color_scheme='dark')
        ctx.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
        p = ctx.new_page()
        init = "localStorage.setItem('tva-ds-theme','%s');" % a.tema + a.seed
        p.add_init_script(init)
        p.goto(URL); p.wait_for_timeout(800)
        p.click('#journeyStartBtn'); p.wait_for_timeout(500)
        t = p.query_selector('text=Inizia la timeline')
        if t: t.click(); p.wait_for_timeout(800)
        p.wait_for_timeout(1500)
        p.screenshot(path=f'{a.out}/home_{a.tema}_{k}.png')
        r = p.evaluate(JS); print(k, r)
        if r['ovx'] or r['small']: bad += 1
        ctx.close()
    b.close()
sys.exit(1 if bad else 0)
