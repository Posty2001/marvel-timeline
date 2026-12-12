#!/usr/bin/env python3
"""Anteprime F3 (Chromium EMULATO, non Safari/iPad reali): partono dalla Home reale, dati sintetici sul database finto. Uso: python3 tests/f3_previews.py"""
import os, sys, json, time
sys.argv = ['x']
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
src = open(os.path.join(HERE, 'f3_ui_test.py'), encoding='utf-8').read().split("\nwith sync_playwright() as pw:")[0]
__file__ = os.path.join(HERE, 'f3_ui_test.py'); exec(src)
OUT = os.path.join(HERE, '..', 'docs', 'friends3', 'f3', 'anteprime'); os.makedirs(OUT, exist_ok=True)
def real_home(b, uid, vp):
    global PUMP
    c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, color_scheme='dark', service_workers='block')
    c.expose_function('f3db', rpc); c.add_init_script('window.__uid=%s;' % json.dumps(uid)); c.add_init_script(FAKE)
    p = c.new_page(); PUMP = p; p.goto(base + '/index.html'); p.wait_for_timeout(2200)
    p.click('#journeyStartBtn'); p.wait_for_timeout(2200); p.get_by_text('Inizia la timeline').click(); p.wait_for_timeout(2500)
    p.click('#appTabFriends'); p.wait_for_selector('#f3Root:not([hidden]) .app', timeout=15000); p.wait_for_timeout(1500); return c, p
def seed_act():
    seed(); t = int(time.time() * 1000); P = DB['pairs'][PID]
    ids = ['001', '002', '003', '004']
    P['pm'] = {i: {'alice': {'v': 's', 'ts': t - n * 86400000 * 9}, 'bob': {'v': 's', 'ts': t - n * 86400000 * 8}} for n, i in enumerate(ids[:2])}
    P['ev'] = {'ev0001': {'by': 'alice', 't': 'Maratona Avengers', 'd': t + 5 * 86400000, 'st': 'c', 'ts': t, 'pl': 'Casa di Alice', 'ok': {'alice': t + 5 * 86400000, 'bob': t + 5 * 86400000}}}
    P['duel'] = {'d0001': {'by': 'alice', 'seed': 'x', 'n': 10, 'qh': 'h', 'st': 'o', 'ts': t - 3600000}}; P['dsc'] = {'d0001': {'alice': {'s': 8, 'tot': 10, 'ms': 50000, 'ts': t - 3500000}, 'bob': {'s': 7, 'tot': 10, 'ms': 61000, 'ts': t - 3400000}}}
    P['rk'] = {u: {'rkaaaa1': {'t': 'Film preferiti', 'k': 'top', 'p': 'film', 'it': 'Iron Man|Thor|Capitan America|Hulk|Ant-Man|Doctor Strange', 'ts': t}} for u in ('alice',)}
    P['rk']['bob'] = {'rkbbbb1': {'t': 'Film preferiti', 'k': 'top', 'p': 'film', 'it': 'Iron Man|Capitan America|Thor|Hulk|Black Widow|Doctor Strange', 'ts': t}}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for name, vp in (('iphone', (390, 844)), ('ipad-verticale', (820, 1180)), ('ipad-orizzontale', (1180, 820)), ('desktop', (1440, 900))):
        seed_act(); c, p = real_home(b, 'alice', vp)
        for sc, tab in (('insieme', None), ('attivita', 'match'), ('attivita', 'serate'), ('attivita', 'duelli'), ('rankings', None), ('archivio', None)):
            p.click('#f3Root [data-sc="%s"]' % sc); p.wait_for_timeout(1200)
            if tab:
                p.locator('#f3Root .acs:has-text("%s")' % tab.capitalize()).first.click(); p.wait_for_timeout(1000)
            p.screenshot(path=os.path.join(OUT, '%s_%s%s.png' % (name, sc, ('_' + tab) if tab else '')))
        c.close()
    # F2-01: Nexus senza partner
    clear_all(); c, p = real_home(b, 'alice', (390, 844)); click_text(p, 'Crea il tuo Nexus'); p.wait_for_timeout(1200); p.screenshot(path=os.path.join(OUT, 'iphone_f201_senza-partner.png')); c.close(); b.close()
print('anteprime in', os.path.abspath(OUT))
