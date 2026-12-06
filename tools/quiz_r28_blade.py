#!/usr/bin/env python3
"""R28 — Blade: le 84 domande «documentata» che puntavano a Blade (disambiguation) vengono associate al film pertinente
(Blade II / Blade: Trinity, pagine integrali di quiz-raw) DOPO la lettura del passo. Scrive data/quiz/q2/r28/r28_blade.tsv.
Uso: python3 tools/quiz_r28_blade.py --raw /tmp/qr [--scrivi]  (--scrivi ripunta solo i casi con passo giudicato diretto in r28_blade_giudizi.tsv)"""
import argparse, glob, json, os, re
ap = argparse.ArgumentParser(); ap.add_argument('--raw', default='/tmp/qr'); ap.add_argument('--scrivi', action='store_true'); a = ap.parse_args()
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2'); O = os.path.join(D, 'r28'); os.makedirs(O, exist_ok=True)
PG = {p['titolo']: p for p in json.load(open(os.path.join(a.raw, 'src_BL.json'), encoding='utf-8'))['pagine']}
STOP = set('Chi Quale Quali Che Cosa Come Perché Dove In Il La Lo Le Gli Un Una Nel Nella Per Di Da Con Su Tra Fra Dopo Prima Durante Se Non È E Ma Viene Sono Era'.split())
ALIAS = {'protegge': ['protect'], 'sole': ['sun'], 'fogne': ['sewer'], 'ultraviolett': ['uv', 'ultraviolet'], 'raggi': ['uv', 'ultraviolet'], 'osso': ['bone'],
         'cuore': ['heart'], 'figlia': ['daughter'], 'figlio': ['son'], 'padre': ['father'], 'sangue': ['blood'], 'muto': ['mute'], 'martello': ['hammer'],
         'cieca': ['blind'], 'fattori': ['farm'], 'fattoria': ['farm'], 'fattorie': ['farm'], 'obitorio': ['morgue'], 'freccia': ['arrow'], 'cura': ['cure'],
         'tregua': ['truce'], 'due anni': ['two years'], 'avvocato': ['lawyer', 'attorney'], 'familiare': ['familiar'], 'fbi': ['fbi'], 'nido': ['nest'],
         'incastr': ['frame'], 'tomba': ['tomb'], 'mentore': ['mentor'], 'armiere': ['weapon'], 'regia': ['direct'], 'dirige': ['direct'], 'spada': ['sword'],
         'bomba': ['bomb'], 'ordigno': ['bomb', 'explosive'], 'esplosivo': ['explosive'], 'morso': ['bite', 'bitten'], 'serie': ['series'], 'immun': ['immun']}
def anch(t):
    t = re.sub(r'«[^»]*»', ' ', t); o = []
    for s in re.findall(r"[A-ZÀ-Ý][\w'’\-\.]+(?:\s+[A-ZÀ-Ý][\w'’\-\.]+)*", t):
        w = [x for x in s.split() if x not in STOP]
        if w: o.append(' '.join(w).lower())
    low = t.lower()
    for k, v in ALIAS.items():
        if k in low: o += v
    return list(dict.fromkeys(o))
def sents(t): return [s.strip() for s in re.split(r'(?<=[.!?])\s+|\n+', t) if len(s.strip()) > 25]
QS = {}
for x in json.load(open(os.path.join(R, 'quiz2/data/q2/ALT.json'), encoding='utf-8'))['q']:
    if 'Blade_(disambiguation)' in (x['q2'].get('ev') or ''): QS[x['tag']] = x
rows = []
for k, x in QS.items():
    pg = PG['Blade: Trinity'] if ('-tr-' in k or 'Trinity' in x['q']) else PG['Blade II']
    S = sents(pg['testo']); aa = anch(x['opts'][0] + ' ' + x['ex']); aq = anch(x['q'])
    best = []
    for s in S:
        n = s.lower(); A = [t for t in aa if t in n]; Q = [t for t in aq if t in n and t not in A]
        sc = 2 * len(A) + len(Q)
        if A or Q: best.append((sc, len(A), len(Q), s))
    best.sort(key=lambda z: -z[0]); b = best[0] if best else (0, 0, 0, '')
    rows.append((k, pg['titolo'], pg['revid'], b[0], b[1], b[2], b[3][:300], x['q'], x['opts'][0]))
    print(f"{k:34} {pg['titolo'][:12]:12} s={b[0]:2} A{b[1]}Q{b[2]} :: {b[3][:170]}")
with open(os.path.join(O, 'r28_blade_passi.tsv'), 'w', encoding='utf-8') as f:
    f.write('# chiave\tpagina\toldid\tscore\tA\tQ\tpasso (candidato, NON verifica)\tdomanda\trisposta\n')
    for r in rows: f.write('\t'.join(str(c).replace('\t', ' ') for c in r) + '\n')
