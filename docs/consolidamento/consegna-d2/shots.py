#!/usr/bin/env python3
"""Cattura PNG delle anteprime (Chromium emulato). Uso: python3 shots.py [--quick] [screen_prefix ...]"""
import os, sys, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); HT = os.path.join(HERE, 'html'); SH = os.path.join(HERE, 'shots')
FMT = {'iphone': (390, 844, True, 3200), 'ipad-v': (820, 1180, False, 2600), 'ipad-o': (1180, 820, False, 1700), 'desktop': (1440, 900, False, 2000), 'wide': (2560, 1440, False, 1700)}
args = [a for a in sys.argv[1:] if not a.startswith('--')]; quick = '--quick' in sys.argv
files = sorted(f for f in os.listdir(HT) if f.endswith('.html') and (not args or any(f.startswith(a) for a in args)))
MAIN = ('01', '02', '03', '04', '05')
rep = {'overflow': [], 'n': 0}
with sync_playwright() as p:
    b = p.chromium.launch()
    for f in files:
        key = f[:2]
        for fn, (w, h, mob, cap) in FMT.items():
            for d in (['A', 'B'] if True else ['A']):
                for th in ('dark', 'light'):
                    if quick and not (fn in ('desktop', 'iphone') and th == 'dark'): continue
                    if th == 'light' and fn not in ('iphone', 'desktop') : continue
                    if fn in ('ipad-v', 'ipad-o', 'wide') and key not in MAIN + ('11',) and th == 'light': continue
                    c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, device_scale_factor=1)
                    pg = c.new_page(); pg.goto('file://' + os.path.join(HT, f)); pg.wait_for_timeout(250)
                    pg.evaluate("(a)=>{document.documentElement.classList.add('shot');document.documentElement.dataset.dir=a[0];document.documentElement.dataset.theme=a[1];document.documentElement.dataset.anim='off'}", [d, th]); pg.wait_for_timeout(900)
                    ov = pg.evaluate("()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,h:document.documentElement.scrollHeight})")
                    if ov['sw'] > ov['iw'] + 1: rep['overflow'].append((f, fn, d, th, ov['sw'], ov['iw']))
                    name = '%s_%s_%s_%s.png' % (f[:-5], d, fn, th)
                    pg.screenshot(path=os.path.join(SH, name), full_page=True, clip=None) if ov['h'] <= cap else pg.screenshot(path=os.path.join(SH, name), clip={'x': 0, 'y': 0, 'width': w, 'height': cap}, full_page=True)
                    rep['n'] += 1; c.close()
    b.close()
json.dump(rep, open(os.path.join(HERE, 'shots_report.json'), 'w'), indent=1)
print('shots', rep['n'], 'overflow', len(rep['overflow'])); [print(' OVF', o) for o in rep['overflow'][:20]]
