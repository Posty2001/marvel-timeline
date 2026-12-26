#!/usr/bin/env python3
"""FE.2 — Atlante Final Evolution (solo presentazione): dossier a larghezza piena e senza ID tecnici, ordine delle azioni, Nexus senza etichette sovrapposte,
barra di visione della Timeline (sola lettura), argomento contestuale di Miss Minutes. Chromium EMULATO (non Safari/iPad reali). Uso: python3 tests/fe2_test.py"""
import os, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
res = []
def ok(n, c, d=''):
    res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)) if (d and not c) else ''))
BLK = ('googleapis', 'gstatic', 'tmdb.org', 'github.io', 'firebase', 'firebaseio')
def boot(b, w, h, mobile=False, watched=None):
    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=mobile, is_mobile=mobile, service_workers='block')
    c.route('**/*', lambda r: r.abort() if any(x in r.request.url for x in BLK) else r.continue_())
    c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-watched',JSON.stringify(%s));localStorage.setItem('tva-onb-v1','1');localStorage.setItem('tva-atlante-ui','v2')" % json.dumps(watched or {'001': True, '002': True}))
    pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120])); pg.goto(URL); pg.wait_for_timeout(1000)
    try: pg.click('#journeyStartBtn', timeout=3000)
    except Exception: pass
    pg.wait_for_timeout(1200); return c, pg, errs
