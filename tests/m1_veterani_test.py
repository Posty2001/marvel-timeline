#!/usr/bin/env python3
"""M1 m1d — RINNOVABILITÀ PER I VETERANI nel browser (Chromium EMULATO, non Safari), profilo SINTETICO a ESAURIMENTO TOTALE:
tutti i titoli visti/votati/annotati/preferiti, tutti i dossier esplorati, tutte le relazioni seguite, tutti gli hub e tutte le coppie di universi già consumati
nel registro, tutti i livelli del Quiz superati e la sfida di oggi già fatta, tutti gli emblemi in vetrina. Verifica che restino 3 Rapporti e un Ordine realizzabili,
e che le consultazioni reali (permanenza ≥ soglia, schermata visibile) generino i crediti rinnovabili senza doppi accrediti."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL, P
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
def pronto(p): p.wait_for_function("window.tvaM2 && window.tvaM1Segnali && window.tvaM2.vista() && window.tvaM2.vista().pronto", timeout=60000)
def ls(p, k): v = p.evaluate("k=>localStorage.getItem(k)", k); return json.loads(v) if v else None
STOCK = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'E1', 'E2', 'E3', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A8', 'A9', 'Q2', 'Q3', 'Q4', 'X1', 'X2']
with sync_playwright() as pw:
    # ---- 0) dati reali dell'app per costruire il profilo di esaurimento ----
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, bypass_csp=True); p = c.new_page(); p.goto(URL); pronto(p); p.wait_for_timeout(3000)
    D = p.evaluate("""()=>{var d=window.tvaM1Segnali.dati().derivati,q=window.tvaM1Segnali.dati().mondo.quiz;var lv={};q.worlds.forEach(function(w){w.levels.forEach(function(l){lv[l.id]={stars:3,plays:1}})});
      return {nums:window.marvelGetAltTimelineData().map(function(x){return ('000'+x.num).slice(-3)}),elig:d.elig.map(function(v){return v.i}),rels:d.rels.map(function(r){return r.k}),hubs:d.hubs.map(function(h){return h.i}),unis:d.uniList,lv:lv}}""")
    b.close()
    N = D['nums']; today = p.evaluate("0") if False else None
    import datetime; td = datetime.date.today().isoformat()
    seed = {P + 'watched': {i: True for i in N}, P + 'ratings': {i: 4 for i in N}, P + 'notes': {i: 'n' for i in N}, P + 'favorites': {i: True for i in N},
            'tva-atlante-v2': {'esp': {i: {'ts': 1, 't': 'p'} for i in D['elig']}, 'rel': {k: 1 for k in D['rels']}, 'hub': {h: 1 for h in D['hubs']}, 'fav': {}, 'col': {}, 'ric': {}, 'xp': {}, 'badge': {}, 'uni': {}},
            'tvaquiz-lab-v1': {'campaign': {'levels': D['lv']}, 'daily': {td: {'done': True}}, 'stats': {'hist': []}},
            P + 'tessera-v2': {'v': 1, 'vetrina': [{'t': 'emblema', 'id': 'e%d' % i} for i in range(56)]}}
    js = "if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(json.dumps(v))) for k, v in seed.items()) + "localStorage.setItem('__s','1')}"
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, bypass_csp=True); c.add_init_script(js); p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(URL); pronto(p); p.wait_for_timeout(3500)
    # consumo nel registro di tutti gli hub e di tutte le coppie di universi (esaurimento dei segnali «a scorta»)
    p.evaluate("""(D)=>{var M=window.tvaM0,st=M.load(),now=Date.now();D.hubs.forEach(function(h){M.consume(st,'r-hub',h,now)});
      for(var i=0;i<D.unis.length;i++)for(var j=i+1;j<D.unis.length;j++)M.consume(st,'r-cp',[D.unis[i],D.unis[j]].sort().join('|'),now);M.save(st);window.tvaM1Segnali.invalida()}""", D)
    p.evaluate("window.tvaM2.tick(true)"); p.wait_for_timeout(500)
    ctx = p.evaluate("()=>{var c=window.tvaM2.contesto();return {av:c.av}}"); av = ctx['av']
    attivi = [k for k, v in av['rap'].items() if v]
    chk('1 esaurimento totale: nessun Rapporto «a scorta» di contenuti unici resta disponibile (salvo i legati a calendario: episodi in uscita, X1/X2 senza scorta)',
        not any(av['rap'][k] for k in ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'A1', 'A2', 'A3', 'A4', 'A5', 'A8', 'A9', 'Q2', 'Q3', 'Q4']), attivi)
    rinn = [k for k in ['R1', 'R2', 'R3', 'R4'] if av['rap'][k]]
    chk('2 i quattro Rapporti rinnovabili sono tutti disponibili (R1–R4)', len(rinn) == 4, rinn)
    senza_calendario = [k for k in attivi if k not in ('E1', 'E2', 'E3', 'X1', 'X2')]
    chk('3 anche escludendo episodi in uscita e Tessera restano ≥ 3 modelli realizzabili in ≥ 2 sezioni', len(senza_calendario) >= 3 and len({k[0] for k in senza_calendario}) >= 2, senza_calendario)
    chk('4 solo Ordini rinnovabili fattibili (O11–O14), nessuno «a scorta»', [k for k, v in av['chain'].items() if v] == ['O11', 'O12', 'O13', 'O14'] or set(k for k, v in av['chain'].items() if v) <= {'O11', 'O12', 'O13', 'O14'} and sum(av['chain'].values()) >= 1, av['chain'])
    v = p.evaluate("window.tvaM2.vista()")
    chk('5 tre Rapporti giornalieri offerti anche dopo l\'esaurimento totale', len(v['rapporti']) == 3, [r['id'] for r in v['rapporti']])
    chk('6 un Ordine settimanale offerto e rinnovabile', v['ordine'] is not None and v['ordine']['id'] in ('O11', 'O12', 'O13', 'O14'), v['ordine'] and v['ordine']['id'])
    chk('7 ogni Rapporto offerto è realizzabile e nessuno è impossibile', all(av['rap'][r['id']] for r in v['rapporti']))
    day = v['day']
    # ---- 8) consultazioni REALI: dossier già esplorato ≥ 10 s e hub già esplorato ≥ 10 s ----
    p.evaluate("""(m)=>{var M=window.tvaM0,st=M.load(),d=M.dayKey(M.effectiveNow(st,Date.now()).now,st.clock.tz);m.forEach(function(x,i){M.consume(st,'sel','r'+d+'~'+i+'~3~'+x,Date.now())});M.save(st);window.tvaM1Segnali.invalida()}""", ['R1', 'R2', 'R3'])
    p.evaluate("window.tvaM2.tick(true)")
    xp0 = lambda: sum((e.get('xp') or 0) for k, e in (ls(p, P + 'missioni-v2') or {}).get('ric', {}).items() if e.get('src') == 'v2' and not k.startswith(('evo-', 'camp-', 'cap-', 'arc-', 'stg-')))   # solo consultazioni rinnovabili (R1–R4/Ordini): Campagne/Evolution/Archivio/Stagioni hanno suite proprie
    x0 = xp0(); idd = D['elig'][0]
    p.evaluate("()=>document.getElementById('appTabAtlante').click()"); p.wait_for_timeout(800)
    p.evaluate("()=>document.getElementById('a2Entry').click()"); p.wait_for_timeout(800); p.evaluate("()=>(document.querySelector('#atlas2 .a3-ban')||{click:function(){}}).click()"); p.wait_for_function("window.tvaA3Ctx&&window.tvaA3Ctx().api", timeout=30000)
    p.evaluate("(id)=>{var C=window.tvaA3Ctx();C.api.nav('a3',{a3:{v:'dos',id:id}})}", idd); p.wait_for_timeout(4500)
    chk('8 dossier riaperto da meno di 10 s: nessun credito', xp0() == x0, xp0() - x0)
    p.wait_for_timeout(7500)
    led = (ls(p, P + 'missioni-v2') or {}).get('cons', {})
    chk('9 dossier già esplorato consultato ≥ 10 s → R1 compiuto (+5 XP) e chiave legata al giorno', xp0() - x0 == 5 and ('r-rdos:' + day + '~' + idd) in led, (xp0() - x0, [k for k in led if k.startswith('r-rdos')]))
    p.wait_for_timeout(2000); p.evaluate("()=>{var C=window.tvaA3Ctx();C.api.nav('a3',{a3:{v:'home'}})}"); p.wait_for_timeout(500)
    p.evaluate("(id)=>{var C=window.tvaA3Ctx();C.api.nav('a3',{a3:{v:'dos',id:id}})}", idd); p.wait_for_timeout(11500)
    chk('10 stesso dossier, stesso giorno: nessun secondo credito', xp0() - x0 == 5, xp0() - x0)
    hub = D['hubs'][0]
    p.evaluate("(h)=>{var C=window.tvaA3Ctx();C.api.nav('a3',{a3:{v:'hub',id:h}})}", hub); p.wait_for_timeout(13500)
    chk('11 hub già esplorato consultato ≥ 10 s → R2 compiuto (+5 XP)', xp0() - x0 == 10, xp0() - x0)
    # schermata non visibile: la permanenza non matura
    p.evaluate("(h)=>{var C=window.tvaA3Ctx();C.api.nav('a3',{a3:{v:'dos',id:h}})}", D['elig'][1])
    p.evaluate("Object.defineProperty(document,'hidden',{get:function(){return true},configurable:true})"); p.wait_for_timeout(13000)
    p.evaluate("delete document.hidden"); p.wait_for_timeout(1200)
    chk('12 schermata non visibile: nessuna permanenza maturata (stessa vista, nessun credito)', xp0() - x0 == 10, xp0() - x0)
    # ---- 14) scheda di un titolo consultata ≥ 10 s (nessuna visione richiesta) → R4 ----
    p.evaluate("""()=>{var M=window.tvaM0,st=M.load(),d=M.dayKey(M.effectiveNow(st,Date.now()).now,st.clock.tz);M.consume(st,'sel','r'+d+'~2~4~R4',Date.now());M.save(st);window.tvaM1Segnali.invalida()}"""); p.evaluate("window.tvaM2.tick(true)")
    p.evaluate("()=>{if(window.tvaBack)tvaBack()}"); p.wait_for_timeout(500); p.evaluate("()=>{journeyStarted.checked=true; journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}"); p.wait_for_timeout(600); p.evaluate("()=>document.getElementById('appTabTimeline').click()"); p.wait_for_timeout(1200)
    x1 = xp0(); n0 = D['nums'][3]
    p.evaluate("(n)=>{var c=document.querySelector('.watch-check[data-item=\"'+n+'\"]');c.closest('li.card-wrap').querySelector('details.card summary').click()}", n0); p.wait_for_timeout(5000)
    chk('14 scheda aperta da meno di 10 s: nessun credito', xp0() == x1, xp0() - x1)
    p.wait_for_timeout(8500)
    chk('15 scheda consultata ≥ 10 s (titolo già visto, saga iniziata) → R4 compiuto (+5 XP), nessuna visione richiesta', xp0() - x1 == 5, xp0() - x1)
    chk('16 nessun errore di pagina', not errs, errs[:2])
    b.close()
print('\n%d superati, %d falliti' % (ok, bad)); sys.exit(1 if bad else 0)
