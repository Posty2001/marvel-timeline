#!/usr/bin/env python3
"""Quiz Marvel 2.0 · Q2 — pipeline del database editoriale (0 €, incrementale, solo repo).
Sorgenti curate: data/quiz/q2/src/*.tsv (separatore «¦»), data/quiz/q2/works.tsv, profili in src/profili/*.tsv.
Uso: python3 tools/quiz_q2_build.py --scrivi | --verifica | --conteggi
Colonne domanda: opera¦diff¦tema+spoiler¦chiave-concetto¦domanda¦corretta¦errata1¦errata2¦errata3¦spiegazione
tema: T trama/eventi · P personaggi/origini/relazioni · W poteri/armi/artefatti · V varianti/universi/collegamenti · C citazioni/scene · X attori/registi/date/produzione; cifra = spoiler 0/1/2.
Profili: gruppo¦diff¦nome¦err1¦err2¦err3¦indizio1¦indizio2¦indizio3[¦indizio4[¦indizio5]]"""
import json, re, sys, glob, hashlib, os, unicodedata, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEP = '¦'
D = os.path.join(R, 'data/quiz/q2'); OUT = os.path.join(R, 'quiz2/data/q2')
TARGET = {'MCU': 1200, 'SPI': 500, 'XMN': 500, 'SER': 350, 'ALT': 300, 'ANI': 150, 'FUM': 100}
SPLIT = {'MCU': {'F1': 180, 'F2': 180, 'F3': 340, 'F4': 230, 'F5': 200, 'TR': 70},
         'SPI': {'RAIMI': 200, 'WEBB': 150, 'SSU': 90, 'SV': 60}, 'XMN': {'XMEN': 250, 'DEAD': 100, 'WOLV': 150},
         'SER': {'AOS': 80, 'DD': 70, 'JJ': 50, 'LC': 35, 'IF': 25, 'PU': 25, 'ACDF': 25, 'ALTRE': 40},
         'ALT': {'BLADE': 100, 'FF': 70, 'GR': 60, 'DDEL': 30, 'HULK': 30, 'ALTRI': 10},
         'ANI': {'XMA': 40, 'SMA': 35, 'AVA': 35, 'ALT': 20, 'FILM': 20}, 'FUM': {'ERE': 30, 'EVE': 25, 'XMC': 20, 'SMC': 15, 'ALT': 10}}
MIX = {'T': .35, 'P': .25, 'W': .20, 'V': .10, 'C': .05, 'X': .05}
TP = {'T': 'S', 'P': 'P', 'W': 'W', 'V': 'M', 'C': 'X', 'X': 'X'}
TOPIC_SLUG = {'T': 'trama-eventi', 'P': 'personaggi-origini-relazioni', 'W': 'poteri-armi-artefatti', 'V': 'varianti-universi', 'C': 'citazioni-scene', 'X': 'produzione-date'}

def norm(s):
    s = unicodedata.normalize('NFD', str(s).lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]+', ' ', s)).strip()
