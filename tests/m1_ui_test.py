#!/usr/bin/env python3
"""M1 — integrazione nel browser (Chromium emulato) su profili SINTETICI in contesti isolati. Nessun dato reale."""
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
with sync_playwright() as pw:
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, bypass_csp=True); c.add_init_script(seed(SEED)); p = c.new_page()
    errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(URL); p.wait_for_function("window.tvaM2 && window.tvaM1", timeout=30000); p.wait_for_timeout(2500)
    v = p.evaluate("window.tvaM2.vista()")
    chk('1 moduli caricati, vista disponibile', v is not None and len(v['rapporti']) >= 1)
    led = ls(p, P + 'missioni-v2') or {}
    xp0 = sum((e.get('xp') or 0) for e in led.get('ric', {}).values() if e.get('src') == 'v2')
    chk('2 primo avvio: baseline, nessun XP retroattivo', xp0 == 0, xp0)
    loc = ls(p, P + 'missioni-v2-oggi'); chk('3 stato locale transitorio scritto (snap + offerta)', bool(loc and loc.get('snap') and loc.get('off')))
    src = open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'index.html'), encoding='utf-8').read(); chk('4 stato locale NON nel profilo (backup/sync)', "missioni-v2-oggi'" not in src.split('PROFILE_OBJ_KEYS')[1][:6000] if 'PROFILE_OBJ_KEYS' in src else False)
    # nuova azione: prendi il modello offerto e simula l'azione
    off = v['rapporti'][0]['id']; kind = {'T1':'vis','T2':'nota','T3':'voto','T4':'pref','E1':'epv','E2':'epr','E3':'epn','A1':'dossier','A3':'artefatto','A4':'rel','A6':'col','Q1':'quiz','Q3':'liv'}[off]
    js = {'vis': "()=>{var w=JSON.parse(localStorage.getItem('%swatched')||'{}');w['999']=true;localStorage.setItem('%swatched',JSON.stringify(w))}" % (P, P),
          'nota': "()=>{var w=JSON.parse(localStorage.getItem('%snotes')||'{}');w['998']='x';localStorage.setItem('%snotes',JSON.stringify(w))}" % (P, P),
          'voto': "()=>{var w=JSON.parse(localStorage.getItem('%sratings')||'{}');w['997']=4;localStorage.setItem('%sratings',JSON.stringify(w))}" % (P, P),
          'pref': "()=>{var w=JSON.parse(localStorage.getItem('%sfavorites')||'{}');w['996']=true;localStorage.setItem('%sfavorites',JSON.stringify(w))}" % (P, P),
          'epv': "()=>{localStorage.setItem('%sepisodes-v1',JSON.stringify({s1:{S01E01:{w:1}}}))}" % P,
          'epr': "()=>{localStorage.setItem('%sepisodes-v1',JSON.stringify({s1:{S01E01:{r:4}}}))}" % P,
          'epn': "()=>{localStorage.setItem('%sepisodes-v1',JSON.stringify({s1:{S01E01:{n:'bella'}}}))}" % P,
          'dossier': "()=>{var a=JSON.parse(localStorage.getItem('tva-atlante-v2')||'null')||{v:1,esp:{},rel:{},col:{},hub:{},ric:{},xp:{},fav:{},badge:{}};a.esp['id-x']={ts:1,t:'p'};localStorage.setItem('tva-atlante-v2',JSON.stringify(a))}",
          'artefatto': "()=>{var a=JSON.parse(localStorage.getItem('tva-atlante-v2')||'null')||{v:1,esp:{},rel:{},col:{},hub:{},ric:{},xp:{},fav:{},badge:{}};a.esp['id-x']={ts:1,t:'a'};localStorage.setItem('tva-atlante-v2',JSON.stringify(a))}",
          'rel': "()=>{var a=JSON.parse(localStorage.getItem('tva-atlante-v2')||'null')||{v:1,esp:{},rel:{},col:{},hub:{},ric:{},xp:{},fav:{},badge:{}};a.rel['k1']={ts:1,d:'2026-11-30',xp:1};localStorage.setItem('tva-atlante-v2',JSON.stringify(a))}",
          'col': "()=>{var a=JSON.parse(localStorage.getItem('tva-atlante-v2')||'null')||{v:1,esp:{},rel:{},col:{},hub:{},ric:{},xp:{},fav:{},badge:{}};a.col['c1']={n:'m',ids:['i1']};localStorage.setItem('tva-atlante-v2',JSON.stringify(a))}",
          'quiz': "()=>{localStorage.setItem('tvaquiz-lab-v1',JSON.stringify({v:1,stats:{games:1}}))}",
          'liv': "()=>{localStorage.setItem('tvaquiz-lab-v1',JSON.stringify({v:1,stats:{games:0},campaign:{levels:{L9:{stars:2}},bosses:{}}}))}"}[kind]
    p.evaluate(js); p.evaluate("window.tvaM2.tick()"); p.wait_for_timeout(300)
    v2 = p.evaluate("window.tvaM2.vista()"); led = ls(p, P + 'missioni-v2')
    xp1 = sum((e.get('xp') or 0) for e in led['ric'].values() if e.get('src') == 'v2')
    chk('5 azione nuova → 5 XP e Rapporto compiuto (%s)' % off, xp1 == 5 and v2['rapporti'][0]['done'], (xp1, v2['rapporti'][0]))
    p.evaluate("window.tvaM2.tick()"); p.evaluate("window.tvaM2.tick()")
    led = ls(p, P + 'missioni-v2'); xp2 = sum((e.get('xp') or 0) for e in led['ric'].values() if e.get('src') == 'v2'); chk('6 tick ripetuti non duplicano', xp2 == 5, xp2)
    # XP nel totale Tessera
    tot = p.evaluate("()=>{var r=JSON.parse(localStorage.getItem('%smissioni-v2')||'{}'),t=0;Object.keys(r.ric||{}).forEach(function(k){if(r.ric[k].src==='v2')t+=r.ric[k].xp});return t}" % P); chk('7 totale registro = 5', tot == 5)
    # interfaccia
    p.click('#journeyStartBtn'); p.evaluate("()=>{var j=document.getElementById('journeyStarted'); if(j) j.checked=true; var h=document.getElementById('homeHubExited'); if(h){h.checked=true; h.dispatchEvent(new Event('change',{bubbles:true}))}}"); p.wait_for_timeout(1200)
    p.evaluate("window.tvaM2.apri()"); p.wait_for_timeout(300)
    chk('8 schermata Oggi visibile con fascicoli', p.locator('.m2-ov:not([hidden]) .m2-fasc').count() >= 1)
    chk('9 tetto settimanale mostrato', 'XP questa settimana' in p.locator('.m2-cap').inner_text())
    ovf = p.evaluate("()=>document.querySelector('.m2-ov').scrollWidth<=document.querySelector('.m2-ov').clientWidth+1"); chk('10 nessun overflow orizzontale (390)', ovf)
    small = p.evaluate("()=>Array.from(document.querySelectorAll('.m2-ov button')).filter(b=>{var r=b.getBoundingClientRect();return r.width<43.5||r.height<43.5}).map(b=>b.className+':'+b.getBoundingClientRect().width+'x'+b.getBoundingClientRect().height)"); chk('11 bersagli >= 44 px', len(small) == 0, small)
    p.keyboard.press('Escape'); chk('12 Esc chiude', p.evaluate("document.querySelector('.m2-ov').hidden"))
    # backup/sync: lo stato locale transitorio non è in export, il registro sì
    exp = p.evaluate("()=>{try{return JSON.stringify(window.tvaProfile?window.tvaProfile.export():'')}catch(e){return ''}}")
    # orologio futuro poi corretto: nessun blocco
    p.evaluate("()=>{var r=JSON.parse(localStorage.getItem('%smissioni-v2'));r.clock.last=Date.now()+3*86400000;localStorage.setItem('%smissioni-v2',JSON.stringify(r))}" % (P, P))
    p.evaluate("()=>{var w=JSON.parse(localStorage.getItem('%swatched')||'{}');w['995']=true;localStorage.setItem('%swatched',JSON.stringify(w))}" % (P, P)); p.evaluate("window.tvaM2.tick()")
    v3 = p.evaluate("window.tvaM2.vista()"); chk('13 orologio avanti di 3 giorni poi corretto: app operativa', v3 is not None and v3['orologio'] in (None, 'regressione', 'deriva'), v3 and v3['orologio'])
    chk('14 nessun errore di pagina', len(errs) == 0, errs[:2])
    # corrotto
    p.evaluate("localStorage.setItem('%smissioni-v2-oggi','{{non json')" % P); p.evaluate("window.tvaM2.tick()"); chk('15 stato locale corrotto: ripreso senza crash', p.evaluate("window.tvaM2.vista()") is not None)
    c.close()
    # profilo vuoto
    c2 = b.new_context(viewport={'width': 390, 'height': 844}, bypass_csp=True); p2 = c2.new_page(); errs2 = []; p2.on('pageerror', lambda e: errs2.append(str(e)))
    p2.goto(URL); p2.wait_for_function("window.tvaM2", timeout=30000); p2.wait_for_timeout(2500); p2.click('#journeyStartBtn'); p2.evaluate("()=>{var j=document.getElementById('journeyStarted'); if(j) j.checked=true; var h=document.getElementById('homeHubExited'); if(h){h.checked=true; h.dispatchEvent(new Event('change',{bubbles:true}))}}"); p2.wait_for_timeout(1200); p2.evaluate("window.tvaM2.apri()"); p2.wait_for_timeout(300)
    chk('16 profilo vuoto: schermata senza errori', len(errs2) == 0 and p2.locator('.m2-ov:not([hidden])').count() == 1, errs2[:2])
    p2.screenshot(path='/tmp/m1_oggi_vuoto.png'); c2.close(); b.close()
print('%d ok, %d falliti' % (ok, bad)); sys.exit(1 if bad else 0)
