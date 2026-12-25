import json
"""AT1.3b - bonifica strutturale: alias degli ID, riclassificazioni, campi separati, hub Kang, Loki S2 per He Who Remains, progressione senza doppi conteggi.
Dati reali, Chromium emulato. Uso: python3 tests/at13b_test.py"""
import sys, socket, threading, http.server, functools, pathlib, json, subprocess
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
res = []; errs = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:300]) if (d and not c) else ''))
sys.path.insert(0, str(ROOT / 'tools'))
import at13_applica as A
o, ids, ov = A.costruisci(); e = A.verifica(o, ids, ov)
ok('A1 verifica del generatore senza errori', not e, e)
rt = json.load(open(ROOT / 'atlante2/data/at13.json'))
ok('A2 at13.json aggiornato rispetto al generatore', rt['alias'] == o['alias'] and rt['hub'].keys() == o['hub'].keys())
ok('A3 Odin/Odino e RDJ/Destino risolti', rt['alias']['id-odin'] == 'id-odino' and rt['alias']['id-robert-downey-jr-dottor-destino'] == 'id-doctor-doom')
for fp in ('id-wolverine-x-men-97', 'id-reed-richards-illuminati', 'id-super-skrull', 'luo-avengers-compound'):
    ok('A4 falso positivo %s intatto' % fp, fp not in rt['alias'] and fp not in rt['alias'].values() and fp not in rt['tipo'])
k = rt['hub']['hubf-kang']
ok('A5 Kang: Ravonna e Kangaroo esclusi, 5 incarnazioni principali presenti', 'id-ravonna-renslayer' not in k['membri'] and 'id-kangaroo' not in k['membri'] and {'id-he-who-remains', 'id-kang-il-conquistatore', 'id-victor-timely-variante-kang', 'id-immortus', 'id-iron-lad'} <= set(k['membri']))
ok('A6 He Who Remains: Loki S2 ep.6 indicata', any(a[0] == '112' and 'ep. 6' in a[1] for a in rt['app']['id-he-who-remains']))
ok('A7 nessuna catena di alias', not set(rt['alias']) & set(rt['alias'].values()))
d = subprocess.run(['git', 'diff', '--stat', 'HEAD', '--', 'arcade/draft/tattico/roster120.json', 'arcade/draft/tattico/engine.js', 'arcade/draft/tattico/kits.json'], cwd=ROOT, capture_output=True, text=True).stdout
# AT1.3c: il registro ID e' append-only (nuove identita' ammesse, nessun ID tolto)
_o = json.loads(subprocess.run(['git', 'show', 'HEAD:data/atlante/espansione/ids_registro.json'], cwd=ROOT, capture_output=True, text=True).stdout)
_n = json.load(open(ROOT / 'data/atlante/espansione/ids_registro.json'))
_ks = lambda x: set(x['ids']) if isinstance(x.get('ids'), (dict, list)) else set(x)
ok('A8 motore Draft invariato e registro ID append-only', d.strip() == '' and _ks(_o) <= _ks(_n), d)
def free():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
class Qh(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
port = free(); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Qh, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
ST = "()=>{const s=tvaAtlas2.ext.api.ST;return {v:s.a3&&s.a3.v,id:s.a3&&s.a3.id,t:(document.getElementById('atlas2Body')||document.body).textContent}}"
def apri(b, hashid, w=390, h=844):
    ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 800, has_touch=w < 800, service_workers='block'); pg = ctx.new_page(); pg.on('pageerror', lambda x: errs.append(str(x)))
    pg.goto(U + '#atl=' + hashid); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(3500)
    return ctx, pg
