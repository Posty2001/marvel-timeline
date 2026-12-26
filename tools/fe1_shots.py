#!/usr/bin/env python3
"""FE.1 — catture Home e hub Arcade in 4 formati x 3 temi (Chromium EMULATO, non Safari/iPad reali) + audit overflow/tap.
Uso: python3 tools/fe1_shots.py --out /tmp/fe1_prima [--arcade-base http://127.0.0.1:8790]"""
import os, sys, json, argparse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
FM = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900), 'wide': (2560, 1440)}
AUD = """()=>{const o={ox:document.documentElement.scrollWidth>innerWidth+1,tap:0,fuori:0};
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
document.querySelectorAll('a,button').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&Math.min(r.width,r.height)<30)o.tap++;});return o}"""
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--arcade-base', default='http://127.0.0.1:8790'); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True); rep = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for fm, (w, h) in FM.items():
        for th in ('dark', 'light', 'auto'):
            c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='light' if th == 'light' else 'dark', service_workers='block')
            c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
            c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true,'002':true,'003':true}));localStorage.setItem('tva-onb-v1','1');localStorage.setItem('tva-ds-theme','%s')" % th)
            pg = c.new_page(); pg.goto(URL); pg.wait_for_timeout(1000)
            try: pg.click('#journeyStartBtn', timeout=3000)
            except Exception: pass
            pg.wait_for_timeout(1500); pg.screenshot(path=f'{a.out}/home_{fm}_{th}.png'); rep[f'home/{fm}/{th}'] = pg.evaluate(AUD)
            q = c.new_page(); q.goto(a.arcade_base + '/arcade/index.html'); q.wait_for_timeout(1200)
            q.screenshot(path=f'{a.out}/arcade_{fm}_{th}.png', full_page=False); rep[f'arcade/{fm}/{th}'] = q.evaluate(AUD)
            c.close()
    b.close()
json.dump(rep, open(a.out + '/audit.json', 'w'), indent=1)
bad = {k: v for k, v in rep.items() if v['ox'] or v['tap']}
print(len(rep), 'catture;', 'problemi:', json.dumps(bad) if bad else 'nessuno')
