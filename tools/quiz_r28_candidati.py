#!/usr/bin/env python3
"""R28 – pipeline di VALIDAZIONE (non di importazione) dei candidati R09/R07: 655 da leggere in fonte, 532 possibili sovrapposizioni
(421 PRIORITA_DUPLICATO + 56 SOVRAPPOSIZIONE_MANUALE + 55 RISCONTRO_LESSICALE), 3 bozze R08 (restano staging).
Per ogni candidato: fonte acquisita? passo lessicale (soggetto+oggetto nella stessa frase)? concetto già coperto (opera+oggetto)? chiave vicina ancora attiva?
Uso: python3 tools/quiz_r28_candidati.py <cartella audit R25/05_candidati> [/tmp/qr] [--scrivi]. Nessuna domanda/fatto/stato viene creato."""
import glob, json, os, re, sys, unicodedata, collections
a = [x for x in sys.argv[1:] if not x.startswith('--')]
AUD = a[0] if a else '/tmp/r25/05_candidati'; RAW = a[1] if len(a) > 1 else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(R, 'data/quiz/q2/r28')
def fold(s): return re.sub(r'\s+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')).strip()
def rd(f):
    L = [l.rstrip('\n').split('¦') for l in open(os.path.join(AUD, f), encoding='utf-8')]; return L[0], L[1:]
Q = {}
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if isinstance(d, dict):
        for x in d.get('q', []): Q[x['tag']] = x
conc = {(x['q2']['w'], fold(x['opts'][0])) for x in Q.values()}
retired = set(json.load(open(os.path.join(R, 'data/quiz/q2/registro_id.json'), encoding='utf-8')).get('ritirati', {})) if os.path.exists(os.path.join(R, 'data/quiz/q2/registro_id.json')) else set()
def pages(w):
    out = []
    for pat in ('src_%s.json', 'ep_%s.json'):
        p = os.path.join(RAW, pat % w)
        if os.path.exists(p): out += json.load(open(p, encoding='utf-8')).get('pagine', [])
    return out
cache = {}
def sentences(w):
    if w not in cache:
        cache[w] = [(pg.get('titolo'), pg.get('revid'), s) for pg in pages(w) for s in re.split(r'(?<=[\.\?!])\s+|\n+', pg.get('testo', '')) if len(s) > 25]
    return cache[w]
def toks(t): return [fold(w) for w in re.findall(r"[\wÀ-ÿ'\-]{4,}", t)][:6]
h, r = rd('audit_710.tsv'); ix = {k: i for i, k in enumerate(h)}
h2, r2 = rd('audit_candidati.tsv'); jx = {k: i for i, k in enumerate(h2)}
rows = []
for x in r:
    w, sog, ob = x[ix['opera']], x[ix['soggetto']], x[ix['oggetto']]
    cl = 'lettura-fonte' if x[ix['esito_R09']] == 'LETTURA_FONTE_NECESSARIA' else 'sovrapposizione-lessicale'
    ss = sentences(w); stato = 'fonte-non-acquisita' if not ss else 'passo-non-trovato'; pas = ('', '', '')
    if ss:
        ts, to = toks(sog)[:2], toks(ob)[:2]
        for t, rv, s in ss:
            fs = fold(s)
            if ts and to and all(k in fs for k in ts) and all(k in fs for k in to): stato = 'passo-lessicale-da-leggere'; pas = (t, rv, s[:260]); break
        else:
            for t, rv, s in ss:
                fs = fold(s)
                if ts and all(k in fs for k in ts) and any(k in fs for k in to): stato = 'passo-parziale-da-leggere'; pas = (t, rv, s[:260]); break
    near = x[ix['chiave_vicina_automatica']]
    cov = 'concetto-gia-coperto' if (w, fold(ob)) in conc else 'concetto-nuovo-potenziale'
    rows.append([x[ix['indice_R07']], w, sog, x[ix['relazione']], ob, cl, stato, cov, near, 'attiva' if near in Q else ('ritirata' if near in retired else 'assente'), x[ix['score_euristico']], *pas])
for x in r2:
    e = x[jx['esito_R08']]
    if e in ('PRIORITA_DUPLICATO', 'SOVRAPPOSIZIONE_MANUALE', 'BOZZA_MANUALE', 'EVIDENZA_INSUFFICIENTE_O_AMBIGUA'):
        near = x[jx['chiave_vicina_automatica']]
        rows.append([x[jx['indice_R07']], x[jx['opera']], x[jx['soggetto']], x[jx['relazione']], x[jx['oggetto']], {'PRIORITA_DUPLICATO': 'sovrapposizione-priorita', 'SOVRAPPOSIZIONE_MANUALE': 'sovrapposizione-manuale', 'BOZZA_MANUALE': 'bozza-staging', 'EVIDENZA_INSUFFICIENTE_O_AMBIGUA': 'evidenza-insufficiente'}[e], 'non-valutato', 'concetto-gia-coperto' if (x[jx['opera']], fold(x[jx['oggetto']])) in conc else 'concetto-nuovo-potenziale', near, 'attiva' if near in Q else ('ritirata' if near in retired else 'assente'), x[jx['score_euristico']], '', '', ''])
c = collections.Counter((x[5], x[6]) for x in rows); cv = collections.Counter(x[7] for x in rows)
riep = dict(totale=len(rows), per_classe=collections.Counter(x[5] for x in rows), lettura_fonte_per_stato=collections.Counter(x[6] for x in rows if x[5] == 'lettura-fonte'),
            sovrapposizioni_totali=sum(1 for x in rows if 'sovrapposizione' in x[5]), copertura_concetti=cv, nota='nessuna importazione; i passi sono candidati lessicali da leggere; le 3 bozze R08 restano staging')
print(json.dumps(riep, ensure_ascii=False, indent=1, default=dict))
if '--scrivi' in sys.argv:
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, 'r28_candidati_pipeline.tsv'), 'w', encoding='utf-8') as g:
        g.write('# indice\topera\tsoggetto\trelazione\toggetto\tclasse\tstato_fonte\tcopertura_concetto\tchiave_vicina\tchiave_vicina_stato\tscore\tpagina\trevid\tpasso (candidato, NON verifica)\n')
        for x in rows: g.write('\t'.join(map(str, x)) + '\n')
    json.dump(riep, open(os.path.join(OUT, 'r28_candidati_riepilogo.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=dict)
