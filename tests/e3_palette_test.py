"""E3: palette TVA su Who Am I? e Secret Wars Draft (nessuna tonalità blu nell'interfaccia).
Statico: tools/arcade_palette_tva.py --verifica. Dinamico: stile calcolato di tutti gli elementi
(testo, sfondo, bordo) in setup/partita/modale/esito; escluse solo illustrazioni (img, svg, canvas,
carte-ritratto, scenari)."""
import subprocess, sys, colorsys, re
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8124'
fails = []
def ok(c, m):
    print(('ok  ' if c else 'FAIL'), m)
    if not c: fails.append(m)
r = subprocess.run([sys.executable, 'tools/arcade_palette_tva.py', '--verifica'], capture_output=True, text=True)
ok(r.returncode == 0, 'statico: nessun colore freddo nei sorgenti (%s)' % r.stdout.strip().splitlines()[-1])
JS = r"""()=>{const bad=[];const skip=e=>e.closest('img,svg,canvas,.ab-art,#scene,.art,.portrait,.pc,.card .art,#identikit_view,#reveal');
for(const e of document.querySelectorAll('body *')){if(skip(e))continue;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')continue;
for(const p of ['color','backgroundColor','borderTopColor','borderBottomColor','outlineColor']){const v=s[p];const m=v.match(/rgba?\(([^)]+)\)/);if(!m)continue;const a=m[1].split(/[ ,\/]+/).map(Number);
if(a.length>3&&a[3]===0)continue;if(p.startsWith('border')&&parseFloat(s[p.replace('Color','Width')])===0)continue;
bad.push([e.tagName+'#'+e.id+'.'+(e.className&&e.className.baseVal===undefined?e.className:''),p,a[0],a[1],a[2]]);}}return bad}"""
def cool(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r/255, g/255, b/255); h *= 360
    return 170 <= h <= 330 and s > 0.12 and 0.12 < l < 0.95
UFF = {(16,17,20),(25,26,30),(36,37,42)}
def scan(p, name):
    bad = [x for x in p.evaluate(JS) if (x[2],x[3],x[4]) not in UFF and cool(*x[2:5])]
    ok(not bad, f'{name}: elementi UI con tonalità fredde = {len(bad)} {bad[:3]}')
with sync_playwright() as pw:
    b = pw.chromium.launch(); 
    for vn, vp in (('iphone',(390,844)),('desk',(1440,900))):
        p = b.new_context(viewport={'width':vp[0],'height':vp[1]}, bypass_csp=True).new_page()
        p.goto(BASE+'/arcade/who-am-i/index.html'); p.wait_for_timeout(600); scan(p, vn+' who setup')
        p.click('#new'); p.wait_for_timeout(500); scan(p, vn+' who partita')
        p.goto(BASE+'/arcade/draft/index.html'); p.wait_for_timeout(600); scan(p, vn+' draft setup')
        p.click('#new'); p.wait_for_timeout(700); scan(p, vn+' draft offerte')
        p.goto(BASE+'/arcade/index.html'); p.wait_for_timeout(600); scan(p, vn+' hub')
        p.click('#auto') if p.locator('#auto').is_visible() else None
    b.close()
sys.exit(1 if fails else 0)
