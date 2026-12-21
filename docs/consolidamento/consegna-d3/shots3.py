#!/usr/bin/env python3
"""Catture mirate rev.3 (Chromium emulato). Poche, intenzionali."""
import os, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); HT = os.path.join(HERE, 'html'); SH = os.path.join(HERE, 'shots')
F = {'iphone': (390, 844, True, 3400), 'ipad-v': (820, 1180, False, 2600), 'ipad-o': (1180, 820, False, 1700), 'desktop': (1440, 900, False, 2200), 'wide': (2560, 1440, False, 1700)}
PLAN = [(s, 'desktop', 'dark') for s in ('01_home', '02_osservatorio', '02b_osservatorio_schermo_intero', '03_dossier', '04_nexus', '05_classificazioni', '06_asset')]
PLAN += [(s, 'iphone', 'dark') for s in ('01_home', '02_osservatorio', '03_dossier', '04_nexus', '05_classificazioni', '06_asset')]
PLAN += [(s, 'desktop', 'light') for s in ('01_home', '02_osservatorio', '03_dossier', '04_nexus')] + [(s, 'iphone', 'light') for s in ('01_home', '03_dossier')]
PLAN += [('02_osservatorio', 'ipad-v', 'dark'), ('03_dossier', 'ipad-o', 'dark'), ('01_home', 'wide', 'dark'), ('04_nexus', 'wide', 'dark')]
rep = {'overflow': [], 'n': 0}
with sync_playwright() as p:
    b = p.chromium.launch()
    for s, fn, th in PLAN:
        w, h, mob, cap = F[fn]; c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob)
        pg = c.new_page(); pg.goto('file://' + os.path.join(HT, s + '.html')); pg.wait_for_timeout(250)
        pg.evaluate("(t)=>{document.documentElement.classList.add('shot');document.documentElement.dataset.theme=t;document.documentElement.dataset.anim='off'}", th); pg.wait_for_timeout(700)
        ov = pg.evaluate("()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,h:document.documentElement.scrollHeight})")
        if ov['sw'] > ov['iw'] + 1: rep['overflow'].append((s, fn, th, ov['sw'], ov['iw']))
        name = '%s_%s_%s.webp' % (s, fn, th)
        if ov['h'] <= cap: pg.screenshot(path=os.path.join(SH, name), full_page=True)
        else: pg.screenshot(path=os.path.join(SH, name), clip={'x': 0, 'y': 0, 'width': w, 'height': cap}, full_page=True)
        rep['n'] += 1; c.close()
    b.close()
json.dump(rep, open(os.path.join(HERE, 'shots_report.json'), 'w'), indent=1)
print('shots', rep['n'], 'overflow', rep['overflow'])
