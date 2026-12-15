#!/usr/bin/env python3
"""Consegna A: schermate di confronto prima/dopo dell'app reale (Home, Tessera, Atlante) su 4 formati. Chromium EMULATO, profilo sintetico, SW bloccato.
Uso: python3 tests/ca_shots.py --out /tmp/x"""
import os, sys, json, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import t2_common as H
from playwright.sync_api import sync_playwright
VP = {'iphone': (390, 844), 'ipad-v': (820, 1180), 'ipad-o': (1180, 820), 'desktop': (1440, 900)}
a = argparse.ArgumentParser(); a.add_argument('--out', required=True); o = a.parse_args(); os.makedirs(o.out, exist_ok=True)
with sync_playwright() as p:
    for k, (w, h) in VP.items():
        b = p.chromium.launch(); c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, service_workers='block')
        c.add_init_script('(' + H.SEED_JS + ')(' + json.dumps(H.PERS) + ')'); pg = c.new_page(); pg.goto(H.URL); pg.wait_for_timeout(2500)
        pg.screenshot(path=os.path.join(o.out, 'home_%s.png' % k)); b.close()
print('ok')
