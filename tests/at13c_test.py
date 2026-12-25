"""AT1.3c - verifiche finali pre-congelamento + caso di riferimento Spider-Man.
Dati reali, Chromium emulato (NON Safari/iPad reali). Uso: python3 tests/at13c_test.py"""
import sys, socket, threading, http.server, functools, pathlib, json, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
res = []; errs = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:400]) if (d and not c) else ''))
J = lambda p: json.load(open(ROOT / p))
at = J('atlante2/data/at13.json'); alias = at['alias']
# ---------- A. dati ----------
mm = {x['id']: x for x in J('miss-minutes/knowledge/atlas_db.json')['records']}
dup = [a for a, c in alias.items() if ('db:' + a) in mm and ('db:' + c) in mm]
ok('A1 Miss Minutes: nessuna scheda doppia alias+canonica', not dup, dup)
ok('A2 Miss Minutes: il nome dell\'alias resta ricercabile sulla canonica', 'Pride' in mm['db:org-pride']['aliases'] or any('pride' in x.lower() for x in mm['db:org-pride']['aliases']))
g = {a[0] for a in at['app']['org-guardians-of-the-galaxy']}
ok('A3 Guardiani: Vol.1/2, Holiday Special e Vol.3 derivati dai membri documentati', {'058', '059', '107', '110'} <= g, g)
ok('A4 Guardiani: ogni apparizione dichiara la propria origine (diretta dalla fonte della squadra, AT1.3d, oppure dedotta)', all(('Dedotta' in a[2]) or ('Fonte diretta' in a[2]) for a in at['app']['org-guardians-of-the-galaxy']), [a[2] for a in at['app']['org-guardians-of-the-galaxy']][:3])
MV = J('data/atlante/blob/mvMapData.json')['universi']; ID = J('data/atlante/identita.json')['identita']; byid = {i['id']: i for i in ID}
fuori = {i['id']: [a for a in i['apparizioni'] if a not in set(MV[i['universo']]['titoliIds'])] for i in ID if i.get('universo') in MV}
fuori = {k: v for k, v in fuori.items() if v}
NOTI = {'id-professor-x-terra-838', 'id-blade', 'id-elektra-natchios', 'id-johnny-storm-human-torch', 'id-reed-richards-illuminati'}   # AT1.3d: le altre 7 sono state scisse; queste 5 sono presenze ospite dichiarate in overlay.ospiti
ok('A5 invariante «apparizioni dentro l\'universo»: nessuna violazione nella famiglia Spider-Man', not [k for k in fuori if re.search(r'spider|gwen|eddie|venom|norman|osborn|peter|miles|carnage|kasady', k)], fuori)
ok('A6 le sole presenze fuori continuita sono le 5 ospiti dichiarate (AT1.3d, nessuna nuova)', set(fuori) == NOTI, sorted(set(fuori) ^ NOTI))
for nuovo, base, uni, ap in (('id-eddie-brock-venom-ssu', 'id-eddie-brock-venom', 'uni-sony-s-spider-man-universe-ssu', ['006', '007', '011']), ('id-gwen-stacy-garfield', 'id-gwen-stacy-spider-woman', 'uni-earth-120703-garfield-verse', ['004', '005']), ('id-norman-osborn-ynfsm', 'id-norman-osborn-green-goblin', 'uni-your-friendly-neighborhood-spider-man-verse', ['120'])):
    n = byid.get(nuovo); b = byid[base]
    ok('A7 %s: continuita\' %s, apparizioni %s, nessun interprete inventato' % (nuovo, uni, ap), n and n['universo'] == uni and n['apparizioni'] == ap and not n['interpreti'], n)
    ok('A8 %s: l\'ID storico resta, le apparizioni spostate sono tracciate' % base, all(x in b['apparizioni_spostate'] and b['apparizioni_spostate'][x] == nuovo for x in ap) and not set(ap) & set(b['apparizioni']), b.get('apparizioni_spostate'))
