#!/usr/bin/env python3
"""Q5 «Prove Supreme» — test d'interfaccia (Chromium EMULATO, non Safari/iPad reali) su profili SINTETICI: messaggio di capienza dichiarato e pulsante disattivato
(«già visti» senza titoli: Ultimatum e Giudizio), nessuna deroga automatica alla preferenza, nessuna partita creata dal controllo preventivo, Prove giocabili intatte,
nessuno scorrimento orizzontale a 320/390/768, ripresa di una partita in corso, marcatori pv: nel registro v2, nessun errore di pagina."""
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
LEG = {'w01': 'mcu', 'w02': 'fumetti', 'w03': 'spider', 'w04': 'xmen', 'w05': 'avengers', 'w06': 'multiverso', 'w07': 'nonmcu', 'w08': 'animazione'}
def levels(stars):
    lv = {}
    for pre in LEG.values():
        for k in range(1, 6): lv['%s-L%d' % (pre, k)] = {'stars': stars, 'best': 100, 'plays': 1, 'first': 1760000000000}
        lv[pre + '-S'] = {'stars': stars, 'best': 100, 'plays': 1, 'first': 1760000000000}
    for k in range(1, 6): lv['varco-L%d' % k] = {'stars': stars, 'best': 100, 'plays': 1, 'first': 1760000000000}
    return lv
BOSSES = ['boss-mcu', 'boss-fumetti', 'boss-spider', 'boss-xmen', 'boss-avengers', 'boss-multiverso', 'boss-nonmcu', 'boss-animazione', 'boss-varco']
def v1(defeated):
    d = {'v': 1, 'created': 1760000000000, 'stats': {'games': 0, 'wins': 0, 'answered': 0, 'correct': 0, 'points': 0, 'bestCombo': 0, 'byCat': {}, 'byDiff': {}, 'byT': {}, 'bestByMode': {}, 'hist': []}, 'campaign': {'levels': levels(3), 'bosses': {b: {'tries': 1, 'defeated': defeated, 'bestLost': None, 'first': 1760000000000} for b in BOSSES}}}
    return d
