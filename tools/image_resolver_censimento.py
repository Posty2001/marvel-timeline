#!/usr/bin/env python3
"""TVA Image Resolver - censimento e campione di fattibilita' (solo metadati, nessuna rete, nessuna immagine).
Uso: python3 tools/image_resolver_censimento.py --scrivi | --verifica"""
import json, glob, hashlib, re, sys, os, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(R, 'data/image_resolver')

def carica():
    recs = {}
    for f in sorted(glob.glob(R + '/data/atlante/espansione/canon/*.jsonl')):
        for l in open(f, encoding='utf-8'):
            l = l.strip()
            if not l: continue
            try: r = json.loads(l)
            except Exception: continue
            if 'nome' in r and 'tipo' in r: recs[r['id']] = r
    cv = {m['id']: m['cv'] for m in json.load(open(R + '/data/atlante/espansione/cv_match.json'))}
    cand = set(os.path.basename(p)[:-5] for p in glob.glob(R + '/atlante2/data/pilot/c/*.json'))
    appr = {a['entita'] for a in json.load(open(R + '/data/atlante/assets.json'))['asset']}
    # livello A: interpreti/alias/universo stanno nel registro identita' (A2), non nel canon
    for i in json.load(open(R + '/data/atlante/identita.json'))['identita']:
        r = recs.get(i['id'])
        if r is not None:
            for k in ('interpreti', 'alias', 'universo'):
                if i.get(k) and not r.get(k): r[k] = i[k]
    return recs, cv, cand, appr

def base(n): return re.sub(r'\s*\(.*?\)', '', n).strip().lower()

def scheda(r, cv, cand, appr, omon):
    e = r.get('ids_esterni') or {}
    return {
        'id': r['id'], 'nome': r['nome'], 'tipo': r['tipo'], 'livello': r.get('livello'),
        'universo': r.get('universo') or 'ND', 'stato_verifica': r.get('stato_verifica'),
        'alias': len(r.get('alias') or []), 'interpreti': len(r.get('interpreti') or []),
        'qid': bool(e.get('wikidata') or r.get('wikidata')), 'marveldb': bool(e.get('marveldb')),
        'mcuwiki': bool(e.get('mcuwiki')), 'comicvine': bool(e.get('comicvine') or r['id'] in cv),
        'wikipedia': bool(r.get('wikipedia')), 'omonimi': omon[base(r['nome'])] - 1,
        'candidati_scena_tmdb': r['id'] in cand, 'ritratto_approvato_repo': r['id'] in appr}

def costruisci():
    recs, cv, cand, appr = carica()
    ch = [r for r in recs.values() if r['tipo'] in ('identita', 'variante')]
    omon = collections.Counter(base(r['nome']) for r in ch)
    S = [scheda(r, cv, cand, appr, omon) for r in sorted(ch, key=lambda x: x['id'])]
    def n(f): return sum(1 for s in S if f(s))
    ce = {
        'totale': len(S), 'per_tipo': dict(collections.Counter(s['tipo'] for s in S)),
        'per_livello': dict(collections.Counter(s['livello'] for s in S)),
        'per_universo_top': collections.Counter(s['universo'] for s in S).most_common(8),
        'identificatori': {k: n(lambda s, k=k: s[k]) for k in ('qid', 'marveldb', 'mcuwiki', 'comicvine', 'wikipedia')},
        'con_interpreti': n(lambda s: s['interpreti'] > 0), 'con_alias': n(lambda s: s['alias'] > 0),
        'con_omonimi_di_base': n(lambda s: s['omonimi'] > 0),
        'senza_alcun_identificatore': n(lambda s: not (s['qid'] or s['marveldb'] or s['mcuwiki'] or s['comicvine'] or s['wikipedia'] or s['interpreti'])),
        'rotta_tmdb_possibile (interpreti)': n(lambda s: s['interpreti'] > 0),
        'rotta_comicvine_possibile': n(lambda s: s['comicvine']),
        'rotta_wikidata_commons_possibile (QID)': n(lambda s: s['qid']),
        'almeno_una_rotta': n(lambda s: s['interpreti'] > 0 or s['comicvine'] or s['qid']),
        'nessuna_rotta (solo emblema TVA)': n(lambda s: not (s['interpreti'] > 0 or s['comicvine'] or s['qid'])),
        'candidati_scena_tmdb_gia_calcolati': n(lambda s: s['candidati_scena_tmdb']),
        'ritratti_nel_repository': 0,
        'nota_ritratti': 'I ritratti approvati sono PRIVATI (IndexedDB sul dispositivo): il repository non li contiene per progetto; il conteggio reale e\' il contatore runtime «senza ritratto» dell\'Atlante (non misurabile da qui).'}
    # campione 100 deterministico (hash dell'id), strati disgiunti
    def h(s): return hashlib.sha256(s['id'].encode()).hexdigest()
    usati = set(); camp = []
    def prendi(nome, k, filtro):
        c = sorted([s for s in S if s['id'] not in usati and filtro(s)], key=h)[:k]
        for s in c: usati.add(s['id']); camp.append(dict(s, strato=nome))
        return len(c)
    cnt = {}
    cnt['varianti'] = prendi('varianti', 15, lambda s: s['tipo'] == 'variante')
    cnt['principali'] = prendi('principali', 20, lambda s: s['livello'] == 'A' and s['tipo'] == 'identita' and s['interpreti'] > 0)
    cnt['mcu'] = prendi('mcu', 20, lambda s: 'mcu' in s['universo'] and s['tipo'] == 'identita')
    cnt['solo_fumetti'] = prendi('solo_fumetti', 20, lambda s: s['universo'] == 'uni-earth-616' and s['interpreti'] == 0 and s['tipo'] == 'identita' and s['livello'] != 'A')
    cnt['secondari_poco_noti'] = prendi('secondari_poco_noti', 25, lambda s: s['livello'] == 'C' and not s['wikipedia'] and s['tipo'] == 'identita')
    cc = collections.Counter()
    for s in camp:
        for k in ('qid', 'marveldb', 'mcuwiki', 'comicvine'): cc[k] += bool(s[k])
        cc['interpreti'] += s['interpreti'] > 0
        cc['almeno_una_rotta'] += (s['interpreti'] > 0 or s['comicvine'] or s['qid'])
        cc['omonimi'] += s['omonimi'] > 0
    return ce, {'versione': 1, 'criterio': 'sha256(id) crescente per strato; strati disgiunti; nessuna rete', 'strati': cnt, 'totale': len(camp), 'copertura_rotte_nel_campione': dict(cc), 'voci': camp}

if __name__ == '__main__':
    ce, ca = costruisci()
    if '--scrivi' in sys.argv:
        os.makedirs(OUT, exist_ok=True)
        json.dump(ce, open(OUT + '/censimento.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        json.dump(ca, open(OUT + '/campione_100.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if '--verifica' in sys.argv:
        a = json.load(open(OUT + '/censimento.json')); b = json.load(open(OUT + '/campione_100.json'))
        assert a == json.loads(json.dumps(ce)), 'censimento non aggiornato'
        assert b == json.loads(json.dumps(ca)), 'campione non aggiornato'
        print('OK')
    print(json.dumps(ce, ensure_ascii=False, indent=1)); print(json.dumps({k: v for k, v in ca.items() if k != 'voci'}, ensure_ascii=False, indent=1))
