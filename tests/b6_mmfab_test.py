#!/usr/bin/env python3
"""Chiusura riserve Consegna B (decisione 2, R-029): maniglia Miss Minutes nascosta in Rankings a tutto schermo,
ricompare all'uscita, non copre controlli interattivi nelle altre sezioni. Chromium emulato (non Safari/iPad reale)."""
import sys; sys.path.insert(0, 'tests')
from playwright.sync_api import sync_playwright
from t2_common import URL
from cb_rk_common import open_rk
F = 0
def ck(n, c, d=''):
    global F
    print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)) if d and not c else ''))
    if not c: F += 1
FAB = """()=>{const e=document.getElementById('mmFab');if(!e)return null;const c=getComputedStyle(e),b=e.getBoundingClientRect();
 return {disp:c.display,vis:c.visibility,w:b.width,h:b.height,l:b.left,t:b.top,r:b.right,b:b.bottom,iw:innerWidth,ih:innerHeight}}"""
OVL = """()=>{const f=document.getElementById('mmFab').getBoundingClientRect();const out=[];
 for(const e of document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[tabindex="0"]')){
  if(e.id==='mmFab'||e.closest('#mmFab'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)continue;
  const r=e.getBoundingClientRect();if(r.width<8||r.height<8)continue;
  if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
  const ox=Math.min(f.right,r.right)-Math.max(f.left,r.left),oy=Math.min(f.bottom,r.bottom)-Math.max(f.top,r.top);
  if(ox>0&&oy>0){const frac=ox*oy/(r.width*r.height);const cx=r.left+r.width/2,cy=r.top+r.height/2;
   const cov=cx>=f.left&&cx<=f.right&&cy>=f.top&&cy<=f.bottom;
   /* «coperto» = copre il centro oppure oltre il 35% dell'area; sovrapposizioni marginali di contenuto che scorre sono inerenti a un pulsante trascinabile */
   if(cov||frac>0.35)out.push((e.id||e.className||e.tagName).toString().slice(0,30)+':'+Math.round(frac*100)+'%'+(cov?':centro':''))}}
 return out}"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for nm, (w, h) in (('iphone', (390, 844)), ('ipad-v', (820, 1180)), ('desktop', (1440, 900))):
        c = b.new_context(viewport={'width': w, 'height': h})
        c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
        p = c.new_page()
        p.add_init_script("localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true,'002':true}));localStorage.setItem('tva-onb-v1','1');")
        p.goto(URL); p.wait_for_timeout(1200)
        ck(f'{nm}: introduzione, non copre controlli', p.evaluate(OVL) == [], p.evaluate(OVL))
        p.click('#journeyStartBtn'); p.wait_for_timeout(900)
        f = p.evaluate(FAB)
        ck(f'{nm}: Home, maniglia visibile e nel viewport', bool(f) and f['disp'] != 'none' and f['l'] >= 0 and f['r'] <= f['iw'] and f['t'] >= 0 and f['b'] <= f['ih'], f)
        ck(f'{nm}: Home, non copre controlli', p.evaluate(OVL) == [], p.evaluate(OVL))
        # sezioni via tabbar (le voci presenti nel DOM)
        for tab in ('appTabTimeline', 'appTabMissioni', 'appTabAtlante', 'appTabTessera', 'appTabFriends', 'appTabHome'):
            el = p.query_selector('#' + tab)
            if not el or not el.is_visible(): print('SKIP', nm, tab, '(non visibile/assente)'); continue
            el.click(); p.wait_for_timeout(900)
            f = p.evaluate(FAB)
            ck(f'{nm}: {tab} maniglia visibile', bool(f) and f['disp'] != 'none', f)
            ov = p.evaluate(OVL)
            ck(f'{nm}: {tab} nessun controllo coperto', ov == [], ov)
        # Rankings a tutto schermo: nascosta; all'uscita ricompare, stessa posizione
        # Rankings: contesto pulito (open_rk esegue il proprio avvio)
        c.close(); c = b.new_context(viewport={'width': w, 'height': h})
        c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
        p = c.new_page(); p.goto(URL); p.wait_for_timeout(700); p.click('#journeyStartBtn'); p.wait_for_timeout(900)
        ck(f'{nm}: registrazione nuovo utente, maniglia non copre controlli', p.evaluate(OVL) == [], p.evaluate(OVL))
        open_rk(p)
        st = p.evaluate("()=>({hid:getComputedStyle(document.getElementById('mmFab')).display,rk:!!document.querySelector('.rk-root:not([hidden])')})")
        ck(f'{nm}: in Rankings maniglia nascosta', st['rk'] and st['hid'] == 'none', st)
        pos = []
        for ciclo in (1, 2):
            p.click('.rk-close'); p.wait_for_timeout(900)
            after = p.evaluate(FAB)
            st = p.evaluate("()=>!!document.querySelector('.rk-root:not([hidden])')")
            ck(f'{nm}: uscita #{ciclo}, Rankings chiusa e maniglia di nuovo visibile', (not st) and bool(after) and after['disp'] != 'none' and after['w'] >= 44, (st, after))
            ck(f'{nm}: uscita #{ciclo}, agganciata in basso e nel viewport', bool(after) and after['b'] <= after['ih'] and after['r'] <= after['iw'] and after['t'] > after['ih'] * 0.55, after)
            ck(f'{nm}: uscita #{ciclo}, nessun controllo coperto', p.evaluate(OVL) == [], p.evaluate(OVL))
            pos.append((after['t'], after['l']))
            if ciclo == 1:
                p.click('#hhPlayRank'); p.wait_for_timeout(1200)
                ck(f'{nm}: riapertura, di nuovo nascosta', p.evaluate("getComputedStyle(document.getElementById('mmFab')).display") == 'none')
        ck(f'{nm}: posizione identica dopo due cicli', abs(pos[0][0] - pos[1][0]) < 2 and abs(pos[0][1] - pos[1][1]) < 2, pos)
        c.close()
print('FAIL totali:', F); sys.exit(1 if F else 0)
