#!/usr/bin/env python3
"""E3 · Palette TVA per Who Am I? e Secret Wars Draft: rimappa i colori freddi (blu/ciano/viola) dell'INTERFACCIA nella palette ufficiale
(nero/antracite, bordeaux, oro/beige, avorio). Non tocca: illustrazioni (webp, sceneSvg dei 4 scenari, arte procedurale dei ritratti), payload dati,
verdi/rossi funzionali. Idempotente (dopo la prima esecuzione non restano colori freddi). Uso: python3 tools/arcade_palette_tva.py [--verifica]"""
import re, sys, colorsys
FILES = {'arcade/who-am-i/index.html': [], 'arcade/draft/index.html': [], 'arcade/index.html': []}  # E4: hub (la Ruota SVG del Quiz è illustrazione: preservata)
def skip_ranges(lines, f):
    s = set()
    for i, l in enumerate(lines):
        if 'id="payload"' in l or l.lstrip().startswith('<script id="payload"'): s.add(i)
    if f.endswith('draft/index.html'):   # sceneSvg = illustrazioni procedurali degli scenari (arte, non interfaccia)
        a = next(i for i, l in enumerate(lines) if l.startswith('function sceneSvg'))
        b = next(i for i, l in enumerate(lines) if i > a and l.lstrip().startswith('const r1=x=>'))
        s.update(range(a, b))
        for i, l in enumerate(lines):
            if l.lstrip().startswith('let hue') or 'const c1=`hsl(' in l: s.add(i)
    return s
def hexrgba(t):
    h = t[1:]
    if len(h) in (3, 4): h = ''.join(c * 2 for c in h)
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4)); a = h[6:8] if len(h) == 8 else ''
    return r, g, b, a
def hls(r, g, b): h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255); return h * 360, l, s
def out(h, s, l):
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, max(0, min(1, l)), max(0, min(1, s))); return int(round(r * 255)), int(round(g * 255)), int(round(b * 255))
UFF={(16,17,20),(25,26,30),(36,37,42)}  # token ufficiali TVA (antracite), ammessi
def cool(h, s, l): return 170 <= h <= 330 and (s > 0.06 or l < 0.2) and not (s < 0.04)
def remap(r, g, b):
    if (r, g, b) in UFF: return None
    h, l, s = hls(r, g, b)
    if not cool(h, s, l): return None
    if l >= 0.85: return out(42, 0.34, l)                       # avorio
    if l < 0.20: return out(36, 0.07, l)                         # nero/antracite
    if l < 0.42:
        return out(350, 0.42, l) if s > 0.45 else out(36, 0.26, l * 0.95)   # bordeaux (saturi) / bronzo scuro (linee)
    if l < 0.70:
        if s > 0.40: return out(350, 0.50, l) if h >= 250 else out(41, 0.55, l)  # accenti: viola->bordeaux, ciano/blu->oro
        return out(34, 0.14, l)                                  # grigi freddi -> taupe caldo
    if s > 0.45: return out(350, 0.42, l - 0.05) if h >= 250 else out(42, 0.58, l)
    return out(38, 0.20, l)                                      # testo attenuato -> beige
def hexs(r, g, b, a): return '#%02x%02x%02x%s' % (r, g, b, a)
def run(write):
    tot = 0
    for f in FILES:
        L = open(f).read().split('\n'); sk = skip_ranges(L, f); n = 0
        for i, l in enumerate(L):
            if i in sk: continue
            def fh(m):
                nonlocal n
                t = m.group(0)
                if len(t) not in (4, 5, 7, 9): return t
                r, g, b, a = hexrgba(t); x = remap(r, g, b)
                if not x: return t
                n += 1; return hexs(*x, a)
            def fr(m):
                nonlocal n
                r, g, b = int(m.group(2)), int(m.group(3)), int(m.group(4)); x = remap(r, g, b)
                if not x: return m.group(0)
                n += 1; return '%s(%d,%d,%d' % (m.group(1), *x)
            def conv(seg):
                seg = re.sub(r'#[0-9a-fA-F]{3,8}\b', fh, seg); return re.sub(r'(rgba?)\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', fr, seg)
            if f == 'arcade/index.html':   # fuori dagli <svg>…</svg> (illustrazione della Ruota)
                L[i] = ''.join(p if p.startswith('<svg') else conv(p) for p in re.split(r'(<svg.*?</svg>)', l))
            else:
                L[i] = conv(l)
        print(f, 'colori rimappati:', n); tot += n
        if write: open(f, 'w').write('\n'.join(L))
    return tot
if __name__ == '__main__':
    if '--verifica' in sys.argv:
        t = run(False); print('residui freddi:', t); sys.exit(1 if t else 0)
    run(True)
