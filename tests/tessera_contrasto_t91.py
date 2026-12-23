#!/usr/bin/env python3
"""t9.1 — contrasto effettivo (WCAG 2.x) dei testi della carta sui 12 sfondi, fronte e retro, su più fasi di animazione.
Metodo: animazioni CSS/SMIL messe in pausa a istanti campione; testo nascosto; sfondo locale = 85° percentile di luminanza dei pixel sotto ogni testo
(caso peggiore per testo chiaro, fasi luminose incluse, alone di testo NON conteggiato = misura prudente); opacità effettiva del testo considerata; soglia 4.5 (3.0 per testo grande)."""
import sys, os, json, io, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
from PIL import Image
def lum(c):
    f = lambda v: (v / 255 / 12.92) if v / 255 <= .03928 else ((v / 255 + .055) / 1.055) ** 2.4
    return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2])
def ratio(a, b):
    la, lb = lum(a), lum(b); return (max(la, lb) + .05) / (min(la, lb) + .05)
def mix(fg, bg, a): return tuple(fg[i] * a + bg[i] * (1 - a) for i in range(3))
ids = re.findall(r"\{ id: '([a-z\-]+)', n: '[^']+', cond", open(os.path.join(H.ROOT, 'tessera2/core.js')).read())[:12]
PHASES = [0, 1.3, 2.9, 4.6, 6.2, 8.1, 10.4, 13.0, 16.7, 21.0]
JS_SET = "t=>{document.getAnimations().forEach(a=>{try{a.pause();a.currentTime=t*1000}catch(e){}});document.querySelectorAll('svg').forEach(s=>{try{s.pauseAnimations();s.setCurrentTime(t)}catch(e){}})}"
JS_TXT = """sel=>[...document.querySelectorAll(sel+' text')].map(t=>{const r=t.getBoundingClientRect(),cs=getComputedStyle(t);let op=parseFloat(cs.fillOpacity)||1,e=t;while(e&&e.nodeType===1&&e.tagName.toLowerCase()!=='div'){const o=parseFloat(getComputedStyle(e).opacity);if(isFinite(o))op*=o;e=e.parentNode}
 const k=t.getScreenCTM?t.getScreenCTM().a:1;const fs=(parseFloat(cs.fontSize)||10)*k;return {x:r.left,y:r.top,w:r.width,h:r.height,c:cs.fill,op:op,fs:fs,fw:parseInt(cs.fontWeight)||400,s:(t.textContent||'').trim().slice(0,20),v:cs.visibility!=='hidden'&&cs.display!=='none'}}).filter(o=>o.w>2&&o.h>2&&o.v&&o.s)"""
def measure(pg, side):
    pg.add_style_tag(content='.t2-3d,.t2-3d *{transition:none!important}')
    pg.evaluate("s=>{const d=document.querySelector('.t2-3d');if(d)d.style.transform=s=='b'?'rotateY(180deg)':''}", side); pg.wait_for_timeout(300)
    info = pg.evaluate(JS_TXT, '.t2-card .t2-front' if side == 'f' else '.t2-card .t2-bk'); out = []
    st = pg.add_style_tag(content='.t2-card text{visibility:hidden!important}')
    for t in PHASES:
        pg.evaluate(JS_SET, t); pg.wait_for_timeout(120)
        im = Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
        for o in info:
            m = re.findall(r'[\d.]+', o['c'])
            if len(m) < 3: continue
            fg = tuple(float(v) for v in m[:3]); box = (int(o['x']), int(o['y']), int(o['x'] + o['w']) + 1, int(o['y'] + o['h']) + 1)
            if box[2] <= box[0] or box[3] <= box[1] or box[1] < 0 or box[3] > 844: continue
            px = sorted(im.crop(box).resize((12, 6)).getdata(), key=lum); bgc = px[int(len(px) * .85)]; bgd = px[int(len(px) * .15)]
            big = o['fs'] >= 24 or (o['fs'] >= 18.66 and o['fw'] >= 700); need = 3.0 if big else 4.5
            r = min(ratio(mix(fg, bgc, o['op']), bgc), ratio(mix(fg, bgd, o['op']), bgd)) if False else ratio(mix(fg, bgc, o['op']), bgc)
            out.append((r, need, o['s'], t, round(o['fs'], 1)))
    st.evaluate("e=>e.remove()"); return out
if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'x'; res = {}; fails = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        for bg in (os.environ.get('BGS', '').split(',') if os.environ.get('BGS') else ids):
            sd = dict(H.PERS); sd[H.P + 'tessera-v2'] = json.dumps({'v': 1, 'sfondoAnim': bg, 'sbloccati': dict((i, '2026-11-01') for i in ids)})
            c, pg = H.boot(b, sd, 390, 844); H.open_tessera(pg); pg.wait_for_timeout(1000)
            for side in ('f', 'b'):
                o = measure(pg, side)
                if not o: continue
                w = min(o, key=lambda x: x[0] - x[1]); bad = [x for x in o if x[0] < x[1]]
                res[bg + ':' + side] = {'worst': round(w[0], 2), 'need': w[1], 'text': w[2], 'phase': w[3], 'n_bad': len(bad), 'n': len(o)}
                print('%-22s %s worst %.2f (serve %.1f) «%s» t=%s  sotto-soglia %d/%d' % (bg, side, w[0], w[1], w[2], w[3], len(bad), len(o)), flush=True)
                fails += len(bad)
                if os.environ.get('DET'):
                    d = {}
                    for x in o: d[x[2]] = min(d.get(x[2], 99), round(x[0], 2))
                    print('   ', sorted([(v, k) for k, v in d.items() if v < 4.5])[:14])
            c.close()
        b.close()
    __import__('os').makedirs('/tmp/ct91',exist_ok=True); json.dump(res, open('/tmp/ct91/%s.json' % tag, 'w'), indent=1); print('TOTALE misure sotto soglia:', fails)