def nav(pg, a, w=2200): pg.evaluate("(a)=>window.tvaA3Ctx().api.nav('a3',{a3:eval('('+a+')')})", a); pg.wait_for_timeout(w)
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---- Dossier desktop / iPad
    for nm, w, h, mob in [('desktop', 1440, 900, False), ('iPad-v', 820, 1180, False), ('iPad-o', 1180, 820, False)]:
        c, pg, errs = boot(b, w, h, mob)
        pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500); nav(pg, "{v:'dos',id:'id-odino'}", 2800)
        g = pg.evaluate("""()=>{var m=document.querySelector('.d-tabbed > .a3-main'),s=[...m.querySelectorAll(':scope>.a3-ds')].filter(e=>e.getBoundingClientRect().width>0),mw=m.getBoundingClientRect().width;
          var acts=[...document.querySelectorAll('.d-dos .d-acts button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{var r=e.getBoundingClientRect();return [Math.round(r.top/10),r.left,e.textContent.trim()]}).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
          return {mw:mw,sw:s.map(e=>e.getBoundingClientRect().width),acts:acts,txt:m.innerText}}""")
        ok(nm + ' · dossier: il pannello visibile riempie la larghezza (≥ 90 %)', g['sw'] and max(g['sw']) >= g['mw'] * .9, g)
        ok(nm + ' · dossier: nessun ID tecnico «(id-…)» nel testo', '(id-' not in g['txt'], g['txt'][:200])
        ok(nm + ' · azioni: TVA Nexus per prima', g['acts'] and g['acts'][0].replace('\n', ' ').endswith('TVA Nexus'), g['acts'])
        ok(nm + ' · senza overflow orizzontale', pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"))
        ok(nm + ' · nessun errore JS', not errs, errs); c.close()
    # ---- Nexus
    c, pg, errs = boot(b, 390, 844, True)
    pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500); nav(pg, "{v:'nx'}", 3000)
    ph = pg.evaluate("()=>{var i=document.querySelector('.d-bar input');return i&&i.placeholder}")
    ok('Nexus iPhone: ricerca con testo breve (non troncato)', ph and len(ph) <= 24, ph)
    st = pg.evaluate("""()=>{var l=[...document.querySelectorAll('.d-pill')];return {n:l.length,vis:l.filter(e=>e.style.display!=='none').length,nodes:document.querySelectorAll('.d-node').length}}""")
    ok('Nexus: con più di 6 vicini nessuna etichetta compare da sola', st['nodes'] > 7 and st['vis'] == 0, st)
    pg.evaluate("()=>{var n=document.querySelectorAll('.d-node:not(.ctr)')[0]; n&&n.click()}"); pg.wait_for_timeout(600)
    st2 = pg.evaluate("()=>[...document.querySelectorAll('.d-pill')].filter(e=>e.style.display!=='none').length")
    ok('Nexus: la relazione selezionata mostra la propria etichetta (una sola)', st2 == 1, st2); c.close()
    # ---- Timeline: barra di visione (sola lettura)
    c, pg, errs = boot(b, 390, 844, True, {'001': True, '002': True, '003': True})
    pg.evaluate("()=>document.getElementById('appTabTimeline').click()"); pg.wait_for_timeout(2500)
    t = pg.evaluate("()=>{var h=document.querySelector('#sec-1a');return h&&{p:h.getAttribute('data-fe2-p'),v:h.style.getPropertyValue('--fe2-p'),d:h.getAttribute('data-fe2-done'),txt:h.textContent}}")
    ok('Timeline: sezione 1A mostra «3 / 3 visti» e completata', t and t['p'] == '3 / 3 visti' and t['d'] == '1', t)
    ok('Timeline: il testo del titolo non è alterato', t and 'Sam Raimi Spider-Man Trilogy' in t['txt'] and 'visti' not in t['txt'], t)
    w0 = pg.evaluate("()=>localStorage.getItem('marvel-ultimate-timeline-watched')")
    pg.evaluate("()=>{var i=document.querySelector('#item-004 .watch-check'); i.click()}"); pg.wait_for_timeout(500)
    t2 = pg.evaluate("()=>document.querySelector('#sec-1b').getAttribute('data-fe2-p')")
    ok('Timeline: spuntando un titolo il contatore si aggiorna', t2 == '1 / 2 visti', t2)
    ok('Timeline: nessuna chiave di salvataggio nuova (solo la visione dell’utente cambia)', pg.evaluate("()=>Object.keys(localStorage).filter(k=>/fe2/i.test(k)).length") == 0)
    c.close()
    # ---- Miss Minutes: argomento contestuale
    c, pg, errs = boot(b, 390, 844, True)
    pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500); nav(pg, "{v:'dos',id:'id-odino'}", 2500)
    pg.evaluate("()=>document.getElementById('mmFab').click()"); pg.wait_for_timeout(3000)
    fr = [f for f in pg.frames if 'miss-minutes' in f.url]
    ok('Miss Minutes: iframe caricato', len(fr) == 1)
    if fr:
        cx = fr[0].evaluate("()=>{var h=document.getElementById('mmCtx');return h?{t:h.innerText,q:[...h.querySelectorAll('li button')].map(b=>b.textContent)}:null}")
        ok('Miss Minutes: con il dossier di Odino aperto compare l’argomento contestuale', cx and 'Odino' in cx['t'] and 'su ciò che stai guardando' in cx['t'].lower(), cx)
        ok('Miss Minutes: 3 domande pertinenti, nessun dato personale', cx and len(cx['q']) == 3 and all('Odino' in q for q in cx['q']), cx)
        fr[0].evaluate("()=>{var b=document.querySelector('#mmCtx li button'); b&&b.click()}"); pg.wait_for_timeout(2500)
        n = fr[0].evaluate("()=>document.querySelectorAll('#mmChat .mm-msg').length")
        ok('Miss Minutes: toccare la domanda avvia la conversazione (locale)', n >= 1, n)
    c.close()
    c, pg, errs = boot(b, 390, 844, True)
    pg.evaluate("()=>document.getElementById('mmFab').click()"); pg.wait_for_timeout(3000)
    fr = [f for f in pg.frames if 'miss-minutes' in f.url]
    cx = fr[0].evaluate("()=>{var h=document.getElementById('mmCtx');return h?h.innerText.trim():null}") if fr else None
    ok('Miss Minutes: fuori da un dossier l’argomento contestuale non compare', cx == '', cx)
    ok('Miss Minutes: i quattro argomenti standard restano', fr and fr[0].evaluate("()=>document.querySelectorAll('#mmTopics .mm-topic').length") == 4)
    c.close(); b.close()
print('%d PASS, %d FAIL' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
