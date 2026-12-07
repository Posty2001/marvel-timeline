#!/usr/bin/env python3
"""R30 – promozione a «documentata» di domande «indicata» SOLO se il passo (letto da una persona) compare alla lettera in una pagina acquisita dell'opera.
Input: TSV 'tag¦passo' (file in data/quiz/q2/r30/promozioni_*.tsv). Scrive verifiche_w3q.tsv (stato+permalink) ed evidenze_w3q.tsv. Mai 'verificata'. Idempotente.
Uso: python3 tools/quiz_r30_promuovi.py [/tmp/qr] [--scrivi]"""
import glob, json, os, re, sys
a = [x for x in sys.argv[1:] if not x.startswith('--')]; RAW = a[0] if a else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2')
def nz(s): return re.sub(r'\s+', ' ', s.replace('’', "'").replace('“', '"').replace('”', '"')).strip().lower()
W = {}
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if isinstance(d, dict):
        for x in d.get('q', []): W[x['q2']['cn']] = (x['q2']['w'], x['q2'].get('vf'))
def pages(w):
    out = []
    for pat, k in (('src_%s.json', 's'), ('ep_%s.json', 's'), ('r30_%s.json', 'r')):
        p = os.path.join(RAW, pat % w)
        if os.path.exists(p):
            for pg in json.load(open(p, encoding='utf-8')).get('pagine', []):
                txt = (pg.get('testo') or '') + '\n' + '\n'.join(e.get('riassunto', '') for e in pg.get('episodi', []))
                url = pg['url'] if k == 'r' else 'https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (pg['url'].rsplit('/', 1)[1], pg['revid'])
                out.append((pg['titolo'], url, pg['revid'], nz(txt)))
    return out
ok = []; bad = []
for fn in sorted(glob.glob(os.path.join(D, 'r30/promozioni_*.tsv'))):
    for l in open(fn, encoding='utf-8'):
        if l.startswith('#') or '¦' not in l: continue
        tag, passo = l.rstrip('\n').split('¦', 1)
        if tag not in W: bad.append((tag, 'chiave inesistente o ritirata')); continue
        if W[tag][1] != 'indicata': bad.append((tag, 'non è indicata (%s)' % W[tag][1])); continue
        hit = next((p for p in pages(W[tag][0]) if nz(passo) in p[3]), None)
        if not hit: bad.append((tag, 'passo non trovato alla lettera')); continue
        ok.append((tag, passo, hit))
print('promozioni valide', len(ok), '| scartate', len(bad))
for b in bad: print('  ERR', b)
if '--scrivi' in sys.argv:
    for nm, fn_ in (('verifiche_w3q.tsv', lambda t, p, h: '%s¦documentata¦%s' % (t, h[1])), ('evidenze_w3q.tsv', lambda t, p, h: '%s¦R30 passo letto in «%s» (oldid %s): %s' % (t, h[0], h[2], p))):
        pth = os.path.join(D, nm); tags = {t for t, *_ in ok}
        L = [l for l in open(pth, encoding='utf-8').read().split('\n') if l and l.split('¦')[0] not in tags]
        L += [fn_(*r) for r in ok]; open(pth, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
