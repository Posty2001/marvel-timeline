#!/usr/bin/env python3
"""M5.2 — screenshot comparativi (Chromium EMULATO) di Missioni in scuro e chiaro su iPhone e iPad, profilo SINTETICO. Uso: python3 tests/m52_shots.py OUTDIR"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm51_ui_test.py')).read().rsplit("with sync_playwright() as pw:", 1)[0]
g = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm51_ui_test.py'), '__name__': 'x'}; exec(src, g)
P, ORDER, mk, entra = g['P'], g['ORDER'], g['mk'], g['entra']
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
T = 1796200000000
led = {'v': 1, 'ric': {'camp-spider-verse': {'xp': 150, 'd': '2026-12-02', 'ts': T, 'src': 'v2'}, 'sigillo-2026-12-02': {'xp': 0, 'd': '2026-12-02', 'ts': T, 'src': 'v2'}}, 'days': {}, 'weeks': {}, 'cons': {}, 'clock': {'last': 0, 'tz': 0},
       'ob': {'abcd1': {'t': 'titoli', 'p': {'n': 5}, 'b': 0, 'c': T, 'ts': T}, 'abcd2': {'t': 'dossier', 'p': {'n': 3}, 'b': 0, 'c': T, 'ts': T}, 'abcd3': {'t': 'universi', 'p': {'n': 2}, 'b': 0, 'c': T, 'ts': T}}}
seed = {P + 'missioni-v2': json.dumps(led), P + 'watched': json.dumps({i: True for i in ORDER[:14]})}
def sub(p, s): p.evaluate("(s)=>document.getElementById('cenSub-'+s).click()", s); p.wait_for_timeout(1000)
def scroll(p, sel): p.evaluate("(s)=>{const e=document.querySelector(s);if(e)e.scrollIntoView({block:'start'})}", sel); p.wait_for_timeout(450)
with g['sync_playwright']() as pw:
    for tag, W, H, mob in (('iphone', 390, 844, True), ('ipad', 820, 1180, False)):
        for modo in ('scuro', 'chiaro'):
            it = dict(seed); it['marvel-skin-v2-dark'] = '1' if modo == 'scuro' else '0'; it['marvel-ultimate-timeline-dark-mode'] = it['marvel-skin-v2-dark']
            b, c, p = mk(pw, it, (W, H), mob); entra(p)
            def sh(n): p.screenshot(path=os.path.join(OUT, '%s_%s_%s.png' % (tag, modo, n)))
            scroll(p, '#obRoot'); sh('1_obiettivi')
            scroll(p, '#dashMissioni'); sh('2_classiche')
            sub(p, 'camp'); scroll(p, '#cenHost-camp'); sh('3_campagne')
            sub(p, 'stag'); scroll(p, '#cenHost-stag'); sh('4_stagione')
            scroll(p, '.ar-root'); sh('5_archivio')
            sub(p, 'evo'); scroll(p, '#cenHost-evo'); sh('6_evoluzione')
            b.close()
print(sorted(os.listdir(OUT)))
