#!/usr/bin/env python3
"""R30 – importa i lotti di nuove domande (data/quiz/q2/r30/lotto*.txt, 11 colonne: 10 standard + passo probatorio LETTERALE).
Per ogni riga verifica che il passo compaia alla lettera in una pagina acquisita (quiz-raw) dell'opera; solo allora registra
'documentata' con permalink (pagina+oldid). Fonte singola secondaria (Wikipedia) = mai 'verificata'. Idempotente.
Uso: python3 tools/quiz_r30_lotto.py [/tmp/qr] [--scrivi]"""
import glob, json, os, re, sys, unicodedata
a = [x for x in sys.argv[1:] if not x.startswith('--')]; RAW = a[0] if a else '/tmp/qr'
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2')
def nz(s): return re.sub(r'\s+', ' ', s.replace('’', "'").replace('“', '"').replace('”', '"')).strip().lower()
def fold(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn').strip()
works = {}
for l in open(os.path.join(D, 'works.tsv'), encoding='utf-8'):
    if not l.startswith('#'):
        f = l.rstrip('\n').split('¦'); works[f[0]] = f
cache = {}
def pages(w):
    if w not in cache:
        out = []
        for pat in ('src_%s.json', 'ep_%s.json', 'r30_%s.json'):
            p = os.path.join(RAW, pat % w)
            if os.path.exists(p):
                for pg in json.load(open(p, encoding='utf-8')).get('pagine', []):
                    txt = (pg.get('testo') or '') + '\n' + '\n'.join(e.get('riassunto', '') for e in pg.get('episodi', []))
                    out.append((pg['titolo'], pg['url'] if pat.startswith('r30') else 'https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (pg['url'].rsplit('/', 1)[1], pg['revid']), pg['revid'], nz(txt), pg.get('sito', 'wikipedia')))
        cache[w] = out
    return cache[w]
existing = set()
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if isinstance(d, dict):
        for x in d.get('q', []):
            if not x['tag'].startswith(('r30-', 'r31-', 'r33-')): existing.add((x['q2']['w'], fold(x['opts'][0])))
rows = []; bad = []; dup = []; keys = set()
for fn in sorted(glob.glob(os.path.join(D, 'r30/lotto*.txt'))):
    for n, l in enumerate(open(fn, encoding='utf-8'), 1):
        f = l.rstrip('\n').split('¦')
        if len(f) != 11: bad.append((os.path.basename(fn), n, 'colonne %d' % len(f))); continue
        w, k, passo = f[0], f[3], f[10]
        if k in keys: bad.append((fn, n, 'chiave duplicata ' + k)); continue
        keys.add(k)
        if w not in works: bad.append((k, n, 'opera sconosciuta')); continue
        hit = next((p for p in pages(w) if nz(passo) in p[3]), None)
        if not hit: bad.append((k, n, 'passo non trovato alla lettera')); continue
        if (w, fold(f[5])) in existing: dup.append((k, f[5]))
        rows.append((f[:10], hit, passo, works[w]))
print('righe valide', len(rows), '| errori', len(bad), '| concetti già coperti', len(dup))
for b in bad: print('  ERR', b)
for k, c in dup: print('  GIA-COPERTO', k, c)
if '--scrivi' in sys.argv:
    skip = {k for k, _ in dup}
    rows = [r for r in rows if r[0][3] not in skip]
    with open(os.path.join(D, 'src/r30_lotto2.tsv'), 'w', encoding='utf-8') as g:
        for f, *_ in rows: g.write('¦'.join(f) + '\n')
    for nm, add in (('verifiche_w3q.tsv', lambda f, h, p, w: '%s¦documentata¦%s' % (f[3], h[1])),
                    ('evidenze_w3q.tsv', lambda f, h, p, w: '%s¦R30 passo letto in «%s» (oldid %s): %s' % (f[3], h[0], h[2], p))):
        pth = os.path.join(D, nm); kk = {r[0][3] for r in rows}; L = [l for l in open(pth, encoding='utf-8').read().split('\n') if not l.startswith('r30-') and l != '' and l.split('¦')[0] not in kk]  # idempotente: rimuove le voci delle chiavi riscritte (evita duplicati ad ogni --scrivi)
        L += [add(*r) for r in rows]; open(pth, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    with open(os.path.join(D, 'r30/r30_registro_domande.tsv'), 'w', encoding='utf-8') as g:
        g.write('# chiave\topera\tgruppo\tsottogruppo\tuniverso/continuità\tdifficoltà\tstato\ttipo fonte\tpermalink\tpassaggio probatorio (letterale)\tdomanda\trisposta\talternative\tspiegazione\n')
        for f, h, p, w in rows:
            g.write('\t'.join([f[3], f[0], w[2], w[3], w[2], f[1], 'documentata', ('secondaria (Wikipedia, CC BY-SA 4.0)' if h[4] == 'wikipedia' else 'secondaria (wiki amatoriale %s, CC BY-SA: non verifica indipendente)' % h[4]), h[1], p, f[4], f[5], ' | '.join(f[6:9]), f[9]]) + '\n')
    print('scritte', len(rows))
