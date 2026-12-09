#!/usr/bin/env python3
"""TVA Image Resolver - modello esportabile delle voci (identita' + varianti) in CSV e JSON. Solo metadati gia' presenti nel repository.
Uso: python3 tools/image_resolver_modello.py --scrivi | --verifica"""
import json, glob, csv, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import image_resolver_censimento as C
R = C.R; OUT = R + '/data/image_resolver/modello'

def dedup(L):
    o = []
    for x in L:
        if x and x not in o: o.append(x)
    return o

def costruisci():
    recs, cv, cand, appr = C.carica()
    arr = {}
    for f in sorted(glob.glob(R + '/data/atlante/espansione/canon/*arricchimenti.jsonl')):
        for l in open(f, encoding='utf-8'):
            try: r = json.loads(l)
            except Exception: continue
            if r.get('id'): arr.setdefault(r['id'], []).append(r)
    righe = []
    for r in sorted((x for x in recs.values() if x['tipo'] in ('identita', 'variante')), key=lambda x: x['id']):
        e = dict(r.get('ids_esterni') or {})
        if r.get('wikidata') and not e.get('wikidata'): e['wikidata'] = r['wikidata']
        if not e.get('comicvine') and r['id'] in cv: e['comicvine'] = str(cv[r['id']])
        al = list(r.get('alias') or []); it = list(r.get('interpreti') or []); qs = []
        for a in arr.get(r['id'], []):
            al += a.get('alias_nuovi') or []; it += a.get('interpreti') or []
            if a.get('wikidata') and a['wikidata'] != e.get('wikidata'): qs.append(a['wikidata'])
        fonti = dedup(['%s|%s' % (f.get('fonte', ''), f.get('url', '')) for f in (r.get('fonti') or [])])
        righe.append({
            'id': r['id'], 'nome': r['nome'], 'nome_it': r.get('nome_it') or '', 'tipo': r['tipo'], 'livello': r.get('livello') or '',
            'stato_verifica': r.get('stato_verifica') or '', 'categorie': r.get('categorie') or [],
            'universo': r.get('universo') or '', 'variante_di': r.get('variante_di') or '',
            'alias': dedup(al), 'interpreti': dedup(it),
            'ids_esterni': {k: v for k, v in e.items() if v}, 'wikidata_secondari': dedup(qs),
            'wikipedia': r.get('wikipedia') or '', 'fonti': fonti,
            'ritratto_approvato': r['id'] in appr, 'candidati_tmdb_scena': r['id'] in cand,
            'nome_file_suggerito': r['id'] + '.jpg'})
    return righe

def scrivi(righe):
    os.makedirs(OUT, exist_ok=True)
    json.dump({'schema': 'tva-portraits-modello/1', 'nota': 'Solo metadati gia\' nel repository. Il nome_file_suggerito e\' l\'ID canonico: un file con questo nome si associa senza manifest.',
               'totale': len(righe), 'voci': righe}, open(OUT + '/modello_voci.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    cols = ['id', 'nome', 'nome_it', 'tipo', 'livello', 'stato_verifica', 'categorie', 'universo', 'variante_di', 'alias', 'interpreti',
            'wikidata', 'marveldb', 'mcuwiki', 'comicvine', 'altri_id', 'wikidata_secondari', 'wikipedia', 'fonti', 'ritratto_approvato', 'candidati_tmdb_scena', 'nome_file_suggerito']
    with open(OUT + '/modello_voci.csv', 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f); w.writerow(cols)
        for r in righe:
            e = r['ids_esterni']; altri = {k: v for k, v in e.items() if k not in ('wikidata', 'marveldb', 'mcuwiki', 'comicvine')}
            j = lambda L: ' | '.join(L)
            w.writerow([r['id'], r['nome'], r['nome_it'], r['tipo'], r['livello'], r['stato_verifica'], j(r['categorie']), r['universo'], r['variante_di'],
                        j(r['alias']), j(r['interpreti']), e.get('wikidata', ''), e.get('marveldb', ''), e.get('mcuwiki', ''), e.get('comicvine', ''),
                        json.dumps(altri, ensure_ascii=False) if altri else '', j(r['wikidata_secondari']), r['wikipedia'], j(r['fonti']),
                        'si' if r['ritratto_approvato'] else 'no', 'si' if r['candidati_tmdb_scena'] else 'no', r['nome_file_suggerito']])

if __name__ == '__main__':
    righe = costruisci()
    if '--scrivi' in sys.argv: scrivi(righe)
    ids = [r['id'] for r in righe]
    ok = len(righe) == 2147 and len(set(ids)) == 2147 and all(r['variante_di'] for r in righe if r['tipo'] == 'variante')
    print('OK' if ok else 'ANOMALIA', len(righe), 'voci;', sum(1 for r in righe if r['tipo'] == 'variante'), 'varianti;',
          'con interpreti', sum(1 for r in righe if r['interpreti']), '; con alias', sum(1 for r in righe if r['alias']), '; con almeno un ID esterno', sum(1 for r in righe if r['ids_esterni']))
    sys.exit(0 if ok else 1)
