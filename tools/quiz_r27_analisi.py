#!/usr/bin/env python3
"""R27 — analisi documentale dei 194 casi della coda R23 sulle fonti integrali `quiz-raw`.
Produce registri di LAVORO (non verifiche): nessuno stato di verifica viene modificato.
Uso: python3 tools/quiz_r27_analisi.py --raw /tmp/qr --coda /tmp/r25/03_fonti/R23_coda_prioritaria.tsv [--scrivi]"""
import argparse, csv, glob, json, os, re, sys, collections
ap = argparse.ArgumentParser()
ap.add_argument('--raw', default='/tmp/qr'); ap.add_argument('--coda', default='/tmp/r25/03_fonti/R23_coda_prioritaria.tsv')
ap.add_argument('--scrivi', action='store_true'); a = ap.parse_args()
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(R, 'data/quiz/q2/r27')

# alias IT->EN minimi (solo traduzioni di nomi comuni delle domande; nessuna inferenza)
ALIAS = {'avvoltoio': ['vulture'], 'ciclope': ['cyclops'], 'mistica': ['mystique'], 'fenice': ['phoenix'], 'tuono': ['thunder'],
         'capitan america': ['captain america'], 'visione': ['vision'], 'vedova nera': ['black widow'], 'pantera nera': ['black panther'],
         'uomo ragno': ['spider-man'], 'uomo formica': ['ant-man'], 'falco': ['falcon'], 'bufera': ['storm'], 'tempesta': ['storm'],
         'mietitore': ['reaper'], 'distruttore': ['destroyer'], 'strega scarlatta': ['scarlet witch'], 'dottor strange': ['doctor strange'],
         'sconfitto': ['defeat'], 'zio': ['uncle'], 'nonna': ['grandmother']}
STOP = set('Chi Quale Quali Quando Dove Come Cosa Che Perché In Il La Lo Le Gli Un Una Nel Nella Per Di Da Con Su Tra Fra Dopo Prima Durante Se Non È E Ma Ha Hanno Viene Vengono Sono Era'.split())
def anchors(t):
    t = re.sub(r'\([^)]*\)', ' ', t)
    out = []
    for m in re.finditer(r"«([^»]+)»", t): out.append(m.group(1))
    t2 = re.sub(r"«[^»]+»", ' ', t)
    for part in re.split(r'[/,;]', t2):
        toks = re.findall(r"[A-ZÀ-Ý][\w'’\-\.]+(?:\s+[A-ZÀ-Ý][\w'’\-\.]+)*", part)
        for s in toks:
            w = [x for x in s.split() if x not in STOP]
            if w: out.append(' '.join(w))
    out += re.findall(r'\b(?:19|20)\d\d\b', t)
    low = t.lower()
    for k, v in ALIAS.items():
        if k in low: out += v
    res = []
    for x in out:
        x = x.strip(" .'’").lower()
        if len(x) >= 3 and x not in res: res.append(x)
    return res
def norm(s): return re.sub(r"[’`]", "'", s.lower())

# pagine raw
PAGES = []   # (code, titolo, url, revid, testo)
for f in glob.glob(os.path.join(a.raw, 'src_*.json')):
    d = json.load(open(f, encoding='utf-8'))
    for p in d.get('pagine', []):
        PAGES.append((d['codice'], p.get('titolo', ''), p.get('url', ''), p.get('revid'), p.get('testo', '')))
def sents(t): return [s.strip() for s in re.split(r'(?<=[.!?])\s+|\n+', t) if len(s.strip()) > 25]
SENT = {}
for c, ti, u, r, t in PAGES: SENT[(c, ti, r)] = sents(t)
BYCODE = collections.defaultdict(list)
for c, ti, u, r, t in PAGES: BYCODE[c].append((ti, u, r))

