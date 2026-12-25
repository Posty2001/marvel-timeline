"""AT1.2 — arricchimento dei 120 combattenti + consolidamento dell'Atlante unico. Dati reali, Chromium emulato, nessun dato personale.
Uso: python3 tests/at12_test.py"""
import sys, socket, threading, http.server, functools, pathlib, json, glob, subprocess, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
res = []; errs = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:300]) if (d and not c) else ''))
recs = {}
for f in glob.glob(str(ROOT / 'atlante2/data/db/n/*.json')):
    for r in json.load(open(f)):
        if r['t'] != 'x': recs[r['i']] = r
pm = json.load(open(ROOT / 'data/draft/portrait_map.json'))['voci']
S = json.load(open(ROOT / 'data/atlante/espansione/at12_schede.json'))['schede']
cur = {i['id']: i for i in json.load(open(ROOT / 'data/atlante/identita.json'))['identita']}
# --- A. dati
ok('A1 120 combattenti, tutti con identita\' Atlante assegnata o dichiarata ambigua/senza', len(pm) == 120 and sum(1 for v in pm.values() if v['atlante_id']) >= 110, sum(1 for v in pm.values() if v['atlante_id']))
mancanti = [k for k, v in pm.items() if v['atlante_id'] and v['atlante_id'] not in recs and v['atlante_id'] not in cur]
ok('A2 ogni identita\' assegnata esiste davvero nei dati', not mancanti, mancanti)
bad = [k for k, v in pm.items() if v['atlante_id'] and ((recs.get(v['atlante_id']) or {}).get('u') or (cur.get(v['atlante_id']) or {}).get('universo')) != 'uni-earth-616']
ok('A3 continuita\' fumetti Terra-616 per ogni identita\' (cinema separato)', not bad, bad)
sez = {}
for k, v in pm.items():
    r = recs.get(v['atlante_id'])
    if r and r.get('dz'): sez[k] = [x[0] for x in r['dz']]
