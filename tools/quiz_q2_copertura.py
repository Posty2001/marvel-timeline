#!/usr/bin/env python3
"""Q2 — matrice di copertura per opera sulle 13 dimensioni editoriali (trama, eventi, scene, personaggi, motivazioni, relazioni, battaglie,
poteri, artefatti, luoghi, conseguenze, collegamenti, curiosità). Usa la dimensione ESPLICITA (`T1:ba` nel tema) se presente, altrimenti
un'INFERENZA lessicale dichiarata euristica (campo `dim_src`). Esito: data/quiz/q2/copertura.json + docs/quiz2/COPERTURA_Q2.md."""
import json, re, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quiz_q2_similarita import load, norm, R
DIMS = [('tr', 'Trama'), ('ev', 'Eventi'), ('sc', 'Scene'), ('pe', 'Personaggi'), ('mo', 'Motivazioni'), ('re', 'Relazioni'), ('ba', 'Battaglie'), ('po', 'Poteri'), ('ar', 'Artefatti'), ('lu', 'Luoghi'), ('co', 'Conseguenze'), ('cl', 'Collegamenti'), ('cu', 'Curiosità')]
RULES = [('sc', r'post.credit|titoli di coda|scena|cameo|frase|citazion'), ('ba', r'battagli|scontro|duello|combatt|sconfigg|lotta|battle'), ('mo', r'\bperche\b|\bvuole\b|obiettivo|motivo|cerca di|vendicare|\bscopo\b'),
         ('ar', r'gemma|scettro|martello|scudo|armatura|artefatt|guanto|\barma\b|amuleto|\borb\b|aether|tesseract|oggetto|spada'), ('lu', r'\bdove\b|citta|pianeta|paese|regno|luogo|isola|\bin quale (citta|paese|pianeta)'),
         ('po', r'poter|capacita|controlla|abilita|trasforma|assorbe|\bpotere\b'), ('re', r'padre|madre|fratell|sorella|amic|nemic|mentor|coniug|partner|figli|rapporto|sposa|allievo'),
         ('co', r'alla fine|come finisce|che cosa succede|che cosa accade|dopo|conseguenz|muore|si sacrifica|cosa fa'), ('cl', r'compare in|appare in|collega|prossimo film|sequel|seguito|serie'),
         ('cu', r'attore|attrice|interpreta|diretto|regista|premio|oscar|anno|uscita|\bnome\b'), ('pe', r'^chi e\b|\bchi sono\b|\bchi\b')]
def dim_of(q):
    d = q['q2'].get('dim')
    if d: return d, 'esplicita'
    t = norm(q['q'])
    for k, rx in RULES:
        if re.search(rx, t): return k, 'inferita'
    return ('tr' if q['q2']['tm'] == 'T' else 'ev'), 'inferita'
def main():
    qs = load(); M = collections.defaultdict(lambda: collections.Counter()); src = collections.Counter(); op = {}
    for q in qs:
        d, s = dim_of(q); w = q['q2']['w']; M[w][d] += 1; src[s] += 1; op[w] = (q['q2']['g'], q['q2']['opera'])
    out = dict(schema=1, dim_src=dict(src), dimensioni=[k for k, _ in DIMS], opere={w: dict(titolo=op[w][1], gruppo=op[w][0], tot=sum(M[w].values()), dim=dict(M[w]), vuote=[k for k, _ in DIMS if not M[w][k]]) for w in sorted(M)})
    json.dump(out, open(R + '/data/quiz/q2/copertura.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    os.makedirs(R + '/docs/quiz2', exist_ok=True)
    L = ['# Q2 — matrice di copertura per opera', '', 'Dimensioni: ' + ', '.join(n for _, n in DIMS) + '. Le dimensioni non esplicite sono INFERITE lessicalmente (euristica).', '',
         '| Opera | Gr. | Tot | ' + ' | '.join(k for k, _ in DIMS) + ' | Vuote |', '|' + '---|' * (len(DIMS) + 4)]
    for w, o in out['opere'].items(): L.append('| %s (%s) | %s | %d | %s | %d |' % (o['titolo'], w, o['gruppo'], o['tot'], ' | '.join(str(o['dim'].get(k, 0)) for k, _ in DIMS), len(o['vuote'])))
    open(R + '/docs/quiz2/COPERTURA_Q2.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    tot = collections.Counter(); [tot.update(o['dim']) for o in out['opere'].values()]
    print('dimensioni totali', dict(tot)); print('opere con ≥1 dimensione vuota', sum(1 for o in out['opere'].values() if o['vuote']), 'su', len(out['opere']))
    print('opere con meno di 5 domande:', [(w, o['tot']) for w, o in out['opere'].items() if o['tot'] < 5][:40])
if __name__ == '__main__': main()