# domande correnti
QS = {}
for f in glob.glob(os.path.join(R, 'quiz2/data/q2/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    if isinstance(d, dict) and 'q' in d and f.split('/')[-1] != 'profili.json':
        for x in d['q']: QS[x.get('tag')] = x
def revid_of(url):
    m = re.search(r'oldid=(\d+)', url or ''); return int(m.group(1)) if m else None
def title_of(url):
    m = re.search(r'title=([^&]+)', url or '') or re.search(r'/wiki/([^?#]+)', url or '')
    return re.sub(r'_', ' ', m.group(1)) if m else ''

rows = list(csv.DictReader(open(a.coda, encoding='utf-8'), delimiter='\t'))
ris = []
for r in rows:
    k = r['chiave']; x = QS.get(k)
    rec = {'chiave': k, 'priorita': r['priorita'], 'opera': r['opera'], 'stato_R23': r['stato_originale']}
    if not x:
        rec.update(stato_corrente='fuori-pool', esito='non-in-pool', passo='', fonte='', note='non presente nel catalogo corrente (ritirata/staging)'); ris.append(rec); continue
    q = x['q']; corr = x['opts'][0]; ex = x.get('ex', ''); q2 = x.get('q2', {})
    ev = q2.get('ev') or (x['src'][0]['u'] if x.get('src') else '')
    code = q2.get('w'); aq = anchors(q); aa = anchors(corr)
    if not aa: aa = anchors(ex)
    # pagine candidate: quelle dell'opera (codice) + quella citata come evidenza
    cand = [(c, ti, u, rv) for c, ti, u, rv, t in PAGES if c == code or (revid_of(ev) and rv == revid_of(ev))]
    if not cand: cand = [(c, ti, u, rv) for c, ti, u, rv, t in PAGES if c == code]
    best = []
    def scan(pool):
        out = []
        for (c, ti, u, rv) in pool:
            for s in SENT[(c, ti, rv)]:
                n = norm(s); A = [t for t in aa if t in n]; Q = [t for t in aq if t in n and t not in A]
                sc = 2 * len(A) + len(Q) if A else 0
                if (len(A) >= 1 and len(Q) >= 2) or (len(A) >= 2 and len(Q) >= 1): out.append((sc, len(A), len(Q), ti, rv, s))
        return sorted(out, key=lambda z: -z[0])
    best = scan(cand)
    esito = 'candidato-forte' if best else ''
    if not best:
        # risposta presente ma non nello stesso periodo della domanda
        part = []
        for (c, ti, u, rv) in cand:
            for s in SENT[(c, ti, rv)]:
                n = norm(s)
                if any(t in n for t in aa): part.append((1, 1, 0, ti, rv, s)); break
        if part: best = part[:1]; esito = 'candidato-debole'
    # associazione: la risposta e' altrove?
    altrove = []
    if not esito:
        esito = 'nessun-riscontro-testo'
        for c, ti, u, rv, t in PAGES:
            if c == code: continue
            n = norm(t)
            if aa and sum(1 for z in aa if z in n) >= max(1, min(2, len(aa))) and any(z in n for z in aq if z not in aa):
                altrove.append(f'{c}:{ti}')
        if altrove: esito = 'associazione-sospetta'
    p = best[0] if best else None
    rec.update(stato_corrente=q2.get('vf', ''), domanda=q, risposta=corr, codice_opera=code, fonte_citata=ev,
               esito=esito, passo=(p[5][:400] if p else ''), fonte=(f"{p[3]} (oldid {p[4]})" if p else ''),
               altrove=' | '.join(altrove[:4]), n_pagine_opera=len(cand))
    ris.append(rec)
c = collections.Counter((r['priorita'], r['esito']) for r in ris); ce = collections.Counter(r['esito'] for r in ris)
print(json.dumps({'totale': len(ris), 'esiti': ce, 'per_priorita': {f'{k[0]}/{k[1]}': v for k, v in sorted(c.items())}}, ensure_ascii=False))
if a.scrivi:
    os.makedirs(OUT, exist_ok=True)
    cols = ['chiave', 'priorita', 'opera', 'stato_corrente', 'esito', 'domanda', 'risposta', 'fonte_citata', 'fonte', 'passo', 'altrove']
    with open(os.path.join(OUT, 'r27_casi.tsv'), 'w', encoding='utf-8') as f:
        f.write('# R27 — esito automatico (candidato, NON verifica). Colonne: ' + '\t'.join(cols) + '\n')
        for r in ris: f.write('\t'.join(str(r.get(k, '')).replace('\t', ' ').replace('\n', ' ') for k in cols) + '\n')
    json.dump({'totale': len(ris), 'esiti': dict(ce), 'nuove_certificazioni': 0}, open(os.path.join(OUT, 'r27_riepilogo.json'), 'w'), ensure_ascii=False, indent=1)