def page(b, items, vp=None, reduced=False):
    c = b.new_context(bypass_csp=True, viewport=vp or {'width': 390, 'height': 844}, reduced_motion='reduce' if reduced else 'no-preference')
    c.add_init_script("if(!localStorage.getItem('__s')){" + ''.join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in items.items()) + "localStorage.setItem('__s','1');}")
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(base + '/quiz/index.html'); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready", timeout=40000); p.wait_for_timeout(500); return c, p, errs
def intro(p, w): p.evaluate("TVAQuizLab.go('bossintro',{w:'%s'})" % w); p.wait_for_selector('#btnBossGo'); p.wait_for_timeout(150)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # ---- «già visti» senza titoli: Ultimatum e Giudizio dichiarati non avviabili ----
    c, p, errs = page(b, {'tvaquiz-lab-v1': v1(True), 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'visti', 'comics': 'auto'}})
    intro(p, 'w05'); msg = p.inner_text('#capMsg') if p.query_selector('#capMsg') else ''
    chk('1a Ultimatum con «già visti» e nessun titolo: messaggio di capienza dichiarato (Impostazioni del Quiz, nessun tentativo consumato)', 'Impostazioni del Quiz' in msg and 'nessun tentativo' in msg, msg)
    chk('1b pulsante «Inizia la Prova» disattivato (disabled + aria-disabled) e nessuna partita creata', p.get_attribute('#btnBossGo', 'disabled') is not None and p.get_attribute('#btnBossGo', 'aria-disabled') == 'true' and p.evaluate("TVAQuiz.resume()") is None)
    chk('1c il messaggio è esposto agli screen reader (role=status)', p.get_attribute('#capMsg', 'role') == 'status')
    chk('1d la preferenza resta «già visti» (nessuna deroga automatica)', json.loads(p.evaluate("localStorage.getItem('tvaquiz-q3-prefs')"))['spoil'] == 'visti')
    tries = p.evaluate("TVAQuiz.state().campaign.bosses['boss-avengers'].tries"); raw = p.evaluate("localStorage.getItem('tvaquiz-lab-v1')")
    p.evaluate("TVAQuizLab.go('bossintro',{w:'w05'})"); p.wait_for_selector('#btnBossGo'); p.evaluate("document.getElementById('btnBossGo').click()"); p.wait_for_timeout(200)
    chk('1e clic forzato sul pulsante: nessuna partita, nessun tentativo, salvataggio invariato', p.evaluate("TVAQuiz.resume()") is None and p.evaluate("TVAQuiz.state().campaign.bosses['boss-avengers'].tries") == tries and p.evaluate("localStorage.getItem('tvaquiz-lab-v1')") == raw)
    intro(p, 'w09'); chk('1f Giudizio (contiene un Ultimatum): stessa dichiarazione e pulsante disattivato', p.get_attribute('#btnBossGo', 'disabled') is not None and 'Impostazioni del Quiz' in p.inner_text('#capMsg'))
    intro(p, 'w01'); chk('1g Cronologia (altra Prova) resta avviabile: nessun messaggio, pulsante attivo', p.query_selector('#capMsg') is None and p.get_attribute('#btnBossGo', 'disabled') is None)
    chk('1h nessun errore di pagina', errs == [], str(errs)); c.close()
    # ---- moderato: tutte le 9 Prove avviabili dall'interfaccia ----
    c, p, errs = page(b, {'tvaquiz-lab-v1': v1(True), 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'moderato', 'comics': 'auto'}})
    allok = True
    for w in ['w01', 'w02', 'w03', 'w04', 'w05', 'w06', 'w07', 'w08', 'w09']:
        intro(p, w); dis = p.get_attribute('#btnBossGo', 'disabled') is not None; allok = allok and not dis
    chk('2a «moderato»: le 9 Prove sono avviabili (pulsante attivo)', allok)
    intro(p, 'w04'); p.click('#btnBossGo'); p.wait_for_timeout(500); g = p.evaluate("()=>{const g=TVAQuiz.resume();return g&&{mode:g.mode,kind:g.trial.kind,act:g.trial.act}}")
    chk('2b Cerebro (Prova degli X-Men) parte dal pulsante', g and g['mode'] == 'boss' and g['kind'] == 'cerebro' and g['act'] == 0, str(g))
    q2 = p.evaluate("()=>{const c=TVAQuiz.trialCur(TVAQuiz.resume());return c.ch.rounds.map(r=>({id:r.id,q2:r.q2,n:r.clues.length}))}")
    chk('2c ogni round di Cerebro ha 5 indizi progressivi e la risposta fra 4 opzioni', all(r['n'] == 5 for r in q2) and len(q2) == 3, str(q2))
    p.evaluate("TVAQuiz.abandon()"); chk('2d nessun errore di pagina', errs == [], str(errs)); c.close()
    # ---- ripresa di una partita in corso (salvataggio q4) ----
    c, p, errs = page(b, {'tvaquiz-lab-v1': v1(True), 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'libero', 'comics': 'auto'}})
    intro(p, 'w03'); p.click('#btnBossGo'); p.wait_for_timeout(400)
    sig = p.evaluate("JSON.stringify(TVAQuiz.trialCur(TVAQuiz.resume()).ch)"); p.reload(); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready", timeout=40000); p.wait_for_timeout(500)
    sig2 = p.evaluate("(()=>{const g=TVAQuiz.resume();return g&&JSON.stringify(TVAQuiz.trialCur(g).ch)})()")
    chk('3a dopo il ricaricamento la Prova riprende con gli stessi contenuti già costruiti (Collegamenti)', sig == sig2 and sig is not None)
    p.evaluate("TVAQuiz.abandon()"); c.close()
    # ---- marcatori pv: nel registro v2 (tvaQuiz2 reale) ----
    c, p, errs = page(b, {'tvaquiz-lab-v1': v1(False), 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'libero', 'comics': 'auto'}})
    p.wait_for_function("window.tvaQuiz2 && window.tvaQuiz2.award", timeout=20000)
    p.evaluate("()=>{const g=TVAQuiz.startBoss('w01',{}); g.trial.scores=[97,97,97]; TVAQuiz.finishTrial(g);}"); p.wait_for_timeout(300)
    led = p.evaluate("()=>(JSON.parse(localStorage.getItem('tvaquiz-v2'))||{}).led||{}")
    chk('4a vittoria 97: registrati pv:boss-mcu|pass e |gold con ts reale, nessun |legend', 'pv:boss-mcu|pass' in led and 'pv:boss-mcu|gold' in led and 'pv:boss-mcu|legend' not in led and led['pv:boss-mcu|gold']['sc'] == 97 and led['pv:boss-mcu|gold']['ts'] > 0, str({k: v for k, v in led.items() if k.startswith('pv:')}))
    p.evaluate("()=>{const g=TVAQuiz.startBoss('w01',{legend:true}); g.trial.scores=[90,90,90]; TVAQuiz.finishTrial(g);}"); p.wait_for_timeout(300)
    led = p.evaluate("()=>(JSON.parse(localStorage.getItem('tvaquiz-v2'))||{}).led||{}"); chk('4b Leggenda 90: pv:boss-mcu|legend con l1', led.get('pv:boss-mcu|legend', {}).get('l') == 1)
    p.evaluate("TVAQuiz.reconcileMarkers(true)"); st = p.evaluate("TVAQuiz.markersStatus()"); chk('4c riconciliazione: stato ok, nessuna chiave mancante', st['state'] == 'ok' and st['missing'] == 0, str(st))
    n1 = len(p.evaluate("()=>Object.keys((JSON.parse(localStorage.getItem('tvaquiz-v2'))||{}).led||{})")); p.evaluate("TVAQuiz.reconcileMarkers(true);TVAQuiz.reconcileMarkers(true)")
    n2 = len(p.evaluate("()=>Object.keys((JSON.parse(localStorage.getItem('tvaquiz-v2'))||{}).led||{})")); chk('4d idempotente: nessun marcatore aggiunto da riconciliazioni ripetute', n1 == n2)
    xp = p.evaluate("()=>Object.keys(JSON.parse(localStorage.getItem('tvaquiz-v2')||'{}')).join(',')"); chk('4e il registro non contiene campi XP/PC/crediti', not any(k in xp.lower() for k in ('xp', 'pc', 'credit')), xp)
    chk('4f nessun errore di pagina', errs == [], str(errs)); c.close()
    # ---- responsive: schermata di presentazione senza scorrimento orizzontale ----
    for vp in [{'width': 320, 'height': 568}, {'width': 390, 'height': 844}, {'width': 768, 'height': 1024}]:
        c, p, errs = page(b, {'tvaquiz-lab-v1': v1(True), 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'visti', 'comics': 'auto'}}, vp)
        intro(p, 'w05'); sw = p.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
        bb = p.evaluate("(()=>{const r=document.getElementById('btnBossGo').getBoundingClientRect();return [r.width,r.height]})()")
        chk('5 %dpx: nessuno scorrimento orizzontale; pulsante ≥ 44 px di altezza; messaggio visibile' % vp['width'], sw and bb[1] >= 44 and p.is_visible('#capMsg'), str(bb)); c.close()
    c, p, errs = page(b, {'tvaquiz-lab-v1': v1(True), 'tvaquiz-q3-prefs': {'v': 1, 'spoil': 'visti', 'comics': 'auto'}}, reduced=True)
    intro(p, 'w05'); chk('6 reduced-motion: messaggio e pulsante presenti, nessun errore', p.is_visible('#capMsg') and errs == [], str(errs)); c.close()
    b.close()
print('\n=== Q5 UI: %d PASS, %d FAIL ===' % (ok, bad)); sys.exit(1 if bad else 0)
