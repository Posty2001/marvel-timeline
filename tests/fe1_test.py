#!/usr/bin/env python3
"""FE.1: Who Am I? archiviato (nessun accesso pubblico; dati storici, salvataggi e ricompense conservati) + rifinitura Home. Chromium EMULATO.
Esegui: python3 tests/fe1_test.py (serve un server statico sulla radice: porta di t2_common)."""
import sys, os, json, re; sys.path.insert(0, 'tests')
from playwright.sync_api import sync_playwright
from t2_common import URL
F = 0
def ck(n, c, d=''):
    global F
    print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)) if d and not c else ''))
    if not c: F += 1
R = lambda p: open(p, encoding='utf8').read()
sw, al, hub, seg, br_, st = R('sw.js'), json.load(open('tools/release_allowlist.json')), R('arcade/index.html'), R('missioni2/segnali.js'), R('arcade/shared/arcade-reward-bridge.js'), R('arcade/who-am-i/wai/store.js')
pre = json.load(open('arcade/assets/precache.json'))['files']
ck('hub: nessun link a Who Am I?', 'who-am-i/' not in re.sub(r'<script>.*?</script>', '', hub, flags=re.S) and 'ab-who' not in hub)
ck('hub: tile «WHO AM I? · ARCHIVIO STORICO» mantenuto (statistiche non perse)', 'WHO AM I? · ARCHIVIO STORICO' in hub and 'id="p-who"' in hub)
ck('SW: Who Am I? fuori da pagine e file precaricati', "'./arcade/who-am-i/" not in sw.split('Miss Minutes (')[0])
ck('precache immagini senza asset di Who Am I?', not any('who_am_i' in f for f in pre), [f for f in pre if 'who_am_i' in f][:2])
ck('pacchetto: Who Am I? e relativi asset esclusi', all(x in al['exclude'] for x in ('arcade/who-am-i/**', 'arcade/assets/who_am_i_identikit/**', 'arcade/assets/who_am_i_reveal_cards/**', 'arcade/assets/who_am_i_hub.webp')))
ck('sorgenti e dati storici conservati nel repository', os.path.exists('arcade/who-am-i/index.html') and os.path.exists('arcade/who-am-i/wai/data/casi.json') and all(k in st for k in ('tva-who-v2-stats', 'tva-who-daily-v1-')))
ck('Missioni/Evolution: segnali storici letti (vittorie «who-am-i» contano ancora)', "tva-who-daily-v1-" in seg and "g: 'who-am-i'" in seg)
ck('ponte ricompense: tipo storico who-am-i accettato', "'who-am-i'" in br_)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in ('googleapis', 'gstatic', 'tmdb.org', 'github.io')) else r.continue_())
    c.add_init_script("localStorage.setItem('tva-onb-v1','1');localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify({'001':true}));localStorage.setItem('tva-who-daily-v1-2026-12-01',JSON.stringify({won:true,points:780,answer:'Loki',date:'2026-12-01'}))")
    p = c.new_page(); p.goto(URL); p.wait_for_timeout(900)
    try: p.click('#journeyStartBtn', timeout=3000)
    except Exception: pass
    p.wait_for_timeout(1500)
    g = p.evaluate("""()=>{const s=document.querySelector('.m34-stats').getBoundingClientRect(),f=document.getElementById('mmFab').getBoundingClientRect(),b=document.querySelector('#hhsRating'),a=document.querySelector('#hhPlayArcade');
      return {lab:a.querySelector('small').textContent,sb:s.bottom,ft:f.top,rl:b.scrollWidth<=b.clientWidth+1,ws:getComputedStyle(b).whiteSpace,k:localStorage.getItem('tva-who-daily-v1-2026-12-01')}}""")
    ck('Home: etichetta Arcade «Quiz e Draft»', g['lab'] == 'Quiz e Draft', g['lab'])
    ck('Home iPhone: statistiche sopra la linguetta, «Nessun voto» su una riga', g['sb'] <= g['ft'] and g['ws'] == 'nowrap' and g['rl'], g)
    ck('dato storico Who Am I? intatto dopo l\'avvio dell\'app (nessuna riscrittura/cancellazione)', json.loads(g['k'])['points'] == 780)
    q = c.new_page(); q.goto(URL.replace('index.html', 'arcade/index.html')); q.wait_for_timeout(1200)
    q.evaluate("document.querySelectorAll('.sec2').forEach(d=>d.open=true)"); q.click('#refresh-progress'); q.wait_for_timeout(500)
    ck('hub: la vittoria storica compare ancora nel dossier dei progressi', q.evaluate("document.getElementById('p-who').textContent") != '—', q.evaluate("document.getElementById('p-who').textContent"))
    ck('hub: nessuna card/anchor verso who-am-i', q.evaluate("[...document.querySelectorAll('a')].filter(a=>/who-am-i/.test(a.getAttribute('href')||'')).length") == 0)
    b.close()
print('FE.1 totali: FAIL', F); sys.exit(1 if F else 0)
