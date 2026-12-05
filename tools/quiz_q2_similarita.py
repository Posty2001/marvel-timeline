#!/usr/bin/env python3
"""Q2 — controlli anti-ripetizione multilivello (0 €, solo libreria standard, locali).
A duplicati testuali esatti · B duplicati semantici (coseno su TF-IDF locale con normalizzazione delle entità)
C duplicati concettuali tra opere/universi/formati (stessa risposta + stesso nucleo) · D concentrazione (risposta, entità, opera)
E domande inverse (la risposta dell'una è il soggetto dell'altra e viceversa).
Esito: data/quiz/q2/similarita.json (bloccanti = A e B ≥ 0,85 nella stessa opera; il resto = casi dubbi per revisione editoriale).
Uso: python3 tools/quiz_q2_similarita.py [--verifica]"""
import json, glob, os, re, sys, math, collections, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STOP = set('il lo la i gli le un uno una di a da in con su per tra fra e o ma che chi cosa quale quali come dove quando perche del dello della dei degli delle al allo alla ai agli alle dal dallo dalla dai dagli dalle nel nello nella nei negli nelle sul sullo sulla sui sugli sulle film serie nel suo sua suoi sue viene è sono ha hanno ed anche poi piu più non se si ne lui lei loro nella nel'.split())
ALIAS = {'spiderman': 'spider man', 'spider-man': 'spider man', 'ironman': 'iron man', 'doc ock': 'doctor octopus', 'doc': 'doctor', 'octavius': 'doctor octopus', 'goblin': 'green goblin', 'logan': 'wolverine', 'wade': 'deadpool', 'stark': 'tony stark', 'banner': 'bruce banner', 'rogers': 'steve rogers', 'parker': 'peter parker'}
def norm(s):
    s = unicodedata.normalize('NFD', str(s).lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r'[^a-z0-9 ]+', ' ', s); s = re.sub(r'\s+', ' ', s).strip()
    for a, b in ALIAS.items(): s = re.sub(r'\b' + re.escape(a) + r'\b', b, s)
    return s
def toks(s): return [w for w in norm(s).split() if w not in STOP and len(w) > 2]
def load():
    qs = []
    for f in sorted(glob.glob(R + '/quiz2/data/q2/[A-Z]*.json')):
        if f.endswith('profili.json'): continue
        qs += json.load(open(f, encoding='utf-8'))['q']
    return qs
def cos(a, b, idf):
    va = {t: idf.get(t, 1) for t in set(a)}; vb = {t: idf.get(t, 1) for t in set(b)}
    num = sum(va[t] * vb[t] for t in va if t in vb); den = math.sqrt(sum(v * v for v in va.values())) * math.sqrt(sum(v * v for v in vb.values()))
    return num / den if den else 0.0
def analizza(qs):
    n = len(qs); df = collections.Counter(); T = []
    for q in qs:
        t = toks(q['q'] + ' ' + q['opts'][0]); T.append(t); df.update(set(t))
    idf = {t: math.log((n + 1) / (c + 1)) + 1 for t, c in df.items()}
    ex = collections.defaultdict(list)
    for i, q in enumerate(qs): ex[norm(q['q'])].append(i)
    A = [[qs[i]['id'] for i in v] for v in ex.values() if len(v) > 1]
    B, C = [], []; Q = [toks(q['q']) for q in qs]
    for i in range(n):
        for j in range(i + 1, n):
            qi, qj = qs[i], qs[j]; s = cos(T[i], T[j], idf); sq = cos(Q[i], Q[j], idf); same_ans = norm(qi['opts'][0]) == norm(qj['opts'][0])
            if sq >= .6 or s >= .6:
                same_work = qi['q2']['w'] == qj['q2']['w']
                rec = dict(a=qi['id'], b=qj['id'], s=round(max(s, sq), 2), ans=same_ans, stessa_opera=same_work)
                if same_work and max(s, sq) >= .85: B.append(dict(rec, livello='bloccante' if same_ans else 'dubbio'))
                elif same_ans and not same_work: C.append(rec)
                elif max(s, sq) >= .7: B.append(dict(rec, livello='dubbio'))
    # E inverse: la risposta di i compare come soggetto di j e viceversa (stessa opera)
    E = []; by = collections.defaultdict(list)
    for i, q in enumerate(qs): by[q['q2']['w']].append(i)
    for w, ids in by.items():
        for a in range(len(ids)):
            for b in range(a + 1, len(ids)):
                i, j = ids[a], ids[b]; ai, aj = norm(qs[i]['opts'][0]), norm(qs[j]['opts'][0])
                if len(ai) > 3 and len(aj) > 3 and ai in norm(qs[j]['q']) and aj in norm(qs[i]['q']): E.append(dict(a=qs[i]['id'], b=qs[j]['id'], opera=w))
    # D concentrazione
    ans = collections.Counter(norm(q['opts'][0]) for q in qs); per_w = collections.Counter(q['q2']['w'] for q in qs)
    ent = collections.Counter()
    for q in qs:
        for m in set(re.findall(r'\b[A-Z][a-zà-ù]{2,}(?: [A-Z][a-zà-ù]{2,})?', q['q'])):
            if m.lower() not in STOP: ent[(q['q2']['g'], m)] += 1
    D = dict(risposte_ripetute=[(a, c) for a, c in ans.most_common(15) if c >= 3], entita_frequenti=[(f'{g}:{m}', c) for (g, m), c in ent.most_common(15)],
             opere_sbilanciate=[(w, c) for w, c in per_w.most_common(8)])
    # coppie giudicate DISTINTE in revisione editoriale (data/quiz/q2/similarita_ok.tsv: chiaveA¦chiaveB¦motivo): non più segnalate, ma contate
    okp = set(); okf = os.path.join(R, 'data/quiz/q2/similarita_ok.tsv'); tag = {q['id']: q['tag'] for q in qs}
    if os.path.exists(okf):
        for l in open(okf, encoding='utf-8'):
            f = l.rstrip('\n').split('¦')
            if len(f) >= 3 and not l.startswith('#'): okp.add(frozenset((f[0], f[1])))
    ok = lambda x: frozenset((tag.get(x['a']), tag.get(x['b']))) in okp
    acc = sum(1 for x in B + C if ok(x)); B = [x for x in B if not ok(x)]; C = [x for x in C if not ok(x)]
    E = [x for x in E if not ok(x)]  # E: coppie esaminate e motivate in similarita_ok.tsv
    return dict(schema=1, accettate_distinte=acc, domande=n, A_esatti=A, B_semantici=B, C_concettuali=C, D_concentrazione=D, E_inverse=E,
                sintesi=dict(A=len(A), B_bloccanti=sum(1 for x in B if x['livello'] == 'bloccante'), B_dubbi=sum(1 for x in B if x['livello'] == 'dubbio'), C=len(C), E=len(E)))
if __name__ == '__main__':
    r = analizza(load()); json.dump(r, open(R + '/data/quiz/q2/similarita.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(r['sintesi'])); print('D:', json.dumps(r['D_concentrazione'], ensure_ascii=False)[:700])
    sys.exit(1 if (r['sintesi']['A'] or r['sintesi']['B_bloccanti']) and '--verifica' in sys.argv else 0)
