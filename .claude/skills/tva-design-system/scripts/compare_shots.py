#!/usr/bin/env python3
"""Confronto prima/dopo: per ogni PNG omonimo in due cartelle produce un affiancato e la % di pixel cambiati.
Uso: python3 .claude/skills/tva-design-system/scripts/compare_shots.py PRIMA DOPO --out CONFRONTO [--soglia 25]
Una differenza alta NON è per forza un difetto: serve a trovare cambi non voluti dove non si doveva intervenire."""
import os, sys, argparse
from PIL import Image, ImageChops
ap = argparse.ArgumentParser(); ap.add_argument('prima'); ap.add_argument('dopo'); ap.add_argument('--out', required=True); ap.add_argument('--soglia', type=float, default=25.0); a = ap.parse_args()
os.makedirs(a.out, exist_ok=True); flag = []
for n in sorted(os.listdir(a.dopo)):
    if not n.endswith('.png') or not os.path.exists(os.path.join(a.prima, n)): continue
    A = Image.open(os.path.join(a.prima, n)).convert('RGB'); B = Image.open(os.path.join(a.dopo, n)).convert('RGB'); B2 = B.resize(A.size) if B.size != A.size else B
    d = ImageChops.difference(A, B2).convert('L').point(lambda v: 255 if v > 24 else 0); pct = 100.0 * sum(1 for v in d.tobytes() if v) / (A.width * A.height)
    h = min(A.height, B.height, 1500); a2 = A.resize((int(A.width * h / A.height), h)); b2 = B.resize((int(B.width * h / B.height), h)); c = Image.new('RGB', (a2.width + b2.width + 16, h), (20, 20, 20)); c.paste(a2, (0, 0)); c.paste(b2, (a2.width + 16, 0)); c.save(os.path.join(a.out, 'confronto_' + n))
    print('%-48s %5.1f%% pixel cambiati' % (n, pct)); 
    if pct > a.soglia: flag.append(n)
print('Sopra soglia (%.0f%%): %s' % (a.soglia, ', '.join(flag) or 'nessuno'))