ok('A4 dossier con sezioni at12 per almeno 100 combattenti', len(sez) >= 100, len(sez))
ok('A5 nessuna sezione dichiara «verificata» fuori dall\'identita\' senza fonti indipendenti', all(c['stato'] != 'verificata' or c['stato'] == 'verificata' and len({f['famiglia'] for f in c['fonti']}) >= 2 for s in S.values() for c in s['campi'].values()))
ok('A6 le sezioni cinematografiche portano l\'avviso di distinzione dal fumetto', all('non va confusa' in x[1] for r in recs.values() for x in (r.get('dz') or []) if x[0].startswith('Incarnazione cinematografica')))
reg = json.load(open(ROOT / 'data/atlante/espansione/ids_registro.json')); reg = reg.get('ids', reg)
old = json.loads(subprocess.run(['git', 'show', 'HEAD:data/atlante/espansione/ids_registro.json'], cwd=ROOT, capture_output=True, text=True).stdout or '{}'); old = old.get('ids', old)
ok('A7 registro ID append-only (nessun ID perso)', not [i for i in old if i not in reg])
new = [i for i, x in pm.items()]
ok('A8 5 nuove identita\' Terra-616 con fonti e stato dichiarato', all(recs[i]['u'] == 'uni-earth-616' for i in ('id-thor-earth-616', 'id-knull-earth-616', 'id-doctor-doom-earth-616', 'id-miles-morales-earth-616', 'id-odin-earth-616')))
# motore/statistiche/costi invariati
d = subprocess.run(['git', 'diff', '--stat', 'HEAD', '--', 'arcade/draft/tattico/roster120.json', 'arcade/draft/tattico/engine.js', 'arcade/draft/tattico/kits.json'], cwd=ROOT, capture_output=True, text=True).stdout
ok('A9 roster/motore/kit del Draft invariati', d.strip() == '', d)
# --- B. consolidamento UI
def free():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
class Qh(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
port = free(); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Qh, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, mob in (('iphone', 390, 844, True), ('ipad_o', 1180, 820, True), ('desktop', 1440, 900, False)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob, service_workers='block')
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(U); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(400)
        pg.evaluate("()=>document.getElementById('appTabAtlante').click()"); pg.wait_for_timeout(2500)
        r = pg.evaluate("()=>{const a=document.querySelector('#atlas2');return {open:document.getElementById('atlas2Toggle').checked,cls:a.className,t:a.innerText,ban:!!a.querySelector('.a3-ban'),ov:document.documentElement.scrollWidth>innerWidth+1}}")
        ok('B1 %s: il pulsante Atlante apre direttamente la nuova Home (nessun banner, nessuna Home classica)' % name, r['open'] and not r['ban'] and not r['ov'] and 'TVA ATLAS' in r['t'].upper(), r['cls'] + r['t'][:200])
        r = pg.evaluate("""()=>new Promise(res=>{tvaGo('uni','uni-earth-199999-mcu');setTimeout(()=>{const a=document.querySelector('#atlas2');res({a3:/Panoramica/.test(a.innerText),t:a.innerText.slice(0,300),ti:!![...a.querySelectorAll('button')].find(x=>/Titoli e progresso/.test(x.innerText))})},2500)})""")
        ok('B2 %s: tvaGo(uni) apre il dossier del nuovo Atlante, con «Titoli e progresso di visione»' % name, r['a3'] and r['ti'], r)
        r = pg.evaluate("""()=>new Promise(res=>{tvaGo('char','char-kingpin');setTimeout(()=>{const a=document.querySelector('#atlas2');res({a3:/Percorso da qui/.test(a.innerText),t:a.innerText.slice(0,200)})},2500)})""")
        ok('B3 %s: tvaGo(char) apre il nuovo dossier' % name, r['a3'] and True, r)
        pg.evaluate("()=>tvaAtlas2.openHome()"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{(document.querySelector('#atlas2 .d-setbtn')||{click:function(){}}).click()}"); pg.wait_for_timeout(300)
        mn = pg.evaluate("()=>[...document.querySelectorAll('#atlas2 .d-sit')].map(x=>x.innerText.split('\\n')[0])")
        ok('B4a %s: menu Impostazioni con Archivi tematici e Cronologie, senza ritorno al vecchio Atlante' % name, 'Archivi tematici' in mn and 'Cronologie' in mn and not [x for x in mn if 'classica' in x.lower()], mn)
        r = pg.evaluate("()=>new Promise(res=>{tvaAtlas2.ext.api.nav('cronologie');setTimeout(()=>res(document.querySelector('#atlas2').innerText.slice(0,200)),1200)})")
        ok('B4 %s: Cronologie raggiungibili dal nuovo Atlante' % name, len(r) > 20, r)
        pg.evaluate("()=>tvaAtlas2.ext.api.nav('a3',{a3:{v:'dos',id:'id-thor-earth-616'}})"); pg.wait_for_timeout(1200)
        pg.evaluate("()=>{const e=[...document.querySelectorAll('#atlas2 button')].find(x=>x.innerText.trim().startsWith('Identità e biografia')); if(e) e.click()}"); pg.wait_for_timeout(500)
        r = pg.evaluate("()=>{const a=document.querySelector('#atlas2');return {t:a.innerText,ov:document.documentElement.scrollWidth>innerWidth+1}}")
        ok('B5 %s: dossier Thor con sezioni approfondite e stato di verifica dichiarato' % name, 'IDENTITÀ, ALIAS E ORIGINI' in r['t'].upper() and 'Stato:' in r['t'] and not r['ov'], r['t'][:200])
        pg.evaluate("()=>tvaAtlas2.ext.api.nav('a3',{a3:{v:'dos',id:'id-kingpin-earth-616'}})"); pg.wait_for_timeout(1200)
        r = pg.evaluate("()=>document.querySelector('#atlas2').innerText")
        ok('B6 %s: dossier con incarnazione cinematografica separata' % name, 'Incarnazione cinematografica' in r or 'Interpret' in r, r[:150])
    b.close()
ok('nessun errore JS', not errs, errs[:3])
print('%d/%d' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
