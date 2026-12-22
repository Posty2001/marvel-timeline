#!/usr/bin/env python3
"""Q7 — «Varco TVA»: criteri di accettazione verificabili in modo automatico (Chromium EMULATO, non Safari/iPad reali).
Tema, navigazione a 4 voci, Impostazioni, assenza di overflow, bersagli ≥44 px, emblemi/trofei/copertine, nessuna emoji,
nessuna scrittura sui dati del Quiz durante la navigazione, ripiego senza ui.js, contrasto AA. Uso: python3 tests/q7_ui_test.py"""
import os, sys, json, re, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
src = open(os.path.join(ROOT, 'tools', 'q7_capture.py'), encoding='utf-8').read().split("SC = [")[0].replace("sys.argv[1] if len(sys.argv) > 1 else 'docs/quiz2/q7/attuale'", "'/tmp/q7t_dir'")
ns = {'__file__': os.path.join(ROOT, 'tools', 'q7_capture.py')}; exec(src, ns); prof = ns['prof']; base = os.path.dirname(URL)
ok = fail = 0
def chk(c, m):
    global ok, fail
    if c: ok += 1
    else: fail += 1; print('FAIL', m)
VPS = {'iphone320': (320, 568), 'iphone375': (375, 812), 'iphone390': (390, 844), 'iphone430': (430, 932), 'ipad_vert': (820, 1180), 'ipad_orizz': (1180, 820), 'desktop': (1440, 900)}
SCR = [("home", "TVAQuizLab.go('home')"), ("camp", "TVAQuizLab.go('camp')"), ("world", "TVAQuizLab.go('world',{w:'w03'})"), ("stats", "TVAQuizLab.go('stats')"), ("coll", "TVAQuizLab.go('coll')"), ("carriera", "TVAQuizLab.go('carriera')"), ("trofei", "TVAQuizLab.go('carriera',{sec:'trofei'})"), ("settings", "TVAQuizLab.go('settings')"), ("rules", "TVAQuizLab.go('rules')"), ("cats", "TVAQuizLab.go('cats')"), ("setup", "TVAQuizLab.go('setup',{mode:'rapida'})"), ("setup_cat", "TVAQuizLab.go('setup',{mode:'categoria'})"), ("setup_cpu", "TVAQuizLab.go('setup',{mode:'cpu'})"), ("prova", "TVAQuizLab.go('bossintro',{w:'w05'})"), ("maestria", "TVAQuizLab.go('carriera',{sec:'maestria'})"), ("errori", "TVAQuizLab.go('carriera',{sec:'errori'})"), ("cstat", "TVAQuizLab.go('carriera',{sec:'stat'})")]
EMOJI = re.compile(r'[\U0001F300-\U0001FAFF\u23E9-\u23FF\u2614-\u26FF\u2700-\u2704\u2708-\u2763]')
def sess(b, vp, scheme='dark', block_ui=False, init=True):
    c = b.new_context(bypass_csp=True, viewport={'width': vp[0], 'height': vp[1]}, color_scheme=scheme)
    if init: c.add_init_script("if(!localStorage.getItem('__s')){localStorage.setItem('tvaquiz-lab-v1',%s);localStorage.setItem('__s','1');}" % json.dumps(json.dumps(prof())))
    if block_ui: c.route('**/quiz2/ui*.js', lambda r: r.abort())
    p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e))); p.goto(base + '/quiz/index.html')
    p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready && window.TVACarr", timeout=40000); p.wait_for_timeout(800); return c, p, errs
def go(p, js, sel='main'):
    p.evaluate(js); p.wait_for_timeout(450)
