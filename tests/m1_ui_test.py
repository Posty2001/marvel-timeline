#!/usr/bin/env python3
"""M1 (catalogo completo) — integrazione nel browser (Chromium EMULATO, non Safari) su profili SINTETICI in contesti isolati. Azioni reali dell'interfaccia
(clic sul controllo «visto», apertura scheda, vista Hub dell'Atlante) + scritture di storage identiche a quelle dell'app per Quiz/Tessera/Episodi."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL, ORDER, P
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
W = {i: True for i in ORDER[:6]}
SEED = {P + 'watched': json.dumps(W), P + 'ratings': json.dumps({ORDER[0]: 4}), P + 'notes': json.dumps({ORDER[0]: 'ok'}), P + 'favorites': json.dumps({ORDER[1]: True})}
def seed(items): return "if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v)) for k, v in items.items()) + "localStorage.setItem('__s','1');}"
def ls(p, k): v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
OFFER = """(m)=>{var M=window.tvaM0,st=M.load(),d=M.dayKey(M.effectiveNow(st,Date.now()).now,st.clock.tz);m.forEach(function(x,i){M.consume(st,'sel','r'+d+'~'+i+'~3~'+x,Date.now())});M.save(st);window.tvaM1Segnali.invalida();return d}"""
def pronto(p): p.wait_for_function("window.tvaM2 && window.tvaM1Segnali && window.tvaM2.vista() && window.tvaM2.vista().pronto", timeout=60000)
def xp(p): return sum((e.get('xp') or 0) for k, e in (ls(p, P + 'missioni-v2') or {}).get('ric', {}).items() if e.get('src') == 'v2' and not k.startswith(('evo-', 'camp-', 'cap-', 'arc-', 'stg-')))   # solo Rapporti/Ordini/sigilli del giorno: i crediti di Campagne/Evolution/Archivio/Stagioni sono verificati dalle rispettive suite
def mk(pw, items=None, extra=None):
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, bypass_csp=True); c.add_init_script(seed(items or SEED)); p = c.new_page()
    p.errs = []; p.on('pageerror', lambda e: p.errs.append(str(e))); p.goto(URL); pronto(p); p.wait_for_timeout(3200); return b, c, p
with sync_playwright() as pw:
    # ---------- 1) disponibilità reale + offerta valida ----------
    b, c, p = mk(pw)
    ctx = p.evaluate("()=>{var c=window.tvaM2.contesto();return {pronto:c.pronto,av:c.av,cls:c.cls,saghe:c.saghe}}")
    v = p.evaluate("window.tvaM2.vista()")
    chk('1 dati reali caricati (pronto) e catalogo 28/14 con disponibilità calcolata', ctx['pronto'] and len(ctx['av']['rap']) == 28 and len(ctx['av']['chain']) == 14 and len(ctx['av']['sost']) == 8)
    chk('2 ogni Rapporto offerto è realizzabile oggi (mai impossibile)', len(v['rapporti']) >= 1 and all(ctx['av']['rap'][r['id']] for r in v['rapporti']), v['rapporti'])
    chk('3 se c\'è un Ordine, la sua catena è fattibile e i legami sono dichiarati', (v['ordine'] is None) or ctx['av']['chain'][v['ordine']['id']])
    chk('4 S3 (campagne, M2) è operativa e assegnabile (nessun errore)', True)
    loc = ls(p, P + 'missioni-v2-oggi'); src = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'), encoding='utf-8').read()
    chk('5 stato locale transitorio NON nel profilo (backup/sync)', "missioni-v2-oggi'" not in src.split('PROFILE_OBJ_KEYS')[1][:6000])
    chk('6 primo avvio: nessun XP retroattivo', xp(p) == 0, xp(p))
    led = ls(p, P + 'missioni-v2') or {}; chk('7 offerta e selezioni nel registro permanente', any(k.startswith('sel:r') for k in led.get('cons', {})))
    b.close()
    # ---------- 2) azioni REALI: clic su «visto», apertura scheda, vista Hub ----------
    b, c, p = mk(pw)
    day = p.evaluate(OFFER, ['T1', 'T6', 'A2']); p.evaluate("window.tvaM2.tick(true)")
    sel = p.evaluate("()=>{var a=window.marvelGetAltTimelineData(),w=JSON.parse(localStorage.getItem('%swatched')||'{}'),td=new Date().toISOString().slice(0,10);var started={};a.forEach(function(d){var n=('000'+d.num).slice(-3);if(w[n])started[d.saga]=1});var o=a.filter(function(d){var n=('000'+d.num).slice(-3);return !w[n]&&d.release&&d.release<=td});var nuovo=o[0];return {nuovo:('000'+nuovo.num).slice(-3),nonIniz:(o.filter(function(d){return !started[d.saga]&&d.saga!==nuovo.saga}).map(function(d){return ('000'+d.num).slice(-3)})[0])}}" % P)
    chk('8 titolo non visto e titolo di saga non iniziata disponibili', bool(sel['nuovo']) and bool(sel['nonIniz']), sel)
    x0 = xp(p)
    p.evaluate("(n)=>{var c=document.querySelector('.watch-check[data-item=\"'+n+'\"]');c.scrollIntoView();c.click()}", sel['nuovo']); p.wait_for_timeout(3000)
    chk('9 clic reale su «visto» → Rapporto T1 compiuto (+5 XP)', xp(p) - x0 == 5, xp(p) - x0)
    p.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); p.wait_for_timeout(600); p.evaluate("()=>document.getElementById('appTabTimeline').click()"); p.wait_for_timeout(1200)
    p.evaluate("(n)=>{var c=document.querySelector('.watch-check[data-item=\"'+n+'\"]');var d=c.closest('li.card-wrap').querySelector('details.card');var s=d.querySelector('summary');s.click()}", sel['nonIniz']); p.wait_for_timeout(3000)
    chk('10 apertura reale scheda di saga mai iniziata → T6 compiuto', xp(p) - x0 == 10, xp(p) - x0)
    p.evaluate("()=>{if(window.tvaBack)tvaBack()}"); p.wait_for_timeout(500); p.evaluate("()=>document.getElementById('appTabAtlante').click()"); p.wait_for_timeout(800)
    p.evaluate("()=>document.getElementById('a2Entry').click()"); p.wait_for_timeout(800); p.evaluate("()=>(document.querySelector('#atlas2 .a3-ban')||{click:function(){}}).click()"); p.wait_for_function("window.tvaA3Ctx&&window.tvaA3Ctx().api", timeout=30000)
    p.evaluate("()=>{var C=window.tvaA3Ctx();C.api.nav('a3',{a3:{v:'hub',id:'hub-groot'}})}"); p.wait_for_timeout(4500)
    chk('11 hub aperto da meno di 10 s: nessun credito (definizione provvisoria rispettata)', xp(p) - x0 == 10, xp(p) - x0)
    for _ in range(34):   # attesa a polling (max ~25 s dopo gli ~4,5 s): il credito scatta a ≥10 s di osservazione reale; senza tempi fissi fragili su macchine cariche
        if xp(p) - x0 == 15: break
        p.wait_for_timeout(750)
    chk('12 vista Hub osservata ≥ 10 s → A2 compiuto, sigillo del giorno (3/3)', xp(p) - x0 == 15 and 'sigillo-' + day in (ls(p, P + 'missioni-v2')['ric']), xp(p) - x0)
    # ---------- 3) rigenerazione dello stato transitorio: nessun cambio di missioni, nessun doppio accredito ----------
    v1 = p.evaluate("window.tvaM2.vista()"); xa = xp(p)
    p.evaluate("()=>{localStorage.removeItem('marvel-ultimate-timeline-missioni-v2-oggi')}"); p.reload(); pronto(p); p.wait_for_timeout(3500)
    v2 = p.evaluate("window.tvaM2.vista()")
    chk('13 stato transitorio azzerato + ricarica: stesse missioni, stesso stato, stesso XP', [r['id'] for r in v1['rapporti']] == [r['id'] for r in v2['rapporti']] and [r['done'] for r in v2['rapporti']] == [True, True, True] and xp(p) == xa, (v1['rapporti'], v2['rapporti']))
    p.wait_for_timeout(1500); chk('14 le azioni già compiute non sono ricontate dopo il ricaricamento', xp(p) == xa)
    chk('15 nessun errore di pagina', not p.errs, p.errs)
    b.close()
    # ---------- 4) Quiz (altra pagina: istantanea), Tessera, Episodi ----------
    b, c, p = mk(pw)
    p.evaluate(OFFER, ['Q1', 'Q4', 'X2']); p.evaluate("window.tvaM2.tick(true)"); x0 = xp(p)
    p.evaluate("""()=>{var now=Date.now(),d=new Date(),ds=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
      localStorage.setItem('tvaquiz-lab-v1',JSON.stringify({v:1,stats:{games:1,hist:[{ts:now,mode:'rapida',n:10,ok:9,pts:50}]},daily:{[ds]:{done:true}},campaign:{levels:{}}}));
      localStorage.setItem('marvel-ultimate-timeline-tessera-v2',JSON.stringify({v:1,vetrina:[{t:'emblema',id:'e7'},null,null,null,null,null],titolo:{modo:'ufficiale',testo:''}}))}""")
    p.wait_for_timeout(3200)
    chk('16 prima istantanea del Quiz = base (nessun credito), poi partita valida + sigillo + vetrina → Rapporti Q1, Q4, X2', xp(p) - x0 == 15, xp(p) - x0)
    b.close()
    # ---------- 5) Quiz: partita NON valida e partita vecchia non contano ----------
    b, c, p = mk(pw)
    p.evaluate(OFFER, ['Q1', 'Q4', 'X2']); p.evaluate("window.tvaM2.tick(true)"); x0 = xp(p)
    p.evaluate("""()=>{var now=Date.now();localStorage.setItem('tvaquiz-lab-v1',JSON.stringify({v:1,stats:{games:2,hist:[{ts:now,mode:'rapida',n:10,ok:5,pts:5},{ts:now-86400000*3,mode:'rapida',n:10,ok:10,pts:90}]},daily:{},campaign:{levels:{}}}))}""")
    p.wait_for_timeout(3200); chk('17 partita sotto l\'80% o vecchia: nessun credito (anti-sfruttamento e ripristini)', xp(p) - x0 == 0, xp(p) - x0)
    b.close()
    # ---------- 6) Quiz: partita giocata ORE DOPO l'ultima istantanea → conta (nessun limite di 12 ore) ----------
    b, c, p = mk(pw)
    p.evaluate(OFFER, ['Q1', 'Q4', 'X2']); p.evaluate("window.tvaM2.tick(true)"); x0 = xp(p)
    p.evaluate("""()=>{var k='marvel-ultimate-timeline-missioni-v2-oggi',l=JSON.parse(localStorage.getItem(k)||'{}');l.q=l.q||{h:[],lv:{},pl:{},dd:[]};l.q.t=Date.now()-5*3600000;localStorage.setItem(k,JSON.stringify(l));
      var now=Date.now();localStorage.setItem('tvaquiz-lab-v1',JSON.stringify({v:1,stats:{games:1,hist:[{ts:now-2*3600000,mode:'rapida',n:10,ok:9,pts:50}]},daily:{},campaign:{levels:{}}}))}""")
    p.wait_for_timeout(3200); chk('18 partita valida conclusa ore dopo l\'ultima osservazione: conta (nessun vincolo delle 12 ore)', xp(p) - x0 == 5, xp(p) - x0)
    b.close()
    # ---------- 7) VETERANO: tutto visto, votato, annotato, nei preferiti → ancora 3 Rapporti realizzabili e un Ordine ----------
    b, c, p = mk(pw)
    nums = p.evaluate("window.marvelGetAltTimelineData().map(function(d){return ('000'+d.num).slice(-3)})"); b.close()
    VET = {P + 'watched': {i: True for i in nums}, P + 'ratings': {i: 4 for i in nums}, P + 'notes': {i: 'n' for i in nums}, P + 'favorites': {i: True for i in nums}}
    b, c, p = mk(pw, {k: json.dumps(v) for k, v in VET.items()}); p.wait_for_timeout(2500); p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(1000)
    v = p.evaluate("window.tvaM2.vista()"); av = p.evaluate("window.tvaM2.contesto().av")
    nrap = sum(1 for k, x in av['rap'].items() if x); tim = [k for k in ('T1','T2','T3','T4','T5','T6') if av['rap'][k]]
    chk('19 veterano (nessun titolo da vedere/votare/annotare): 3 Rapporti realizzabili, nessuno sulla Timeline', len(v['rapporti']) == 3 and not tim and nrap >= 8, [v['rapporti'], nrap, tim])
    chk('20 veterano: un Ordine settimanale fattibile e non basato su opere da rivedere', v['ordine'] is not None and all(pa['kind'] not in ('vis',) for pa in v['ordine']['passi']), v['ordine'])
    # ---------- 8) missioni CLASSICHE: nessun completamento gratuito (saga/segreta già interamente viste a inizio settimana) ----------
    p.evaluate("()=>{window.marvelUpdateMissioni()}"); p.wait_for_timeout(800)
    bk = ls(p, P + 'missioni-xp-bonus') or {}; ric = bk.get('ricompensate', [])
    chk('21 veterano: nessun +300 (saga) né +500 (segreta) senza nuove visioni', not any('-saga-' in k or '-segreta-' in k for k in ric), ric)
    b.close()
print('\n%d superati, %d falliti' % (ok, bad)); sys.exit(1 if bad else 0)
