#!/usr/bin/env python3
"""R28 – ricerca assistita dei passi per i 138 casi P2/P3 (nomi propri/numeri di domanda e risposta cercati nelle pagine
assegnate all'opera in quiz-raw). Produce candidati; NON verifica e NON cambia stati. Uso: quiz_r28_p2p3.py [/tmp/qr]"""
import glob, json, os, re, sys, unicodedata, collections
RAW = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def fold(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
IT = set('quale quali che chi come perche cosa con in nel nella nei da di del della dei per su a il lo la le un una dopo prima durante alla alle dalla ai al nello'.split())
def proper(t):
    out = []
    for m in re.finditer(r"(?<![\w'])([A-ZÀ-Ý][\wÀ-ÿ'\-\.]+|\d{1,4})", t):
        w = m.group(1).strip('.-')
        if fold(w) in IT or len(w) < 3 and not w.isdigit(): continue
        out.append(fold(w))
    return list(dict.fromkeys(out))
Q = {}
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if isinstance(d, dict):
        for x in d.get('q', []): Q[x['tag']] = x
pages = {}
fr = json.load(open(os.path.join(R, 'data/quiz/q2/fonti_rev.json'), encoding='utf-8'))
def getpages(w):
    if w in pages: return pages[w]
    out = []
    for pat in ('src_%s.json', 'ep_%s.json'):
        p = os.path.join(RAW, pat % w)
        if os.path.exists(p):
            for pg in json.load(open(p, encoding='utf-8')).get('pagine', []): out.append(pg)
    pages[w] = out; return out
rows = []
for l in open(os.path.join(R, 'data/quiz/q2/r27/r27_coda_p2p3.tsv'), encoding='utf-8'):
    if l.startswith('#'): continue
    f = l.rstrip('\n').split('\t'); k = f[0]
    if k not in Q: continue
    x = Q[k]; w = x['q2']['w']; ans = x['opts'][0]
    ta, tq = proper(ans), proper(x['q'])
    best = (0, None, None, [], [])
    for pg in getpages(w):
        for s in re.split(r'(?<=[\.\?!])\s+|\n+', pg.get('testo', '')):
            fs = fold(s)
            if len(s) < 25: continue
            ha = [t for t in ta if t in fs]; hq = [t for t in tq if t in fs]
            sc = 2 * len(ha) + len(hq)
            if sc > best[0]: best = (sc, pg, s, ha, hq)
    sc, pg, s, ha, hq = best
    tipo = 'nomi-risposta' if ta else 'risposta-descrittiva'
    if ta and len(ha) == len(ta) and hq: lab = 'candidato-forte'
    elif ta and ha and hq: lab = 'candidato-parziale'
    elif not ta and len(hq) >= 2: lab = 'candidato-debole(contesto)'
    else: lab = 'nessun-candidato'
    rows.append((k, w, tipo, lab, '%d/%d' % (len(ha), len(ta)), '%d/%d' % (len(hq), len(tq)), (pg or {}).get('titolo', ''), (pg or {}).get('revid', ''), (s or '').replace('\t', ' ')[:300], x['q'], ans))
os.makedirs(os.path.join(R, 'data/quiz/q2/r28'), exist_ok=True)
with open(os.path.join(R, 'data/quiz/q2/r28/r28_p2p3_candidati.tsv'), 'w', encoding='utf-8') as g:
    g.write('# chiave\topera\ttipo\ttriage\tnomi_risposta\tnomi_domanda\tpagina\trevid\tpasso (candidato, NON verifica)\tdomanda\trisposta\n')
    for r in rows: g.write('\t'.join(map(str, r)) + '\n')
print(len(rows), collections.Counter(r[3] for r in rows), collections.Counter(r[2] for r in rows))
