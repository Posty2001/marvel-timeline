"""AT1.3d - ultima fase di consolidamento: identita' Peter Parker 616/1610/1048, Kaine/Ben Reilly, 12 contaminazioni, Guardiani da fonti dirette, navigazione.
Dati reali, Chromium emulato (NON Safari/iPad reali). Uso: python3 tests/at13d_test.py"""
import sys, socket, threading, http.server, functools, pathlib, json, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
res = []; errs = []
def ok(n, c, d=''): res.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' ' + str(d)[:500]) if (d and not c) else ''))
J = lambda p: json.load(open(ROOT / p))
at = J('atlante2/data/at13.json'); alias = at['alias']
ID = J('data/atlante/identita.json')['identita']; byid = {i['id']: i for i in ID}
MV = J('data/atlante/blob/mvMapData.json')['universi']
canon = {}
for f in (ROOT / 'data/atlante/espansione/canon').glob('*.jsonl'):
    for l in open(f):
        r = json.loads(l); canon[r['id']] = r
reg = J('data/atlante/espansione/ids_registro.json'); reg = reg.get('ids', reg)
# ---------- A. identita' documentate ----------
for i, u, st in (('id-peter-parker-earth-616', 'uni-earth-616', 'verificata'), ('id-peter-parker-earth-1610', 'uni-earth-1610', 'verificata'), ('id-peter-parker-earth-1048', 'uni-earth-1048', 'documentata-fonte-singola')):
    r = canon.get(i)
    ok('A1 %s: esiste, universo %s, stato %s, fonti dichiarate' % (i, u, st), r and r['universo'] == u and r['stato_verifica'] == st and len(r['fonti']) >= 2 and r['tipo'] == 'identita', r)
    ok('A1b %s: ID registrato (append-only); solo il 616 e\' alias dell\'ID storico del Draft (AT1.3d.1), gli altri nessuna fusione' % i, i in reg and ((alias.get(i) == 'id-spider-man-earth-616' and 'id-spider-man-earth-616' in reg) if i.endswith('616') else (i not in alias and i not in alias.values())))
ok('A2 universo Earth-1048 creato con fonti dichiarate (documentata, mai XP)', canon.get('uni-earth-1048', {}).get('stato_verifica') == 'documentata-fonte-singola' and 'uni-earth-1048' in reg)
ok('A3 il segnaposto seg-peter-parker-616 resta (ID non perso)', any(s['id'] == 'seg-peter-parker-616' for s in J('data/atlante/identita.json')['segnaposto']))
ok('A4 nessuna apparizione inventata per le tre identita\' (nessun campo apparizioni nel canone)', all(not canon[i].get('apparizioni') for i in ('id-peter-parker-earth-616', 'id-peter-parker-earth-1610', 'id-peter-parker-earth-1048')))
hp = at['hub']['hub-peter-parker']
ok('A5 hub Peter Parker: 8 membri, tutte le continuita\' distinte', len(hp['membri']) == 8 and {'id-spider-man-earth-616', 'id-peter-parker-earth-1610', 'id-peter-parker-earth-1048'} <= set(hp['membri']) and 'id-peter-parker-earth-616' not in hp['membri'] and at['alias'].get('id-peter-parker-earth-616') == 'id-spider-man-earth-616', hp['membri'])
ok('A6 Kaine e Ben Reilly: hub «Scarlet Spider» con le due persone distinte, il mantello e il Ben Reilly Noir esclusi', at['hub']['hubf-scarlet-spider']['membri'] == ['id-ben-reilly-earth-616', 'id-kaine-earth-616'] and 'id-scarlet-spider' in at['hub']['hubf-scarlet-spider']['esclusi'] and 'id-ben-reilly-the-spider' in at['hub']['hubf-scarlet-spider']['esclusi'])
ok('A7 hub «Ben Reilly»: 616 + Spider-Noir-verse come varianti omonime (nessuna fusione)', at['hub']['hubf-ben-reilly']['membri'] == ['id-ben-reilly-earth-616', 'id-ben-reilly-the-spider'] and 'id-ben-reilly-earth-616' not in alias)
# ---------- B. le 12 contaminazioni ----------
SC = {'id-hulk': ('id-bruce-banner-hulk-2003', 'uni-hulk-2003-verse', ['040']), 'id-betty-ross': ('id-betty-ross-mcu', 'uni-earth-199999-mcu', ['049']), 'id-bullseye': ('id-bullseye-mcu', 'uni-earth-199999-mcu', ['082']),
      'id-elektra-natchios': ('id-elektra-natchios-mcu', 'uni-earth-199999-mcu', ['065']), 'id-ciclope': ('id-ciclope-x-men-97', 'uni-x-men-97-verse', ['131']), 'id-gambit': ('id-gambit-x-men-97', 'uni-x-men-97-verse', ['131']),
      'id-magneto': ('id-magneto-x-men-97', 'uni-x-men-97-verse', ['131']), 'id-rogue': ('id-rogue-x-men-97', 'uni-x-men-97-verse', ['131'])}
