#!/usr/bin/env python3
"""R29 att.5 – triage deterministico dei 10 candidati con passo lessicale e dei 118 con riscontro parziale (pipeline R28).
Esito: 'entrambi-presenti' (soggetto e oggetto compaiono nel passo -> candidato a domanda futura, da lettura umana) oppure
'incompleto' (manca almeno un'entità nel passo -> scartato come fonte). NESSUNA promozione di stato, NESSUNA importazione."""
import os, re, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2')
def fold(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
def toks(s): return [t for t in re.findall(r'[a-z0-9]+', fold(s)) if len(t) > 2 and t not in ('the', 'and', 'del', 'della', 'dei', 'film', 'serie')]
out = ['# indice\topera\tsoggetto\trelazione\toggetto\tstato_fonte\tesito\tnote']; c = {}
for l in open(os.path.join(D, 'r28/r28_candidati_pipeline.tsv'), encoding='utf-8'):
    if l.startswith('#'): continue
    f = l.rstrip('\n').split('\t')
    if f[5] != 'lettura-fonte' or f[6] not in ('passo-lessicale-da-leggere', 'passo-parziale-da-leggere'): continue
    p = fold(f[13]); ok = []
    for ent in (f[2], f[4]):
        t = toks(ent); ok.append(bool(t) and sum(x in p for x in t) >= max(1, (len(t) + 1) // 2))
    esito = 'entrambi-presenti' if all(ok) else 'incompleto'
    c[(f[6], esito)] = c.get((f[6], esito), 0) + 1
    out.append('\t'.join([f[0], f[1], f[2], f[3], f[4], f[6], esito, 'nessuna promozione; lettura umana necessaria prima di una domanda']))
open(os.path.join(D, 'r29/r29_candidati_giudizi.tsv'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
for k, v in sorted(c.items()): print(k, v)
