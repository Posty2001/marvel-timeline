#!/usr/bin/env python3
"""Q7 Final Device Polish — criteri di accettazione (Chromium EMULATO, non Safari/iPad reali), con le PROTEZIONI REALI del browser (CSP attiva, niente bypass).
Uso: python3 tests/q7dp_test.py"""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = open(os.path.join(ROOT, 'tools', 'q7_capture.py'), encoding='utf-8').read().split("SC = [")[0].replace("sys.argv[1] if len(sys.argv) > 1 else 'docs/quiz2/q7/attuale'", "'/tmp/q7dp_dir'")
ns = {'__file__': os.path.join(ROOT, 'tools', 'q7_capture.py')}; exec(src, ns); prof = ns['prof']; base = os.path.dirname(URL)
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
def sess(b, vp=(390, 844), scheme='dark', seed=True, path='/quiz/index.html', wait=True):
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, color_scheme=scheme)   # NESSUN bypass_csp
    if seed: c.add_init_script("if(!localStorage.getItem('__s')){localStorage.setItem('tvaquiz-lab-v1',%s);localStorage.setItem('__s','1');}" % json.dumps(json.dumps(prof())))
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e))); p.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Content Security' in m.text else None)
    p.goto(base + path)
    if wait: p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready && window.TVACarr", timeout=40000); p.wait_for_timeout(800)
    return c, p, errs
