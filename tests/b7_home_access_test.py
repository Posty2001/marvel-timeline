#!/usr/bin/env python3
"""Home B (richiesta 15/12): due soli accessi prioritari TVA Arcade / TVA Rankings, affiancati, sotto l'intestazione agente e prima di «Prossimo titolo»; nessun pulsante Quiz separato; nessuna duplicazione. Chromium emulato."""
import sys; sys.path.insert(0, 'tests')
from playwright.sync_api import sync_playwright
from t2_common import URL
F = 0
def ck(n, c, d=''):
    global F
    print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)) if d and not c else ''))
    if not c: F += 1
G = """()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {t:b.top,b:b.bottom,l:b.left,r:b.right,w:b.width,h:b.height}};
 const hub=document.getElementById('homeHub');
 const vis=[...hub.querySelectorAll('a,button')].filter(e=>e.getBoundingClientRect().width>0);
 const quiz=vis.filter(e=>/quiz/i.test(e.innerText||'')&&e.id!=='hhPlayArcade').map(e=>e.id||e.className);
 const arc=vis.filter(e=>/arcade/i.test((e.innerText||'')+(e.getAttribute('href')||''))).map(e=>e.id||e.className);
 const rk=vis.filter(e=>/rankings/i.test(e.innerText||'')).map(e=>e.id||e.className);
 return {ag:r('.hb-agent')||r('.home-hub-greeting'),arc:r('#hhPlayArcade'),rk:r('#hhPlayRank'),next:r('#hhsNextRow'),ih:innerHeight,iw:innerWidth,sw:document.documentElement.scrollWidth,quiz:quiz,arcN:arc,rkN:rk,
  play:document.getElementById('homeHubPlay').children.length}}"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for nm, (w, h) in (('iphone', (390, 844)), ('ipad-v', (820, 1180)), ('ipad-o', (1180, 820)), ('desktop', (1440, 900))):
        c = b.new_context(viewport={'width': w, 'height': h})
        c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
        p = c.new_page()
        p.add_init_script("localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true,'002':true}));localStorage.setItem('tva-onb-v1','1');")
        p.goto(URL); p.wait_for_timeout(900); p.click('#journeyStartBtn'); p.wait_for_timeout(1400)
        g = p.evaluate(G)
        ck(f'{nm}: esattamente due accessi (Arcade, Rankings)', g['play'] == 2 and g['arcN'] == ['hhPlayArcade'] and g['rkN'] == ['hhPlayRank'], g)
        ck(f'{nm}: nessun pulsante Quiz separato', g['quiz'] == [], g['quiz'])
        ck(f'{nm}: affiancati (stessa riga, Arcade a sinistra)', abs(g['arc']['t'] - g['rk']['t']) < 2 and g['arc']['r'] <= g['rk']['l'] + 1, g)
        ck(f'{nm}: sotto l\'intestazione agente', g['arc']['t'] >= g['ag']['b'] - 2, (g['ag'], g['arc']))
        ck(f'{nm}: prima di «Prossimo titolo»', g['arc']['b'] <= g['next']['t'] + 2, (g['arc'], g['next']))
        ck(f'{nm}: subito visibili senza scorrere', g['arc']['b'] <= g['ih'] and g['rk']['b'] <= g['ih'], g)
        ck(f'{nm}: bersagli ≥ 44px e nessun overflow orizzontale', min(g['arc']['h'], g['rk']['h'], g['arc']['w'], g['rk']['w']) >= 44 and g['sw'] <= g['iw'] + 1, g)
        if nm == 'iphone':
            p.screenshot(path='/tmp/home_acc_iphone.png')
        else:
            p.screenshot(path=f'/tmp/home_acc_{nm}.png')
        # funzionalità: Rankings si apre dal nuovo posto
        p.click('#hhPlayRank'); p.wait_for_timeout(1500)
        ck(f'{nm}: clic Rankings apre Rankings', p.evaluate("!!document.querySelector('.rk-root:not([hidden])')"))
        c.close()
print('FAIL totali:', F); sys.exit(1 if F else 0)
