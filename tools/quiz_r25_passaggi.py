#!/usr/bin/env python3
"""Q2 R25 — per la coda documentale P0/P1 (R23) estrae dal testo acquisito (quiz-raw) le frasi candidate che contengono le entità di domanda e risposta.
NON è una verifica: è un fascicolo di lavoro con permalink; nessuno stato cambia. Uso: python3 tools/quiz_r25_passaggi.py [/tmp/r25] [/tmp/qr]."""
import os, sys, re, csv, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quiz_q2_similarita import load, toks
PAK = sys.argv[1] if len(sys.argv) > 1 else '/tmp/r25'; RAW = sys.argv[2] if len(sys.argv) > 2 else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
by = {x['q2']['cn']: x for x in load()}
rows = list(csv.DictReader(open(PAK + '/03_fonti/R23_coda_prioritaria.tsv', encoding='utf-8'), delimiter='\t'))
STOP = set('della delle degli nella nelle sono viene come quale chi che cosa del dei una uno per con tra fra film serie alla alle anche dopo prima'.split())
out = []
for r in rows:
    if r['priorita'] not in ('P0', 'P1'): continue
    x = by.get(r['chiave'])
    if not x: out.append([r['priorita'], r['chiave'], '', '', 'chiave non in catalogo', '', '', '']); continue
    w = x['q2']['w']; p = f'{RAW}/src_{w}.json'
    ev = x['q2'].get('ev', '')
    cand = []
    if os.path.exists(p):
        d = json.load(open(p, encoding='utf-8'))
        qt = {t for t in toks(x['q'] + ' ' + x['opts'][0]) if t not in STOP and len(t) > 3}
        at = {t for t in toks(x['opts'][0]) if t not in STOP and len(t) > 2}
        for pg in d['pagine']:
            for s in re.split(r'(?<=[.!?])\s+', pg['testo']):
                st = set(toks(s)); sc = len(qt & st) + 2 * len(at & st)
                if sc >= 3: cand.append((sc, pg['titolo'], pg['revid'], s.strip()[:260]))
        cand.sort(key=lambda c: -c[0])
    for c in cand[:2] or [(0, '', '', '')]:
        out.append([r['priorita'], r['chiave'], x['q2']['vf'], x['q'], x['opts'][0], r['disponibilita'], 'candidato' if c[0] else 'nessun passaggio candidato nel testo acquisito', f'{c[1]} (oldid {c[2]}): {c[3]}' if c[0] else ''])
with open(R + '/data/quiz/q2/r25_passaggi_P0_P1.tsv', 'w', encoding='utf-8') as f:
    f.write('# priorita\tchiave\tstato\tdomanda\tcorretta\tdisponibilita_R23\texito\tpassaggio_candidato (NON verifica)\n')
    for o in out: f.write('\t'.join(str(v).replace('\t', ' ') for v in o) + '\n')
ks = {o[1] for o in out}; nz = {o[1] for o in out if o[6] == 'candidato'}
print('casi', len(ks), 'con passaggio candidato', len(nz), 'senza', len(ks - nz))
