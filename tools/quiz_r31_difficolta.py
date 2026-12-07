#!/usr/bin/env python3
"""R31 – audit difficoltà sull'intero catalogo (scala del motore: 1–4; il livello 5 non esiste nel motore e NON viene introdotto).
Scrive data/quiz/q2/r31/difficolta_audit.tsv (distribuzione, segnalazioni) e, con --cast, le DIFF per le domande r30-cast (posizione nel cast: 1°→1, 2°-3°→2, oltre→3).
Uso: python3 tools/quiz_r31_difficolta.py [--cast-scrivi]"""
import json, glob, os, sys, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'
Q = []
for f in glob.glob(R + '/quiz2/data/q2/*.json'):
    x = json.load(open(f, encoding='utf-8'))
    if isinstance(x, dict): Q += x.get('q', [])
tot = len(Q); c = collections.Counter(q['diff'] for q in Q)
out = ['# distribuzione difficoltà (scala motore 1-4)'] + ['%d\t%d\t%.1f%%' % (k, c[k], 100 * c[k] / tot) for k in sorted(c)]
out.append('# segnalazioni (euristiche; nessuna modifica automatica)\tchiave\tdiff\tmotivo')
for q in Q:
    k = q['q2']['cn']; a = q['opts'][0]
    if q['diff'] == 1 and len(a) > 45: out.append('flag\t%s\t1\trisposta lunga (>45 car.) per livello 1' % k)
    if q['diff'] >= 3 and len(a) < 14 and k.startswith('r30'): out.append('flag\t%s\t%d\trisposta breve di tipo anagrafico per livello ≥3' % (k, q['diff']))
open(D + '/r31/difficolta_audit.tsv', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('\n'.join(out[:6]), len(out))
if '--cast-scrivi' in sys.argv:
    pos = collections.Counter(); L = []
    cur = {x['q2']['cn']: x['diff'] for x in Q}
    for l in open(D + '/r30/lotto2_cast.txt', encoding='utf-8'):
        f = l.split('¦'); w, k = f[0], f[3]; pos[w] += 1
        if k not in cur: continue
        d = 1 if pos[w] == 1 else 2 if pos[w] <= 3 else 3
        if cur[k] != d: L.append('%s¦DIFF¦%d' % (k, d))
    open(D + '/revisioni.tsv', 'a', encoding='utf-8').write('\n'.join(L) + ('\n' if L else '')); print('DIFF cast scritte', len(L))
