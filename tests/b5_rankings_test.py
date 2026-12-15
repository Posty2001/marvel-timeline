#!/usr/bin/env python3
"""Consegna B (B5): TVA Rankings — tema unico, layout per formato, alternative accessibili al trascinamento, tocco, molte classifiche, salvataggio/ripristino, motore intatto.
Dati: classifiche create dal motore reale con titoli/personaggi del catalogo (non dati inventati). Esito: FAIL totali."""
import sys, os, json; sys.path.insert(0, 'tests')
from playwright.sync_api import sync_playwright
from cb_rk_common import open_rk
F = 0
def ck(n, c, d=''):
    global F
    print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)) if d and not c else ''))
    if not c: F += 1
ROUTE = lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_()
shots = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
if shots: os.makedirs(shots, exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for tema in ('dark', 'light'):
        for nm, (w, h) in (('iphone', (390, 844)), ('ipad-v', (820, 1180)), ('ipad-o', (1180, 820)), ('desktop', (1440, 900))):
            c = b.new_context(viewport={'width': w, 'height': h}, has_touch=(nm != 'desktop')); c.route('**/*', ROUTE)
            p = c.new_page(); p.add_init_script("localStorage.setItem('tva-ds-theme','%s')" % tema); ids = open_rk(p)
            r = p.evaluate("""()=>{const cs=getComputedStyle(document.getElementById('rkRoot'));return {bg:cs.backgroundColor,ovx:document.documentElement.scrollWidth>innerWidth+1,body:document.getElementById('rkRoot').scrollWidth>innerWidth+1,fab:getComputedStyle(document.getElementById('mmFab')).display,cols:getComputedStyle(document.getElementById('rkList')).gridTemplateColumns.split(' ').length,small:[...document.querySelectorAll('#rkRoot button,#rkRoot input')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(r.height<40||r.width<40)&&getComputedStyle(e).visibility!=='hidden'}).map(e=>e.className)}}""")
            exp = {'iphone': 1, 'ipad-v': 2, 'ipad-o': 3, 'desktop': 3}[nm]
            ck(f'{tema}/{nm}: archivio {exp} colonne', r['cols'] == exp, r['cols'])
            ck(f'{tema}/{nm}: nessun overflow orizzontale', not r['body'] and not r['ovx'])
            ck(f'{tema}/{nm}: bersagli ≥40px', not r['small'], r['small'])
            ck(f'{tema}/{nm}: Miss Minutes non copre i comandi (nascosta in Rankings)', r['fab'] == 'none', r['fab'])
            if shots: p.screenshot(path=f'{shots}/rk_{tema}_{nm}_archivio.png')
            if tema == 'dark' and nm in ('iphone', 'desktop'):
                # Top: alternativa accessibile al trascinamento (frecce) + salvataggio persistente
                p.click(f'[data-rk="{ids[0]}"] .rk-card-main'); p.wait_for_timeout(1000)
                before = p.evaluate("[...document.querySelectorAll('.rk-rowi .rk-main b')].map(e=>e.textContent)")
                ups = p.query_selector_all('.rk-rowi .rk-acts button')
                ck(f'{nm}: Top con frecce su/giù per ogni riga (alternativa al trascinamento)', len(ups) >= 2 * (len(before) - 1))
                p.click('.rk-rowi:nth-of-type(2) .rk-acts button:first-child'); p.wait_for_timeout(700)
                after = p.evaluate("[...document.querySelectorAll('.rk-rowi .rk-main b')].map(e=>e.textContent)")
                ck(f'{nm}: spostamento con il pulsante riordina davvero', after[0] == before[1] and after[1] == before[0], (before[:2], after[:2]))
                saved = p.evaluate("async id=>{const r=await window.tvaRankings.get(id);return r.items.map(i=>i.title||i.name)}", ids[0])
                ck(f'{nm}: ordine salvato nel motore dopo lo spostamento', saved[0] == before[1], saved[:2])
                if nm == 'iphone':
                    # tocco: trascinamento con pointer (impugnatura)
                    g = p.query_selector('.rk-rowi:nth-of-type(3) .rk-grip'); bb = g.bounding_box()
                    p.mouse.move(bb['x'] + 20, bb['y'] + 20); p.mouse.down(); p.mouse.move(bb['x'] + 20, bb['y'] - 150, steps=12); p.mouse.up(); p.wait_for_timeout(800)
                    mv = p.evaluate("[...document.querySelectorAll('.rk-rowi .rk-main b')].map(e=>e.textContent)")
                    ck('iphone: trascinamento con impugnatura (pointer) sposta la riga', mv != after, mv[:3])
                if shots: p.screenshot(path=f'{shots}/rk_{tema}_{nm}_top.png')
                p.click('.rk-head .rk-btn'); p.wait_for_timeout(600)
                # Tier: spostamento senza trascinamento (apertura elemento)
                p.click(f'[data-rk="{ids[2]}"] .rk-card-main'); p.wait_for_timeout(1000)
                p.click('.rk-tcard'); p.wait_for_timeout(600)
                sheet = p.evaluate("()=>{const s=document.querySelector('.rk-sheet');return s?[...s.querySelectorAll('button')].map(b=>(b.getAttribute('aria-label')||b.textContent).trim()).join('|'):''}")
                ck(f'{nm}: Tier List, finestra con fasce e spostamento prima/dopo (senza trascinare)', all(t in sheet for t in ('Non classificato', 'Sposta prima nella fascia', 'Sposta dopo nella fascia')), sheet[:160])
                p.click('.rk-sheet button:text-is("A")'); p.wait_for_timeout(300)
                sv = [x for x in p.query_selector_all('.rk-sheet button') if x.inner_text().strip() == 'Salva']
                if sv: sv[0].click(); p.wait_for_timeout(800)
                tv = p.evaluate("async id=>{const r=await window.tvaRankings.get(id);const v=window.tvaRankings.tierView(r);return JSON.stringify(v).length>10 && r.items.filter(i=>i.tierId).length}", ids[2])
                ck(f'{nm}: elemento spostato in fascia e salvato nel motore', bool(tv), tv)
                if shots: p.screenshot(path=f'{shots}/rk_{tema}_{nm}_tier.png')
            c.close()
    # molte classifiche (200) e ripristino da backup/cestino
    c = b.new_context(viewport={'width': 390, 'height': 844}); c.route('**/*', ROUTE); p = c.new_page(); ids = open_rk(p)
    n = p.evaluate("""async()=>{const RK=window.tvaRankings;let k=0;for(let i=0;i<60;i++){try{await RK.create({kind:i%2?'tier':'top',title:'Classifica '+i});k++}catch(e){break}}return (await RK.list()).length}""")
    ck('archivio con molte classifiche creato', n >= 40, n)
    p.click('#rkRoot .rk-head .rk-btn[aria-label*="hiudi"]') if p.query_selector('#rkRoot .rk-head .rk-btn[aria-label*="hiudi"]') else None
    t0 = p.evaluate("performance.now()"); p.evaluate("document.querySelector('#rkSearch')&&(document.querySelector('#rkSearch').value='Classifica 5',document.querySelector('#rkSearch').dispatchEvent(new Event('input')))"); p.wait_for_timeout(600)
    cnt = p.evaluate("document.querySelectorAll('#rkList .rk-card').length")
    ck('ricerca su molte classifiche funziona', 1 <= cnt <= 20, cnt)
    delid = ids[1]
    p.evaluate("id=>window.tvaRankings.remove(id)", delid); p.wait_for_timeout(500)
    tr = p.evaluate("async()=>(await window.tvaRankings.trash.list()).length")
    ck('eliminazione sposta nel cestino', tr >= 1, tr)
    p.evaluate("id=>window.tvaRankings.trash.restore(id)", delid); p.wait_for_timeout(500)
    back = p.evaluate("async id=>{const r=await window.tvaRankings.get(id);return r&&r.items.length}", delid)
    ck('ripristino dal cestino conserva gli elementi', back and back >= 5, back)
    bk = p.evaluate("async()=>{try{const x=await window.tvaRankings.backup.collect();return x&&typeof x==='object'?Object.keys(x).length:0}catch(e){return 'err '+e.message}}")
    ck('backup: collect() restituisce i dati delle classifiche', isinstance(bk, int) and bk > 0, bk)
    c.close(); b.close()
print('FAIL totali', F); sys.exit(1 if F else 0)