OVER = "(function(){var d=document.documentElement;return d.scrollWidth-d.clientWidth;})()"
SMALL = """(function(){var o=[];document.querySelectorAll('button,a[href],[role=button],input[type=checkbox]').forEach(function(e){var r=e.getBoundingClientRect();if(r.width<1||r.height<1)return;var cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')return;if(e.closest('.map,.hero,.wheelwrap'))return;if(e.classList.contains('chip')&&!(e.tagName==='BUTTON'))return;if(e.type==='checkbox'&&e.closest('label')&&e.closest('label').getBoundingClientRect().height>=43.5)return;if(r.height<43.5||r.width<43.5)o.push((e.id||e.className||e.tagName)+':'+Math.round(r.width)+'x'+Math.round(r.height));});return o;})()"""
LUM = """(function(){function p(c){var m=c.match(/[\\d.]+/g).map(Number);if(/^color\\(/.test(c)){m=m.slice(m[0]===undefined?0:(c.indexOf('srgb')>=0?0:0)).map(function(v,i){return i<3?v*255:v});}return {r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1};}
function bgOf(e){var x=e;while(x){var c=p(getComputedStyle(x).backgroundColor);if(c.a>0.9)return c;x=x.parentElement;}return p(getComputedStyle(document.body).backgroundColor);}
function L(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);}
var out=[];document.querySelectorAll('main .kicker,main .srcl,main h2,main h3,main b,main .btn,main .chip,.tabs button,.qv-ttl,main small').forEach(function(e){var r=e.getBoundingClientRect();if(r.width<2||r.height<2||!(e.textContent||'').trim())return;var cs=getComputedStyle(e),fg=p(cs.color),bg=bgOf(e);if(e.disabled)return;var l1=L(fg),l2=L(bg),cr=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);var big=parseFloat(cs.fontSize)>=18.6||(parseFloat(cs.fontSize)>=14&&parseInt(cs.fontWeight)>=700);if(cr<(big?3:4.5))out.push((e.id||e.className||e.tagName)+' '+cr.toFixed(2)+' '+(e.textContent||'').trim().slice(0,24));});return out;})()"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    # 1 navigazione + Impostazioni + temi
    c, p, errs = sess(b, (390, 844), 'dark')
    chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'dark', 'tema sistema scuro')
    go(p, "TVAQuizLab.go('home')")
    tabs = p.evaluate("Array.from(document.querySelectorAll('.tabs button')).map(function(b){return b.id})")
    chk(tabs == ['tab-home', 'tab-camp', 'tab-coll', 'tab-stats'], 'quattro voci di navigazione: %s' % tabs)
    chk(p.evaluate("!!document.getElementById('btnSettings')"), 'Impostazioni dall\'intestazione')
    chk(p.evaluate("document.querySelectorAll('.tabs button .qv-ic').length") == 4, 'icone SVG nella navigazione')
    p.click('#btnSettings'); p.wait_for_timeout(400)
    chk(p.evaluate("['theme-auto','theme-light','theme-dark','btnSound','btnRM','spoilCard','reportCard','btnReset','spoilPanel'].every(function(i){return !!document.getElementById(i)})"), 'Impostazioni complete')
    p.click('#theme-light'); p.wait_for_timeout(300)
    chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'light', 'tema chiaro applicato')
    chk(p.evaluate("localStorage.getItem('tva-quiz-theme')") == 'light', 'preferenza salvata')
    p.reload(); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready", timeout=40000)
    chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'light', 'preferenza salvata prevale sul sistema')
    p.evaluate("TVAQuizLab.go('settings')"); p.wait_for_timeout(300); p.click('#theme-auto'); p.wait_for_timeout(300)
    chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'dark', 'auto torna al sistema (scuro)')
    p.click('.qv-seg button[data-sec=regole]'); p.wait_for_timeout(300)
    chk(p.evaluate("location.hash||document.getElementById('app').getAttribute('data-screen')") == 'rules', 'Regole raggiungibili da Impostazioni')
    chk(not errs, 'nessun errore JS: %s' % errs); c.close()
    c, p, errs = sess(b, (390, 844), 'light'); chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'dark' and p.evaluate("localStorage.getItem('tva-quiz-theme')") is None, 'primo avvio SCURO anche con dispositivo chiaro (nessuna scrittura)'); c.close()
    c, p, errs = sess(b, (390, 844), 'light'); p.evaluate("localStorage.setItem('tva-quiz-theme','auto')"); p.reload(); p.wait_for_timeout(800)
    chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'light', 'scelta esplicita «Automatico» segue il dispositivo (chiaro)'); c.close()
    # 2 integrità dei dati + emblemi/trofei/copertine + emoji
    c, p, errs = sess(b, (390, 844), 'dark')
    keys = ['tvaquiz-lab-v1', 'tvaquiz-v2']; go(p, "TVAQuizLab.go('home')"); p.wait_for_timeout(1500)
    before = p.evaluate("(function(k){var o={};k.forEach(function(x){o[x]=localStorage.getItem(x)});return o})(%s)" % json.dumps(keys))
    for n, js in SCR:
        go(p, js); txt = p.evaluate("document.getElementById('app').innerText")
        chk(not EMOJI.search(txt), 'emoji in %s: %s' % (n, EMOJI.findall(txt)[:3]))
    after = p.evaluate("(function(k){var o={};k.forEach(function(x){o[x]=localStorage.getItem(x)});return o})(%s)" % json.dumps(keys))
    chk(before == after, 'la navigazione non scrive sui dati del Quiz')
    go(p, "TVAQuizLab.go('bossintro',{w:'w05'})"); chk(not EMOJI.search(p.evaluate("document.getElementById('app').innerText")), 'emoji nella Prova Suprema')
    go(p, "TVAQuizLab.E.newGame({mode:'sfida',n:5});TVAQuizLab.go('play')"); chk(not EMOJI.search(p.evaluate("document.getElementById('app').innerText")), 'emoji nella domanda')
    chk(p.evaluate("!!document.querySelector('#btnPause .qv-ic')"), 'pausa con icona SVG')
    go(p, "TVAQuizLab.go('camp')"); chk(p.evaluate("document.querySelectorAll('.wcard .qv-cover').length") == 9, '9 copertine dei mondi')
    go(p, "TVAQuizLab.go('carriera',{sec:'trofei'})"); chk(p.evaluate("document.querySelectorAll('#carTrofei .car-tr .qv-trophy').length") == 60, '60 trofei con la stessa grammatica')
    chk(p.evaluate("document.querySelectorAll('#carTrofei .car-tr.on .qv-trophy.on').length") == p.evaluate("document.querySelectorAll('#carTrofei .car-tr.on').length"), 'trofei ottenuti = stato "on"')
    g = p.evaluate("(function(){var s=new Set();for(var i=1;i<=8;i++){s.add(tvaQuizIcons.grade(i,64).innerHTML)}return s.size})()"); chk(g == 8, '8 emblemi dei gradi distinti')
    go(p, "TVAQuizLab.go('home')"); chk(p.evaluate("document.querySelectorAll('.hero .orb').length") == 8 and p.evaluate("!!document.querySelector('.hero .core')"), 'orbita del Varco: nucleo + 8 categorie')
    go(p, "TVAQuizLab.go('carriera')"); sec = p.evaluate("Array.from(document.querySelectorAll('.qv-seg[aria-label=\"Sezioni della Carriera\"] button')).map(function(b){return b.textContent})")
    chk(sec == ['Grado', 'Maestria', 'Sala dei trofei', 'Onnisciente', 'Registro errori', 'Statistiche'], 'sezioni di Carriera: %s' % sec)
    go(p, "TVAQuizLab.go('coll')"); chk(p.evaluate("!!document.getElementById('btnSala')"), 'link Collezione → Sala dei trofei')
    p.click('#btnSala'); p.wait_for_timeout(600); chk(p.evaluate("!document.getElementById('carTrofei').hidden"), 'la Sala dei trofei si apre sulla sezione trofei')
    chk(not errs, 'nessun errore JS (2): %s' % errs); c.close()
    # 3 Ruota invariata: il markup della ruota è identico con e senza ui.js
    def wheel(block):
        c, p, e = sess(b, (390, 844), 'dark', block_ui=block); p.evaluate("TVAQuizLab.go('setup',{mode:'ruota'})"); p.wait_for_selector('#btnStart'); p.click('#btnStart'); p.wait_for_selector('.wsvg', timeout=8000); h = p.evaluate("document.querySelector('.wsvg').innerHTML.length"); c.close(); return h
    chk(wheel(False) == wheel(True), 'la Ruota ha lo stesso markup con e senza il livello Q7')
    # 4 ripiego senza ui.js: il Quiz resta utilizzabile
    c, p, errs = sess(b, (390, 844), 'dark', block_ui=True)
    go(p, "TVAQuizLab.go('home')"); chk(p.evaluate("!!document.getElementById('btnWheel')") and p.evaluate("document.querySelectorAll('.tabs button').length") == 5 and p.evaluate("!!document.getElementById('tab-rules')"), 'senza ui.js il Quiz funziona (Hub + 4 voci + Regole raggiungibili)')
    p.click('#tab-rules'); p.wait_for_timeout(300); chk(p.evaluate("document.getElementById('app').getAttribute('data-screen')") == 'rules', 'senza ui.js: Regole raggiungibili dalla barra')
    go(p, "TVAQuizLab.go('stats')"); chk(p.evaluate("!!document.getElementById('btnSound')"), 'senza ui.js: preferenze (effetti sonori/movimento) raggiungibili in Statistiche')
    go(p, "TVAQuizLab.go('settings')"); chk(p.evaluate("document.getElementById('app').getAttribute('data-screen')") in ('settings', 'rules'), 'route settings ripiega sulle Regole'); c.close()
    # 5 overflow, bersagli, contrasto
    for vn, vp in VPS.items():
        for scheme in ('dark', 'light'):
            c, p, errs = sess(b, vp, scheme)
            for n, js in SCR:
                go(p, js); o = p.evaluate(OVER); chk(o <= 0, 'overflow %s/%s/%s: %s' % (vn, scheme, n, o))
                if vn in ('iphone390', 'ipad_vert') or scheme == 'light' and vn == 'iphone320':
                    sm = p.evaluate(SMALL); chk(not sm, 'bersagli <44 px %s/%s/%s: %s' % (vn, scheme, n, sm[:4]))
                if vn in ('iphone390', 'ipad_vert'):
                    lo = p.evaluate(LUM); chk(not lo, 'contrasto %s/%s/%s: %s' % (vn, scheme, n, lo[:4]))
            chk(not errs, 'errori JS %s/%s: %s' % (vn, scheme, errs)); c.close()
    b.close()
# 7 Q7 Final Polish: struttura, nessuna opzione persa, trofei individuali, iPad
IDS = "Array.from(document.querySelectorAll('#app main button[id],#app main input[id],#app main details[id]')).map(function(e){return e.id}).filter(function(i){return i.indexOf('qv')!==0}).sort()"
with sync_playwright() as pw:
    b = pw.chromium.launch()
    def ids_of(js, wait, block):
        c, p, e = sess(b, (390, 844), 'dark', block_ui=block); go(p, js); p.wait_for_selector(wait, timeout=10000); r = p.evaluate(IDS); c.close(); return r
    for m in ['ruota', 'sfida', 'misto', 'categoria', 'allenamento', 'cpu', 'rapida', 'ascesa', 'sopravvivenza']:
        a, z = ids_of("TVAQuizLab.go('setup',{mode:'%s'})" % m, '#btnStart', False), ids_of("TVAQuizLab.go('setup',{mode:'%s'})" % m, '#btnStart', True)
        chk(set(z) <= set(a), 'configurazione %s: nessuna opzione persa (%s)' % (m, sorted(set(z) - set(a))[:5]))
    a, z = ids_of("TVAQuizLab.go('bossintro',{w:'w05'})", '#btnBossGo', False), ids_of("TVAQuizLab.go('bossintro',{w:'w05'})", '#btnBossGo', True)
    chk(set(z) <= set(a), 'Prova Suprema: nessun controllo perso (%s)' % sorted(set(z) - set(a))[:5])
    c, p, errs = sess(b, (390, 844))
    for m in ['sfida', 'categoria', 'allenamento', 'cpu', 'ascesa']:
        go(p, "TVAQuizLab.go('setup',{mode:'%s'})" % m)
        r = p.evaluate("(function(){var t=document.querySelector('.tabs').getBoundingClientRect(),s=document.getElementById('qvStartBar').getBoundingClientRect(),g=document.getElementById('btnStart').getBoundingClientRect();return {secs:document.querySelectorAll('.qv-setup-sec>.qv-fs').length,hero:!!document.querySelector('.qv-modehero .qv-mode-ic'),sum:document.getElementById('qvSummary').textContent.length,inview:g.top>=0&&g.bottom<=t.top+1,cap:!!document.getElementById('qvCap')}})()")
        chk(r['secs'] >= 2 and r['hero'] and r['sum'] > 3 and r['inview'] and r['cap'], 'configurazione %s: sezioni, identità, riepilogo, capienza e Inizia visibile sopra la barra: %s' % (m, r))
    go(p, "TVAQuizLab.go('setup',{mode:'categoria'})"); t = p.evaluate("Array.from(document.querySelectorAll('.qv-fs-t .qv-fs-n,.qv-adv .qv-fs-n')).map(function(e){return e.textContent})")
    chk(t == ['Impostazioni essenziali', 'Durata e difficoltà', 'Timer', 'Protezione spoiler', 'Formati e tipologie', 'Opzioni avanzate'], 'sezioni della configurazione nell\'ordine richiesto: %s' % t)
    p.click('#sd-2'); p.wait_for_timeout(200); chk('Intermedia' in p.evaluate("document.getElementById('qvSummary').textContent"), 'il riepilogo riflette la selezione attiva')
    chk(p.evaluate("!document.getElementById('qvAdvanced').open"), 'opzioni avanzate chiuse per impostazione')
    p.click('#btnStart'); p.wait_for_timeout(500); chk(p.evaluate("document.getElementById('app').getAttribute('data-screen')") == 'play', 'Inizia avvia la partita')
    r = p.evaluate("(function(){var h=document.getElementById('qvHud');return !!h&&!!h.querySelector('#prog')&&!!h.querySelector('#pts')&&!!h.querySelector('#btnPause')&&!!h.querySelector('.qv-catchip')})()"); chk(r, 'domanda: HUD con avanzamento, punti, pausa, categoria/difficoltà')
    chk(p.evaluate("!!document.querySelector('#lifes.qv-helps .qv-helps-l')"), 'domanda: aiuti raggruppati')
    p.evaluate("(function(){var b=document.querySelector('#area .opt');if(b)b.click()})()"); p.wait_for_timeout(500); chk(p.evaluate("!!document.querySelector('#fbBox .card.fb')") and p.evaluate("!!document.getElementById('btnNext')"), 'domanda: feedback e Prossima dopo la risposta')
    p.evaluate("""(function(){var E=TVAQuizLab.E,g=E.resume(),k=0;while(g&&!g.done&&k++<40){var q=E.nextQuestion(g);if(!q)break;E.answer(g,{choice:0,order:[],skipped:true});E.advance(g);}if(g&&!g.result)E.finish(g);TVAQuizLab.go('result',{g:g});})()"""); p.wait_for_timeout(700)
    r = p.evaluate("(function(){return {hero:!!document.querySelector('#qvResHero #score'),tiles:!!document.getElementById('statTiles'),act:!!document.querySelector('#qvActions #btnRetry'),order:Array.from(document.querySelectorAll('main.qv-res > *')).map(function(e){return e.className.split(' ')[0]||e.id})}})()")
    chk(r['hero'] and r['tiles'] and r['act'], 'risultati: punteggio in evidenza, prestazioni, azioni: %s' % r)
    go(p, "TVAQuizLab.go('bossintro',{w:'w05'})")
    r = p.evaluate("(function(){var g=document.getElementById('btnBossGo').getBoundingClientRect();return {rec:!!document.getElementById('qvTrialRec'),med:document.querySelectorAll('.qv-medal').length,leg:!!document.getElementById('qvLegend'),av:!!document.getElementById('qvAvail'),acts:document.querySelectorAll('.qv-acts li').length,rules:!document.getElementById('qvTrialRules').open&&document.querySelectorAll('#qvTrialRules li').length>3,go:g.bottom<=innerHeight+1&&g.top>=0}})()")
    chk(all([r['rec'], r['med'] == 3, r['leg'], r['av'], r['acts'] == 3, r['rules'], r['go']]), 'Prova Suprema: identità, 3 Atti, record, medaglie, Leggenda, disponibilità, regolamento consultabile, Inizia visibile: %s' % r)
    go(p, "TVAQuizLab.go('carriera',{sec:'trofei'})")
    r = p.evaluate("(function(){var T=tvaQuizTrophies,ms=new Set(T.IDS.map(T.motif));var el=Array.from(document.querySelectorAll('#carTrofei .car-tr'));var st={};el.forEach(function(e){st[e.getAttribute('data-st')]=(st[e.getAttribute('data-st')]||0)+1});return {ids:T.IDS.length,distinct:ms.size,cards:el.length,st:st,lab:el.every(function(e){return (e.getAttribute('aria-label')||'').length>10}),ids2:el.map(function(e){return e.getAttribute('data-id')}).filter(function(i){return T.IDS.indexOf(i)<0}).length}})()")
    chk(r['ids'] == 60 and r['distinct'] == 60 and r['cards'] == 60 and r['ids2'] == 0 and r['lab'] and sum(r['st'].values()) == 60, '60 trofei con composizioni individuali distinte, stati e etichette: %s' % r)
    ids = p.evaluate("Array.from(document.querySelectorAll('#carTrofei .car-tr')).map(function(e){return e.getAttribute('data-id')})"); ref = p.evaluate("tvaCarriera.TROPHIES.map(function(t){return t.id})")
    chk(sorted(ids) == sorted(ref), 'ID dei 60 trofei invariati rispetto al motore Carriera')
    gr = p.evaluate("Array.from(document.querySelectorAll('#carTrofei .car-tr')).every(function(e){var t=tvaCarriera.TROPHIES.filter(function(x){return x.id===e.getAttribute('data-id')})[0];return e.querySelector('svg').classList.contains('qv-tr-'+t.g)})"); chk(gr, 'cornice del gruppo corretta per ciascun trofeo (grammatica comune)')
    p.click('#qvTrFilter [data-sec=on]'); p.wait_for_timeout(200); r = p.evaluate("Array.from(document.querySelectorAll('#carTrofei .car-tr')).filter(function(e){return !e.hidden}).every(function(e){return e.getAttribute('data-st')==='on'})"); chk(r, 'filtro «Ottenuti» mostra solo trofei ottenuti')
    go(p, "TVAQuizLab.go('carriera',{sec:'maestria'})"); chk(p.evaluate("document.querySelectorAll('#carMaestria .qv-mcard').length") == 8, 'Maestria: 8 categorie come schede con anello')
    go(p, "TVAQuizLab.go('carriera',{sec:'errori'})"); chk(p.evaluate("!!document.getElementById('btnCarReview') && document.querySelectorAll('#carErrori .qv-tile').length==2"), 'Registro errori: numeri in evidenza e ripasso')
    chk(not errs, 'nessun errore JS (Final Polish iPhone): %s' % errs); c.close()
    for sch in ('light', 'dark'):
        c, p, errs = sess(b, (390, 844), sch); p.evaluate("(function(){var E=TVAQuizLab.E;E.newGame({mode:'sfida',n:5});TVAQuizLab.go('play')})()"); p.wait_for_timeout(500)
        p.evaluate("""(function(){var E=TVAQuizLab.E,g=E.resume(),k=0;while(g&&!g.done&&k++<40){var q=E.nextQuestion(g);if(!q)break;E.answer(g,{choice:q.ans,order:q.key,value:q.val,map:q.key,slot:q.key});E.advance(g);}if(g&&!g.result)E.finish(g);TVAQuizLab.go('result',{g:g});})()"""); p.wait_for_timeout(3000)
        lo = p.evaluate(LUM); chk(not lo, 'contrasto risultati %s: %s' % (sch, lo[:4])); o2 = p.evaluate(OVER); chk(o2 <= 0, 'overflow risultati %s: %s' % (sch, o2)); c.close()
    c, p, errs = sess(b, (1180, 820))
    go(p, "TVAQuizLab.go('setup',{mode:'categoria'})"); r = p.evaluate("(function(){var s=document.getElementById('qvStartBar').getBoundingClientRect(),f=document.querySelector('.qv-setup-sec').getBoundingClientRect();return s.left>f.right-1})()"); chk(r, 'iPad: riepilogo e Inizia in colonna dedicata accanto alle sezioni')
    go(p, "TVAQuizLab.go('carriera',{sec:'trofei'})"); r = p.evaluate("(function(){var h=document.getElementById('carHero').getBoundingClientRect(),t=document.getElementById('carTrofei').getBoundingClientRect();return h.width>0&&t.left>h.right-1})()"); chk(r, 'iPad: Grado a sinistra, Sala dei trofei a destra')
    go(p, "TVAQuizLab.go('bossintro',{w:'w05'})"); r = p.evaluate("(function(){var h=document.querySelector('.qv-trial-hero').getBoundingClientRect(),s=document.querySelector('.qv-trial-side').getBoundingClientRect();return s.left>h.right-1})()"); chk(r, 'iPad: Prova Suprema su due pannelli')
    p.evaluate("(function(){var E=TVAQuizLab.E;E.newGame({mode:'sfida',n:5});TVAQuizLab.go('play')})()"); p.wait_for_timeout(500); r = p.evaluate("(function(){var q=document.getElementById('qcard').getBoundingClientRect(),a=document.getElementById('area').getBoundingClientRect();return a.left>q.right-1})()"); chk(r, 'iPad orizzontale: domanda e risposte affiancate')
    chk(not errs, 'nessun errore JS (Final Polish iPad): %s' % errs); c.close(); b.close()
# 6 nuclei protetti non modificati
r = subprocess.run(['git', 'diff', '--quiet', 'HEAD', '--', 'quiz2/core.js', 'missioni2/core.js', 'quiz2/data', 'tessera2'], cwd=ROOT)
chk(r.returncode == 0, 'nuclei protetti (quiz2/core.js, missioni2/core.js, catalogo Q2, Tessera) invariati')
print('Q7 UI: %d ok, %d fail' % (ok, fail)); sys.exit(1 if fail else 0)
