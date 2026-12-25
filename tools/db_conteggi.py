#!/usr/bin/env python3
"""Conteggi CANONICI deduplicati (per ID e per QID Wikidata) per categoria e per ondata; relazioni narrative separate da co-apparizioni/editoriali (mai nei conteggi). Uso: python3 tools/db_conteggi.py [--scrivi]"""
import json, pathlib, collections, sys
R = pathlib.Path(__file__).resolve().parent.parent; E = R/'data/atlante/espansione'
LIV = json.load(open(E/'livelli_w8.json'))['livelli'] if (E/'livelli_w8.json').exists() else {}
def main():
    ids, qid, per_t, per_w, livelli = set(), {}, collections.Counter(), collections.defaultdict(collections.Counter), collections.Counter()
    matrice = collections.defaultdict(collections.Counter); recs = []; stati = collections.Counter()
    dup_id = dup_q = 0
    for f in sorted((E/'canon').glob('*.jsonl')):
        if 'arricchimenti' in f.name: continue
        for l in f.read_text().splitlines():
            if not l.strip(): continue
            r = json.loads(l)
            if r['id'] in ids: dup_id += 1; continue
            ids.add(r['id']); q = (r.get('ids_esterni') or {}).get('wikidata')
            if q and not (r['tipo'] == 'variante' and r.get('variante_di')):   # AT1.1: una variante di continuita' condivide per costruzione il QID del genitore: non e' un duplicato
                if q in qid: dup_q += 1; continue
                qid[q] = r['id']
            per_t[r['tipo']] += 1; stati[r.get('stato_verifica','verificata')] += 1; per_w[f.stem][r['tipo']] += 1; lv = LIV.get(r['id'], r.get('livello', '?')); livelli[lv] += 1; matrice[r['tipo']][lv] += 1; recs.append(r)
    storico = per_w.pop('storico', {})
    rel_db = json.load(open(E/'relazioni_db.json'))['relazioni']; rel_st = json.load(open(R/'data/atlante/relazioni.json'))['relazioni']
    cl = lambda L: collections.Counter((x['classe'], x['verifica']) for x in L)
    out = {'voci_canoniche': len(ids), 'duplicati_id_scartati': dup_id, 'duplicati_qid_scartati': dup_q, 'per_categoria': dict(per_t), 'per_livello': dict(livelli),
           'per_ondata': {k: {'totale': sum(v.values()), **dict(v)} for k, v in per_w.items()}, 'storico': dict(storico),
           'relazioni_db': {'narrative': sum(1 for x in rel_db if x['classe'] == 'narrativa'), 'controparti': sum(1 for x in rel_db if x['classe'] == 'controparte'), 'verificate': sum(1 for x in rel_db if x['verifica'] == 'verificata'),
                            'da_verificare': sum(1 for x in rel_db if x['verifica'] != 'verificata')},
           'relazioni_storiche': {'narrative_verificate': sum(1 for x in rel_st if x['classe'] == 'narrativa' and x['verifica'] == 'verificata'), 'narrative_totali': sum(1 for x in rel_st if x['classe'] == 'narrativa'),
                                  'editoriali_escluse': sum(1 for x in rel_st if x['classe'] == 'editoriale')},
           'note': 'co-apparizioni e collegamenti editoriali NON sono relazioni narrative e non entrano nei conteggi'}
    st_all = [json.loads(l) for f in (E/'staging').glob('*.jsonl') for l in f.read_text().splitlines() if l.strip()]
    out['stati_verifica'] = {'voci_canoniche_per_stato': dict(stati), 'documentate_fonte_singola_per_tipo': dict(collections.Counter(r['tipo'] for r in recs if r.get('stato_verifica') == 'documentata-fonte-singola')), 'staging_da_verificare_per_tipo': dict(collections.Counter(x['tipo'] for x in st_all if x.get('stato') == 'da-verificare')), 'nota': 'documentata-fonte-singola NON e\' verificata: nessuna progressione/XP; i totali per categoria includono entrambi gli stati, qui separati'}
    out['categoria_per_livello'] = {k: dict(sorted(v.items())) for k, v in sorted(matrice.items())}
    ident = json.load(open(R/'data/atlante/identita.json'))['identita']
    st_var = sum(1 for f in (E/'staging').glob('*.jsonl') for l in f.read_text().splitlines() if l.strip() and json.loads(l).get('tipo') == 'variante')
    per_pers = [r for r in recs if r['tipo'] == 'identita']
    out['conteggi_separati'] = {
        'identita_canoniche': len(per_pers),
        'personaggi_distinti (identita che contano come personaggio)': sum(1 for r in per_pers if r.get('conta_come_personaggio', True)),
        'varianti_verificate (>=2 fonti)': sum(1 for r in recs if r['tipo'] == 'variante' and r.get('stato_verifica') == 'verificata'),
        'varianti_documentate_fonte_singola': sum(1 for r in recs if r['tipo'] == 'variante' and r.get('stato_verifica') == 'documentata-fonte-singola'),
        'varianti_storiche_marcate (variante_multiversale/copia_artificiale in identita.json)': sum(1 for x in ident if x['tipo'] != 'identita'),
        'varianti_in_staging (da-verificare)': st_var,
        'incarnazioni_documentate': sum(len(x.get('incarnazioni') or []) for x in ident) + per_t.get('incarnazione', 0),
        'identita_con_incarnazioni': sum(1 for x in ident if x.get('incarnazioni')),
        'mantelli': per_t.get('mantello', 0), 'hub': per_t.get('hub', 0),
        'nota': 'ogni termine e contato dai dati; hub e mantelli NON contano come personaggi; le incarnazioni sono fasi/interpreti della stessa identita, non voci autonome'}
    print(json.dumps(out, ensure_ascii=False, indent=1))
    if '--scrivi' in sys.argv: (E/'conteggi_canonici.json').write_text(json.dumps(out, ensure_ascii=False, indent=1)+'\n')
if __name__ == '__main__': main()
