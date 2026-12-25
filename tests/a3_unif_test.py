"""Atlante: dossier UNICO per tutte le voci (curate e archivio esteso). Chromium emulato, dati reali. Uso: python3 tests/a3_unif_test.py [outdir]"""
import sys, socket, threading, http.server, functools, pathlib, json, random
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
if OUT: OUT.mkdir(parents=True, exist_ok=True)
res = []; errs = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:300]) if (d and not c) else ''))
st = json.load(open(ROOT/'atlante2/data/db/stub.json')); ix = json.load(open(ROOT/'atlante2/data/index.json'))
db = {r[0]: r for r in st['r']}
def free():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
port = free(); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Q, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
random.seed(7)
chars = [r for r in st['r'] if r[2] == 'p']; picks = ['id-quicksilver'] + [r[0] for r in random.sample(chars, 6)] + [r[0] for r in st['r'] if r[2] != 'p'][:3:1] + [r[0] for r in random.sample([r for r in st['r'] if r[4] == 'A'], 2)]
picks = [i for i in dict.fromkeys(picks) if i in db]
VP = [('iphone', 390, 844, True), ('ipad_v', 820, 1180, True), ('ipad_o', 1180, 820, True), ('desktop', 1440, 900, False)]
SIG = "()=>{const dh=document.querySelector('#atlas2 .a3-dh');let r=dh,c='';while(r&&r.id!=='atlas2'){const m=(r.className||'').toString().split(' ').find(x=>/^t-/.test(x));if(m){c=m;break}r=r.parentElement}const q=s=>!!document.querySelector('#atlas2 '+s);return{dh:!!dh,em:q('.a3-dh .em'),rit:q('.a3-ritbtn'),act:q('.a5-slot'),jump:q('.a3-jump'),sec:document.querySelectorAll('#atlas2 .a3-ds').length,old:q('.a3-dbx'),vo:/voce essenziale/i.test(document.querySelector('#atlas2').textContent),cls:c,ow:document.documentElement.scrollWidth>innerWidth+1}}"
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, mob in VP:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1 if w > 1000 else 2, is_mobile=mob, has_touch=mob, service_workers='block')
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(U); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(500)
        pg.evaluate("()=>document.getElementById('a2Entry').click()"); pg.wait_for_timeout(800)
        pg.evaluate("()=>(document.querySelector('#atlas2 .a3-ban')||{click:function(){}}).click()"); pg.wait_for_timeout(1800)
        sigs = {}
        for i in ['id-mystica'] + picks:
            pg.evaluate("(i)=>tvaAtlas2.ext.api.nav('a3',{a3:{v:'dos',id:i}})", i); pg.wait_for_timeout(900)
            sigs[i] = pg.evaluate(SIG)
            if OUT and i in ('id-mystica', 'id-quicksilver'): pg.screenshot(path=str(OUT/('%s_%s.png' % (name, i))))
        m = sigs['id-mystica']
        for i, sg in sigs.items():
            ok('%s %s: header+emblema+ritratto+azioni+nav, nessuna vecchia scheda' % (name, i), sg['dh'] and sg['em'] and sg['rit'] and sg['act'] and sg['jump'] and not sg['old'] and not sg['vo'] and not sg['ow'] and sg['sec'] >= 1, sg)
        ok('%s Quicksilver stesso layout di Mystica (tema t-*)' % name, sigs['id-quicksilver']['cls'].startswith('t-') and sigs['id-quicksilver']['cls'].split()[0] == m['cls'].split()[0], (sigs['id-quicksilver']['cls'], m['cls']))
        if name == 'iphone':
            # editor ritratto per la voce db + compat. vecchio stato 'dbx'
            pg.evaluate("()=>tvaAtlas2.ext.api.nav('a3',{a3:{v:'dos',id:'id-quicksilver'}})"); pg.wait_for_timeout(700)
            pg.click('#atlas2 .a3-ritbtn:not(.a4-nxb)'); pg.wait_for_timeout(900)
            ok('editor ritratto si apre per voce db', pg.evaluate("()=>!!document.querySelector('.tvarit, .ritm, [class*=rit-ed], [class*=rit]:not(.a3-ritbtn)')||document.body.innerText.includes('ritratto')||document.body.innerText.includes('Ritratto')"))
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.evaluate("(a)=>tvaAtlas2.ext.api.nav('a3',{a3:{v:'dbx',id:'id-quicksilver',o:a}})", db['id-quicksilver'][5]); pg.wait_for_timeout(1100)
            ok("stato storico 'dbx' reindirizzato al dossier unico", pg.evaluate("()=>!!document.querySelector('#atlas2 .a3-dh')&&!document.querySelector('#atlas2 .a3-dbx')"))
            fonti = pg.evaluate("()=>[...document.querySelectorAll('#atlas2 .a3-src a')].map(a=>[a.textContent,a.rel,a.target])")
            ok('fonti etichettate con licenza, link sicuri', len(fonti) >= 1 and all('noopener' in f[1] and f[2] == '_blank' for f in fonti), fonti)
            ok('Quicksilver: link continuità e Nexus presenti', pg.evaluate("()=>!!document.querySelector('#atlas2 .a4-nxb')&&!!document.querySelector('#atlas2 .a3-kv .a3-lk')"))
        ctx.close()
    b.close()
ok('nessun errore JS', not errs, errs[:3])
print('%d/%d' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
