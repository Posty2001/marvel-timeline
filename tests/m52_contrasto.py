#!/usr/bin/env python3
"""M5.2 — audit di contrasto (WCAG AA 4,5:1 testo normale, 3:1 testo grande/bold) dei testi di Missioni contro lo sfondo effettivo, scuro e chiaro, iPhone e iPad (Chromium EMULATO).
Sfondo effettivo = primo antenato con colore pieno (alpha composta sul genitore); gradienti/immagini = primo colore del gradiente quando noto, altrimenti l'elemento è saltato e contato come «non misurabile».
Uso: python3 tests/m52_contrasto.py [--soglia N]  (exit 1 se ci sono misure sotto soglia)"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm52_shots.py')).read().split("with g['sync_playwright']() as pw:")[0].replace("OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)", "")
g = {'__file__': os.path.abspath('tests/m52_shots.py'), '__name__': 'x'}; sys.argv = sys.argv[:1] + ['/tmp/_x']; exec(src, g); g.update(g['g']); g['seed'] = g['seed']
JS = """()=>{
 const P=s=>{const m=s.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;const a=m[1].split(',').map(x=>parseFloat(x));return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}};
 const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
 const mix=(t,b)=>({r:t.r*t.a+b.r*(1-t.a),g:t.g*t.a+b.g*(1-t.a),b:t.b*t.a+b.b*(1-t.a),a:1});
 const bodyBg=P(getComputedStyle(document.body).backgroundColor)||{r:255,g:255,b:255,a:1};
 function bg(e){let chain=[];for(let n=e;n&&n.nodeType===1;n=n.parentElement){const cs=getComputedStyle(n);let c=P(cs.backgroundColor);const bi=cs.backgroundImage;
   if(bi&&bi!=='none'){const mm=bi.match(/rgba?\\([^)]*\\)/g);if(mm){const cols=mm.map(P).filter(x=>x&&x.a>.5);if(cols.length){c=cols[cols.length-1]}else if(!c||c.a<.05){return null}}else{return null}}
   if(c&&c.a>0){chain.push(c);if(c.a>=.99)break}}
   let base=chain.length&&chain[chain.length-1].a>=.99?chain.pop():bodyBg;while(chain.length)base=mix(chain.pop(),base);return base}
 const out=[],skip={n:0,t:0};
 document.querySelectorAll('#cenPan-missioni .cen-subpanel:not([hidden]) *, #cenPan-missioni .cen-subnav *').forEach(e=>{
  if(!e.getClientRects().length||e.closest('svg')||getComputedStyle(e).visibility==='hidden')return;
  if(e.closest('.cm-card,.cm-hero,.cm-cov,.cm-caphero,.cm-fin,.ev-card,.ev-hero,.ev-vp,.ev-leg,.ev-scene,.ev-fin,.sg-hero,.sg-fin,.rs-i')||/(^|\\s)rs-i(\\s|$)/.test(e.className||'')){skip.t=(skip.t||0)+1;return}
  const t=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');if(!t)return;
  const cs=getComputedStyle(e);let fg=P(cs.color);if(!fg)return;const b=bg(e);if(!b){skip.n++;return}
  if(fg.a<1)fg=mix(fg,b);const l1=L(fg),l2=L(b),cr=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);
  const px=parseFloat(cs.fontSize),w=parseInt(cs.fontWeight)||400,big=px>=24||(px>=18.66&&w>=700);
  out.push({cr:Math.round(cr*100)/100,need:big?3:4.5,t:t.slice(0,30),cls:(e.className||e.tagName).toString().slice(0,26)})});
 return {out,skip:skip.n}}"""
soglia = 4.5
if '--soglia' in sys.argv: soglia = float(sys.argv[sys.argv.index('--soglia') + 1])
bad = []; tot = 0; skipped = 0
def sub(p, s): p.evaluate("(s)=>document.getElementById('cenSub-'+s).click()", s); p.wait_for_timeout(900)
with g['sync_playwright']() as pw:
    for tag, W, H, mob in (('iphone', 390, 844, True), ('ipad', 820, 1180, False)):
        for modo in ('scuro', 'chiaro'):
            it = dict(g['seed']); it['marvel-skin-v2-dark'] = '1' if modo == 'scuro' else '0'; it['marvel-ultimate-timeline-dark-mode'] = it['marvel-skin-v2-dark']
            b, c, p = g['mk'](pw, it, (W, H), mob); g['entra'](p)
            for s in ('oggi', 'camp', 'stag', 'evo'):
                sub(p, s); r = p.evaluate(JS); skipped += r['skip']
                for x in r['out']:
                    tot += 1
                    if x['cr'] < x['need']: bad.append((tag, modo, s, x))
            b.close()
seen = {}
for tag, modo, s, x in bad: seen.setdefault((modo, s, x['cls'], x['t']), (tag, x['cr'], x['need']))
for k, v in sorted(seen.items()): print('SOTTO', k, v)
print('misure', tot, 'sotto soglia', len(bad), 'distinte', len(seen), 'non misurabili', skipped)
sys.exit(1 if bad else 0)
