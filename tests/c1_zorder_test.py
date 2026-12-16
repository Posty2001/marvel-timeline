#!/usr/bin/env python3
"""C1b — z-order e pannello di leggibilità sul renderer REALE (Chromium emulato). Misura: (1) ordine SVG scrim/FX rispetto a emblema e testi dell'intestazione nel layout verticale;
(2) pixel: l'overlay effetti non deve alterare avatar, nome/titolo e vetrina (differenza media con/senza effetto nelle zone protette)."""
import sys, json, io
sys.path.insert(0, 'tests')
import t2_common as H
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
res = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + (' — ' + str(d) if d else ''))
FXID = 'effetto-particelle-cosmiche'
def seed(fx, ly='auto'):
    rw = {'v': 1, 'u': {FXID: '2026-01-01'}, 'e': ({'effetto': FXID} if fx else {}), 't': {}}
    return {H.P + 'rewards': json.dumps(rw), H.P + 'tessera-style-v1': json.dumps({'v': 1, 'ly': ly}), H.P + 'tessera-v2': json.dumps({'v': 1, 'sfondoAnim': 'multiverso', 'anim': 'statico'})}
def open_(b, sd, w, h):
    c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', reduced_motion='reduce')
    c.add_init_script("(" + H.SEED_JS + ")(" + json.dumps(sd) + ")")
    pg = c.new_page(); pg.on('pageerror', lambda e: H.errs.append(str(e))); pg.goto(H.URL); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(500)
    pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(2200)
    return c, pg
ORD = """()=>{const f=document.querySelector('#t2Card .t2-front>svg');if(!f)return null;const all=[...f.querySelectorAll('*')];
 const idx=e=>all.indexOf(e);const sc=all.filter(e=>e.tagName==='rect'&&/url\\(#[^)]*sc\\d+\\)/.test(e.getAttribute('fill')||'')||e.tagName==='rect'&&(e.getAttribute('fill')||'').indexOf('sc')>0);
 const tx=[...f.querySelectorAll('text')].filter(t=>/TIME VARIANCE|ARCHIVI TEMPORALI/.test(t.textContent));
 return {scrim:sc.map(idx),headerText:tx.map(idx),n:all.length}}"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # (1) ordine SVG nel layout verticale
    c, pg = open_(b, seed(False, 'vertical'), 820, 1100); o = pg.evaluate(ORD); c.close()
    ok('verticale: dati ordine letti', o and o['n'] > 50, o)
    if o and o['scrim'] and o['headerText']:
        ok('verticale: lo strato di leggibilità è DIETRO emblema e testi di intestazione', max(o['scrim']) < min(o['headerText']), o)
    # (2) pixel: con/senza effetto, zone protette
    for ly, w in (('compact', 820), ('wide', 1180), ('vertical', 820)):
        shots = {}
        for fx in (False, True):
            c, pg = open_(b, seed(fx, ly), w, 1100)
            has = pg.evaluate("()=>!!document.querySelector('#t2Card .t2-fxl')")
            if fx: ok(ly + ': overlay effetti presente nello scenario', has)
            bx = pg.evaluate("()=>{const r=document.querySelector('#t2Card .t2-front').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}")
            shots[fx] = (Image.open(io.BytesIO(pg.screenshot(clip={'x': bx['x'], 'y': bx['y'], 'width': bx['w'], 'height': bx['h']}))).convert('RGB'), bx); c.close()
        a, bb = shots[False][0], shots[True][0]; W_, H_ = a.size
        zones = {'compact': {'avatar': (36 / 560, 96 / 400, 182 / 560, 272 / 400), 'testi': (204 / 560, 100 / 400, 524 / 560, 300 / 400)},
                 'wide': {'avatar': (70 / 1000, 160 / 620, 340 / 1000, 490 / 620), 'testi': (372 / 1000, 170 / 620, 930 / 1000, 470 / 620)},
                 'vertical': {'avatar': (120 / 720, 214 / 1200, 600 / 720, 646 / 1200), 'testi': (170 / 720, 700 / 1200, 550 / 720, 830 / 1200)}}[ly]
        for zn, (x0, y0, x1, y1) in zones.items():
            box = (int(x0 * W_), int(y0 * H_), int(x1 * W_), int(y1 * H_)); d = ImageChops.difference(a.crop(box), bb.crop(box)).convert('L'); h = d.histogram()
            mean = sum(i * v for i, v in enumerate(h)) / max(1, sum(h))
            ok('%s: effetto non altera la zona protetta «%s» (differenza media < 6/255)' % (ly, zn), mean < 6, 'media %.2f' % mean)
    b.close()
print('C1b z-order: %d PASS, %d FAIL' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
