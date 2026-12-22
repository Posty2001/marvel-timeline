#!/usr/bin/env python3
"""Q7 — cattura delle schermate ATTUALI del Quiz (Chromium EMULATO, non Safari/iPad reali) su profilo SINTETICO. Solo lettura: non modifica l'app.
Uso: python3 tools/q7_capture.py [cartella_uscita]"""
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else 'docs/quiz2/q7/attuale'
os.makedirs(OUT, exist_ok=True); base = os.path.dirname(URL)
T0 = 1760000000000
def prof():
    lv = {}
    for i, w in enumerate(['mcu', 'spi', 'xmn', 'ser']):
        for k in range(1, 7): lv['%s-L%d' % (w, k)] = {'stars': 3 if k < 4 else 2, 'best': 280, 'plays': 2, 'first': T0 + i * 86400000 + k}
    return {'v': 1, 'created': T0, 'stats': {'games': 42, 'wins': 27, 'answered': 640, 'correct': 470, 'points': 9800, 'bestCombo': 18, 'byCat': {'mcu': {'a': 220, 'c': 170}, 'fumetti': {'a': 60, 'c': 38}, 'spider': {'a': 120, 'c': 90}, 'xmen': {'a': 90, 'c': 66}}, 'byDiff': {'1': {'a': 120, 'c': 110}, '2': {'a': 240, 'c': 190}, '3': {'a': 220, 'c': 140}, '4': {'a': 60, 'c': 30}}, 'byT': {'mc': {'a': 500, 'c': 370}, 'tf': {'a': 90, 'c': 70}}, 'bestByMode': {'sfida': {'pts': 240, 'ok': 9, 'n': 10}}, 'hist': []}, 'campaign': {'levels': lv, 'bosses': {}}}
SC = [  # (nome, javascript di navigazione, selettore da attendere)
 ('01_hub', "TVAQuizLab.go('home')", '#btnWheel'), ('02_categorie', "TVAQuizLab.go('cats')", '.cat'),
 ('03_setup_sfida', "TVAQuizLab.go('setup',{mode:'sfida'})", '#btnStart'), ('04_setup_ruota', "TVAQuizLab.go('setup',{mode:'ruota'})", '#btnStart'),
 ('05_setup_allenamento', "TVAQuizLab.go('setup',{mode:'allenamento'})", '#btnStart'), ('06_setup_rapida', "TVAQuizLab.go('setup',{mode:'rapida'})", '#btnStart'),
 ('07_setup_ascesa', "TVAQuizLab.go('setup',{mode:'ascesa'})", '#btnStart'), ('08_setup_sopravvivenza', "TVAQuizLab.go('setup',{mode:'sopravvivenza'})", '#btnStart'),
 ('09_setup_duello_cpu', "TVAQuizLab.go('setup',{mode:'cpu'})", '#btnStart'),
 ('10_campagna', "TVAQuizLab.go('camp')", '#btnCamp,.card,main'), ('11_mondo_mcu', "TVAQuizLab.go('world',{w:'w01'})", '#map'), ('12_mondo_x', "TVAQuizLab.go('world',{w:'w03'})", '#map'),
 ('13_prova_suprema_intro', "TVAQuizLab.go('bossintro',{w:'w05'})", '#btnBossGo'),
 ('14_statistiche', "TVAQuizLab.go('stats')", '#btnCarriera'), ('15_carriera', "TVAQuizLab.go('stats')", '#btnCarriera'),
 ('16_collezione', "TVAQuizLab.go('coll')", '.ach'), ('17_regole', "TVAQuizLab.go('rules')", '.card')]
PLAY = """(function(){var E=TVAQuizLab.E,g=E.newGame({mode:'sfida',n:5}); function sol(q,good){ if(q.t==='ord') return {order:good?q.key:q.key.slice().reverse()}; if(q.t==='num') return {value:good?q.val:q.val+9999}; if(q.t==='match') return {map:good?q.key:q.key.slice().reverse()}; if(q.t==='tl') return {slot:good?q.key:-1}; var m=(q.opts&&q.opts.length)||4; return {choice:good?q.ans:(q.ans+1)%m}; }
  window.__sol=sol; return !!g;})()"""
RES = """(function(){var E=TVAQuizLab.E,g=E.resume(),k=0; while(g&&!g.done&&k++<12){var q=E.nextQuestion(g); if(!q){break;} E.answer(g,window.__sol(q,k%4!==0)); E.advance(g);} if(g&&!g.result) E.finish(g); TVAQuizLab.go('result',{g:g}); return !!(g&&g.result);})()"""
VPS = {'iphone320': (320, 568), 'iphone375': (375, 812), 'iphone390': (390, 844), 'iphone430': (430, 932), 'ipad_vert': (820, 1180), 'ipad_orizz': (1180, 820), 'desktop': (1440, 900)}
MAIN = ['01_hub', '10_campagna', '11_mondo_mcu', '14_statistiche', '15_carriera', '16_collezione']
def sess(b, vp, reduced=False):
    c = b.new_context(bypass_csp=True, viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=1, reduced_motion='reduce' if reduced else 'no-preference', color_scheme=os.environ.get('QV_SCHEME', 'dark'))
    c.add_init_script("if(!localStorage.getItem('__s')){localStorage.setItem('tvaquiz-lab-v1',%s);localStorage.setItem('__s','1');}" % json.dumps(json.dumps(prof())))
    p = c.new_page(); p.goto(base + '/quiz/index.html'); p.wait_for_function("window.TVAQuizQ3 && window.TVAQuizQ3.state.ready && window.TVACarr", timeout=40000); p.wait_for_timeout(2500); return c, p
n = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for vn, vp in VPS.items():
        c, p = sess(b, vp)
        for name, js, sel in SC:
            if vn != 'iphone390' and name not in MAIN: continue
            try:
                p.evaluate(js); p.wait_for_selector(sel.split(',')[0] if ',' not in sel else sel, timeout=8000)
                if name == '15_carriera': p.click('#btnCarriera'); p.wait_for_selector('#carHero', timeout=15000)
                p.wait_for_timeout(350); p.screenshot(path='%s/%s__%s.png' % (OUT, vn, name), full_page=(vn == 'iphone390' and not os.environ.get('Q7_VP'))); n += 1
            except Exception as e: print('SKIP', vn, name, str(e)[:90])
        if vn in ('iphone390', 'ipad_vert', 'desktop'):
            try:
                p.evaluate("TVAQuizLab.go('setup',{mode:'sfida'})"); p.wait_for_selector('#btnStart'); p.evaluate(PLAY); p.evaluate("TVAQuizLab.go('play')"); p.wait_for_timeout(600)
                p.screenshot(path='%s/%s__18_domanda.png' % (OUT, vn)); n += 1
                p.evaluate(RES); p.wait_for_timeout(800); p.screenshot(path='%s/%s__19_risultati.png' % (OUT, vn), full_page=(vn == 'iphone390' and not os.environ.get('Q7_VP'))); n += 1
            except Exception as e: print('SKIP play/result', vn, str(e)[:120])
        c.close()
    # ruota in rotazione (stato animato) su iPhone 390
    c, p = sess(b, VPS['iphone390'])
    try:
        p.evaluate("TVAQuizLab.go('setup',{mode:'ruota'})"); p.wait_for_selector('#btnStart'); p.click('#btnStart'); p.wait_for_timeout(1500); p.screenshot(path=OUT + '/iphone390__20_ruota.png'); n += 1
    except Exception as e: print('SKIP ruota', str(e)[:120])
    c.close(); b.close()
print('catturate', n)