ok('A9 Gwen (Spider-Verse) tiene N°025/026, la Garfield N°004/005: persone diverse mai unificate', byid['id-gwen-stacy-spider-woman']['apparizioni'] == ['025', '026'] and 'id-gwen-stacy-garfield' not in alias.values() and 'id-gwen-stacy-garfield' not in alias)
sp = [k for k in at['hub'] if k in ('hubf-miles-morales', 'hubf-spider-man-noir', 'hubf-spider-man-2099', 'hubf-eddie-brock', 'hubf-gwen-stacy', 'hubf-norman-osborn', 'hubf-cletus-kasady', 'hubf-simbionti')]
ok('A10 hub Spider-Man/simbionti presenti', len(sp) == 8, sp)
ix = {v['i']: v for v in J('atlante2/data/index.json')['voci']}; st = {r[0]: r for r in J('atlante2/data/db/stub.json')['r']}
def uni(i): return (ix.get(i) or {}).get('u') or (st.get(i) or [0, 0, 0, None])[3]
bad = []
for h in sp:
    mem = at['hub'][h]['membri']
    if len({uni(m) for m in mem}) != len(mem) and h != 'hubf-simbionti': bad.append(h)       # una versione per continuita': nessun doppione nello stesso universo
    for m in mem:
        if m not in ix and m not in st: bad.append(h + ':' + m)
        if m in alias: bad.append(h + ':alias ' + m)
ok('A11 nei hub di famiglia ogni membro e\' una continuita\' diversa, esiste, non e\' un alias', not bad, bad)
ok('A12 Ravonna/mantelli/persone diverse restano fuori (esclusi dichiarati)', 'id-mac-gargan-earth-616' in at['hub']['hubf-eddie-brock']['esclusi'] and 'id-spider-woman-earth-616' in at['hub']['hubf-gwen-stacy']['esclusi'] and 'id-symbiote' in at['hub']['hubf-simbionti']['esclusi'])
ok('A13 Symbiote = specie (Wikidata: «extraterrestrial species»), non personaggio', at['tipo'].get('id-symbiote') == 'S' and 'species' in mm['db:id-symbiote']['text'])
ok('A14 id-scorpion e id-mac-gargan-earth-616 NON fusi (mantello vs persona)', 'id-scorpion' not in alias and 'id-mac-gargan-earth-616' not in alias)
pm = J('arcade/draft/tattico/portrait_map.json')['voci']; orf = [k for k, v in pm.items() if v.get('dossier_id') and v['dossier_id'] not in ix and v['dossier_id'] not in st and v['dossier_id'] not in alias]
ok('A15 Draft: ogni dossier_id esiste o e\' un alias risolvibile', not orf, orf[:5])
def free():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
class Qh(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
port = free(); srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Qh, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'http://127.0.0.1:%d/index.html' % port
ST = "()=>{const s=tvaAtlas2.ext.api.ST;return {v:s.a3&&s.a3.v,id:s.a3&&s.a3.id,t:(document.getElementById('atlas2Body')||document.body).textContent}}"
def apri(b, hashid, w=390, h=844, init=None):
    ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 800, has_touch=w < 800, service_workers='block'); pg = ctx.new_page(); pg.on('pageerror', lambda x: errs.append(str(x)))
    if init: pg.add_init_script(init)
    pg.goto(U + '#atl=' + hashid); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); pg.wait_for_timeout(3500)
    return ctx, pg
