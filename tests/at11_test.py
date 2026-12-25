"""AT1.1 — Integrita' del database: dati (canon/runtime/Draft/Miss Minutes) + resa del dossier. Chromium emulato, dati reali, nessun dato personale.
Uso: python3 tests/at11_test.py"""
import sys, socket, threading, http.server, functools, pathlib, json, glob, subprocess, collections
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
res = []; errs = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:300]) if (d and not c) else ''))
recs = {}
for f in glob.glob(str(ROOT / 'atlante2/data/db/n/*.json')):
    for r in json.load(open(f)):
        if r['t'] != 'x': recs[r['i']] = r
stub = {r[0]: r for r in json.load(open(ROOT / 'atlante2/data/db/stub.json'))['r']}
# --- A. dati
q = recs['id-quicksilver']
ok('A1 Quicksilver = Terra-616 senza interpreti dei film', q['u'] == 'uni-earth-616' and not q['ip'], (q['u'], q['ip']))
ok('A2 Fox-Verse: Evan Peters resta su Peter Maximoff (alias Quicksilver, nessun duplicato)', 'Evan Peters' in recs['id-peter-maximoff']['ip'] and 'Quicksilver' in recs['id-peter-maximoff']['al'] and 'var-quicksilver-fox-verse' not in recs)
v = recs['var-storm-fox-verse']
ok('A3 Storm Fox-Verse = variante documentata (mai XP), con interpreti, genitore id-storm', v['t'] == 'variante' and v['sv'] == 'd' and v['vd'] == 'id-storm' and 'Halle Berry' in v['ip'] and recs['id-storm']['u'] == 'uni-earth-616' and not recs['id-storm']['ip'] and 'var-storm-fox-verse' in recs['id-storm']['va'])
ok('A4 nessun conflitto di continuita\' tra identita\' nei canon', subprocess.run(['python3', 'tools/at11_correggi_canon.py'], cwd=ROOT, capture_output=True, text=True).stdout.startswith('conflitti identita (universi >=2): 0'))
reg = json.load(open(ROOT / 'data/atlante/espansione/ids_registro.json')); reg = reg.get('ids', reg)
perso = [i for i in subprocess.run(['git', 'show', 'HEAD:data/atlante/espansione/ids_registro.json'], cwd=ROOT, capture_output=True, text=True).stdout and json.loads(subprocess.run(['git', 'show', 'HEAD:data/atlante/espansione/ids_registro.json'], cwd=ROOT, capture_output=True, text=True).stdout).get('ids', {}) if i not in reg]
ok('A5 nessun ID del registro perso (append-only)', not perso, perso[:3])
ok('A6 le varianti create non hanno XP/completamenti (sv=d) e non sono identita\' verificate', all(recs[i]['sv'] == 'd' for p in json.load(open(ROOT / 'data/atlante/espansione/at11_registro.json'))['voci'].values() for i in p.get('varianti', {})))
cn = json.load(open(ROOT / 'data/atlante/espansione/conteggi_canonici.json'))
ok('A7 conteggi canonici: identita\' 1976 + 5 (AT1.3c) + 2 (AT1.3d: Peter Parker 616/1610/1048 = +3, un duplicato per QID assorbito), varianti = 171 + 68', cn['per_categoria']['identita'] == 1983 and cn['per_categoria']['variante'] == 239, cn['per_categoria'])
ok('A8 omonimi nella stessa continuita\': mai fusi, nome mostrato con descrittore da fonte', stub['id-black-knight'][1] == 'Black Knight (Dane Whitman)' and stub['id-black-knight-q4921115'][1] == 'Black Knight (Nathan Garrett)' and stub['id-scorpion'][1] != stub['id-scorpion-q9697486'][1])
# --- B. Draft
pm = json.load(open(ROOT / 'data/draft/portrait_map.json'))
ok('B1 nessun combattente in "continuita-in-conflitto"', pm['conteggi'].get('continuita-in-conflitto', 0) == 0 and len(pm['voci']) == 120, pm['conteggi'])
rt = json.load(open(ROOT / 'arcade/draft/tattico/portrait_map.json'))['voci']
ok('B2 mappa di runtime coerente con il censimento', all(rt[k]['atlante_id'] == v['atlante_id'] and rt[k]['ponte'] == v['ponte'] for k, v in pm['voci'].items()))
ris = ['quicksilver', 'storm', 'iceman', 'emma-frost', 'jubilee', 'juggernaut', 'cannonball', 'mephisto', 'enchantress']
ok('B3 i 9 combattenti risolti da AT1.1: identita\' 616 esistente, ponte ritratti SOLO con conferma', all(pm['voci'][k]['classe'] == 'esatta-616' and pm['voci'][k]['ponte'] == 'conferma' and (recs.get(pm['voci'][k]['atlante_id']) or {}).get('u') == 'uni-earth-616' for k in ris))
cur = {i['id']: i for i in json.load(open(ROOT / 'data/atlante/identita.json'))['identita']}
bad = [k for k, v in pm['voci'].items() if v['atlante_id'] and ((recs.get(v['atlante_id']) or {}).get('u') or (cur.get(v['atlante_id']) or {}).get('universo')) != 'uni-earth-616']
ok('B4 ogni identita\' assegnata appartiene a Terra-616', not bad, bad)
ok('B5 nessun ritratto automatico su identita\' corrette da AT1.1', not [k for k, v in pm['voci'].items() if v['ponte'] == 'auto' and v['atlante_id'] in json.load(open(ROOT / 'data/atlante/espansione/at11_registro.json'))['voci']])
# --- C. Miss Minutes
mm = {r['id']: r for r in json.load(open(ROOT / 'miss-minutes/knowledge/atlas_db.json'))['records']}
ok('C1 archivio Miss Minutes: Quicksilver in Earth-616; Storm Fox-Verse variante separata', mm['db:id-quicksilver']['universe'] == 'Earth-616' and mm['db:var-storm-fox-verse']['universe'].endswith('Fox-Verse') and 'Evan Peters' not in mm['db:id-quicksilver']['text'])
# --- D. UI
def free():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
class Qh(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
port = free(); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Qh, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
TXT = "()=>{const e=document.querySelector('#atlas2');return {t:e.innerText,ov:document.documentElement.scrollWidth>innerWidth+1}}"
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, mob in (('iphone', 390, 844, True), ('ipad_v', 820, 1180, True), ('desktop', 1440, 900, False)):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob, service_workers='block')
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(U); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(400)
        pg.evaluate("()=>document.getElementById('a2Entry').click()"); pg.wait_for_timeout(700)
        pg.evaluate("()=>(document.querySelector('#atlas2 .a3-ban')||{click:function(){}}).click()"); pg.wait_for_timeout(1500)
        def apri(i, tab=None):
            pg.evaluate("(i)=>tvaAtlas2.ext.api.nav('a3',{a3:{v:'dos',id:i}})", i); pg.wait_for_timeout(1000)
            if tab: pg.evaluate("(t)=>{const e=[...document.querySelectorAll('#atlas2 button, #atlas2 a')].find(x=>x.innerText.trim()===t); if(e) e.click()}", tab); pg.wait_for_timeout(500)
            return pg.evaluate(TXT)
        t = apri('id-quicksilver')
        ok('D1 %s Quicksilver: Terra-616, nessun interprete dei film, nessuna vecchia scheda' % name, 'Earth-616' in t['t'] and 'Evan Peters' not in t['t'] and 'Voce essenziale' not in t['t'] and not t['ov'])
        t = apri('id-storm', 'Varianti')
        ok('D2 %s Storm: blocco «Versioni in altre continuità» con la variante Fox-Verse' % name, 'Versioni in altre continuità' in t['t'] and 'Storm (Fox-Verse)' in t['t'] and 'Halle Berry' not in t['t'] and not t['ov'])
        t = apri('var-storm-fox-verse'); t2 = apri('var-storm-fox-verse', 'Varianti'); t3 = apri('var-storm-fox-verse', 'Fonti')
        ok('D3 %s variante: interpreti in scheda, «Variante di» nel tab Varianti, avviso non verificata nelle fonti' % name, 'Halle Berry' in t['t'] and 'Variante di' in t2['t'] and ('non verificata' in t3['t'].lower() or 'fonte singola' in t3['t'].lower()) and not t['ov'] and not t2['ov'], (t3['t'][-400:]))
        t = apri('id-black-knight-q4921115', 'Varianti')
        ok('D4 %s omonimi con descrittore e senza fusione' % name, 'Omonimi nella stessa continuità' in t['t'] and 'Black Knight (Dane Whitman)' in t['t'] and 'Nathan Garrett' in t['t'] and not t['ov'])
    b.close()
ok('nessun errore JS', not errs, errs[:3])
print('%d/%d' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
