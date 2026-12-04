#!/usr/bin/env python3
"""Q2 — SIMULAZIONE delle regole di selezione che Q3 potrà adottare (il motore Quiz NON è toccato).
Confronta selezione casuale e selezione a regole su un giocatore sintetico (partite da 10 domande, pool = shard Q2).
Regole: nessun concetto/risposta duplicati nella partita; priorità ai concetti mai incontrati; esclusione degli ultimi 2 incontri;
massimo 2 domande per opera; alternanza di macro-temi e gruppi; varietà delle risposte corrette. Eccezioni documentate: pool insufficiente
(le regole si rilassano nell'ordine: ultimi incontri → tetto per opera → alternanza), categorie specialistiche (pool filtrato), modalità di apprendimento (ripetizione intenzionale)."""
import json, glob, random, collections, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
qs = []
for f in glob.glob(R + '/quiz2/data/q2/[A-Z]*.json'):
    if f.endswith('profili.json'): continue
    qs += json.load(open(f, encoding='utf-8'))['q']
norm = lambda s: re.sub(r'\W+', ' ', s.lower()).strip()
def casuale(rng, pool, hist, k=10): return rng.sample(pool, k)
def regole(rng, pool, hist, k=10, subpool=None):
    pool = subpool or pool
    recenti = set(c for m in hist[-2:] for c in m); visti = set(c for m in hist for c in m)
    cand = pool[:]; rng.shuffle(cand)
    cand.sort(key=lambda q: (q['q2']['cn'] in visti, q['q2']['cn'] in recenti))   # mai visti prima, poi non recenti
    scelte = []; ans = set(); cn = set(); opere = collections.Counter(); ultimo = None
    for rilassa in (0, 1, 2):
        for q in cand:
            if len(scelte) == k: break
            if q in scelte: continue
            c = q['q2']['cn']; a = norm(q['opts'][0])
            if c in cn or a in ans: continue
            if rilassa < 1 and c in recenti: continue
            if rilassa < 2 and opere[q['q2']['w']] >= 2: continue
            if rilassa < 2 and ultimo and q['q2']['tm'] == ultimo and len(scelte) < k - 1: continue
            scelte.append(q); cn.add(c); ans.add(a); opere[q['q2']['w']] += 1; ultimo = q['q2']['tm']
    return scelte
def metriche(fn, rng, partite=200):
    hist = []; d = collections.Counter(); prima_volta = 0; tot = 0; ripet_consec = 0; opera_max = []; tem_cons = 0; ris_dup = 0; rilassate = 0
    for _ in range(partite):
        m = fn(rng, qs, hist); ids = [q['q2']['cn'] for q in m]
        if len(m) < 10: rilassate += 1
        d['concetti_duplicati_in_partita'] += len(ids) - len(set(ids))
        ris_dup += 10 - len(set(norm(q['opts'][0]) for q in m))
        if hist: ripet_consec += len(set(ids) & set(hist[-1]))
        visti = set(c for h in hist for c in h); prima_volta += sum(1 for c in ids if c not in visti); tot += len(ids)
        opera_max.append(max(collections.Counter(q['q2']['w'] for q in m).values()))
        tem_cons += sum(1 for a, b in zip(m, m[1:]) if a['q2']['tm'] == b['q2']['tm'])
        hist.append(ids)
    return dict(concetti_duplicati_in_partita=d['concetti_duplicati_in_partita'], risposte_uguali_in_partita=ris_dup, ripetizioni_tra_partite_consecutive=ripet_consec,
                quota_mai_incontrati=round(prima_volta / tot, 3), max_per_opera_medio=round(sum(opera_max) / len(opera_max), 2), temi_consecutivi_uguali=tem_cons, partite_incomplete=rilassate)
out = dict(domande=len(qs), partite=200, casuale=metriche(casuale, random.Random(20261204)), a_regole=metriche(regole, random.Random(20261204)))
sp = [q for q in qs if q['q2']['g'] == 'SPI']; out['specialistica_SPI_pool'] = len(sp)
out['specialistica_SPI_regole'] = metriche(lambda r, p, h: regole(r, p, h, subpool=sp), random.Random(7), 40)
out['eccezioni'] = ['pool insufficiente: regole rilassate in ordine (ultimi incontri → tetto per opera → alternanza)', 'categorie specialistiche: pool filtrato (può esaurirsi prima)', 'modalità di apprendimento: ripetizione intenzionale ammessa']
print(json.dumps(out, ensure_ascii=False, indent=1)); json.dump(out, open(R + '/data/quiz/q2/simulazione_q3.json', 'w'), ensure_ascii=False, indent=1)