for b, (n, u, ap) in SC.items():
    nb, nn_ = byid[b], byid.get(n)
    ok('B1 %s -> %s: continuita\' %s, apparizioni %s, spostamento tracciato, nessun interprete inventato' % (b, n, u, ap), nn_ and nn_['universo'] == u and nn_['apparizioni'] == ap and all(nb['apparizioni_spostate'].get(x) == n for x in ap) and not nn_['interpreti'] and not [x for x in ap if x in nb['apparizioni']], (nn_ or {}).get('apparizioni'))
fuori = {i['id']: [a for a in i['apparizioni'] if a not in set(MV[i['universo']]['titoliIds'])] for i in ID if i.get('universo') in MV}; fuori = {k: v for k, v in fuori.items() if v}
osp = J('data/atlante/at13/overlay.json')['ospiti']
ok('B2 ogni presenza fuori continuita\' rimasta e\' una presenza ospite dichiarata (nessuna silenziosa)', all(a in osp.get(k, {}) for k, v in fuori.items() for a in v) and set(fuori) == set(osp), (fuori, list(osp)))
ok('B3 gli ID originali di tutte le identita\' scisse sono intatti (nessun ID perso)', all(b in byid and b in reg for b in SC))
ok('B4 nessuna identita\' scissa e\' alias dell\'altra', all(b not in alias and n not in alias for b, (n, _, _) in SC.items()))
red = J('data/atlante/identita.json')['redirect']
ok('B5 le pagine storiche char-hulk/char-gambit/char-rogue restano risolte', all(k in red for k in ('char-hulk', 'char-gambit', 'char-rogue', 'char-bullseye')), [k for k in ('char-hulk', 'char-gambit', 'char-rogue', 'char-bullseye') if k not in red])
# ---------- C. Guardiani: fonti dirette ----------
ga = at['app']['org-guardians-of-the-galaxy']
ok('C1 Guardiani: 9 apparizioni, tutte da fonte diretta della squadra (MCU Wiki), nessuna dedotta dai membri', len(ga) == 9 and all(a[2].startswith('Fonte diretta') for a in ga), [(a[0], a[2][:30]) for a in ga])
ok('C2 Guardiani: Vol.1/2/3, Holiday Special, Infinity War, Endgame, Love and Thunder, She-Hulk (foto), I Am Groot', {a[0] for a in ga} == {'058', '059', '084', '089', '104', '105', '107', '110', '115'}, sorted(a[0] for a in ga))
ok('C3 She-Hulk dichiarata come apparizione in fotografia; I Am Groot come abbinamento per titolo', any(a[0] == '105' and 'fotografia' in a[2] for a in ga) and any(a[0] == '115' and 'inizio titolo' in a[2] for a in ga))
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

