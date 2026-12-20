#!/usr/bin/env python3
"""Catture prima/dopo dello STESSO stato (stessi dati sintetici, viewport, tema, sezione e posizione di scorrimento) per Friends (Insieme, Rankings/Affinità, Match).
Si lancia due volte: --root <worktree della build precedente> --label prima  /  --root <repo corrente> --label dopo. Chromium EMULATO (non Safari/iPad reali), SDK Firebase FINTO.
Uso: python3 tools/cc_c5_shots.py --root /percorso --label prima|dopo --out /tmp/c5 [--vp iphone,ipadv,ipadh,desk,wide] [--themes dark,light,auto]"""
import os, sys, json, time, argparse
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--label', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--vp', default='iphone,ipadv,ipadh,desk,wide'); ap.add_argument('--themes', default='dark,light,auto'); ap.add_argument('--sec', default='insieme,rankings,match'); a = ap.parse_args()
ROOT = os.path.abspath(a.root); sys.path.insert(0, os.path.join(ROOT, 'tests')); sys.argv = ['x']
VPS = {'iphone': (390, 844), 'ipadv': (820, 1180), 'ipadh': (1180, 820), 'desk': (1440, 900), 'wide': (2560, 1440)}
f = os.path.join(ROOT, 'tests', 'f3_ui_test.py'); src = open(f, encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]; g = {'__file__': f, '__name__': 'x'}; exec(src, g)
seed, DB, PID, user, sync_playwright = g['seed'], g['DB'], g['PID'], g['user'], g['sync_playwright']
E = 'EPOCHAAA1'
def build():
    seed(24); P = DB['pairs'][PID]; P['meta']['ep'] = E; P['eps'] = {E: True}; t = 1790000000000
    P['c'] = {E: {'chat': P.pop('chat'), 'cnt': P.pop('cnt')}}; C = P['c'][E]
    C['pm'] = {'001': {'alice': {'v': 's', 'ts': t}, 'bob': {'v': 's', 'ts': t}}, '003': {'alice': {'v': 's', 'ts': t}}, '010': {'alice': {'v': 's', 'ts': t}, 'bob': {'v': 's', 'ts': t}}, '020': {'bob': {'v': 's', 'ts': t}}}
    C['pmi'] = {'alice': {'001': True, '003': True, '010': True}, 'bob': {'001': True, '010': True, '020': True}}
    top = lambda title, items: {'t': title, 'k': 'top', 'p': '', 'it': '|'.join(items)}
    C['rk'] = {'alice': {'r1': top('Eroi preferiti', ['n:Thor', 'n:Hulk', 'n:Loki', 'n:Wanda', 'n:Vision', 'n:Ant-Man']), 'r2': top('Film da rivedere', ['n:Iron Man', 'n:Avengers', 'n:Thor'])},
               'bob': {'r1': top('Eroi preferiti', ['n:Loki', 'n:Thor', 'n:Wanda', 'n:Groot', 'n:Rocket', 'n:Vision']), 'r2': top('Film da rivedere', ['n:Black Panther', 'n:Avengers', 'n:Doctor Strange'])}}
os.makedirs(a.out, exist_ok=True); n = 0; TEMI = {}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for th in a.themes.split(','):
        for vk in a.vp.split(','):
            w, h_ = VPS[vk]; build(); errs = []
            ca, A = user(b, 'alice', (w, h_), errs, 'light' if th in ('light', 'auto') else 'dark')   # «auto» = preferenza di sistema chiara
            A.evaluate("t=>{try{localStorage.setItem('tva-ds-theme',t)}catch(e){} if(window.tvaDS&&tvaDS.theme)tvaDS.theme.set(t);}", th); A.wait_for_timeout(500)
            A.evaluate("()=>{try{tvaF3.close()}catch(e){}}"); A.wait_for_timeout(400); A.evaluate("()=>tvaF3.open()"); A.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); A.wait_for_timeout(1200)   # Friends legge il tema all'apertura: si riapre dopo averlo cambiato
            bg = A.evaluate("()=>{var c=getComputedStyle(document.getElementById('f3Root')).backgroundColor.match(/[0-9.]+/g).map(Number);return {data_t:document.getElementById('f3Root').getAttribute('data-t'),lum:Math.round((c[0]*299+c[1]*587+c[2]*114)/1000)}}")
            TEMI[vk + '/' + th] = bg
            for sc, name, sel in (('insieme', 'insieme', '[data-dash="affinita"]'), ('rankings', 'rankings', '#acaff'), ('attivita', 'match', '.acm')):
                if name not in a.sec.split(','): continue
                try:
                    A.click('#f3Root [data-sc="%s"]' % sc, timeout=8000)
                except Exception:
                    A.evaluate("(s)=>{var e=document.querySelector('#f3Root [data-sc=\"'+s+'\"]');if(e)e.click()}", sc)
                A.wait_for_timeout(1500); A.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important;caret-color:transparent!important}'); A.wait_for_timeout(900)   # stesse condizioni in prima e dopo: niente animazioni né transizioni in corso
                if sc == 'attivita':
                    A.evaluate("()=>{var b=[].find.call(document.querySelectorAll('#f3Root button,#f3Root [role=tab]'),e=>/^Match/i.test(e.textContent.trim()));if(b)b.click()}"); A.wait_for_timeout(900)
                for pos in ('alto', 'sezione'):
                    A.evaluate("([s,p])=>{var r=document.querySelector('#f3Root'),els=[r].concat([].slice.call(r.querySelectorAll('*')).filter(e=>e.scrollHeight>e.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)));els.forEach(e=>{e.scrollTop=0});window.scrollTo(0,0);"
                               "if(p==='sezione'){var t=document.querySelector('#f3Root '+s);if(t)t.scrollIntoView({block:'start'})}}", [sel, pos]); A.wait_for_timeout(900)
                    A.screenshot(path=os.path.join(a.out, '%s__%s__%s__%s__%s.png' % (name, vk, th, pos, a.label))); n += 1
            ca.close()
    b.close()
json.dump(TEMI, open(os.path.join(a.out, 'temi_%s.json' % a.label), 'w'), indent=1); print('catture %d in %s' % (n, a.out)); print(json.dumps(TEMI))
