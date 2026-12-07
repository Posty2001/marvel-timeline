#!/usr/bin/env python3
"""R31 – metriche generate automaticamente + catalogo attivo completo + tabella tipologia×universo.
Scrive data/quiz/q2/r31/{metriche.json,tipologia_universo.tsv,catalogo_attivo.tsv}."""
import json, glob, os, collections, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'; O = D + '/r31'
Q = []
for f in sorted(glob.glob(R + '/quiz2/data/q2/*.json')):
    x = json.load(open(f, encoding='utf-8'))
    if isinstance(x, dict): Q += x.get('q', [])
def tipo(q):
    return {'film': 'film', 'serie': 'serie TV', 'anim': 'animazione', 'fumetto': 'fumetto', 'trasv': 'trasversale'}.get(q['q2']['mezzo'], q['q2']['mezzo'])
cast = [q for q in Q if re.match(r'^r30-(cast|reg)-', q['q2']['cn'])]
met = {'domande_attive': len(Q), 'per_gruppo_motore': dict(collections.Counter(q['q2']['g'] for q in Q)),
       'per_tipologia': dict(collections.Counter(tipo(q) for q in Q)), 'per_stato_verifica': dict(collections.Counter(q['q2']['vf'] for q in Q)),
       'per_difficolta_motore_1_4': {str(k): v for k, v in sorted(collections.Counter(q['diff'] for q in Q).items())},
       'per_tema': dict(collections.Counter(str(q['q2'].get('dim')) for q in Q)),
       'r30_r31_cast_regia': len(cast), 'r31_nuove': sum(1 for q in Q if q['q2']['cn'].startswith('r31-')), 'r30_nuove': sum(1 for q in Q if q['q2']['cn'].startswith('r30-'))}
json.dump(met, open(O + '/metriche.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
t = collections.Counter((q['q2']['g'], tipo(q)) for q in Q)
open(O + '/tipologia_universo.tsv', 'w', encoding='utf-8').write('# gruppo/universo (motore)\ttipologia opera\tdomande\n' + '\n'.join('%s\t%s\t%d' % (g, m, n) for (g, m), n in sorted(t.items())) + '\n')
with open(O + '/catalogo_attivo.tsv', 'w', encoding='utf-8') as o:
    o.write('# chiave\tid\tgruppo\topera\ttipologia\tdiff\tstato\tdomanda\tcorretta\te1\te2\te3\tspiegazione\tpermalink\n')
    for q in Q: o.write('\t'.join([q['q2']['cn'], q['id'], q['q2']['g'], q['q2']['w'], tipo(q), str(q['diff']), q['q2']['vf'], q['q']] + q['opts'] + [q.get('ex') or '', q['q2'].get('ev') or '']) + '\n')
print(json.dumps({k: met[k] for k in ('domande_attive', 'per_tipologia', 'per_difficolta_motore_1_4', 'per_stato_verifica', 'r31_nuove')}, ensure_ascii=False))
