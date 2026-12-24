#!/usr/bin/env python3
"""G1.10 — Prepara in blocco i ritratti AUTORIZZATI per il Draft: ritaglio verticale 3:4, 480x640, livelli/gamma/saturazione uniformi, vignettatura comune, WebP.
Stessi parametri del normalizzatore del browser (arcade/draft/tattico/ritratti.js), ma con vero WebP anche per chi importa da iPhone/Safari.
Uso:  python3 tools/g110_portrait_prepare.py CARTELLA_IMMAGINI [--out CARTELLA_OUT] [--elenco elenco.csv]
Output: CARTELLA_OUT/<id>.webp (pronti da caricare con «Importa immagini…» nel pannello Ritratti) + rapporto_ritratti.md (abbinati, non abbinati, MANCANTI).
Nessuna immagine viene letta dal repository né scritta al suo interno (usare cartelle fuori dal repository). Nessun upload."""
import argparse, csv, json, os, re, sys, unicodedata
from PIL import Image, ImageOps, ImageDraw, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 480, 640
def slug(s):
    s = unicodedata.normalize('NFKD', str(s)).encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\.[a-z0-9]{2,5}$', '', s)
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')
def keys(r):
    k = {slug(r['id']), slug(r['name']), slug(re.sub(r'\(.*?\)', '', r['name']))}
    m = re.search(r'\((.*?)\)', r['name'])
    if m: k.add(slug(re.sub(r'\(.*?\)', '', r['name']) + ' ' + m.group(1)))
    return k
def match(fn, roster):
    b = re.sub(r'-\d+$', '', re.sub(r'-(portrait|ritratto|card|carta|art|img|image|foto)$', '', slug(fn)))
    ex = [r for r in roster if slug(r['id']) == b]
    if len(ex) == 1: return ex[0]['id']
    hit = [r for r in roster if b in keys(r)]
    return hit[0]['id'] if len(hit) == 1 else None
def crop(im):
    w, h = im.size; tall = h / w
    cx, cy = .5, (.36 if tall > 1.35 else .42 if tall > 1 else .5)
    bw = min(w, h * .75); bh = bw / .75
    x = min(max(cx * w - bw / 2, 0), w - bw); y = min(max(cy * h - bh / 2, 0), h - bh)
    return im.crop((round(x), round(y), round(x + bw), round(y + bh))).resize((W, H), Image.LANCZOS)
def tone(im):
    import numpy as np
    a = np.asarray(im, dtype=np.float32); y = (a[..., 0] * .3 + a[..., 1] * .587 + a[..., 2] * .113)
    lo, hi = np.percentile(y, [1, 99])
    if hi - lo < 40: lo, hi = max(0, lo - 10), min(255, hi + 10)
    if hi - lo < 40: lo, hi = 0, 255
    n = np.clip((a - lo) / (hi - lo), 0, 1); yn = np.clip((y - lo) / (hi - lo), 0, 1)
    mean = float(np.clip(yn.mean(), .08, .92)); gamma = float(np.clip(np.log(.44) / np.log(mean), .7, 1.45))
    n = np.power(n, gamma); yl = n[..., 0] * .3 + n[..., 1] * .587 + n[..., 2] * .113
    mx, mn = a.max(-1), a.min(-1); ms = float(np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0).mean()); sf = float(np.clip(.34 / max(ms, .02), .85, 1.3))
    n = np.clip(yl[..., None] + (n - yl[..., None]) * sf, 0, 1)
    return Image.fromarray((n * 255 + .5).astype('uint8'))
def finish(im):
    import numpy as np
    a = np.asarray(im, dtype=np.float32); yy, xx = np.mgrid[0:H, 0:W]
    d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H * .5) / (H * .5)) ** 2)
    v = np.clip((d - .55) / (1.25 - .55), 0, 1)[..., None] * .42
    a = a * (1 - v) + np.array([7, 10, 18], dtype=np.float32) * v
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('--out'); ap.add_argument('--elenco'); ap.add_argument('--q', type=int, default=80)
    a = ap.parse_args()
    if os.path.abspath(a.src).startswith(R + os.sep) or (a.out and os.path.abspath(a.out).startswith(R + os.sep)):
        sys.exit('Rifiuto: le immagini non devono stare nel repository (usa cartelle fuori da %s).' % R)
    out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.src)), 'ritratti_pronti'); os.makedirs(out, exist_ok=True)
    roster = json.load(open(os.path.join(R, 'arcade/draft/tattico/roster120.json'))); byid = {r['id']: r for r in roster}
    L = {}
    if a.elenco:
        for row in csv.DictReader(open(a.elenco, encoding='utf-8-sig'), delimiter=';' if ';' in open(a.elenco, encoding='utf-8-sig').readline() else ','):
            if row.get('file'): L[slug(row['file'])] = row
    done, skip, unk = {}, [], []
    for fn in sorted(os.listdir(a.src)):
        if not re.search(r'\.(png|jpe?g|webp|avif|bmp|gif)$', fn, re.I): continue
        row = L.get(slug(fn)); cid = (row or {}).get('id') or match(fn, roster)
        if row and str(row.get('autorizzata', '')).strip().lower() not in ('si', 'sì', 's', 'yes', 'true', '1'): skip.append((fn, 'non dichiarata autorizzata nell\'elenco')); continue
        if not cid or cid not in byid: unk.append(fn); continue
        if cid in done: skip.append((fn, 'duplicato di ' + cid)); continue
        try:
            im = ImageOps.exif_transpose(Image.open(os.path.join(a.src, fn))).convert('RGB')
            im = finish(tone(crop(im))); p = os.path.join(out, cid + '.webp'); im.save(p, 'WEBP', quality=a.q, method=6)
            if os.path.getsize(p) > 400 * 1024: im.save(p, 'WEBP', quality=60, method=6)
            done[cid] = (fn, os.path.getsize(p))
        except Exception as e: skip.append((fn, str(e)))
    miss = [r for r in roster if r['id'] not in done]
    md = ['# Rapporto ritratti', '', 'Preparati: %d · non abbinati: %d · scartati: %d · ancora MANCANTI: %d su %d' % (len(done), len(unk), len(skip), len(miss), len(roster)), '']
    md += ['## Preparati'] + ['- %s ← %s (%d KB)' % (k, v[0], v[1] // 1024) for k, v in sorted(done.items())]
    md += ['', '## Non abbinati (assegnali a mano nel pannello Ritratti)'] + ['- ' + f for f in unk]
    md += ['', '## Scartati'] + ['- %s: %s' % x for x in skip]
    md += ['', '## Mancanti'] + ['- %s (%s)' % (r['id'], r['name']) for r in miss]
    open(os.path.join(out, 'rapporto_ritratti.md'), 'w').write('\n'.join(md)); print('\n'.join(md[:3]))
if __name__ == '__main__': main()
