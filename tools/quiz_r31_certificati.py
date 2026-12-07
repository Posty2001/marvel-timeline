#!/usr/bin/env python3
"""R31 – registro dei 100 fatti candidati con 1° e 2° permalink, 1° e 2° passo letterale e giudizio motivato di indipendenza.
Esito invariato: nessun fatto «verificata» (nessuna fonte primaria accessibile; wiki secondarie con possibile origine comune).
Uso: python3 tools/quiz_r31_certificati.py [/tmp/qr]  → data/quiz/q2/r31/r31_fatti_candidati.tsv"""
import json, glob, os, re, sys, unicodedata
RAW = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/data/quiz/q2'
def f(s): return re.sub(r'\s+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace('’', "'")) if unicodedata.category(c) != 'Mn'))
STOP = set('il lo la le un una di da in con per che chi quale quali del dei della nel nella ha ho e'.split())
pag = {}
def pages(w):
    if w not in pag:
        L = []
        for pat in ('src_%s.json', 'ep_%s.json', 'r30_%s.json'):
            p = os.path.join(RAW, pat % w)
            if os.path.exists(p):
                for pg in json.load(open(p, encoding='utf-8'))['pagine']:
                    t = (pg.get('testo') or '') + '\n' + '\n'.join(e.get('riassunto', '') for e in pg.get('episodi', []))
                    u = pg['url'] if pat.startswith('r30') else 'https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (pg['url'].rsplit('/', 1)[1], pg['revid'])
                    L.append((pg.get('sito', 'wikipedia'), pg['titolo'], u, t))
        pag[w] = L
    return pag[w]
def frasi(t): return [x.strip() for x in re.split(r'(?<=[.!?])\s+|\n+', t) if len(x.strip()) > 20]
GIUD = {('wikipedia', 'mcuwiki'): 'Non indipendenti in modo dimostrabile: due wiki collaborative (Wikipedia e MCU Wiki, entrambe CC BY-SA) che descrivono la stessa opera; la sintesi della trama può derivare dalla stessa visione del film o l\'una dall\'altra. Non è una fonte primaria.',
        ('wikipedia', 'marveldb'): 'Non indipendenti in modo dimostrabile: Wikipedia e Marvel Database sono wiki collaborative; Marvel Database riporta i crediti dell\'albo ma come trascrizione, non come albo originale.',
        ('mcuwiki', 'wikipedia'): 'Non indipendenti in modo dimostrabile: due wiki collaborative sulla stessa opera, senza fonte primaria consultata.',
        ('marveldb', 'wikipedia'): 'Non indipendenti in modo dimostrabile: due wiki collaborative; la fonte primaria (albo/GCD) non è stata consultata (comics.org 403).',
        ('marveldb', 'mcuwiki'): 'Non indipendenti in modo dimostrabile: due wiki collaborative.', ('mcuwiki', 'marveldb'): 'Non indipendenti in modo dimostrabile: due wiki collaborative.'}
righe = []
for l in list(open(D + '/r30/r30_registro_domande.tsv', encoding='utf-8')) + list(open(D + '/r29/r29_registro_domande.tsv', encoding='utf-8')):
    if l.startswith('#') or len(righe) >= 100: continue
    r = l.rstrip('\n').split('\t'); key, w, ans, p1, url1, dom = r[0], r[1], r[11], r[9], r[8], r[10]
    s1 = [x[0] for x in pages(w) if f(p1) in f(x[3])]
    if not s1: continue
    qt = [t for t in re.findall(r'\w+', f(dom)) if len(t) > 3 and t not in STOP]
    best = None
    for sito, tit, url, t in pages(w):
        if sito in s1: continue
        for fr in frasi(t):
            ff = f(fr)
            if f(ans) in ff:
                sc = sum(1 for q in qt if q in ff)
                if best is None or sc > best[0]: best = (sc, url, fr, sito)
    if best:
        sup = 'diretto' if best[0] >= 2 else 'parziale (la frase contiene la risposta ma pochi termini della domanda)'
        righe.append((key, w, ans, url1, p1, best[1], best[2][:300], s1[0] + ' vs ' + best[3], sup, GIUD.get((s1[0], best[3]), 'Non indipendenti in modo dimostrabile: fonti secondarie collaborative.')))
with open(D + '/r31/r31_fatti_candidati.tsv', 'w', encoding='utf-8') as o:
    o.write('# R31: 100 fatti candidati – ESITO: nessuno certificato «verificata». Colonne: chiave\topera\trisposta\tpermalink_1\tpasso_1\tpermalink_2\tpasso_2\tsiti\tsupporto_2a_fonte\tgiudizio_indipendenza\n')
    for r in righe: o.write('\t'.join(r) + '\n')
print(len(righe), sum(1 for r in righe if r[8] == 'diretto'))
