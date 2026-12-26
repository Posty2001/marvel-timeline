#!/usr/bin/env python3
"""FE.1 — catture delle sezioni principali (Timeline, Atlante, Centrale TVA, Tessera, Friends) + menu, tema x formato (Chromium EMULATO).
Uso: python3 tools/fe1_tabs.py --out /tmp/fe1_tabs_prima [--formati iphone,ipad-v] [--temi dark,light]"""
import os, sys, json, argparse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
FM = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
TABS = [('timeline', 'appTabTimeline'), ('atlante', 'appTabAtlante'), ('centrale', 'appTabMissioni'), ('tessera', 'appTabTessera'), ('friends', 'appTabFriends')]
AUD = """()=>{const o={ox:document.documentElement.scrollWidth>innerWidth+1,tap:0,tronc:0};
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0&&r.top<innerHeight};
document.querySelectorAll('a,button,[role=button]').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(Math.min(r.width,r.height)<30)o.tap++;});
document.querySelectorAll('h1,h2,h3,b,strong,button,a,span').forEach(e=>{if(!vis(e)||e.children.length)return;if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible'&&getComputedStyle(e).textOverflow!=='ellipsis')o.tronc++});
return o}"""
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--formati', default='iphone,ipad-v,desktop'); ap.add_argument('--temi', default='dark,light'); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True); rep = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for fm in a.formati.split(','):
        w, h = FM[fm]
        for th in a.temi.split(','):
            c = b.new_context(viewport={'width': w, 'height': h}, color_scheme='light' if th == 'light' else 'dark', service_workers='block')
            c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io', 'firebase', 'firebaseio')) else r.continue_())
            c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true,'002':true,'003':true}));localStorage.setItem('tva-onb-v1','1');localStorage.setItem('tva-ds-theme','%s')" % th)
            pg = c.new_page(); pg.goto(URL); pg.wait_for_timeout(900)
            try: pg.click('#journeyStartBtn', timeout=3000)
            except Exception: pass
            pg.wait_for_timeout(1500)
            for nm, tid in TABS:
                try:
                    pg.evaluate("i=>document.getElementById(i).click()", tid); pg.wait_for_timeout(1800)
                    pg.screenshot(path=f'{a.out}/{nm}_{fm}_{th}.png'); rep[f'{nm}/{fm}/{th}'] = pg.evaluate(AUD)
                except Exception as e: rep[f'{nm}/{fm}/{th}'] = {'errore': str(e)[:80]}
            c.close()
    b.close()
json.dump(rep, open(a.out + '/audit.json', 'w'), indent=1)
bad = {k: v for k, v in rep.items() if v.get('ox') or v.get('tap') or v.get('tronc') or v.get('errore')}
print(len(rep), 'catture; segnalazioni:', json.dumps(bad) if bad else 'nessuna')
