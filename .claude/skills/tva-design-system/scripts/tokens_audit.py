#!/usr/bin/env python3
"""Cerca colori esadecimali fuori dalla palette TVA (references/palette.json) in file CSS/JS indicati. Informativo (exit 0): le scene SVG e i temi della carta usano legittimamente colori propri.
Uso: python3 .claude/skills/tva-design-system/scripts/tokens_audit.py tessera2/tessera2.css atlante2/a3.css"""
import re, sys, json, os
pal = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'references', 'palette.json'))); ok = set()
def walk(o):
    if isinstance(o, dict): [walk(v) for v in o.values()]
    elif isinstance(o, list): [walk(v) for v in o]
    elif isinstance(o, str) and o.startswith('#'): ok.add(o.lower())
walk(pal)
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read(); found = {}
    for m in re.finditer(r'#[0-9a-fA-F]{3,8}\b', s):
        c = m.group(0).lower()
        if c not in ok: found[c] = found.get(c, 0) + 1
    top = sorted(found.items(), key=lambda x: -x[1])[:12]
    print('%s: %d colori fuori palette (%d occorrenze)  top: %s' % (f, len(found), sum(found.values()), ', '.join('%s×%d' % t for t in top)))
