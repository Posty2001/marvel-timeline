#!/usr/bin/env python3
"""Q2 · generatore di domande dai dati STRUTTURATI verificati del repo (relazioni verificate dell'Atlas, apparizioni delle identità).
Scrive data/quiz/q2/src_gen/*.tsv (stesso formato delle domande curate) e data/quiz/q2/verifiche_gen.tsv (promozioni a «verificata»
SOLO per relazioni con verifica 'verificata' e fonte esterna). Deterministico, 0 €, nessuna rete."""
import json, re, os, hashlib, collections, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(R, 'data/quiz/q2'); SEP = '¦'
def J(p): return json.load(open(os.path.join(R, p), encoding='utf-8'))
def h(s): return int(hashlib.sha1(s.encode()).hexdigest()[:8], 16)
ID = J('data/atlante/identita.json'); REL = J('data/atlante/relazioni.json')['relazioni']
qs = open(os.path.join(R, 'quiz/index.html'), encoding='utf-8').read()
CAT = json.loads(re.search(r'id="quizCatalogData"[^>]*>(.*?)</script>', qs, re.S).group(1))['titles']
TIT = {t['id']: t for t in CAT}
WORKS = {}  # N° -> (code, g, sg)
for l in open(os.path.join(D, 'works.tsv'), encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    f = l.rstrip('\n').split(SEP)
    if f[4]: WORKS[f[4]] = (f[0], f[2], f[3])
NAME = {}; INFO = {}
for i in ID['identita']:
    NAME[i['id']] = i['nome']; INFO[i['id']] = i
for k in ('hub', 'mantelli'):
    for i in ID[k]: NAME.setdefault(i['id'], i['nome'])
for fn in ('organizzazioni',):
    for v in J('data/atlante/%s.json' % fn)['voci']: NAME.setdefault(v['id'], v['nome'])
UG = {'uni-earth-199999-mcu': ('MCU', 'TR'), 'uni-earth-96283-raimi-verse': ('SPI', 'RAIMI'), 'uni-earth-120703-garfield-verse': ('SPI', 'WEBB'),
      'uni-sony-s-spider-man-universe-ssu': ('SPI', 'SSU'), 'uni-spider-verse-sony-animato': ('SPI', 'SV'), 'uni-earth-10005-fox-verse': ('XMN', 'XMEN'),
      'uni-blade-verse': ('ALT', 'BLADE'), 'uni-daredevil-elektra-verse': ('ALT', 'DDEL'), 'uni-ghost-rider-verse': ('ALT', 'GR'), 'uni-fantastic-four-2005': ('ALT', 'FF')}
def code_of(i):
    """gruppo/sotto-gruppo/opera dalla PRIMA apparizione in un'opera del catalogo con codice; altrimenti dall'universo."""
    ap = sorted(INFO[i].get('apparizioni') or [])
    for n in ap:
        if n in WORKS: return WORKS[n]
    u = INFO[i].get('universo'); g = UG.get(u)
    return (None, g[0], g[1]) if g else (None, None, None)
def pop(i): return len(INFO[i].get('apparizioni') or [])
def base(n): return re.sub(r'\s*\([^)]*\)', '', n).strip().lower()
def slug(t): return re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', t.lower())).strip('-')
related = collections.defaultdict(set)
PAIRS = collections.defaultdict(set)
for r in REL: PAIRS[frozenset((r['da'], r['a']))].add(r['tipo'])
for r in REL: related[r['da']].add(r['a']); related[r['a']].add(r['da'])
def pool(i, kind='identita'):
    u = INFO[i].get('universo')
    c = [j for j, x in INFO.items() if x.get('universo') == u and x.get('conta_come_personaggio') and j != i and j not in related[i] and base(NAME[j]) != base(NAME[i]) and pop(j) >= 2]
    return sorted(c, key=lambda j: (-pop(j), j))[:40]
def opts3(i, correct, extra_ex=()):
    P = [j for j in pool(i) if j != correct]
    if len(P) < 3: return None
    s = sorted(P, key=lambda j: h(i + '|' + correct + '|' + j))[:3]
    return [NAME[j] for j in s]
LINES = []; VERS = []
def add(code, d, tm, k, q, c, w3, ex, ev):
    LINES.append(SEP.join([code, str(d), tm, k, q, c] + w3 + [ex])); VERS.append(SEP.join([k, 'verificata', ev]))
TPL = {'famiglia_genitore': None, 'famiglia_fratelli': 'Quale personaggio è fratello o sorella di {a}{u}?', 'famiglia_coniugi': 'Chi è il coniuge di {a}{u}?', 'partner': 'Chi è il partner sentimentale di {a}{u}?',
       'mentorato': 'Chi è il mentore di {a}{u}?', 'tradimento': 'Quale personaggio tradisce {a}{u}?', 'rivalita': 'Quale personaggio è un antagonista di {a}{u}?', 'alleanza': 'Quale personaggio è un alleato di {a}{u}?', 'amicizia': 'Quale personaggio è amico di {a}{u}?'}
SYM = {'famiglia_fratelli', 'famiglia_coniugi', 'partner', 'alleanza', 'amicizia', 'rivalita'}
seen = set()
# --- politica anti-ripetizione (Q2.r1): niente relazioni vaghe/multivalore (alleato, amico), una sola direzione per coppia simmetrica,
# coniugi > partner sulla stessa coppia, tradimento > rivalità sulla stessa coppia, mai coppie tra universi diversi (collisioni di nome), max 3 domande per soggetto
DROP_TYPES = {'alleanza', 'amicizia'}
PAIR_TYPES = collections.defaultdict(set)
for r in REL:
    if r.get('verifica') == 'verificata': PAIR_TYPES[frozenset((r['da'], r['a']))].add(r['tipo'])
PER_SUBJ = collections.Counter(); PER_TYPE_SUBJ = set(); SKIPPED = collections.Counter()
for r in sorted(REL, key=lambda r: (r['tipo'], r['da'], r['a'])):
    if r.get('verifica') != 'verificata' or r['tipo'] not in TPL or not str(r.get('fonte', [''])[0]).startswith('http'): continue
    if r['tipo'] in DROP_TYPES: SKIPPED['tipo_vago'] += 1; continue
    _pt = PAIR_TYPES[frozenset((r['da'], r['a']))]
    if r['tipo'] == 'partner' and 'famiglia_coniugi' in _pt: SKIPPED['partner_sotto_coniugi'] += 1; continue
    if r['tipo'] == 'rivalita' and 'tradimento' in _pt: SKIPPED['rivalita_sotto_tradimento'] += 1; continue
    if r['da'] in INFO and r['a'] in INFO and code_of(r['da'])[1:2] != code_of(r['a'])[1:2]: SKIPPED['universi_diversi'] += 1; continue
    da, a = r['da'], r['a']
    if da not in INFO or a not in INFO: continue
    if r['tipo'] == 'famiglia_genitore' and (r.get('qualifica') or '') not in ('padre', 'madre', 'padre adottivo', 'padre biologico'): continue
    if r['tipo'] in ('amicizia', 'alleanza') and 'rivalita' in PAIRS[frozenset((da, a))]: continue
    if r['tipo'] == 'rivalita' and PAIRS[frozenset((da, a))] & {'amicizia', 'alleanza', 'partner'}: continue
    pairs = [(da, a)] if r['tipo'] not in SYM else [((da, a) if (pop(a), a) >= (pop(da), da) else (a, da))]  # una sola direzione: soggetto = il più presente
    for x, y in pairs:  # domanda su y, risposta x
        code, g, sg = code_of(y)
        if not g: continue
        wc = code or {'MCU': 'MCX', 'SPI': 'SPX', 'XMN': 'XM1', 'ALT': 'AX'}[g]
        if r['tipo'] == 'famiglia_genitore':
            if (x, y) != (da, a): continue
            qual = (r.get('qualifica') or 'genitore'); qual = {'padre biologico': 'padre biologico', 'padre adottivo': 'padre adottivo'}.get(qual, qual)
            q = 'Chi è il %s di %s?' % (qual, NAME[y]) if qual in ('padre', 'padre biologico', 'padre adottivo') else ('Chi è la madre di %s?' % NAME[y] if qual == 'madre' else 'Chi è un genitore di %s?' % NAME[y])
        else:
            q = TPL[r['tipo']].format(a=NAME[y], u='')
        if r['tipo'] in ('rivalita', 'alleanza', 'amicizia') and len(related[y]) > 12: continue
        if (r['tipo'], y) in PER_TYPE_SUBJ and r['tipo'] != 'famiglia_genitore': SKIPPED['tipo_gia_per_soggetto'] += 1; continue
        if PER_SUBJ[y] >= 3: SKIPPED['tetto_soggetto'] += 1; continue
        o = opts3(y, x)
        if o is None: continue
        k = 'q2g-%s-%s-%s' % (r['tipo'][:5], slug(NAME[y])[:24], hashlib.sha1((x + y + r['tipo']).encode()).hexdigest()[:5])
        if k in seen: continue
        seen.add(k); PER_SUBJ[y] += 1; PER_TYPE_SUBJ.add((r['tipo'], y))
        d = 2 if min(pop(x), pop(y)) >= 5 else 3 if min(pop(x), pop(y)) >= 2 else 4
        ex = '%s — relazione «%s» documentata nel registro TVA Atlas e verificata su fonte esterna.' % (NAME[x], r['tipo'].replace('_', ' '))
        add(wc, d, 'P0', k, q, NAME[x], o, ex, r['fonte'][0])
# appartenenza
for r in REL:
    if r['tipo'] != 'appartenenza' or r.get('verifica') != 'verificata' or r['da'] not in INFO or r['a'] not in NAME: continue
    y, org = r['da'], r['a']; code, g, sg = code_of(y)
    if not g or not str(r.get('fonte', [''])[0]).startswith('http'): continue
    orgs = sorted({x['a'] for x in REL if x['tipo'] == 'appartenenza' and x['a'] in NAME and x['a'] != org and x['da'] not in ()} - {x['a'] for x in REL if x['tipo'] == 'appartenenza' and x['da'] == y})
    if len(orgs) < 3: continue
    o = [NAME[j] for j in sorted(orgs, key=lambda j: h(y + org + j))[:3]]
    k = 'q2g-appar-%s-%s' % (slug(NAME[y])[:24], hashlib.sha1((y + org).encode()).hexdigest()[:5])
    if k in seen: continue
    seen.add(k)
    wc = code or {'MCU': 'MCX', 'SPI': 'SPX', 'XMN': 'XM1', 'ALT': 'AX'}[g]
    add(wc, 3 if pop(y) >= 2 else 4, 'P0', k, 'A quale organizzazione appartiene %s?' % NAME[y], NAME[org], o, '%s fa parte di «%s» (relazione verificata su fonte esterna).' % (NAME[y], NAME[org]), r['fonte'][0])
os.makedirs(os.path.join(D, 'src_gen'), exist_ok=True)
open(os.path.join(D, 'src_gen/relazioni.tsv'), 'w', encoding='utf-8').write('\n'.join(LINES) + '\n')
open(os.path.join(D, 'verifiche_gen.tsv'), 'w', encoding='utf-8').write('\n'.join(VERS) + '\n')
print('scartate dalla politica anti-ripetizione', dict(SKIPPED)); print('generate', len(LINES), collections.Counter(l.split(SEP)[0] for l in LINES).most_common(12))

# ---- apparizioni: «In quale di questi titoli compare X?» (dati del catalogo interno: stato 'catalogo', NON verifica esterna) ----
AL = []; AV = []
for i, x in sorted(INFO.items()):
    ap = sorted(x.get('apparizioni') or [])
    if not x.get('conta_come_personaggio') or not (1 <= len(ap) <= 4) or len(related[i]) < 1 or not x.get('interpreti'): continue
    code, g, sg = code_of(i)
    if not g: continue
    own = [n for n in ap if n in TIT and WORKS.get(n)]
    if not own: continue
    pick = own[h(i) % len(own)]
    u = x.get('universo')
    same = sorted({n for n, t in TIT.items() if t.get('u') == u and n in WORKS and n not in ap and t.get('y') and t.get('r') != 'variante'}, key=lambda n: h(i + n))
    if len(same) < 3: continue
    w3 = ['«%s»' % TIT[n]['n'] for n in same[:3]]
    k = 'q2g-appar-' + slug(NAME[i])[:30] + '-' + pick
    wc = WORKS[pick][0]
    d = 2 if len(ap) >= 3 else 3
    AL.append(SEP.join([wc, str(d), 'P0', k, 'In quale di questi titoli compare %s?' % NAME[i], '«%s»' % TIT[pick]['n']] + w3 + ['%s compare in «%s» (apparizione registrata nel catalogo TVA Archives).' % (NAME[i], TIT[pick]['n'])]))
    AV.append(SEP.join([k, 'catalogo', 'catalogo interno TVA Archives (registro identità)']))
open(os.path.join(D, 'src_gen/apparizioni.tsv'), 'w', encoding='utf-8').write('\n'.join(AL) + '\n')
open(os.path.join(D, 'verifiche_gen.tsv'), 'a', encoding='utf-8').write('\n'.join(AV) + '\n')
print('apparizioni', len(AL))
