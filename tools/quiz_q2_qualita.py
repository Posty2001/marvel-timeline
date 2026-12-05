#!/usr/bin/env python3
"""Q2 — lint editoriale automatico (segnala, non cancella): fuga della risposta nella domanda, alternative sproporzionate/di tipo diverso,
spiegazioni che ripetono la domanda o troppo povere, domande troppo lunghe, opzioni con parole-spia. Esito: data/quiz/q2/qualita.json."""
import json, glob, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quiz_q2_similarita import load, norm, toks, R
def lint(qs):
    out = collections.defaultdict(list)
    for q in qs:
        c, wr = q['opts'][0], q['opts'][1:]; i = q['id']; k = q['q2']['cn']
        tq, tc = set(toks(q['q'])), set(toks(c))
        if tc and tc <= tq: out['risposta_nella_domanda'].append(k)
        L = [len(x) for x in q['opts']]
        if max(L[1:]) > 0 and (L[0] > 2.6 * max(L[1:]) or L[0] * 2.6 < min(L[1:])): out['alternative_sproporzionate'].append(k)
        if L[0] >= 1.8 * (sum(L[1:]) / 3) and L[0] > 35: out['risposta_piu_lunga'].append(k)
        ex = q.get('ex') or q.get('exp') or ''
        if len(ex) < 25: out['spiegazione_povera'].append(k)
        te = set(toks(ex))
        if te and len(te & tq) / len(te) > .8: out['spiegazione_ripete_domanda'].append(k)
        if re.search(r'\b(nessuno|tutte le precedenti|tutti)\b', ' '.join(q['opts']).lower()): out['opzione_spia'].append(k)
        if len(set(map(norm, q['opts']))) < 4: out['opzioni_duplicate'].append(k)
        if re.search(r'\bprecedent\b|vedi sopra', q['q'].lower()): out['riferimento_non_autonomo'].append(k)
    return out
def _ok():
    f = R + '/data/quiz/q2/lint_ok.tsv'; r = set()
    if os.path.exists(f):
        for l in open(f, encoding='utf-8'):
            p = l.rstrip('\n').split('¦')
            if len(p) >= 3 and not l.startswith('#'): r.add((p[0], p[1]))
    return r
if __name__ == '__main__':
    qs = load()
    if qs and not any(x in qs[0] for x in ('ex', 'exp')): print('chiavi', list(qs[0].keys()))
    o = lint(qs); ok = _ok(); o = {t: [k for k in v if (k, t) not in ok] for t, v in o.items()}; json.dump({k: v for k, v in o.items()}, open(R + '/data/quiz/q2/qualita.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in o.items()})
