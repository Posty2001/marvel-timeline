#!/usr/bin/env python3
"""Q7 Final Device Polish — catture del Quiz (Chromium EMULATO, non Safari/iPad reali) su profili SINTETICI. Solo lettura: non modifica l'app.
Per ogni schermata interessata: viewport reale (per controllare gli elementi fissi) e, su iPhone, pagina intera.
Uso: python3 tools/q7dp_capture.py <cartella_uscita> [--schemes dark,light] [--vps iphone320,iphone375,iphone390,iphone430,ipad_vert,ipad_orizz]   (eseguibile anche da un worktree di una build precedente per il «prima»)"""
import os, sys, json, io
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); base = os.path.dirname(URL)
def opt(n, d):
    return sys.argv[sys.argv.index(n) + 1].split(',') if n in sys.argv else d
SCHEMES = opt('--schemes', ['dark', 'light']); VSEL = opt('--vps', None)
T0 = 1760000000000
def prof():
    lv = {}
    for i, w in enumerate(['mcu', 'spi', 'xmn', 'ser']):
        for k in range(1, 7): lv['%s-L%d' % (w, k)] = {'stars': 3 if k < 4 else 2, 'best': 280, 'plays': 2, 'first': T0 + i * 86400000 + k}
    return {'v': 1, 'created': T0, 'stats': {'games': 42, 'wins': 27, 'answered': 640, 'correct': 470, 'points': 9800, 'bestCombo': 18, 'byCat': {'mcu': {'a': 220, 'c': 170}, 'fumetti': {'a': 60, 'c': 38}, 'spider': {'a': 120, 'c': 90}, 'xmen': {'a': 90, 'c': 66}}, 'byDiff': {'1': {'a': 120, 'c': 110}, '2': {'a': 240, 'c': 190}, '3': {'a': 220, 'c': 140}, '4': {'a': 60, 'c': 30}}, 'byT': {'mc': {'a': 500, 'c': 370}, 'tf': {'a': 90, 'c': 70}}, 'bestByMode': {'sfida': {'pts': 240, 'ok': 9, 'n': 10}}, 'hist': []}, 'campaign': {'levels': lv, 'bosses': {}}}
G = "TVAQuizLab.go"
SC = [('01_hub', G + "('home')", '#btnWheel'),
      ('03_setup_sfida', G + "('setup',{mode:'sfida'})", '#btnStart'), ('04_setup_ruota', G + "('setup',{mode:'ruota'})", '#btnStart'),
      ('05_setup_allenamento', G + "('setup',{mode:'allenamento'})", '#btnStart'), ('06_setup_categoria', G + "('setup',{mode:'categoria'})", '#btnStart'),
      ('07_setup_ascesa', G + "('setup',{mode:'ascesa'})", '#btnStart'), ('09_setup_duello_cpu', G + "('setup',{mode:'cpu'})", '#btnStart'),
      ('13_prova_suprema', G + "('bossintro',{w:'w05'})", '#btnBossGo'), ('13b_prova_giudizio', G + "('bossintro',{w:'w09'})", 'main'),
      ('02_campagna', G + "('camp')", '.wcard'), ('02b_mondo_w01', G + "('world',{w:'w01'})", '.node'), ('02c_mondo_w06', G + "('world',{w:'w06'})", '.node'), ('02d_mondo_w09', G + "('world',{w:'w09'})", '.node'), ('14_statistiche', G + "('stats')", '.stat-s'), ('15_carriera_grado', G + "('carriera',{sec:'grado'})", '#carHero'), ('15b_maestria', G + "('carriera',{sec:'maestria'})", '#carMaestria'),
      ('15c_trofei', G + "('carriera',{sec:'trofei'})", '#carTrofei'), ('15d_registro_errori', G + "('carriera',{sec:'errori'})", '#carErrori'),
      ('15e_statistiche_carriera', G + "('carriera',{sec:'stat'})", '#carStats'), ('16_collezione', G + "('coll')", '.ach'),
      ('17_impostazioni', G + "('settings')", 'main'), ('17b_regole', G + "('rules')", '.card')]
