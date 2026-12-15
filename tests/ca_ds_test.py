#!/usr/bin/env python3
"""Consegna A1 — guardia del Design System runtime: contrasto WCAG AA dei token (scuro, chiaro, auto), nessuna collisione di prefisso, nessun selettore di elemento nei token, API tema/toast.
Uso: python3 tests/ca_ds_test.py"""
import re, os, sys, subprocess, glob
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
fail = 0
def ok(n, c):
    global fail; print(('PASS ' if c else 'FAIL ') + n); fail += 0 if c else 1
css = open('assets/tva-tokens.css', encoding='utf-8').read(); ui = open('assets/tva-ui.css', encoding='utf-8').read()
def blk(start):
    i = css.index(start); return css[i:css.index('\n}', i)]
def parse(b): return dict(re.findall(r'--tva-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})', b))
dark = parse(blk(':root, :root[data-tva-theme="dark"]')); light = parse(blk(':root[data-tva-theme="light"] {'))
auto = parse(blk('  :root[data-tva-theme="auto"]'))
def L(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda v: v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    r, g, b = map(f, c); return .2126 * r + .7152 * g + .0722 * b
def cr(a, b): x, y = L(a), L(b); return (max(x, y) + .05) / (min(x, y) + .05)
T = [('text','bg'),('text','surface-1'),('text','surface-2'),('text','surface-3'),('text-dim','bg'),('text-dim','surface-2'),('text-dim','surface-3'),('gold','bg'),('gold','surface-2'),('amber','bg'),('bordeaux-text','bg'),('bordeaux-text','surface-2'),('ok','surface-2'),('warn','surface-2'),('err','surface-2'),('info','surface-2'),('on-gold','gold'),('on-bordeaux','bordeaux')]
for n, t in (('scuro', dark), ('chiaro', light), ('auto-chiaro', {**dark, **auto})):
    bad = [(a, b, round(cr(t[a], t[b]), 2)) for a, b in T if cr(t[a], t[b]) < 4.5]
    ok('contrasto AA >= 4.5:1 su %d coppie (%s) %s' % (len(T), n, bad), not bad)
    ok('focus >= 3:1 su sfondo (%s)' % n, cr(t['focus'], t['bg']) >= 3)
ok('i token definiscono solo variabili --tva-* (nessun selettore di elemento)', not re.search(r'(^|\n)\s*(body|html|div|a|button|\*)\s*\{', css))
ok('componenti solo con prefisso .ds-*', not re.findall(r'(?m)^\.(?!ds-)[a-z]', ui))
core = ''.join(open(f, encoding='utf-8', errors='ignore').read() for f in ['index.html'])
ok('prefisso .ds-/--tva- non usato dal runtime esistente prima della consegna (nessuna collisione di --tva-*)', len(re.findall(r'--tva-', core)) == 0)
ok('tema scuro predefinito', ':root, :root[data-tva-theme="dark"]' in css and 'color-scheme: dark' in css)
ok('reduced-motion e safe-area presenti', 'prefers-reduced-motion' in css and 'safe-area-inset-bottom' in css and 'forced-colors' in ui)
js = open('assets/tva-ds.js', encoding='utf-8').read()
ok('API tema/toast: textContent, nessun innerHTML', 'textContent' in js and 'innerHTML' not in js and 'tvaDS' in js)
for f in ('assets/tva-tokens.css', 'assets/tva-ui.css', 'assets/tva-ds.js'):
    ok('precache SW: ' + f, f in open('sw.js', encoding='utf-8').read())
print('FAIL totali:', fail); sys.exit(1 if fail else 0)
