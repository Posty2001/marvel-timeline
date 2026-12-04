#!/usr/bin/env python3
"""Q2 — simulazione di varietà delle partite (non attiva nel motore: Q3). Estrae partite da 10 domande dagli shard Q2 con seme fisso."""
import json, glob, random, collections, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
qs = []
for f in glob.glob(R + '/quiz2/data/q2/[A-Z]*.json'):
    if f.endswith('profili.json'): continue
    qs += json.load(open(f, encoding='utf-8'))['q']
rng = random.Random(20261204); N = 300; st = collections.Counter(); rep = 0; gs = []; ts = []; ws = []
for _ in range(N):
    m = rng.sample(qs, 10); ids = [q['q2']['cn'] for q in m]
    rep += len(ids) - len(set(ids)); gs.append(len(set(q['q2']['g'] for q in m))); ts.append(len(set(q['q2']['tm'] for q in m))); ws.append(len(set(q['q2']['w'] for q in m)))
    for q in m: st[q['q2']['cn']] += 1
out = dict(domande=len(qs), partite=N, concetti_ripetuti_nella_stessa_partita=rep, gruppi_medi=round(sum(gs)/N, 2), temi_medi=round(sum(ts)/N, 2), opere_medie=round(sum(ws)/N, 2), concetto_piu_frequente=st.most_common(1)[0][1])
print(json.dumps(out, ensure_ascii=False)); json.dump(out, open(R + '/data/quiz/q2/simulazione.json', 'w'), indent=1)
