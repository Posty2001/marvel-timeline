#!/usr/bin/env python3
"""FE.2 — catture Atlante (Home, Osservatorio, Nexus, Catalogo, dossier, Raccolte, Progressione), Timeline e Miss Minutes + audit (Chromium EMULATO, NON Safari/iPad reali).
Uso: python3 tools/fe2_shots.py --out /tmp/fe2_prima [--formati iphone,ipad-v,ipad-o,desktop] [--temi dark,light] [--viste home,mv,...]"""
import os, sys, json, argparse
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
FM = {'iphone': (390, 844), 'iphone-s': (320, 568), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900), 'wide': (2560, 1440)}
VIEWS = [('home', "{v:'home'}"), ('mv', "{v:'mv'}"), ('nx', "{v:'nx'}"), ('cat', "{v:'cat0'}"), ('pf', "{v:'pf'}"), ('pr', "{v:'pr'}"),
         ('dos-mystica', "{v:'dos',id:'id-mystica'}"), ('dos-odino', "{v:'dos',id:'id-odino'}"), ('dos-kang', "{v:'dos',id:'id-kang-il-conquistatore'}"),
         ('dos-guardiani', "{v:'dos',id:'id-guardiani-della-galassia'}"), ('dos-peter', "{v:'dos',id:'id-peter-parker-mcu'}")]
AUD = """()=>{const o={ox:document.documentElement.scrollWidth>innerWidth+1,tap:0,tronc:0,vuoti:0};
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
document.querySelectorAll('a,button,[role=button]').forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();if(Math.min(r.width,r.height)<30&&!e.closest('svg'))o.tap++;});
document.querySelectorAll('h1,h2,h3,b,strong,button,a,span,p').forEach(e=>{if(!vis(e)||e.children.length)return;const s=getComputedStyle(e);if(e.scrollWidth>e.clientWidth+2&&s.overflow!=='visible'&&s.textOverflow!=='ellipsis')o.tronc++});
return o}"""
def boot(b, w, h, th):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 900, is_mobile=w < 900, color_scheme='light' if th == 'light' else 'dark', service_workers='block')
    c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io', 'firebase', 'firebaseio')) else r.continue_())
    c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true,'002':true,'003':true,'004':true,'005':true}));localStorage.setItem('tva-onb-v1','1');localStorage.setItem('tva-ds-theme','%s');localStorage.setItem('tva-atlante-ui','v2')" % th)
    pg = c.new_page(); pg.goto(URL); pg.wait_for_timeout(900)
    try: pg.click('#journeyStartBtn', timeout=3000)
    except Exception: pass
    pg.wait_for_timeout(1500); return c, pg
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--formati', default='iphone,ipad-v,desktop'); ap.add_argument('--temi', default='dark,light'); ap.add_argument('--viste', default=''); ap.add_argument('--no-mm', action='store_true'); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True); rep = {}; sel = [x for x in a.viste.split(',') if x]
with sync_playwright() as p:
    b = p.chromium.launch()
    for fm in a.formati.split(','):
        w, h = FM[fm]
        for th in a.temi.split(','):
            c, pg = boot(b, w, h, th)
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
            def snap(nm):
                pg.screenshot(path=f'{a.out}/{nm}_{fm}_{th}.png'); rep[f'{nm}/{fm}/{th}'] = pg.evaluate(AUD)
            try:
                pg.evaluate("()=>document.getElementById('appTabTimeline').click()"); pg.wait_for_timeout(1500)
                if not sel or 'timeline' in sel: snap('timeline')
                pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2600)
            except Exception as e: rep[f'avvio/{fm}/{th}'] = {'errore': str(e)[:80]}
            for nm, arg in VIEWS:
                if sel and nm not in sel: continue
                try:
                    pg.evaluate("(a)=>window.tvaA3Ctx().api.nav('a3',{a3:eval('('+a+')')})", arg); pg.wait_for_timeout(2600 if nm in ('mv', 'nx') else 1700); snap(nm)
                except Exception as e: rep[f'{nm}/{fm}/{th}'] = {'errore': str(e)[:80]}
            if not a.no_mm and (not sel or 'mm' in sel):
                try:
                    pg.evaluate("()=>document.getElementById('appTabTimeline').click()"); pg.wait_for_timeout(900)
                    pg.evaluate("()=>document.getElementById('mmFab').click()"); pg.wait_for_timeout(2600); snap('mm')
                except Exception as e: rep[f'mm/{fm}/{th}'] = {'errore': str(e)[:80]}
            if errs: rep[f'errori-js/{fm}/{th}'] = {'errore': ' | '.join(errs[:3])}
            c.close()
    b.close()
json.dump(rep, open(a.out + '/audit.json', 'w'), indent=1)
bad = {k: v for k, v in rep.items() if v.get('ox') or v.get('tap') or v.get('tronc') or v.get('errore')}
print(len(rep), 'catture; segnalazioni:', len(bad)); [print(' ', k, v) for k, v in list(bad.items())[:40]]
