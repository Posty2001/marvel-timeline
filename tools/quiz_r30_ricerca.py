#!/usr/bin/env python3
"""R30 – ricerca deterministica di passi candidati per le domande «indicata» (o senza evidenza) nelle pagine acquisite (src_/ep_/r30_).
Candidato = frase che contiene la risposta corretta E >=2 termini distintivi della domanda. NON è una verifica: serve alla lettura umana.
Uso: python3 tools/quiz_r30_ricerca.py [/tmp/qr] > data/quiz/q2/r30/r30_indicata_candidati.tsv"""
import glob, json, os, re, sys, unicodedata
RAW = sys.argv[1] if len(sys.argv) > 1 else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def fold(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
def toks(s): return [t for t in re.findall(r'[a-z0-9]+', fold(s)) if len(t) > 3]
STOP = set('quale quali chi come perche dove quando nella nello della delle degli dello nel nella film serie episodio stagione personaggio viene sono questo questa dopo prima anche loro suo sua suoi sue cosa fatto fanno'.split())
cache = {}
def sentences(w):
    if w in cache: return cache[w]
    out = []
    for pat, kind in (('src_%s.json', 'src'), ('ep_%s.json', 'ep'), ('r30_%s.json', 'r30')):
        p = os.path.join(RAW, pat % w)
        if not os.path.exists(p): continue
        for pg in json.load(open(p, encoding='utf-8')).get('pagine', []):
            txt = (pg.get('testo') or '') + '\n' + '\n'.join(e.get('riassunto', '') for e in pg.get('episodi', []))
            url = pg['url'] if kind == 'r30' else 'https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (pg['url'].rsplit('/', 1)[1], pg['revid'])
            for s in re.split(r'(?<=[.!?])\s+|\n+', txt):
                s = s.strip()
                if 40 < len(s) < 420: out.append((pg['titolo'], url, s, fold(s), kind))
    cache[w] = out; return out
rows = []
for f in sorted(glob.glob(os.path.join(R, 'quiz2/data/q2/*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    if not isinstance(d, dict): continue
    for x in d.get('q', []):
        q2 = x['q2']
        if q2.get('vf') != 'indicata': continue
        ans = fold(re.sub(r'\(.*?\)', '', x['opts'][0])); at = toks(ans)
        if not at: continue
        qt = [t for t in toks(x['q']) if t not in STOP]; best = None
        for tit, url, s, fs, kind in sentences(q2['w']):
            a_ok = sum(t in fs for t in at) >= max(1, int(len(at) * 0.7 + .5))
            if not a_ok: continue
            sc = sum(t in fs for t in qt)
            if sc >= 2 and (best is None or sc > best[0]): best = (sc, tit, url, s, kind)
        if best: rows.append((x['q2']['cn'], x['q2']['w'], x['q'][:110], x['opts'][0][:60], best[4], best[0], best[1], best[2], best[3][:300]))
print('# tag\topera\tdomanda\trisposta\tkind\tscore\tpagina\turl\tfrase')
for r in rows: print('\t'.join(map(str, r)))
sys.stderr.write('indicata con candidato: %d\n' % len(rows))
