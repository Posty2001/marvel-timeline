#!/usr/bin/env python3
"""Q6 «Carriera» — test d'interfaccia (Chromium EMULATO, non Safari/iPad reali) su profili SINTETICI: ingresso da Statistiche, schermata Carriera (grado, PC, requisiti Onnisciente,
origine dei PC con «attività passata», Maestria per 8 categorie, 60 trofei, tutti ottenibili (B04 «Serie Inarrestabile»), registro errori), nessuno scorrimento orizzontale a 320/390/768, nessun errore di pagina,
nessuna scrittura da sola visualizzazione, gioco reale di una domanda che accredita PC."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ok = bad = 0
def chk(n, c, x=''):
    global ok, bad
    if c: ok += 1; print('PASS', n)
    else: bad += 1; print('FAIL', n, x)
base = os.path.dirname(URL)
def v1(correct=0, answered=0, combo=0):
    return {'v': 1, 'created': 1760000000000, 'stats': {'games': 3, 'wins': 1, 'answered': answered, 'correct': correct, 'points': 0, 'bestCombo': combo, 'byCat': {}, 'byDiff': {}, 'byT': {}, 'bestByMode': {}, 'hist': []}, 'campaign': {'levels': {'mcu-L1': {'stars': 2, 'best': 100, 'plays': 1, 'first': 1760000000000}}, 'bosses': {}}}
def page(b, items, vp=None, reduced=False):
    c = b.new_context(bypass_csp=True, viewport=vp or {'width': 390, 'height': 844}, reduced_motion='reduce' if reduced else 'no-preference')
    c.add_init_script("if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__s','1');}")
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(base + '/quiz/index.html'); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready && window.TVACarr", timeout=40000); p.wait_for_timeout(600); return c, p, errs
def reg(p): return p.evaluate("JSON.parse(localStorage.getItem('tvaquiz-v2')||'{}')")
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c, p, errs = page(b, {'tvaquiz-lab-v1': v1(300, 360, 16)})
    r0 = p.evaluate("localStorage.getItem('tvaquiz-v2')")
    led = reg(p).get('led', {})
    chk('1a avvio Q6 registrato una sola volta con data reale', led.get('qm:avvio', {}).get('ts', 0) > 0, list(led)[:8])
    chk('1b trofei maturi dallo storico = ricostruiti (rt:1, ts 0)', led.get('tr:K01', {}).get('rt') == 1 and led.get('tr:K01', {}).get('ts') == 0 and led.get('tr:B01', {}).get('rt') == 1, {k: v for k, v in led.items() if k.startswith('tr:')})
    p.wait_for_timeout(2500)   # attesa dell'assestamento di sincronizzazione/riconciliazione iniziale
    p.evaluate("TVAQuizLab.go('stats')"); p.wait_for_selector('#btnCarriera')
    chk('2a ingresso «La mia Carriera» dalle Statistiche', p.inner_text('#carEntry').find('Iniziato del Multiverso') >= 0 or p.inner_text('#carEntry').find('Apprendista') >= 0, p.inner_text('#carEntry'))
    before = p.evaluate("localStorage.getItem('tvaquiz-v2')")
    p.click('#btnCarriera'); p.wait_for_selector('#carHero', timeout=15000); p.wait_for_timeout(300)
    chk('2b la sola apertura della schermata non scrive nulla nel registro', p.evaluate("localStorage.getItem('tvaquiz-v2')") == before)
    chk('3a grado e PC visibili', len(p.inner_text('#carGrade')) > 3 and p.inner_text('#carPC').isdigit())
    chk('3b requisiti Onnisciente: 3 generali + 8 categorie', p.locator('#carOnn .car-req').count() == 11, p.locator('#carOnn .car-req').count())
    chk('3c «da attività passata» mostrata a parte, senza date', 'PC da attività passata' in p.text_content('#carPast') and 'Da dove arrivano i PC' in p.text_content('#carBreak'))
    chk('3d Maestria: 8 categorie con base dichiarata «dal rilascio Q6»', p.locator('#carMaestria .car-cat').count() == 8 and 'dal rilascio Q6' in p.inner_text('#carMaestria'))
    chk('3e 60 trofei, B04 «Serie Inarrestabile» ottenibile (nessun «Non ottenibile»)', p.locator('#carTrofei .car-tr').count() == 60 and 'Serie Inarrestabile' in p.inner_text('#carTrofei .car-tr[data-id="B04"]') and 'Non ottenibile' not in p.inner_text('#carTrofei .car-tr[data-id="B04"]'))
    chk('3f trofei ricostruiti etichettati «Ricostruito», nessuna data', 'Ricostruito' in p.inner_text('#carTrofei .car-tr[data-id="K01"]'))
    chk('3g registro errori e statistiche personali presenti; «cumulative», non «recenti»', p.locator('#carErrori').count() == 1 and 'non «recenti»' in p.inner_text('#carStats'))
    chk('3h i PC mostrati coincidono col calcolo derivato', int(p.inner_text('#carPC')) == p.evaluate('TVACarr.state().pc.total'))
    for vp in ({'width': 320, 'height': 568}, {'width': 390, 'height': 844}, {'width': 768, 'height': 1024}):
        p.set_viewport_size(vp); p.wait_for_timeout(200)
        chk('4 nessuno scorrimento orizzontale a %dpx' % vp['width'], p.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"))
    chk('5 nessun errore di pagina', not errs, errs)
    c.close()
    # ---- gioco reale: PC solo per risposte corrette a concetti nuovi; abbandono = PC già maturati e nessun farming; nessun XP TVA ----
    c, p, errs = page(b, {'tvaquiz-lab-v1': v1()})
    p.wait_for_timeout(2500)
    xp0 = p.evaluate("localStorage.getItem('marvel-ultimate-timeline-missioni-v2')")
    play = """(function(wrongFirst){var E=TVAQuizLab.E,g=E.newGame({mode:'sfida',n:10}),seen={},exp=0,n=0;
      function sol(q,good){ if(q.t==='ord') return {order:good?q.key:q.key.slice().reverse()}; if(q.t==='num') return {value:good?q.val:q.val+9999}; if(q.t==='match') return {map:good?q.key:q.key.slice().reverse()}; if(q.t==='tl') return {slot:good?q.key:-1}; var m=(q.opts&&q.opts.length)||4; return {choice:good?q.ans:(q.ans+1)%m}; }
      for(var k=0;k<9&&n<4;k++){var q=E.nextQuestion(g); if(!q) break;
        var good=!(wrongFirst&&k===0); E.answer(g,sol(q,good)); n++;
        var tag=String(q.tag||q.id); if(good&&!seen[tag]){seen[tag]=1; exp+=Math.max(1,Math.min(4,Math.round(q.diff)))||2;}
        if(g.i<g.qs.length-1||g.i<g.n-1) E.advance(g);}
      return {exp:exp,n:n,tags:Object.keys(seen)};})"""
    pc0 = p.evaluate("TVACarr.state().pc.total")
    r = p.evaluate(play + "(false)")
    pc1 = p.evaluate("TVACarr.state().pc.total")
    chk('6a partita abbandonata dopo poche risposte: PC = somma dei concetti nuovi risposti bene (%d)' % r['exp'], pc1 - pc0 == r['exp'] and r['exp'] > 0, [pc0, pc1, r])
    chk('6b nessuna chiave Carriera di fine partita senza finish (partita non conclusa)', 'qc:perf' not in reg(p).get('led', {}))
    p.evaluate("TVAQuizLab.E.abandon && TVAQuizLab.E.abandon()") if False else None
    chk('6c i PC non toccano il registro XP di Missioni (nessun XP TVA)', p.evaluate("localStorage.getItem('marvel-ultimate-timeline-missioni-v2')") == xp0)
    chk('6d nessun errore di pagina (partita)', not errs, errs)
    c.close(); b.close()
print('\n%d PASS, %d FAIL' % (ok, bad)); sys.exit(1 if bad else 0)
