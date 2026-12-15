#!/usr/bin/env python3
"""Consegna A3 — censimento della frammentazione CSS (sola lettura). Uso: python3 tools/ca_css_census.py"""
import re, os, glob
s = open('index.html', encoding='utf-8').read()
blocks = re.findall(r'<style[^>]*>(.*?)</style>', s, re.S)
print('index.html: blocchi <style> =', len(blocks), '| byte CSS inline =', sum(len(b.encode()) for b in blocks))
cols = set(re.findall(r'#[0-9a-fA-F]{6}\b', ''.join(blocks)))
print('colori esadecimali distinti nel CSS inline =', len(cols))
print('uso di var(--tva-*) nel runtime esistente =', len(re.findall(r'var\(--tva-', s)))
tot = 0
for f in sorted(glob.glob('**/*.css', recursive=True)):
    if any(x in f for x in ('node_modules', 'vendor', 'docs/', 'tests/')): continue
    n = os.path.getsize(f); tot += n; print(f'{f:42s} {n:8d}')
print('CSS esterni totali (byte) =', tot)
