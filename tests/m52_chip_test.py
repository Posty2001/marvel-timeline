#!/usr/bin/env python3
"""M5.2 — contrasto delle etichette sulle copertine delle campagne («Conclusa», «Disponibile», chip di stato) e posizione dei titoli dopo uno scorrimento programmatico (mai sotto il pulsante ☰). Scuro/chiaro, iPhone/iPad. Chromium EMULATO."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm52_shots.py')).read().split("with g['sync_playwright']() as pw:")[0].replace("OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)", "")
g = {'__file__': os.path.abspath('tests/m52_shots.py'), '__name__': 'x'}; sys.argv = sys.argv[:1] + ['/tmp/_x']; exec(src, g); g.update(g['g'])
JS = """()=>{const P=s=>{const m=s.match(/rgba?\\(([^)]+)\\)/);const a=m[1].split(',').map(parseFloat);return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}};
const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
const base={r:15,g:13,b:10};return [...document.querySelectorAll('.cm-chip')].map(e=>{const cs=getComputedStyle(e);const f=P(cs.color),b=P(cs.backgroundColor);
const bb={r:b.r*b.a+base.r*(1-b.a),g:b.g*b.a+base.g*(1-b.a),b:b.b*b.a+base.b*(1-b.a)};const ff={r:f.r*f.a+bb.r*(1-f.a),g:f.g*f.a+bb.g*(1-f.a),b:f.b*f.a+bb.b*(1-f.a)};
const l1=L(ff),l2=L(bb);return [e.textContent.trim().slice(0,20),Math.round((Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)*100)/100]})}"""
bad = []; n = 0
with g['sync_playwright']() as pw:
    for tag, W, H, mob in (('iphone', 390, 844, True), ('ipad', 820, 1180, False)):
        for modo in ('0', '1'):
            it = dict(g['seed']); it['marvel-skin-v2-dark'] = modo; it['marvel-ultimate-timeline-dark-mode'] = modo
            b, c, p = g['mk'](pw, it, (W, H), mob); g['entra'](p)
            p.evaluate("document.getElementById('cenSub-camp').click()"); p.wait_for_timeout(900)
            r = p.evaluate(JS); assert any(x[0] == 'Conclusa' for x in r) or tag == 'ipad', 'manca l\'etichetta Conclusa'
            for x in r:
                n += 1
                if x[1] < 4.5: bad.append((tag, modo, x))
            for sel in ('#cenHost-camp', '#cenHost-evo', '#cenHost-stag'):
                sub = {'#cenHost-camp': 'camp', '#cenHost-evo': 'evo', '#cenHost-stag': 'stag'}[sel]
                p.evaluate("(s)=>document.getElementById('cenSub-'+s).click()", sub); p.wait_for_timeout(700)
                p.evaluate("(s)=>document.querySelector(s).scrollIntoView({block:'start'})", sel); p.wait_for_timeout(600)
                top = p.evaluate("(s)=>{const h=document.querySelector(s+' h2, '+s+' h3');return h?h.getBoundingClientRect().top:null}", sel)
                n += 1
                if top is not None and top < 62: bad.append((tag, modo, ('titolo sotto ☰', sel, top)))
            b.close()
print('controlli', n, 'falliti', len(bad)); [print(' ', x) for x in bad]
sys.exit(1 if bad else 0)
