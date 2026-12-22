#!/usr/bin/env python3
"""Manifest del precache offline delle immagini operative di TVA Arcade (arcade/assets/precache.json).
Solo risorse same-origin necessarie al gameplay; i ritratti del Draft sono già elencati in sw.js (ARCADE_FILES).
Uso: python3 tools/arcade_precache.py --scrivi | --verifica"""
import os, sys, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'arcade', 'assets')
DIRS = ['who_am_i_identikit', 'who_am_i_reveal_cards', 'draft_identity_cards']   # D-ARC-1: escape_scenes non più precaricate (gioco sospeso)
SINGLE = ['who_am_i_hub.webp', 'arcade_hub.webp']   # arcade_hub.webp: banner di Secret Wars Draft (tablet/desktop, E2)
EXT = ('.webp', '.svg', '.png', '.jpg', '.jpeg')


def build():
    files = []
    for d in DIRS:
        for f in sorted(os.listdir(os.path.join(A, d))):
            if f.lower().endswith(EXT): files.append('./arcade/assets/%s/%s' % (d, f))
    files += ['./arcade/assets/' + s for s in SINGLE if os.path.exists(os.path.join(A, s))]
    size = sum(os.path.getsize(os.path.join(ROOT, f[2:])) for f in files)
    return {'schema': 1, 'nota': 'Generato da tools/arcade_precache.py; non modificare a mano.', 'files': files, 'bytes': size}


if __name__ == '__main__':
    cur = build(); p = os.path.join(A, 'precache.json')
    if '--scrivi' in sys.argv:
        json.dump(cur, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('scritto: %d file, %.2f MB' % (len(cur['files']), cur['bytes'] / 1e6))
    else:
        old = json.load(open(p, encoding='utf8')) if os.path.exists(p) else {}
        ok = old.get('files') == cur['files'] and old.get('bytes') == cur['bytes']
        print('arcade_precache --verifica:', 'OK (%d file)' % len(cur['files']) if ok else 'DISALLINEATO: rigenerare con --scrivi'); sys.exit(0 if ok else 1)