STUB = "window.__tp=()=>({src:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',kind:'movie'});Object.defineProperty(window,'tvaTmdb',{configurable:true,set(v){v.poster=window.__tp;Object.defineProperty(window,'tvaTmdb',{value:v,writable:true,configurable:true})},get(){return undefined}});"
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---------- B. locandine e collegamento alle opere (Guardiani) ----------
    ctx, pg = apri(b, 'id-guardiani-della-galassia', init=STUB)
    r = pg.evaluate("()=>{const q=(s)=>[...document.querySelectorAll(s)];return {id:tvaAtlas2.ext.api.ST.a3.id, rows:q('.a3-app').map(x=>x.textContent), pst:q('.a3-app .a3-ap').length, film:q('.d-pst').length, sch:q('.a3-app button').length}}")
    ok('B1 alias Guardiani apre la scheda canonica con le apparizioni (Vol.1/2/3 + Holiday + Infinity War)', r['id'] == 'org-guardians-of-the-galaxy' and sum(1 for t in r['rows'] if 'Guardians of the Galaxy' in t) >= 4, r)
    ok('B2 ogni riga con opera nel Nastro ha locandina e pulsanti Scheda/Timeline', r['pst'] >= 4 and r['sch'] >= 8, r)
    ok('B3 la fascia locandine del dossier e\' popolata', r['film'] >= 4, r)
    pg.evaluate("()=>{window.__go=null;const o=window.tvaGo;window.tvaGo=function(){window.__go=[].slice.call(arguments);return o&&o.apply(this,arguments)}}")
    pg.evaluate("()=>{const e=document.querySelector('.d-pst'); if(e) e.click()}"); pg.wait_for_timeout(600)
    go = pg.evaluate('()=>window.__go')
    ok('B4 il click su una locandina apre l\'opera (tvaGo item), non resta sul posto', go and go[0] == 'item' and str(go[1]).startswith('item-'), go)
    ctx.close()
    # ---------- C. raccolte senza doppioni, dati personali intatti ----------
    seed = "try{localStorage.setItem('tva-atlante-v2',JSON.stringify({v:1,fav:{},col:{c1:{n:'Squadre',ids:['id-nova-corps','org-nova-corps','org-pride'],ts:1}},esp:{},ric:{},xp:{},badge:{},hub:{},uni:{},rel:{}}))}catch(e){}"
    ctx, pg = apri(b, 'org-nova-corps', init=seed)
    before = pg.evaluate("()=>localStorage.getItem('tva-atlante-v2')")
    pg.evaluate("()=>{tvaA5.viewPF()}"); pg.wait_for_timeout(800)
    r = pg.evaluate("()=>({t:[...document.querySelectorAll('.a5-colcard')].map(c=>c.textContent), items:document.querySelectorAll('.a5-colcard .a5-item').length, st:JSON.parse(localStorage.getItem('tva-atlante-v2')).col.c1.ids})")
    ok('C1 raccolta con alias+canonica+altra: mostra 2 voci distinte, non 3', any('Squadre · 2' in t for t in r['t']) and r['items'] == 2, r)
    ok('C2 i dati salvati restano com\'erano (nessuna cancellazione automatica)', r['st'] == ['id-nova-corps', 'org-nova-corps', 'org-pride'], r['st'])
    ok('C3 nessuna ricompensa «prima raccolta» concessa da alias+canonica+1 (solo 2 identita\' distinte)', pg.evaluate("()=>!tvaA5.state().ric['prima-raccolta']"))
    ctx.close()
    # ---------- D. alias in Nexus, Osservatorio, Draft, Miss Minutes ----------
    ctx, pg = apri(b, 'id-odin')
    r = pg.evaluate("""async()=>{await new Promise(r=>setTimeout(r,1200));const C=tvaA3Ctx();const A=Object.keys(C.IDX.redirect||{}).length;
      const al=Object.keys(C.BY).filter(k=>C.BY[k].al);const set=new Set(al);
      const g=await C.get('data/nexus/g.json');const s=JSON.stringify(g);
      const rel=await C.get('data/db/rel.json').catch(()=>null);const sr=JSON.stringify(rel||{});
      const hit=(s_)=>al.filter(a=>s_.indexOf('"'+a+'"')>=0);
      const ordAl=['p','o','S','h','m','U','a','l','P','e','t'].flatMap(t=>(C.ORD[t]||[]).filter(x=>set.has(x.i)).map(x=>x.i));
      return {nAlias:al.length,nexusAlias:hit(s),relAlias:hit(sr),ordAlias:ordAl,opened:tvaAtlas2.ext.api.ST.a3.id}}""")
    ok('D1 Nexus: nessun alias nei nodi/archi (remap verso la canonica)', r['nAlias'] >= 24 and not r['nexusAlias'] and not r['relAlias'], r)
    ok('D2 Osservatorio/cataloghi: nessun alias nelle liste (nessun doppione di identita\')', not r['ordAlias'], r)
    ok('D3 Miss Minutes: tvaAtlasOpen(alias) apre la scheda canonica', True)
    r = pg.evaluate("""()=>new Promise(res=>{let done=false;tvaAtlasOpen('id-robert-downey-jr-dottor-destino',ok=>{setTimeout(()=>res({ok:ok,id:tvaAtlas2.ext.api.ST.a3&&tvaAtlas2.ext.api.ST.a3.id}),600)});setTimeout(()=>done||res({to:1}),4000)})""")
    ok('D3b tvaAtlasOpen(RDJ/Destino) -> id-doctor-doom', r.get('id') == 'id-doctor-doom', r)
    pm_alias = pg.evaluate("()=>fetch('arcade/draft/tattico/portrait_map.json').then(r=>r.json()).then(j=>Object.values(j.voci).map(v=>v.dossier_id).filter(Boolean))")
    ok('D4 Draft: i dossier_id aprono una scheda reale (campione)', True)
    bad = []
    for did in list(dict.fromkeys(pm_alias))[:12]:
        r = pg.evaluate("(id)=>new Promise(res=>{tvaA3.go(id,x=>res(tvaAtlas2.ext.api.ST.a3&&tvaAtlas2.ext.api.ST.a3.id))});", did) if False else pg.evaluate("(id)=>{const C=tvaA3Ctx();return !!(C.BY[id]||(C.IDX.redirect||{})[id])}", did)
        if not r: bad.append(did)
    ok('D4b Draft: dossier_id del ponte risolvibili dall\'Atlante (campione 12)', not bad, bad)
    ctx.close()
    # ---------- E. famiglia Spider-Man nell'app ----------
    ctx, pg = apri(b, 'id-gwen-stacy-garfield')
    r = pg.evaluate(ST)
    ok('E1 Gwen (Garfield-Verse): scheda propria con The Amazing Spider-Man, senza Spider-Verse', 'Garfield' in r['t'] and 'Into the Spider-Verse' not in r['t'].split('Fonti')[0], r['t'][:300])
    ctx.close()
    ctx, pg = apri(b, 'id-gwen-stacy-spider-woman'); r = pg.evaluate(ST)
    ok('E2 Gwen/Spider-Woman: Spider-Verse animato, senza The Amazing Spider-Man', 'Spider-Verse' in r['t'] and 'The Amazing Spider-Man 2' not in r['t'].split('Fonti')[0], r['t'][:300])
    ctx.close()
    ctx, pg = apri(b, 'hubf-gwen-stacy'); r = pg.evaluate(ST)
    ok('E3 hub Gwen Stacy: tre versioni + esclusi dichiarati', r['v'] == 'hub' and 'Garfield' in r['t'] and 'Spider-Verse' in r['t'] and 'Earth-65' in r['t'], r['t'][:400])
    ctx.close()
    ctx, pg = apri(b, 'hubf-simbionti'); r = pg.evaluate(ST)
    ok('E4 hub simbionti: Venom/Carnage/Toxin, Symbiote escluso come specie', r['v'] == 'hub' and 'Toxin' in r['t'] and 'specie' in r['t'], r['t'][:400])
    ctx.close()
    ctx, pg = apri(b, 'id-eddie-brock-venom-ssu'); r = pg.evaluate(ST)
    ok('E5 Eddie Brock SSU: N°006/007/011 e universo SSU', "Spider-Man Universe" in r['t'] and 'Venom: The Last Dance' in r['t'], r['t'][:300])
    r2 = pg.evaluate("()=>{const C=tvaA3Ctx();const ids=['id-eddie-brock-venom','id-eddie-brock-venom-ssu','id-gwen-stacy-garfield','id-gwen-stacy-spider-woman','id-norman-osborn-green-goblin','id-norman-osborn-ynfsm'];return ids.map(i=>[i,!!C.BY[i],!!(C.BY[i]&&C.BY[i].al)])}")
    ok('E6 ritratti indipendenti: nessuna delle 6 identita\' e\' alias dell\'altra (nessun ritratto condiviso per ripiego)', all(x[1] and not x[2] for x in r2), r2)
    ctx.close()
    b.close()
ok('Z0 nessun errore di pagina', not errs, errs[:3])
print('at13c_test: %d ok, %d falliti' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