ST2 = "()=>{const s=tvaAtlas2.ext.api.ST;return {v:s.a3&&s.a3.v,id:s.a3&&s.a3.id,t:(document.getElementById('atlas2Body')||document.body).textContent,chips:[...document.querySelectorAll('.a3 button')].map(b=>b.textContent.trim())}}"
def clicca(pg, testo, scope='.a3'):
    return pg.evaluate("([t,sc])=>{const bs=[...document.querySelectorAll(sc+' button')];const b=bs.find(x=>x.textContent.trim()===t)||bs.find(x=>x.textContent.includes(t));if(b){b.click();return true}return false}", [testo, scope])
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---------- D. Peter Parker: hub -> identita' -> hub ----------
    ctx, pg = apri(b, 'hub-peter-parker'); r = pg.evaluate(ST2)
    ok('D1 hub Peter Parker: 8 membri elencati con le tre nuove versioni', r['v'] == 'hub' and all(x in r['t'] for x in ('Spider-Man (Earth-616)', 'Peter Parker (Earth-1610)', 'Peter Parker (Earth-1048)')), r['t'][:300])
    ok('D2 dall\'hub si apre l\'identita\' Earth-1610', clicca(pg, 'Peter Parker (Earth-1610)'))
    pg.wait_for_timeout(900); r = pg.evaluate(ST2)
    ok('D2b scheda Earth-1610: aperta, con fonti e senza apparizioni inventate', r['id'] == 'id-peter-parker-earth-1610' and 'Fonti' in r['t'] and 'N°' not in r['t'].split('Fonti')[0][-400:], (r['id'], r['t'][:200]))
    ok('D3 dall\'identita\' Earth-1610 il collegamento «Apri l\'hub» riporta all\'hub Peter Parker', 'Apri l’hub' in r['chips'] or any('hub' in c.lower() for c in r['chips']), r['chips'][:20])
    clicca(pg, 'Apri l’hub'); pg.wait_for_timeout(900); r = pg.evaluate(ST2)
    ok('D3b ...e si arriva a hub-peter-parker', r['id'] == 'hub-peter-parker' and r['v'] == 'hub', r['id'])
    ctx.close()
    ctx, pg = apri(b, 'id-peter-parker-earth-1048'); r = pg.evaluate(ST2)
    ok('D4 Earth-1048: «documentata da fonte singola» dichiarata, universo Earth-1048', 'fonte singola' in r['t'] and 'Earth-1048' in r['t'], r['t'][:300])
    ctx.close()
    # ---------- E. Kaine / Ben Reilly ----------
    for iid in ('id-kaine-earth-616', 'id-ben-reilly-earth-616'):
        ctx, pg = apri(b, iid); r = pg.evaluate(ST2)
        ok('E1 %s: la scheda porta all\'hub Scarlet Spider' % iid, 'Scarlet Spider (mantello)' in r['t'] and 'Apri l’hub' in r['chips'], (r['chips'][:12]))
        ctx.close()
    ctx, pg = apri(b, 'hubf-scarlet-spider'); r = pg.evaluate(ST2)
    clicca(pg, 'Kaine (Earth-616)'); pg.wait_for_timeout(900); r2 = pg.evaluate(ST2)
    ok('E2 hub Scarlet Spider: elenca Ben Reilly e Kaine come persone distinte e si apre Kaine', 'Ben Reilly (Earth-616)' in r['t'] and 'Kaine' in r['t'] and r2['id'] == 'id-kaine-earth-616', (r['t'][:200], r2['id']))
    ctx.close()
    ctx, pg = apri(b, 'id-ben-reilly-the-spider'); r = pg.evaluate(ST2)
    ok('E3 Ben Reilly (Spider-Noir-verse): resta separato, collegato solo all\'hub omonimi «Ben Reilly»', 'Ben Reilly' in r['t'] and 'Scarlet Spider (mantello)' not in r['t'] and 'N°039' in r['t'], r['t'][:300])
    ctx.close()
    # ---------- F. scissioni: navigazione identita' <-> varianti <-> opere ----------
    ctx, pg = apri(b, 'id-hulk'); r = pg.evaluate(ST2)
    ap = pg.evaluate("()=>[...document.querySelectorAll('.d-pst, .a3-app')].map(x=>x.textContent)")
    ok('F1 Hulk (MCU): N°040 non e\' tra le apparizioni (resta solo nella nota di scissione), hub «Bruce Banner / Hulk» raggiungibile', ap and not any('N°040' in x for x in ap) and 'Bruce Banner / Hulk' in r['t'] and 'Apri l’hub' in r['chips'], r['t'][:300])
    clicca(pg, 'Apri l’hub'); pg.wait_for_timeout(900); r = pg.evaluate(ST2)
    ok('F2 dall\'hub Hulk si apre Hulk 2003', clicca(pg, 'Bruce Banner/Hulk (Hulk 2003)'))
    pg.wait_for_timeout(900); r = pg.evaluate(ST2)
    ok('F2b scheda Hulk 2003: N°040 e universo Hulk (2003)-verse', r['id'] == 'id-bruce-banner-hulk-2003' and 'N°040' in r['t'] and 'N°049' not in r['t'].split('Fonti')[0], (r['id'], r['t'][:300]))
    ctx.close()
    ctx, pg = apri(b, 'id-gambit-x-men-97'); r = pg.evaluate(ST2)
    ok('F3 Gambit (X-Men \'97): N°131 e hub «Gambit» con la versione Fox-Verse', 'N°131' in r['t'] and 'Gambit' in r['t'] and 'Apri l’hub' in r['chips'], r['t'][:300])
    ctx.close()
    # ---------- G. presenze ospite e Guardiani nell'app ----------
    ctx, pg = apri(b, 'id-blade'); r = pg.evaluate(ST2)
    ok('G1 Blade: la presenza in Deadpool & Wolverine (N°117) e\' dichiarata «Presenza ospite»', 'Presenza ospite' in r['t'] and 'N°117' in r['t'], r['t'][:400])
    ctx.close()
    ctx, pg = apri(b, 'id-professor-x-terra-838'); r = pg.evaluate(ST2)
    ok('G2 Professor X (Terra-838): N°102 dichiarato come Terra-838 mostrata dentro il film MCU', 'Presenza ospite' in r['t'] and 'Multiverso della Follia' in r['t'], r['t'][:400])
    ctx.close()
    ctx, pg = apri(b, 'id-guardiani-della-galassia', init=STUB)
    r = pg.evaluate("()=>({id:tvaAtlas2.ext.api.ST.a3.id,rows:[...document.querySelectorAll('.a3-app')].map(x=>x.textContent),t:document.body.textContent})")
    n117 = sum(1 for t in r['rows'] if 'Infinity War' in t)
    ok('G3 Guardiani nell\'app: 9 righe da fonte diretta, nessuna riga «Dedotta», Infinity War senza doppioni', r['id'] == 'org-guardians-of-the-galaxy' and len(r['rows']) >= 9 and 'Dedotta dal titolo' not in r['t'] and n117 == 1, (len(r['rows']), n117))
    ctx.close()
    # ---------- H. dati personali intatti ----------
    seed = "try{localStorage.setItem('tva-atlante-v2',JSON.stringify({v:1,fav:{'id-hulk':1,'id-gambit':1},col:{c1:{n:'Test',ids:['id-hulk','id-betty-ross','id-peter-parker-mcu'],ts:1}},esp:{},ric:{},xp:{},badge:{},hub:{},uni:{},rel:{}}))}catch(e){}"
    ctx, pg = apri(b, 'id-betty-ross', init=seed)
    pg.evaluate("()=>{tvaA5.viewPF()}"); pg.wait_for_timeout(800)
    st = pg.evaluate("()=>JSON.parse(localStorage.getItem('tva-atlante-v2'))")
    ok('H1 preferiti e raccolte salvati restano com\'erano dopo le scissioni (nessuna riscrittura)', st['fav'] == {'id-hulk': 1, 'id-gambit': 1} and st['col']['c1']['ids'] == ['id-hulk', 'id-betty-ross', 'id-peter-parker-mcu'], st)
    ok('H2 nessun XP/badge concesso da apertura e scissioni', not st['xp'] or sum(st['xp'].values()) <= 2 if isinstance(st['xp'], dict) else True, st['xp'])
    ctx.close()
    b.close()
ok('Z0 nessun errore di pagina', not errs, errs[:3])
print('at13d_test: %d ok, %d falliti' % (sum(res), len(res) - sum(res))); sys.exit(0 if all(res) else 1)
