#!/usr/bin/env python3
"""CP0: catture di evidenza + metriche generiche per sezione (Chromium EMULATO, nessuna modifica all'app). Uso: python3 tests/cp0_audit_shots.py <dir_out>"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
out = sys.argv[1]; os.makedirs(out, exist_ok=True); res = {}
METR = """()=>{const W=document.documentElement.clientWidth;let tap=0,small=0,off=0;const fam=new Set();
for(const e of document.querySelectorAll('button,a,[role=button],input,select')){const b=e.getBoundingClientRect();if(b.width>0&&b.height>0&&b.height<36&&getComputedStyle(e).visibility!=='hidden'&&b.bottom>0&&b.top<innerHeight)tap++}
for(const e of document.querySelectorAll('body *')){const c=getComputedStyle(e);if(c.display==='none')continue;if(e.children.length==0&&e.textContent.trim()){fam.add(c.fontFamily.split(',')[0].replace(/["']/g,'').trim());if(parseFloat(c.fontSize)<11)small++}}
return {overflowX:document.documentElement.scrollWidth-W,tapSotto36:tap,testoSotto11px:small,famiglie:[...fam].slice(0,8)}}"""
SECS = {
 'home': "()=>document.getElementById('appTabHome').click()",
 'atlante': "()=>document.getElementById('appTabAtlante').click()",
 'tessera': "()=>document.getElementById('appTabTessera').click()",
 'missioni': "()=>document.getElementById('appTabMissioni').click()",
 'timeline': "()=>document.getElementById('appTabTimeline').click()",
 'friends': "()=>{window.tvaF3&&window.tvaF3.open?window.tvaF3.open():document.getElementById('appTabFriends').click()}",
 'rankings': "()=>document.getElementById('hhPlayRank').click()",
}
VP = {'iphone': (390, 844), 'ipad_v': (820, 1180), 'ipad_o': (1180, 820), 'desktop': (1440, 900)}
with sync_playwright() as p:
    b = p.chromium.launch()
    for vn, (w, h) in VP.items():
        for sn, js in SECS.items():
            try:
                c, pg = H.boot(b, {}, w, h)
                if sn != 'home':
                    pg.evaluate("()=>document.getElementById('appTabHome').click()"); pg.wait_for_timeout(500)
                pg.evaluate(js); pg.wait_for_timeout(2200)
                pg.screenshot(path='%s/%s_%s.png' % (out, vn, sn))
                res['%s/%s' % (vn, sn)] = pg.evaluate(METR)
                c.close()
            except Exception as e:
                res['%s/%s' % (vn, sn)] = {'errore': str(e)[:120]}
        for sn, url in (('quiz', '/quiz/index.html'), ('arcade', '/arcade/index.html')):
            try:
                c = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, service_workers='block')
                pg = c.new_page(); pg.goto(H.URL.replace('/index.html', url)); pg.wait_for_timeout(2500)
                pg.screenshot(path='%s/%s_%s.png' % (out, vn, sn)); res['%s/%s' % (vn, sn)] = pg.evaluate(METR); c.close()
            except Exception as e:
                res['%s/%s' % (vn, sn)] = {'errore': str(e)[:120]}
    b.close()
json.dump(res, open(out + '/metriche.json', 'w'), indent=1, ensure_ascii=False)
print('ok', len(res))
