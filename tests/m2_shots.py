#!/usr/bin/env python3
"""M2 — screenshot delle schermate principali (Chromium EMULATO). Uso: python3 tests/m2_shots.py <cartella> . Profilo SINTETICO."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'm2_ui_test.py')).read().split("with sync_playwright()")[0]
exec(compile(src, 'm2h', 'exec'))
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
info = ids_for(['041','042','043','044','045','046','047','048','049','050'], 4, d1 + d2 + d3)
W_ = SV1 + SV2 + SV3 + ['041','042','043','051']
with sync_playwright() as pw:
    for nome, vw in (('iphone', (390, 844)), ('ipad', (820, 1180)), ('ipadL', (1180, 820))):
        b, c, p = mk(pw, {P + 'watched': json.dumps({t: True for t in W_}), 'tva-atlante-v2': atl(d1 + d2 + d3 + info[:2])}, vw)
        p.evaluate("window.tvaM2.apri('camp')"); p.wait_for_timeout(900); p.screenshot(path=f'{OUT}/{nome}_1_elenco.png', full_page=False)
        p.evaluate("window.tvaCampUI.stato.camp='infinito';window.tvaCampUI.stato.cap=null"); p.evaluate("window.tvaM2.apri('camp')"); p.wait_for_timeout(900); p.screenshot(path=f'{OUT}/{nome}_2_dettaglio.png')
        p.evaluate("window.tvaCampUI.stato.cap=2"); p.evaluate("window.tvaM2.apri('camp')"); p.wait_for_timeout(900); p.screenshot(path=f'{OUT}/{nome}_3_capitolo.png')
        p.evaluate("window.tvaCampUI.stato.camp=null;window.tvaCampUI.stato.cap=null")
        p.evaluate("window.tvaCampUI.completamento({tipo:'campagna',camp:'infinito',xp:150})"); p.wait_for_timeout(1500); p.screenshot(path=f'{OUT}/{nome}_4_completamento_a.png'); p.wait_for_timeout(4500); p.screenshot(path=f'{OUT}/{nome}_4_completamento_b.png')
        print(nome, 'errori', p.errs[:2]); b.close()