def go(p, js): p.evaluate(js); p.wait_for_timeout(500)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1 tema: primo avvio SCURO con dispositivo chiaro, nessuna scrittura; scelte esplicite preservate; app principale scura
    c, p, e = sess(b, scheme='light', seed=False)
    chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'dark', 'Quiz primo avvio scuro con dispositivo chiaro')
    chk(p.evaluate("localStorage.getItem('tva-quiz-theme')") is None, 'nessuna scrittura della preferenza al primo avvio')
    c.close()
    for v, exp in (('light', 'light'), ('dark', 'dark')):
        c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='dark' if v == 'light' else 'light'); c.add_init_script("localStorage.setItem('tva-quiz-theme','%s')" % v)
        p = c.new_page(); p.goto(base + '/quiz/index.html'); p.wait_for_timeout(1200)
        chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == exp, 'scelta esplicita «%s» preservata (contro il tema del dispositivo)' % v); c.close()
    c = b.new_context(viewport={'width': 390, 'height': 844}, color_scheme='light'); p = c.new_page(); p.goto(base + '/index.html'); p.wait_for_timeout(2500)
    bg = p.evaluate("getComputedStyle(document.body).backgroundColor"); m = [float(x) for x in re.findall(r'[\d.]+', bg)[:3]]
    chk(sum(m) / 3 < 80, 'app principale scura anche con dispositivo chiaro (%s)' % bg); c.close()
    # 2 moduli caricati con CSP reale + coperture/emblemi
    c, p, errs = sess(b)
    mods = p.evaluate("['tvaQuizUI','tvaQuizIcons','tvaQuizArt','tvaQuizTrophies','tvaCarriera','tvaQuiz2','TVAQuizQ3','TVACarr'].filter(function(k){return !window[k]})")
    chk(mods == [], 'moduli Q1–Q7 e nuovi asset caricati con CSP attiva (mancanti: %s)' % mods); chk(not errs, 'nessuna violazione CSP/JS: %s' % errs[:3])
    chk(p.evaluate("window.tvaQuizArt && tvaQuizArt.cover && tvaQuizArt.grade ? 1 : 0") == 1, 'tvaQuizArt disponibile')
    chk(p.evaluate("(function(){var s={};for(var i=1;i<=9;i++){s[tvaQuizArt.cover('w0'+i,'#d2b184','').outerHTML.replace(/qvg\\d+|id=\"[^\"]+\"|url\\(#[^)]+\\)/g,'')]=1}return Object.keys(s).length})()") == 9, 'nove copertine DISTINTE')
    chk(p.evaluate("(function(){var s={};for(var i=1;i<=8;i++){s[tvaQuizArt.grade(i,96,'').outerHTML.replace(/qvg\\d+|id=\"[^\"]+\"|url\\(#[^)]+\\)/g,'')]=1}return Object.keys(s).length})()") == 8, 'otto emblemi di grado DISTINTI')
    # 3 hub: griglia modalità uniforme
    go(p, "TVAQuizLab.go('home')")
    r = p.evaluate("(function(){var b=[].slice.call(document.querySelectorAll('#qvModes .qv-modebtn')).map(function(e){var r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]});return b})()")
    chk(len(r) == 8, 'Hub: 8 modalità nella griglia (%d)' % len(r)); chk(len(set(map(tuple, r))) == 1, 'Hub: pulsanti uniformi %s' % r[:3])
    chk(p.evaluate("!!document.getElementById('mode-ruota') || !!document.querySelector('[id*=ruota],#btnWheel,.qv-wheel')"), 'Hub: Ruota presente')
    # 4 mappa: nomi completi, nessuna sovrapposizione fra etichette
    go(p, "TVAQuizLab.go('world',{w:'w03'})")
    full = p.evaluate("(function(){var v=TVAQuizLab.E.campaignView().filter(function(w){return w.id==='w03'})[0],m={};v.levels.forEach(function(l){m[l.id]=l.name});var bad=[];document.querySelectorAll('.node[data-id]').forEach(function(n){var t=n.querySelector('.qv-nm');if(!t||t.textContent!==m[n.getAttribute('data-id')])bad.push(n.getAttribute('data-id'))});return bad})()")
    chk(full == [], 'Mappa: nomi dei livelli completi (%s)' % full)
    ov = p.evaluate("(function(){var L=[].slice.call(document.querySelectorAll('.node .nl')).map(function(e){return e.getBoundingClientRect()}).filter(function(r){return r.width>0}),n=0;for(var i=0;i<L.length;i++)for(var j=i+1;j<L.length;j++){var a=L[i],b=L[j];if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)n++}return n})()")
    chk(ov == 0, 'Mappa: nessuna sovrapposizione tra etichette (%d)' % ov)
    chk(p.evaluate("!!document.querySelector('.qv-sheetdock #sheet') && !!document.getElementById('qvSheetTg')"), 'Mappa: scheda livello compatta con comando Dettagli')
    h0 = p.evaluate("document.getElementById('sheet').getBoundingClientRect().height"); p.click('#qvSheetTg'); p.wait_for_timeout(250); h1 = p.evaluate("document.getElementById('sheet').getBoundingClientRect().height")
    chk(h1 > h0 + 20, 'Mappa: scheda richiudibile/espandibile (%d→%d)' % (h0, h1)); chk(p.evaluate("document.getElementById('btnEnter')!==null||document.getElementById('btnBossInfo')!==null"), 'Mappa: azione di ingresso presente')
    ids = p.evaluate("(function(){var c={},d=[];document.querySelectorAll('[id]').forEach(function(e){if(c[e.id])d.push(e.id);c[e.id]=1});return d})()"); chk(ids == [], 'nessun id duplicato (gradienti SVG) %s' % ids[:4])
    # 5 statistiche: etichetta e barra non si sovrappongono
    go(p, "TVAQuizLab.go('stats')")
    bad = p.evaluate("(function(){var b=0;document.querySelectorAll('.stat').forEach(function(s){var l=s.querySelector('.lbl').getBoundingClientRect(),r=s.querySelector('.bar').getBoundingClientRect();if(l.bottom>r.top+1)b++});return b})()")
    chk(bad == 0, 'Statistiche: nessuna sovrapposizione etichetta/barra (%d)' % bad)
    # 6 carriera: navigazione, Onnisciente per categoria, trofei a tre stati
    go(p, "TVAQuizLab.go('carriera')"); p.wait_for_function("document.querySelectorAll('.qv-seg button').length>=5", timeout=15000); p.wait_for_timeout(300)
    chk(p.evaluate("document.querySelector('.qv-seg').querySelectorAll('button').length") == 6, 'Carriera: 6 sezioni raggiungibili (E3: Onnisciente separata)')
    chk(p.evaluate("(function(){var s=document.querySelector('.qv-seg');return s.scrollWidth<=s.clientWidth+1})()"), 'Carriera: nessuna voce tagliata nella navigazione interna')
    n = p.evaluate("document.querySelectorAll('.qv-onc').length"); chk(n == 8, 'Onnisciente: 8 schede per categoria (%d)' % n)
    chk(p.evaluate("[].slice.call(document.querySelectorAll('.qv-onc')).every(function(c){return c.querySelectorAll('.qv-onm').length===3})"), 'Onnisciente: tre valori separati per categoria')
    p.click('.qv-seg button[data-sec=trofei]'); p.wait_for_timeout(300)
    st = p.evaluate("(function(){var o={};document.querySelectorAll('.car-tr').forEach(function(e){var k=e.getAttribute('data-st');o[k]=(o[k]||0)+1});return o})()")
    chk(sum(st.values()) == 60 and set(st) <= {'on', 'prog', 'na'}, 'Trofei: 60 composizioni, stati %s' % st)
    chk(p.evaluate("[].slice.call(document.querySelectorAll('.car-tr')).every(function(e){return e.querySelector('.qv-trs')&&e.querySelector('.qv-trophy')})"), 'Trofei: etichetta di stato testuale e disegno per ognuno')
    # 7 pausa nasconde davvero la domanda
    go(p, "TVAQuizLab.E.newGame({mode:'sfida',n:10});TVAQuizLab.go('play')"); p.wait_for_timeout(600)
    chk(p.is_visible('.q'), 'prima della pausa la domanda è visibile'); p.click('#btnPause'); p.wait_for_timeout(400)
    vis = p.evaluate("getComputedStyle(document.getElementById('app')).visibility"); chk(vis == 'hidden', 'pausa: domanda e risposte nascoste (%s)' % vis)
    chk(not p.evaluate("(function(){var q=document.querySelector('.q');if(!q)return false;var r=q.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&e.closest('#app')!==null})()"), 'pausa: nessun elemento della domanda raggiungibile')
    p.keyboard.press('Escape'); p.wait_for_timeout(300); chk(p.is_visible('.q'), 'ripresa: la domanda torna visibile')
    # 8 risultato: PC reali = differenza del registro, mai stimati
    pre = p.evaluate("(function(){var g=TVAQuizLab.E.resume();return TVACarr.snapshot().pc.total})()")
    p.evaluate("""(function(){var E=TVAQuizLab.E,g=E.resume(),k=0;while(g&&!g.done&&k++<40){var q=E.nextQuestion(g);if(!q)break;E.answer(g,{choice:q.ans,order:q.key,value:q.val,map:q.key,slot:q.key});E.advance(g);}if(g&&!g.result)E.finish(g);TVAQuizLab.go('result',{g:g});})()"""); p.wait_for_timeout(900)
    post = p.evaluate("TVACarr.snapshot().pc.total"); card = p.evaluate("(document.getElementById('qvPcGain')||{}).textContent||null")
    chk(card is not None, 'risultato: scheda Punti Carriera presente'); chk(card == ('+%d PC' % (post - pre) if post - pre > 0 else '%d PC' % (post - pre)), 'risultato: PC mostrati = differenza reale del registro (%s vs %d)' % (card, post - pre))
    chk(p.evaluate("(function(){var k=document.querySelector('#unl .kicker');return !k||k.textContent==='Ricompense ottenute'})()"), 'risultato: «Ricompense ottenute» (o nessuna ricompensa)')
    chk(p.evaluate("!/Sbloccato davvero/i.test(document.getElementById('app').textContent)"), 'risultato: etichetta vecchia rimossa')
    chk(p.evaluate("!!document.getElementById('qvErrNote')"), 'risultato: errori della partita distinti dagli errori disponibili')
    # 9 capienza: etichetta onesta
    go(p, "TVAQuizLab.go('setup',{mode:'ruota'})"); chk('concetti distinti' in p.evaluate("(document.getElementById('qvCap')||{innerText:''}).innerText"), 'Ruota: etichetta «concetti distinti»')
    c.close(); b.close()
print('Q7 DP: %d ok, %d fail' % (ok, fail)); sys.exit(1 if fail else 0)
