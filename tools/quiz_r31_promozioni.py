#!/usr/bin/env python3
"""R31 – registro esatto delle promozioni indicata→documentata APPLICATE in R30 (da promozioni_a/b.tsv + ledger), con stato prima/dopo (git 041bc28 vs working tree),
domanda, risposta, passo letterale (ricontrollato sulle pagine acquisite) e permalink. Separato dai candidati (r30_candidati_lettura.tsv / r29_candidati_giudizi.tsv)."""
import glob, json, os, re, subprocess, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'; RAW = '/tmp/qr'
def f(s): return re.sub(r'\s+', ' ', s.replace('’', "'").replace('“', '"').replace('”', '"')).strip().lower()
def shards(c=None):
    d = {}
    for p in sorted(glob.glob(R + '/quiz2/data/q2/*.json')):
        n = os.path.relpath(p, R)
        x = json.loads(subprocess.check_output(['git', '-C', R, 'show', '%s:%s' % (c, n)])) if c else json.load(open(p, encoding='utf-8'))
        if isinstance(x, dict):
            for q in x.get('q', []): d[q['q2']['cn']] = q
    return d
a, b = shards('041bc28'), shards()
ver = {}
for l in open(D + '/verifiche_w3q.tsv', encoding='utf-8'):
    c = l.rstrip('\n').split('¦')
    if len(c) >= 3 and not l.startswith('#'): ver[c[0]] = c
out = ['# promozioni R30 applicate\tchiave\topera\tstato_prima\tstato_ora\tdomanda\trisposta\tpasso_letterale\tpasso_presente_nelle_pagine\tpermalink']
n = 0
for fn in sorted(glob.glob(D + '/r30/promozioni_*.tsv')):
    for l in open(fn, encoding='utf-8'):
        if not l.strip(): continue
        k, passo = l.rstrip('\n').split('¦', 1); q = b[k]; w = q['q2']['w']
        ok = 'no'
        for pat in ('src_%s.json', 'ep_%s.json', 'r30_%s.json'):
            p = os.path.join(RAW, pat % w)
            if os.path.exists(p) and any(f(passo) in f((pg.get('testo') or '') + ' '.join(e.get('riassunto', '') for e in pg.get('episodi', []))) for pg in json.load(open(p))['pagine']): ok = 'sì'
        out.append('\t'.join([os.path.basename(fn), k, w, a[k]['q2']['vf'], q['q2']['vf'], q['q'], q['opts'][0], passo, ok, ver[k][2] if k in ver else '']))
        n += 1
open(D + '/r31/r31_promozioni_applicate.tsv', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(n, sum(1 for x in out if x.endswith('\t') is False and '\tsì\t' in x), sum(1 for x in out if '\tno\t' in x))
