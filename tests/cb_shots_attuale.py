#!/usr/bin/env python3
"""Consegna B: screenshot dello STATO ATTUALE (Home reale, TVA Arcade, TVA Rankings) nei 4 formati. Chromium emulato. Uso: python3 tests/cb_shots_attuale.py --out DIR"""
import os, sys, argparse, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from t2_common import URL
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--out', default='/tmp/cb/attuale'); a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
base = os.path.dirname(URL)
FM = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for k, (w, h) in FM.items():
        c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); p = c.new_page()
        p.goto(base + '/index.html'); p.wait_for_timeout(2200)
        p.click('#journeyStartBtn'); p.wait_for_timeout(2000)
        p.screenshot(path=f'{a.out}/onboarding2_{k}.png')
        p.get_by_text('Inizia la timeline').click(); p.wait_for_timeout(2500)
        p.screenshot(path=f'{a.out}/home_{k}.png'); p.screenshot(path=f'{a.out}/home_full_{k}.png', full_page=True)
        try:
            p.click('#hhPlayRank'); p.wait_for_timeout(2000); p.screenshot(path=f'{a.out}/rankings_{k}.png')
        except Exception as e: print('rank', k, e)
        pa = c.new_page(); pa.goto(base + '/arcade/'); pa.wait_for_timeout(2500); pa.screenshot(path=f'{a.out}/arcade_{k}.png')
        c.close()
    b.close()
print('ok')