def toks(s): return set(w for w in norm(s).split() if len(w) > 2)
def lines(path):
    for n, l in enumerate(open(path, encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if l.strip() and not l.startswith('#'): yield n, l.split(SEP)

def load_works():
    w = {}
    for n, f in lines(os.path.join(D, 'works.tsv')):
        c, t, g, sg, N, y, m, cat = (f + [''] * 8)[:8]; w[c] = dict(code=c, titolo=t, g=g, sg=sg, N=N, anno=y, mezzo=m, cat=cat)
    return w

def wiki_index():
    """URL Wikipedia presenti nel repo (canon, banca, relazioni): MAI URL inventati."""
    idx = {}
    for f in glob.glob(os.path.join(R, 'data/atlante/espansione/canon/*.jsonl')):
        for l in open(f, encoding='utf-8'):
            for m in re.finditer(r'https://en\.wikipedia\.org/wiki/[^"\s]+', l): idx[norm(m.group(0).rsplit('/', 1)[1].replace('_', ' '))] = m.group(0)
    s = open(os.path.join(R, 'quiz/index.html'), encoding='utf-8').read()
    for m in re.finditer(r'https://en\.wikipedia\.org/wiki/[^"\s\\)]+', s): idx.setdefault(norm(m.group(0).rsplit('/', 1)[1].replace('_', ' ')), m.group(0))
    return idx

def fonti_map(works, idx):
    out = {}; p = os.path.join(D, 'fonti.tsv')
    if os.path.exists(p):
        for n, f in lines(p):
            code, en = f[0], f[1]; u = idx.get(norm(en))
            out[code] = ({'n': 'Wikipedia: ' + en, 'u': u} if u else None)
    return out

def legacy_questions():
    s = open(os.path.join(R, 'quiz/index.html'), encoding='utf-8').read()
    m = re.search(r'id="quizBankData"[^>]*>(.*?)</script>', s, re.S); b = json.loads(m.group(1))['q']
    return [norm(q['q']) + '|' + norm((q.get('opts') or [''])[0]) for q in b], [q['q'] for q in b]

def parse_questions(works, errs, dirs=('src', 'src_doc', 'src_gen')):
    qs = []
    for fp in sorted(sum((glob.glob(os.path.join(D, d_ + '/*.tsv')) for d_ in dirs), [])):
        for n, f in lines(fp):
            loc = os.path.basename(fp) + ':' + str(n)
            if len(f) != 10: errs.append(loc + ' colonne=%d (attese 10)' % len(f)); continue
            w, d, t, k, q, c, x1, x2, x3, ex = [x.strip() for x in f]
            if w not in works: errs.append(loc + ' opera sconosciuta ' + w); continue
            if not re.fullmatch(r'[1-4]', d): errs.append(loc + ' difficoltà'); continue
            if not re.fullmatch(r'[TPWVCX][0-2](:(tr|ev|sc|pe|mo|re|ba|po|ar|lu|co|cl|cu))?', t): errs.append(loc + ' tema/spoiler ' + t); continue
            if not re.fullmatch(r'[a-z0-9][a-z0-9\-:]{2,70}', k): errs.append(loc + ' chiave ' + k); continue
            opts = [c, x1, x2, x3]
            if len(set(map(norm, opts))) != 4 or any(not o or len(o) > 120 for o in opts): errs.append(loc + ' opzioni'); continue
            if not (10 <= len(q) <= 300) or not (10 <= len(ex) <= 400): errs.append(loc + ' lunghezze'); continue
            qs.append(dict(w=w, d=int(d), tm=t[0], sp=int(t[1]), dim=(t[3:] or None), k=k, q=q, opts=opts, ex=ex, loc=loc, doc=('/src_doc/' in fp)))
    return qs

REV_RIT = {}
def apply_revisioni(qs, errs, works=None):
    """Revisione editoriale tracciata (data/quiz/q2/revisioni.tsv): chiave¦RITIRA¦motivo | chiave¦OPZ¦corretta¦e1¦e2¦e3[¦spiegazione] | chiave¦Q¦nuova domanda | chiave¦EX¦nuova spiegazione | chiave¦DIFF¦1-4 | chiave¦OPERA¦codice¦motivo (riassegna l'opera di classificazione: risposta, ID e stato di verifica invariati).
    I sorgenti non vengono riscritti; la chiave (e quindi l'ID) resta invariata. Le ritirate finiscono nel registro ID (mai cancellate)."""
    p = os.path.join(D, 'revisioni.tsv'); by = {x['k']: x for x in qs}
    if not os.path.exists(p): return qs
    for n, f in lines(p):
        loc = 'revisioni.tsv:%d' % n; k, op = f[0].strip(), f[1].strip()
        if k not in by: errs.append(loc + ' chiave inesistente ' + k); continue
        x = by[k]
        if op == 'RITIRA': REV_RIT[k] = f[2].strip() if len(f) > 2 else 'ritirata in revisione'
        elif op == 'OPZ':
            o = [t.strip() for t in f[2:6]]
            if len(o) != 4 or len(set(map(norm, o))) != 4 or any(not t or len(t) > 120 for t in o): errs.append(loc + ' opzioni'); continue
            x['opts'] = o
            if len(f) > 6 and f[6].strip(): x['ex'] = f[6].strip()
        elif op == 'Q': x['q'] = f[2].strip()
        elif op == 'EX' and 10 <= len(f[2].strip()) <= 400: x['ex'] = f[2].strip()
        elif op == 'DIFF' and re.fullmatch(r'[1-4]', f[2].strip()): x['d'] = int(f[2])
        elif op == 'OPERA':
            if works is not None and f[2].strip() not in works: errs.append(loc + ' opera sconosciuta ' + f[2]); continue
            x['w'] = f[2].strip()
        else: errs.append(loc + ' operazione ' + op)
        x['rev'] = True
    return [x for x in qs if x['k'] not in REV_RIT]

def dedup(qs, errs, leg):
    keys = {}; out = []; seen = []; legset = set(leg[0])
    for x in qs:
        if x['k'] in keys: errs.append(x['loc'] + ' chiave duplicata ' + x['k'] + ' (già in ' + keys[x['k']] + ')'); continue
        if norm(x['q']) + '|' + norm(x['opts'][0]) in legset: SCART.append(x['loc'] + ' duplicato della banca legacy'); continue
        tk = toks(x['q']); dup = None
        for y in seen:
            if norm(y['opts'][0]) == norm(x['opts'][0]) or True:
                j = len(tk & y['_t']) / max(1, len(tk | y['_t']))
                if j >= 0.85 and norm(y['opts'][0]) == norm(x['opts'][0]): dup = y; break
        if dup: errs.append(x['loc'] + ' quasi-duplicato di ' + dup['loc']); continue
        keys[x['k']] = x['loc']; x['_t'] = tk; seen.append(x); out.append(x)
    return out

def verifica_stato(x, w):
    """Stato di verifica DICHIARATO: nessuna verifica senza evidenza. Le domande curate partono 'indicata' (fonte dell'opera indicata,
    nessuna seconda fonte indipendente) salvo promozione esplicita in data/quiz/q2/verifiche.tsv (chiave¦stato¦evidenza)."""
    if x.get('doc') and x['k'] not in VER:
        pg = FREV.get(x['w'], [])
        if pg:
            p = pg[1] if (x['k'].startswith(('ep-', 'w3ep-')) and len(pg) > 1) else pg[0]
            return ('documentata', 'https://en.wikipedia.org/w/index.php?title=%s&oldid=%s' % (p['url'].rsplit('/', 1)[1], p['revid']))
    return VER.get(x['k'], ('indicata', ''))

VER = {}
SCART = []
FREV = {}
def load_frev():
    p = os.path.join(D, 'fonti_rev.json')
    if os.path.exists(p): FREV.update(json.load(open(p, encoding='utf-8')))
def load_ver():
    for nm in ('verifiche.tsv', 'verifiche_gen.tsv', 'verifiche_w3.tsv', 'verifiche_w3q.tsv'):
        p = os.path.join(D, nm)
        if os.path.exists(p):
            for n, f in lines(p): VER[f[0]] = (f[1], f[2] if len(f) > 2 else '')

def build(write=False):
    errs = []; works = load_works(); idx = wiki_index(); fm = fonti_map(works, idx); load_ver(); load_frev(); leg = legacy_questions()
    qs = dedup(apply_revisioni(parse_questions(works, errs), errs, works), errs, leg)
    # STAGING (non verificate, basate sulla conoscenza delle opere): mai nel pool ufficiale prima della revisione; deduplicate contro il pool
    serr = []; stg = parse_questions(works, serr, dirs=('staging',)); poolk = {x['k'] for x in qs}; poolt = [(toks(x['q']), norm(x['opts'][0])) for x in qs]
    stg_ok = []
    for x in stg:
        tk = toks(x['q'])
        if x['k'] in poolk or any(len(set(tk) & set(t)) / max(1, len(set(tk) | set(t))) >= .8 and a == norm(x['opts'][0]) for t, a in poolt): SCART.append(x['loc'] + ' staging duplicato del pool'); continue
        stg_ok.append(x)
    errs += ['staging ' + e for e in serr]
    shards = collections.defaultdict(list)
    for x in qs:
        w = works[x['w']]; st, ev = verifica_stato(x, w)
        src = [fm.get(x['w']) or {'n': 'Catalogo TVA Archives', 'u': 'app://catalogo'}]
        if ev.startswith('http'): src.insert(0, {'n': 'Fonte della relazione verificata' if st == 'verificata' else 'Wikipedia (revisione citata)', 'u': ev})
        cat = 'multiverso' if x['tm'] == 'V' else w['cat']
        h = hashlib.sha1((x['k']).encode()).hexdigest()[:8]
        o = dict(id='Q2-%s-%s' % (w['g'], h), ver=1, cat=cat, diff=x['d'], t='mc', q=x['q'], ex=x['ex'], src=src, v='pubblica', tag=x['k'], opts=x['opts'],
                 canon=True, web=False, tp=TP[x['tm']], st=TOPIC_SLUG[x['tm']], spoil=x['sp'],
                 q2=dict(g=w['g'], sg=w['sg'], w=x['w'], opera=w['titolo'], N=w['N'], mezzo=w['mezzo'], tm=x['tm'], cn=x['k'], dim=x.get('dim'), vf=st, ev=ev,
                         fmt='mc4', pf=['cinema-serie', 'marvel-completo'] if w['g'] != 'FUM' else ['marvel-completo', 'solo-fumetti']))
        shards[w['g']].append(o)
    profs = []
    for fp in sorted(glob.glob(os.path.join(D, 'src/profili/*.tsv'))):
        for n, f in lines(fp):
            loc = os.path.basename(fp) + ':' + str(n)
            if len(f) < 9 or len(f) > 11: errs.append(loc + ' profilo colonne'); continue
            g, d, name, e1, e2, e3 = [x.strip() for x in f[:6]]; cl = [x.strip() for x in f[6:]]
            if g not in TARGET or not re.fullmatch(r'[1-4]', d) or len(set(map(norm, [name, e1, e2, e3]))) != 4: errs.append(loc + ' profilo non valido'); continue
            if any(norm(name) in norm(c) for c in cl): errs.append(loc + ' indizio rivela il nome'); continue
            profs.append(dict(id='Q2P-%s-%s' % (g, hashlib.sha1(norm(name).encode()).hexdigest()[:8]), g=g, d=int(d), name=name, opts=[name, e1, e2, e3], clues=cl, vf='indicata'))
    pk = collections.Counter(p['id'] for p in profs)
    for i, c in pk.items():
        if c > 1: errs.append('profilo duplicato ' + i)
    # fatti strutturati e collegamenti per opera (data/quiz/q2/fatti/*.tsv): documentati dalla fonte citata, NON «verificati» salvo promozione esplicita
    FREL = {'controlla', 'ha-potere', 'ha-ruolo', 'alleato-di', 'nemico-di', 'parente-di', 'uccide', 'salva', 'crea', 'possiede', 'appare-in', 'avviene-a', 'appartiene-a', 'causa', 'scopre', 'tradisce', 'si-allea-con', 'sconfigge', 'trasforma-in', 'mentore-di', 'ama', 'rapisce', 'contiene', 'proviene-da', 'distrugge'}
    FTIP = {'personaggio', 'evento', 'artefatto', 'universo', 'luogo', 'gruppo', 'potere', 'organizzazione'}
    fatti = []; fseen = set()
    for fp in sorted(glob.glob(os.path.join(D, 'fatti/*.tsv'))):
        for n, f in lines(fp):
            loc = os.path.basename(fp) + ':' + str(n)
            if len(f) != 7: errs.append(loc + ' fatto: 7 colonne (opera¦soggetto¦tipo¦relazione¦oggetto¦tipo¦evidenza)'); continue
            w_, s_, ts_, r_, o_, to_, ev_ = [x.strip() for x in f]
            if w_ not in works or r_ not in FREL or ts_ not in FTIP or to_ not in FTIP or not (12 <= len(ev_) <= 220) or norm(s_) == norm(o_) or not s_ or not o_: errs.append(loc + ' fatto non valido'); continue
            k_ = (w_, norm(s_), r_, norm(o_))
            if k_ in fseen: errs.append(loc + ' fatto duplicato'); continue
            fseen.add(k_); fatti.append(dict(w=w_, s=s_, ts=ts_, r=r_, o=o_, to=to_, ev=ev_))
    conc = set()
    for x in fatti: conc.add((x['ts'], norm(x['s']))); conc.add((x['to'], norm(x['o'])))
    for x in qs: conc.add(('q', norm(x['k'])))
    cnt = dict(domande=len(qs), per_gruppo=collections.Counter(w['g'] for w in map(lambda x: works[x['w']], qs)),
               per_sottogruppo=collections.Counter(works[x['w']]['g'] + '.' + works[x['w']]['sg'] for x in qs),
               per_tema=collections.Counter(x['tm'] for x in qs), per_diff=collections.Counter(x['d'] for x in qs),
               per_opera=collections.Counter(x['w'] for x in qs), per_verifica=collections.Counter(o['q2']['vf'] for v in shards.values() for o in v),
               staging=len(stg_ok), staging_per_gruppo=collections.Counter(works[x['w']]['g'] for x in stg_ok), profili=len(profs), profili_nomi_distinti=len({norm(p.get('name') or '') for p in profs if p.get('name')}), concetti_unici=len(set(x['k'] for x in qs)), fonti_url=sum(1 for v in shards.values() for o in v if any(s['u'].startswith('http') for s in o['src'])), scartati=len(SCART))
    cnt['fatti_documentati'] = len(fatti); cnt['fatti_per_gruppo'] = collections.Counter(works[x['w']]['g'] for x in fatti); cnt['fatti_per_relazione'] = collections.Counter(x['r'] for x in fatti); cnt['concetti_complessivi'] = len(conc); cnt['nota_conteggi'] = 'concetti_unici = chiavi q2.cn delle domande (1 per domanda); concetti_complessivi = cumulativo domande+fatti (NON è il metro dei 5.000); il metro ufficiale è giocabili_distinti in concetti.json'
    # registro ID append-only: ogni ID emesso resta per sempre (attiva/ritirata + motivo)
    rp = os.path.join(D, 'registro_id.json'); reg = json.load(open(rp, encoding='utf-8')) if os.path.exists(rp) else {}
    attivi = {o['id']: o['tag'] for v in shards.values() for o in v}
    for i, k in attivi.items(): reg[i] = dict(k=k, stato='attiva', motivo=reg.get(i, {}).get('motivo', '') if reg.get(i, {}).get('stato') == 'attiva' else '')
    for i, r in list(reg.items()):
        if i not in attivi:
            kk = r['k']; reg[i] = dict(k=kk, stato='ritirata', motivo=REV_RIT.get(kk) or r.get('motivo') or 'non più prodotta dalla pipeline (politica anti-ripetizione)')
    cnt['id_emessi'] = len(reg); cnt['id_ritirati'] = sum(1 for r in reg.values() if r['stato'] == 'ritirata')
    if write:
        json.dump(reg, open(rp, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
        os.makedirs(OUT, exist_ok=True)
        for f in glob.glob(OUT + '/*.json'): os.remove(f)
        for g, v in shards.items(): json.dump(dict(schema=1, gruppo=g, n=len(v), q=v), open('%s/%s.json' % (OUT, g), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        json.dump(dict(schema=1, n=len(profs), profili=profs), open(OUT + '/profili.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        json.dump(dict(schema=1, target=TARGET, split=SPLIT, conteggi={k: (dict(v) if isinstance(v, collections.Counter) else v) for k, v in cnt.items()}), open(os.path.join(D, 'conteggi.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
    return errs, cnt

if __name__ == '__main__':
    a = sys.argv[1] if len(sys.argv) > 1 else '--verifica'
    errs, cnt = build(write=(a == '--scrivi'))
    for e in errs[:60]: print('ERR', e)
    if len(errs) > 60: print('... altri', len(errs) - 60)
    if a in ('--conteggi', '--scrivi', '--verifica'):
        print('domande', cnt['domande'], '| per gruppo', dict(cnt['per_gruppo']), '| profili', cnt['profili'], '| URL fonte', cnt['fonti_url'], '| verifica', dict(cnt['per_verifica']))
    sys.exit(1 if errs and a == '--verifica' else 0)
