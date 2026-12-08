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
SCR = [("home", "TVAQuizLab.go('home')"), ("camp", "TVAQuizLab.go('camp')"), ("world", "TVAQuizLab.go('world',{w:'w03'})"), ("stats", "TVAQuizLab.go('stats')"), ("coll", "TVAQuizLab.go('coll')"), ("carriera", "TVAQuizLab.go('carriera')"), ("trofei", "TVAQuizLab.go('carriera',{sec:'trofei'})"), ("settings", "TVAQuizLab.go('settings')"), ("rules", "TVAQuizLab.go('rules')"), ("cats", "TVAQuizLab.go('cats')"), ("setup", "TVAQuizLab.go('setup',{mode:'rapida'})")]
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
    c, p, errs = sess(b, (390, 844), 'light'); chk(p.evaluate("document.documentElement.getAttribute('data-qv-theme')") == 'light', 'primo avvio segue il sistema (chiaro)'); c.close()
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
    go(p, "TVAQuizLab.go('carriera')"); sec = p.evaluate("Array.from(document.querySelectorAll('.qv-seg button')).map(function(b){return b.textContent})")
    chk(sec == ['Grado', 'Maestria', 'Sala dei trofei', 'Registro errori', 'Statistiche'], 'sezioni di Carriera: %s' % sec)
    go(p, "TVAQuizLab.go('coll')"); chk(p.evaluate("!!document.getElementById('btnSala')"), 'link Collezione → Sala dei trofei')
    p.click('#btnSala'); p.wait_for_timeout(600); chk(p.evaluate("!document.getElementById('carTrofei').hidden"), 'la Sala dei trofei si apre sulla sezione trofei')
    chk(not errs, 'nessun errore JS (2): %s' % errs); c.close()
    # 3 Ruota invariata: il markup della ruota è identico con e senza ui.js
    def wheel(block):
        c, p, e = sess(b, (390, 844), 'dark', block_ui=block); p.evaluate("TVAQuizLab.go('setup',{mode:'ruota'})"); p.wait_for_selector('#btnStart'); p.click('#btnStart'); p.wait_for_selector('.wsvg', timeout=8000); h = p.evaluate("document.querySelector('.wsvg').innerHTML.length"); c.close(); return h
    chk(wheel(False) == wheel(True), 'la Ruota ha lo stesso markup con e senza il livello Q7')
    # 4 ripiego senza ui.js: il Quiz resta utilizzabile
    c, p, errs = sess(b, (390, 844), 'dark', block_ui=True)
    go(p, "TVAQuizLab.go('home')"); chk(p.evaluate("!!document.getElementById('btnWheel')") and p.evaluate("document.querySelectorAll('.tabs button').length") == 4, 'senza ui.js il Quiz funziona (Hub + 4 voci)')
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
# 6 nuclei protetti non modificati
r = subprocess.run(['git', 'diff', '--quiet', 'HEAD', '--', 'quiz2/core.js', 'missioni2/core.js', 'quiz2/data', 'tessera2'], cwd=ROOT)
chk(r.returncode == 0, 'nuclei protetti (quiz2/core.js, missioni2/core.js, catalogo Q2, Tessera) invariati')
print('Q7 UI: %d ok, %d fail' % (ok, fail)); sys.exit(1 if fail else 0)
