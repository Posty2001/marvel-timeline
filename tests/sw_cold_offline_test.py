#!/usr/bin/env python3
"""Offline a freddo di Quiz e Arcade (solo Home aperta, SW installato, poi rete spenta). Uso: python3 tests/sw_cold_offline_test.py [cartella]"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import release_package as R
from playwright.sync_api import sync_playwright
d = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ROOT
srv, base = R.serve(d)
with sync_playwright() as p: o = R.cold_offline_check(base, p, d)
bad = 0
for u in R.COLD_PAGES:
    ok = o['in_cache'].get(u) and o['offline'].get(u) == 200; bad += 0 if ok else 1
    print('PASS' if ok else 'FAIL', u, 'cache=%s offline=%s' % (o['in_cache'].get(u), o['offline'].get(u)))
n = o['immagini_necessarie']; ok = n > 0 and not o['immagini_mancanti']; bad += 0 if ok else 1
print('PASS' if ok else 'FAIL', 'immagini di gioco in cache: %d/%d' % (o['immagini_in_cache'], n), o['immagini_mancanti'][:3])
ok = not o['risposte_errate']; bad += 0 if ok else 1; print('PASS' if ok else 'FAIL', 'nessuna risposta >=400 offline', o['risposte_errate'])
for e in o['errori']: bad += 1; print('FAIL', e)
print('sw_cold_offline_test: %d fail' % bad); sys.exit(1 if bad else 0)
