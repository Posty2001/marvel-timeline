"""AT1.3 - consolidamento finale: dossier != ritratto per i 120 combattenti, 5 ID risolti, nessun percorso ordinario verso il vecchio Atlante.
Dati reali, Chromium emulato. Uso: python3 tests/at13_test.py"""
import sys, socket, threading, http.server, functools, pathlib, json, glob, subprocess, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
res = []; errs = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:300]) if (d and not c) else ''))
recs = {}
for f in glob.glob(str(ROOT / 'atlante2/data/db/n/*.json')):
    for r in json.load(open(f)):
        if r['t'] != 'x': recs[r['i']] = r
cur = {i['id']: i for i in json.load(open(ROOT / 'data/atlante/identita.json'))['identita']}
def esiste(i): return i in recs or i in cur
pm = json.load(open(ROOT / 'data/draft/portrait_map.json'))['voci']
rt = json.load(open(ROOT / 'arcade/draft/tattico/portrait_map.json'))['voci']
# A. dati
ok('A1 120 combattenti, dossier presente per tutti', len(pm) == 120 and all(v.get('dossier', {}).get('id') for v in pm.values()), [k for k, v in pm.items() if not v.get('dossier', {}).get('id')])
ok('A2 ogni dossier esiste nei dati Atlante', not [k for k, v in pm.items() if not esiste(v['dossier']['id'])])
ok('A3 runtime: dossier_id e dossier_nome per tutti', all(v.get('dossier_id') and v.get('dossier_nome') for v in rt.values()) and len(rt) == 120)
def uni(i): return (recs.get(i) or {}).get('u') or (cur.get(i) or {}).get('universo')
ok('A4 dossier tutti su Terra-616 (cinema separato)', not [k for k, v in pm.items() if uni(v['dossier']['id']) not in ('uni-earth-616',)], [(k, uni(v['dossier']['id'])) for k, v in pm.items() if uni(v['dossier']['id']) != 'uni-earth-616'][:6])
cinque = {'vision': ('id-vision-earth-616', 'conferma'), 'rune-king-thor': ('id-thor-earth-616', 'no'), 'agent-venom': ('id-flash-thompson-q552000', 'no'), 'drax': ('id-drax-the-destroyer-earth-616', 'conferma'), 'nova-richard-rider': ('id-nova-q2356215', 'conferma')}
for k, (d, p) in cinque.items():
    v = pm[k]; ok('A5 %s: dossier %s, ritratto %s (nessuna immagine di altre incarnazioni)' % (k, d, p), v['dossier']['id'] == d and v['ritratto']['ponte'] == p, v)
ok('A5b rune-king-thor / agent-venom: forma o mantello, ritratto mai ereditato', pm['rune-king-thor']['dossier']['rel'] != 'identita' and pm['agent-venom']['dossier']['rel'] != 'identita' and not rt['rune-king-thor'].get('ritratto_id') and not rt['agent-venom'].get('ritratto_id'))
ok('A5c Drax e Nova non usano le identita\' omonime sbagliate', pm['drax']['dossier']['id'] != 'id-drax' and pm['nova-richard-rider']['dossier']['id'] not in ('id-nova', 'id-nova-q7063995'))
var = [k for k, v in pm.items() if v['ritratto']['ponte'] == 'no']
ok('A6 le varianti restano senza ponte ritratto', {'phoenix', 'zarathos', 'anti-venom', 'agent-venom', 'spider-gwen', 'scarlet-spider-ben-reilly', 'winter-soldier', 'archangel', 'rune-king-thor'} <= set(var), var)
S = json.load(open(ROOT / 'data/atlante/espansione/at12_schede.json'))['schede']
txt = json.dumps(S, ensure_ascii=False)
for bad in ('Church of Thor', 'Nova Corps', 'Ship (Star-Lord)', 'Ravonna', 'Simulacrum', 'Warp World', 'Zombie Outbreak', 'God Loki', 'Chaos Magic'):
    ok('A7 nessuna fonte errata «%s»' % bad, bad not in txt)
