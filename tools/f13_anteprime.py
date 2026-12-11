#!/usr/bin/env python3
"""Anteprime F1.3: il nuovo Friends aperto dalla Home REALE (nessun elemento nascosto a mano: se il pannello fosse invisibile si vedrebbe la Home). Chromium emulato, rete Firebase simulata."""
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from t2_common import URL
from playwright.sync_api import sync_playwright
base = os.path.dirname(URL); out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'friends3', 'f13_anteprime')
FAKE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests', 'f1_ui_test.py')).read().split('FAKE = r"""')[1].split('"""')[0]
n = 0
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for vn, vp in (('iphone', (390, 844)), ('ipad-verticale', (820, 1180)), ('ipad-orizzontale', (1180, 820))):
        for scheme in ('dark', 'light'):
            c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, service_workers='block', color_scheme=scheme)
            c.add_init_script("localStorage.setItem('marvel-ultimate-timeline-friends3-nexus-v1',%s)" % json.dumps(json.dumps({'v': 1, 'theme': scheme})))
            p = c.new_page(); p.route('**/friends3/net.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
            p.goto(base + '/index.html'); p.wait_for_timeout(2200); p.click('#journeyStartBtn'); p.wait_for_timeout(2200)
            p.get_by_text('Inizia la timeline').click(); p.wait_for_timeout(2500)
            p.screenshot(path='%s/%s-%s-0-home.png' % (out, vn, scheme)); n += 1
            p.click('#appTabFriends'); p.wait_for_selector('#f3Root .app', timeout=12000); p.wait_for_timeout(1200)
            p.screenshot(path='%s/%s-%s-1-friends-accesso.png' % (out, vn, scheme)); n += 1
            if vn == 'iphone' and scheme == 'dark':
                p.click('#f3Classic'); p.wait_for_timeout(1000); p.screenshot(path='%s/%s-%s-2-funzioni-classiche.png' % (out, vn, scheme)); n += 1
            c.close()
print(n, 'anteprime')
