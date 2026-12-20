#!/usr/bin/env python3
"""Harness per Agent Browser (CDP): avvia Chromium con l'app REALE e dati SINTETICI (SDK Firebase FINTO per Friends; profilo di prova per l'Atelier)
e resta in attesa (pompa gli eventi) mentre `agent-browser connect <porta>` esegue snapshot/screenshot/collaudo. Chromium EMULATO: non è Safari/iPad reale.
Uso: python3 tools/ab_harness.py --mode friends|atelier [--port 9333] [--theme dark|light|auto]   (terminare con kill)"""
import os, sys, json, argparse, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tests'))
ap = argparse.ArgumentParser(); ap.add_argument('--mode', required=True); ap.add_argument('--port', default='9333'); ap.add_argument('--theme', default='dark'); ap.add_argument('--w', type=int, default=1440); ap.add_argument('--h', type=int, default=900); a = ap.parse_args()
def friends():
    sys.argv = ['x']; f = os.path.join(ROOT, 'tests', 'f3_ui_test.py')
    src = open(f, encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]; g = {'__file__': f, '__name__': 'x'}; exec(src, g)
    seed, DB, PID, user, now = g['seed'], g['DB'], g['PID'], g['user'], time.time
    seed(24); P = DB['pairs'][PID]; P['meta']['ep'] = 'EPOCHAAA1'; P['eps'] = {'EPOCHAAA1': True}
    P['c'] = {'EPOCHAAA1': {'chat': P.pop('chat'), 'cnt': P.pop('cnt')}}
    t = int(now() * 1000)
    PM = {'001': {'alice': {'v': 's', 'ts': t - 9e8}, 'bob': {'v': 's', 'ts': t - 8e8}}, '003': {'alice': {'v': 's', 'ts': t - 7e8}}, '010': {'alice': {'v': 's', 'ts': t - 5e8}, 'bob': {'v': 's', 'ts': t - 4e8}}, '020': {'bob': {'v': 's', 'ts': t - 3e8}}}
    PMI = {'alice': {'001': True, '003': True, '010': True}, 'bob': {'001': True, '010': True, '020': True}}
    C = P['c']['EPOCHAAA1']; C['pm'] = PM; C['pmi'] = PMI
    C['col'] = {'colA': {'n': 'Multiverso', 'by': 'alice', 'ts': t - 1e8, 'it': {'001': True, '010': True, '003': True}}, 'colB': {'n': 'Da rivedere', 'by': 'bob', 'ts': t - 2e8, 'it': {'020': True, '010': True}}}
    with g['sync_playwright']() as pw:
        b = pw.chromium.launch(args=['--remote-debugging-port=' + a.port]); errs = []
        ca, A = user(b, 'alice', (a.w, a.h), errs, 'light' if a.theme == 'light' else 'dark')
        A.evaluate("t=>{try{localStorage.setItem('tva-ds-theme',t)}catch(e){} if(window.tvaDS&&tvaDS.theme)tvaDS.theme.set(t);}", a.theme); A.wait_for_timeout(800)
        print('PRONTO friends', a.port, flush=True)
        while True: A.wait_for_timeout(300)
def atelier():
    import t2_common as H; from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--remote-debugging-port=' + a.port]); c = b.new_context(viewport={'width': a.w, 'height': a.h}, color_scheme='light' if a.theme == 'light' else 'dark', service_workers='block')
        c.add_init_script('(' + H.SEED_JS + ')(' + json.dumps(H.PERS) + ')'); c.add_init_script("try{localStorage.setItem('tva-ds-theme','%s')}catch(e){}" % a.theme)
        pg = c.new_page(); pg.goto(H.URL); pg.wait_for_timeout(2200)
        pg.evaluate("()=>{try{journeyStarted.checked=true;journeyStarted.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){}}"); pg.wait_for_timeout(400)
        pg.evaluate("()=>document.getElementById('appTabTessera').click()"); pg.wait_for_timeout(2000); pg.evaluate("()=>tvaT2.loadAtlas(()=>tvaT2.refresh())"); pg.wait_for_timeout(1200)
        pg.evaluate("()=>tvaT2.go('atelier')"); pg.wait_for_timeout(700)
        print('PRONTO atelier', a.port, flush=True)
        while True: pg.wait_for_timeout(300)
{'friends': friends, 'atelier': atelier}[a.mode]()