with sync_playwright() as p:
    b = p.chromium.launch()
    for hid, atteso, canon in (('id-odin', 'Odino', 'id-odino'), ('id-robert-downey-jr-dottor-destino', 'Dottor Destino', 'id-doctor-doom'), ('id-guardiani-della-galassia', 'Guardiani della Galassia', 'org-guardians-of-the-galaxy'), ('id-nova-corps', 'Nova Corps', 'org-nova-corps')):
        ctx, pg = apri(b, hid); r = pg.evaluate(ST)
        ok('B1 alias %s apre il dossier canonico %s' % (hid, canon), r['id'] == canon and atteso.lower() in r['t'].lower(), {'id': r['id'], 'v': r['v']})
        ctx.close()
    ctx, pg = apri(b, 'id-he-who-remains'); r = pg.evaluate(ST)
    ok('B2 He Who Remains: Loki S2 e «Glorioso proposito» nel dossier', 'Glorioso proposito' in r['t'] and 'Loki S1' in r['t'], r['t'][:200])
    ok('B3 campi separati: universo di provenienza, luogo narrativo, affiliazione', all(x in r['t'] for x in ('Universo di provenienza', 'Luogo narrativo', 'Affiliazione')), r['t'][:300])
    ctx.close()
    ctx, pg = apri(b, 'hubf-kang'); r = pg.evaluate(ST)
    ok('B4 hub Kang con ruoli per incarnazione', r['v'] == 'hub' and 'Victor Timely' in r['t'] and 'He Who Remains' in r['t'] and 'Ravonna' not in r['t'].split('Fonti')[0].split('Da non confondere')[0] or 'Ravonna' not in r['t'], r['t'][:300])
    ctx.close()
    ctx, pg = apri(b, 'id-odino')
    c = pg.evaluate("""()=>{const C=tvaA3Ctx();const v=(id)=>C.BY[id];const inO=(t,id)=>(C.ORD[t]||[]).some(x=>x.i===id);
      return {alias_fuori_catalogo: !(C.ORD.o||[]).some(x=>x.i==='org-nova-corps'&&false) && !inO('p','id-nova-corps') && !inO('o','id-nova-corps'),
        org_in_catalogo: inO('o','org-nova-corps'), wca_org: v('id-west-coast-avengers').t==='o', skrull_S: v('id-skrull').t==='S', wolverine_p: v('id-wolverine-x-men-97').t==='p',
        el_alias: (()=>{const A=tvaA5.Core;return A.eligible(v('id-odin'))})(), el_canon: tvaA5?tvaA5.Core.eligible(v('id-odino')):null}}""")
    ok('B5 alias fuori dai cataloghi, canonici dentro, riclassificazioni applicate', c['alias_fuori_catalogo'] and c['org_in_catalogo'] and c['wca_org'] and c['skrull_S'] and c['wolverine_p'], c)
    ok('B6 progressione: l\'alias non e\' idoneo (nessun doppio conteggio), il canonico si', c['el_alias'] is False and c['el_canon'] is True, c)
    ctx.close()
    # C. ritratti: alias in sola lettura + diagnostica duplicati (nessuna modifica automatica)
    ctx, pg = apri(b, 'id-odino')
    r = pg.evaluate("""async()=>{
      await new Promise(res=>{const s=document.createElement('script');s.src='atlante2/ritratti.js';s.onload=res;document.head.appendChild(s)});
      const R=tvaRit; const sc={p:'/abcdefghij.jpg',w:1920,h:1080};
      await R.put({id:'id-odin',kind:'ref',scena:sc,crop:{z:1,cx:.5,cy:.5},titolo:'x'});
      await R.put({id:'id-kang-il-conquistatore',kind:'ref',scena:{p:'/zzzzzzzzzz.jpg',w:1,h:1},crop:{z:1,cx:.5,cy:.5}});
      await R.put({id:'id-he-who-remains',kind:'ref',scena:{p:'/zzzzzzzzzz.jpg',w:1,h:1},crop:{z:1,cx:.5,cy:.5}});
      const el=document.createElement('div');document.body.appendChild(el);
      tvaA3Ctx().paintRit(el,'id-odino',false); await new Promise(r=>setTimeout(r,600));
      const dup=await R.duplicati(); const dk=await R.ids();
      const host=document.createElement('div');document.body.appendChild(host); R.diagnostica(host,(i)=>i); await new Promise(r=>setTimeout(r,800));
      return {fallback: el.classList.contains('has-pt'), gruppi: dup.map(g=>g.recs.map(x=>x.id).sort()), ids:Object.keys(dk).sort(), confronto: host.querySelectorAll('.a3r-cc').length}}""")
    ok('C1 ritratto salvato su un ID storico visibile (sola lettura) sul canonico', r['fallback'], r)
    ok('C2 diagnostica: He Who Remains / Kang con la stessa immagine segnalati', ['id-he-who-remains', 'id-kang-il-conquistatore'] in r['gruppi'] and r['confronto'] >= 2, r)
    ok('C3 nessuna cancellazione o scrittura automatica', r['ids'] == ['id-he-who-remains', 'id-kang-il-conquistatore', 'id-odin'], r['ids'])
    ctx.close(); b.close()
ok('nessun errore JS', not errs, errs[:3])
print('%d/%d' % (sum(res), len(res))); sys.exit(0 if all(res) else 1)