d = subprocess.run(['git', 'diff', '--stat', 'HEAD', '--', 'arcade/draft/tattico/roster120.json', 'arcade/draft/tattico/engine.js', 'arcade/draft/tattico/kits.json'], cwd=ROOT, capture_output=True, text=True).stdout
ok('A8 roster/motore/kit del Draft invariati', d.strip() == '', d)
reg = json.load(open(ROOT / 'data/atlante/espansione/ids_registro.json')); reg = reg.get('ids', reg)
old = json.loads(subprocess.run(['git', 'show', 'HEAD:data/atlante/espansione/ids_registro.json'], cwd=ROOT, capture_output=True, text=True).stdout or '{}'); old = old.get('ids', old)
ok('A9 registro ID append-only', not [i for i in old if i not in reg])
# B. UI
def free():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
class Qh(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
port = free(); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Qh, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
ST = "()=>{const s=tvaAtlas2.ext.api.ST;return {screen:s.screen,v:s.a3&&s.a3.v,open:document.getElementById('atlas2Toggle').checked,old:document.getElementById('tvaArchivesToggle').checked,t:document.querySelector('#atlas2').innerText.replace(/\\s+/g,' ')}}"
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, mob in (('iphone', 390, 844, True), ('ipad_o', 1180, 820, True), ('desktop', 1440, 900, False)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, service_workers='block')
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(U); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(400)
        # percorsi ordinari verso l'archivio vecchio: etichette e pulsanti
        r = pg.evaluate("()=>[...document.querySelectorAll('label[for=tvaArchivesToggle]')].map(l=>({c:l.className,t:l.innerText.trim().slice(0,30),d:getComputedStyle(l).display}))")
        ok('B1 %s: nessuna etichetta visibile «Database classico» nella barra' % name, not [x for x in r if 'sidebar-archive-link' in x['c'] and x['d'] != 'none'], r)
        pg.evaluate("()=>{const l=[...document.querySelectorAll('label[for=tvaArchivesToggle]')].find(x=>/Apri gli Archivi TVA/.test(x.textContent)); l.click()}"); pg.wait_for_timeout(2500)
        r = pg.evaluate(ST)
        ok('B2 %s: «Apri gli Archivi TVA» porta al nuovo Atlante, non al vecchio archivio' % name, r['open'] and not r['old'] and 'TVA ATLAS' in r['t'].upper(), {k: r[k] for k in ('screen', 'open', 'old')})
        pg.evaluate("()=>{atlas2Toggle.checked=false; atlas2Toggle.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(500)
        pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500)
        r = pg.evaluate(ST); ok('B3 %s: scheda Atlante = nuova Home' % name, r['screen'] == 'a3' and r['v'] == 'home' and not r['old'], r['screen'])
        # portali classici funzionali: restano dentro l'overlay del nuovo Atlante
        for nav in ('catalogo', 'cronologie', 'universi', 'mappa', 'potenza', 'reliquiario'):
            pg.evaluate("(n)=>tvaAtlas2.ext.api.nav(n)", nav); pg.wait_for_timeout(500); r = pg.evaluate(ST)
            ok('B4 %s: %s resta nell\'Atlante unico (nessun vecchio overlay)' % (name, nav), r['open'] and not r['old'] and len(r['t']) > 30, nav)
        # router
        for kind, id_ in (('uni', 'uni-earth-199999-mcu'), ('char', 'char-kingpin')):
            r = pg.evaluate("(a)=>new Promise(res=>{tvaGo(a[0],a[1]);setTimeout(()=>res(document.getElementById('tvaArchivesToggle').checked),2200)})", [kind, id_])
            ok('B5 %s: tvaGo(%s) non apre il vecchio archivio' % (name, kind), r is False)
        # deep link dal Draft
        ctx2 = b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, service_workers='block'); pg2 = ctx2.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)))
        pg2.goto(U + '#atl=id-thor-earth-616'); pg2.wait_for_timeout(1500)
        pg2.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg2.wait_for_timeout(3500)
        r = pg2.evaluate(ST)
        ok('B6 %s: link #atl=<id> apre il dossier del nuovo Atlante' % name, r['open'] and not r['old'] and 'Thor' in r['t'] and r['v'] == 'dos', {k: r[k] for k in ('screen', 'v', 'open')})
        ok('B6b %s: l\'hash viene ripulito' % name, pg2.evaluate("()=>location.hash") in ('', '#'))
        ctx2.close(); ctx.close()
    # Draft: link al dossier nella scheda (tutti e tre i casi)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://127.0.0.1:%d/arcade/draft/tattico/index.html' % port); pg.wait_for_timeout(1800)
    pg.wait_for_selector('.mcard'); pg.locator('.mcard').first.click(); pg.wait_for_selector('.pool .pc')
    for cid, nome in (('vision', 'Vision'), ('rune-king-thor', 'Rune King'), ('agent-venom', 'Agent Venom'), ('drax', 'Drax'), ('nova-richard-rider', 'Nova')):
        loc = pg.locator('button.dsr[aria-label*="%s"]' % nome)
        if loc.count() == 0: ok('C1 Draft: pulsante Dossier di %s presente' % cid, False); continue
        loc.first.scroll_into_view_if_needed(); loc.first.click(); pg.wait_for_timeout(500)
        r = pg.evaluate("()=>{const a=document.getElementById('dossier-atlante');return a?{h:a.getAttribute('href'),t:a.innerText}:null}")
        ok('C1 Draft: scheda %s con link al dossier giusto' % cid, r and r.get('h') == '../../../index.html#atl=' + pm[cid]['dossier']['id'], r)
        pg.keyboard.press('Escape'); pg.evaluate("()=>{const o=document.querySelector('.ov,.sheet,[role=dialog]');if(o&&o.remove)o.remove()}")
    b.close()
ok('nessun errore JS', not errs, errs[:3])
print('%d/%d' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