PLAY = """(function(){var E=TVAQuizLab.E;E.newGame({mode:'sfida',n:5});TVAQuizLab.go('play');})()"""
ANS = """(function(){var b=document.querySelector('#area .opt');if(b)b.click();})()"""
RES = """(function(){var E=TVAQuizLab.E,g=E.resume(),k=0;while(g&&!g.done&&k++<12){var q=E.nextQuestion(g);if(!q)break;var m=(q.opts&&q.opts.length)||4;E.answer(g,k%4?{choice:q.ans,order:q.key,value:q.val,map:q.key,slot:q.key}:{choice:(q.ans+1)%m,order:[],skipped:true});E.advance(g);}if(g&&!g.result)E.finish(g);TVAQuizLab.go('result',{g:g});})()"""
VPS_ALL = {'iphone320': (320, 640), 'iphone375': (375, 812), 'iphone390': (390, 844), 'iphone430': (430, 932), 'ipad_vert': (820, 1180), 'ipad_orizz': (1180, 820)}
VPS = {k: v for k, v in VPS_ALL.items() if not VSEL or k in VSEL}
def save(p, name, full=False):
    im = Image.open(io.BytesIO(p.screenshot(full_page=full))).convert('RGB'); im.save('%s/%s.jpg' % (OUT, name), quality=72)
def sess(b, vp, scheme, prof_js=True):
    c = b.new_context(bypass_csp=True, viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=1, color_scheme=scheme, reduced_motion='reduce')
    c.add_init_script("localStorage.setItem('tva-quiz-theme','%s')" % scheme)   # dal q7dp il primo avvio è SEMPRE scuro: il tema chiaro va scelto esplicitamente
    if prof_js: c.add_init_script("if(!localStorage.getItem('__s')){localStorage.setItem('tvaquiz-lab-v1',%s);localStorage.setItem('__s','1');}" % json.dumps(json.dumps(prof())))
    p = c.new_page(); p.goto(base + '/quiz/index.html'); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready && window.TVACarr", timeout=40000); p.wait_for_timeout(1500); return c, p
n = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for scheme in SCHEMES:
        for vn, vp in VPS.items():
            c, p = sess(b, vp, scheme)
            for name, js, sel in SC:
                try:
                    p.evaluate(js); p.wait_for_selector(sel, timeout=15000); p.wait_for_timeout(450)
                    save(p, '%s__%s__%s' % (scheme, vn, name)); n += 1
                    if vn.startswith('iphone') or name == '15c_trofei': save(p, '%s__%s__%s__pagina' % (scheme, vn, name), True); n += 1
                except Exception as e: print('SKIP', scheme, vn, name, str(e)[:100])
            try:
                p.evaluate(PLAY); p.wait_for_selector('#qcard', timeout=8000); p.wait_for_timeout(400); save(p, '%s__%s__18_domanda' % (scheme, vn)); n += 1
                p.evaluate(ANS); p.wait_for_timeout(500); save(p, '%s__%s__18b_risposta' % (scheme, vn)); n += 1
                p.click('#btnPause'); p.wait_for_timeout(300); save(p, '%s__%s__18c_pausa' % (scheme, vn)); n += 1; p.keyboard.press('Escape')
                p.evaluate(RES); p.wait_for_timeout(2600); save(p, '%s__%s__19_risultati' % (scheme, vn)); n += 1
                if vn.startswith('iphone'): save(p, '%s__%s__19_risultati__pagina' % (scheme, vn), True); n += 1
            except Exception as e: print('SKIP play', scheme, vn, str(e)[:120])
            c.close()
        # stati vuoti (profilo nuovo): Carriera, trofei, errori, Prova con Leggenda bloccata
        c, p = sess(b, VPS.get('iphone390') or list(VPS.values())[0], scheme, prof_js=False)
        for name, js, sel in [('20_vuoto_trofei', G + "('carriera',{sec:'trofei'})", '#carTrofei'), ('20b_vuoto_errori', G + "('carriera',{sec:'errori'})", '#carErrori'), ('20c_vuoto_maestria', G + "('carriera',{sec:'maestria'})", '#carMaestria')]:
            try: p.evaluate(js); p.wait_for_selector(sel, timeout=15000); p.wait_for_timeout(400); save(p, '%s__iphone390__%s' % (scheme, name)); n += 1
            except Exception as e: print('SKIP', name, str(e)[:100])
        c.close()
    b.close()
print('catturate', n)
